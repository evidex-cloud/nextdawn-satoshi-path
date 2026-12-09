// Inline demo · quantum-capacity — post-quantum signature sizes vs. block space, plus the migration bill.
// Sizes are the published parameter sets (FIPS 204 ML-DSA, FIPS 205 SLH-DSA, Falcon-512 as in the FN-DSA draft) and the
// SHRINCS draft spec (48-byte key; 548-byte stateful minimum; 5,777-byte stateless fallback), see _research/facts.md §G2.
// Model (simplified): each input carries its signature and public key in the witness (1 WU per byte);
// vsize = 10.5 + n_in × (41 + witness/4) + n_out × 43. P2MR's leaf script and control block would add a little more.
import { seg, onSeg, slider, barChart, tex, typeset, esc } from "./_viz.js";

export const SCHEMES = {
  schnorr: { sig: 64, pk: 0, zh: "Schnorr（今天的 P2TR 密钥路径）", en: "Schnorr (today's P2TR key path)", pq: false },
  ecdsa: { sig: 72, pk: 33, zh: "ECDSA（P2WPKH）", en: "ECDSA (P2WPKH)", pq: false },
  shrincs: { sig: 548, pk: 48, zh: "SHRINCS 有状态最小值（草案）", en: "SHRINCS stateful minimum (draft)", pq: true },
  shrincsSL: { sig: 5777, pk: 48, zh: "SHRINCS 无状态后备（草案）", en: "SHRINCS stateless fallback (draft)", pq: true },
  fn512: { sig: 666, pk: 897, zh: "FN-DSA-512（Falcon，标准草案）", en: "FN-DSA-512 (Falcon, draft standard)", pq: true },
  ml44: { sig: 2420, pk: 1312, zh: "ML-DSA-44（FIPS 204）", en: "ML-DSA-44 (FIPS 204)", pq: true },
  ml65: { sig: 3309, pk: 1952, zh: "ML-DSA-65（FIPS 204）", en: "ML-DSA-65 (FIPS 204)", pq: true },
  slh128s: { sig: 7856, pk: 32, zh: "SLH-DSA-128s（FIPS 205，哈希型）", en: "SLH-DSA-128s (FIPS 205, hash-based)", pq: true },
  slh128f: { sig: 17088, pk: 32, zh: "SLH-DSA-128f（FIPS 205，哈希型）", en: "SLH-DSA-128f (FIPS 205, hash-based)", pq: true },
};
const vi = (n) => (n < 253 ? 1 : n <= 0xffff ? 3 : 5);
export const witnessBytes = (s) => 1 + vi(s.sig) + s.sig + (s.pk ? vi(s.pk) + s.pk : 0);
export const inputVB = (s) => 41 + witnessBytes(s) / 4;
export const txVB = (s, nIn, nOut) => 10.5 + nIn * inputVB(s) + nOut * 43;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const name = (k) => (en ? SCHEMES[k].en : SCHEMES[k].zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">📦 ${T("后量子签名塞得进区块吗？", "Do post-quantum signatures fit in blocks?")} <small>${T("按公开参数集真算", "computed from the published parameter sets")}</small></div>
    <div class="demo-block"><div class="demo-label">${T("签名方案", "Signature scheme")}</div>
      ${seg("qc-s", Object.keys(SCHEMES).map((k) => [k, name(k).split(/[（(]/)[0].trim()]), "ml44")}</div>
    <div class="demo-grid">
      <div class="demo-block">${slider("qc-in", T("每笔交易的输入数", "Inputs per transaction"), 1, 5, 1, 1)}</div>
      <div class="demo-block">${slider("qc-fr", T("手续费率（sat/vB）", "Fee rate (sat/vB)"), 1, 50, 1, 5)}</div>
    </div>
    <div class="stat-row" id="qc-stats"></div>
    <div id="qc-f"></div>
    <div id="qc-chart"></div>
    <div class="demo-block"><div class="demo-label">${T("迁移账单：把全部 UTXO 搬进抗量子输出要多少区块空间？", "The migration bill: how much block space to move every UTXO to a quantum-safe output?")}</div>
      <div class="demo-grid">
        <div>${slider("qc-u", T("要搬的 UTXO（百万个）", "UTXOs to move (millions)"), 10, 200, 1, 166)}</div>
        <div>${slider("qc-v", T("平均每个 UTXO 的 vB", "Average vB per UTXO"), 40, 200, 5, 100)}</div>
      </div>
      ${slider("qc-share", T("用于迁移的区块空间占比", "Share of block space used for migration"), 5, 100, 5, 25)}
      <div id="qc-mig"></div></div>
    <p class="demo-tip">${T("从 Schnorr 切到 ML-DSA-44：一个输入从 57.5 vB 涨到约 976 vB，每块能装的“1 进 2 出”交易从约 6,500 笔跌到约 930 笔。再看迁移账单：166 M 个 UTXO、每个 100 vB，即使整块整块只做迁移也要约 115 天；只用四分之一的区块空间，就要一年多。", "Switch from Schnorr to ML-DSA-44: one input grows from 57.5 vB to about 976 vB, and a block fits about 930 one-in-two-out payments instead of about 6,500. Then look at the migration bill: 166 M UTXOs at 100 vB each take about 115 days of completely full blocks — more than a year at a quarter of the block space.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let k = "ml44";
  onSeg(root, "qc-s", (v) => { k = v; draw(); });
  ["#qc-in", "#qc-fr", "#qc-u", "#qc-v", "#qc-share"].forEach((s) => $(s).addEventListener("input", draw));

  function draw() {
    const nIn = +$("#qc-in").value, fr = +$("#qc-fr").value, s = SCHEMES[k];
    $("#qc-in-v").textContent = nIn; $("#qc-fr-v").textContent = fr;
    const v = txVB(s, nIn, 2), base = txVB(SCHEMES.schnorr, nIn, 2);
    const perBlock = 1e6 / v;
    $("#qc-stats").innerHTML = `
      <div class="stat"><div class="k">${T("签名 + 公钥", "Signature + public key")}</div><div class="v">${(s.sig + s.pk).toLocaleString("en-US")} B</div><div class="s">${s.sig.toLocaleString("en-US")} + ${s.pk.toLocaleString("en-US")}</div></div>
      <div class="stat"><div class="k">${T("每个输入", "Per input")}</div><div class="v acc">${inputVB(s).toFixed(2)} vB</div><div class="s">${(inputVB(s) / 57.5).toFixed(1)}× P2TR</div></div>
      <div class="stat"><div class="k">${T(`整笔交易（${nIn} 进 2 出）`, `Whole tx (${nIn} in, 2 out)`)}</div><div class="v">${v.toFixed(1)} vB</div><div class="s">${T("手续费", "fee")} ${(Math.ceil(v) * fr).toLocaleString("en-US")} sat</div></div>
      <div class="stat"><div class="k">${T("每块笔数 / 每秒", "Per block / per second")}</div><div class="v ${perBlock < 1000 ? "neg" : ""}">${Math.floor(perBlock).toLocaleString("en-US")}</div><div class="s">${(perBlock / 600).toFixed(2)} tx/s · ${T("今天的", "today's")} ${((v / base) * 100).toFixed(0)}% ${T("体积", "size")}</div></div>`;
    $("#qc-f").innerHTML = tex(`v = 10.5 + ${nIn} \\times \\Big(41 + \\frac{${witnessBytes(s).toLocaleString("en-US").replace(/,/g, "{,}")}}{4}\\Big) + 2 \\times 43 = ${v.toFixed(2)}\\ \\text{vB}`, true);
    typeset($("#qc-f"));
    $("#qc-chart").innerHTML = barChart({
      bars: Object.keys(SCHEMES).map((x) => ({ label: x === "schnorr" ? "Schnorr" : x === "ecdsa" ? "ECDSA" : x === "fn512" ? "FN-512" : x === "ml44" ? "ML-44" : x === "ml65" ? "ML-65" : x === "slh128s" ? "SLH-s" : "SLH-f", value: Math.floor(1e6 / txVB(SCHEMES[x], nIn, 2)), cls: x === k ? 0 : SCHEMES[x].pq ? 1 : 2 })),
      H: 200, yfmt: (y) => (y >= 1000 ? (y / 1000).toFixed(1) + "k" : String(Math.round(y))),
    }) + `<div class="demo-meta">${esc(T("柱高 = 每个区块（100 万 vB）能装多少笔这样的交易。", "Bar height = how many such transactions fit in one block (1 million vB)."))}</div>`;

    const U = +$("#qc-u").value, vb = +$("#qc-v").value, share = +$("#qc-share").value / 100;
    $("#qc-u-v").textContent = `${U} M`; $("#qc-v-v").textContent = `${vb} vB`; $("#qc-share-v").textContent = `${Math.round(share * 100)}%`;
    const blocks = (U * 1e6 * vb) / 1e6 / share, days = (blocks * 10) / 1440;
    $("#qc-mig").innerHTML = tex(`\\frac{${U} \\times 10^6 \\times ${vb}\\ \\text{vB}}{10^6\\ \\text{vB/block} \\times ${share.toFixed(2)}} = ${Math.round(blocks).toLocaleString("en-US").replace(/,/g, "{,}")}\\ \\text{blocks} \\approx ${days < 730 ? Math.round(days) + "\\ \\text{" + (en ? "days" : "天") + "}" : (days / 365).toFixed(1) + "\\ \\text{" + (en ? "years" : "年") + "}"}`, true)
      + `<div class="demo-meta">${esc(T("迁移交易本身用旧签名花旧币、创建新的抗量子输出，所以迁移时的体积主要取决于旧输入类型，而不是后量子签名。之后再花这些新币，才要付后量子签名的体积。", "A migration transaction spends the old coin with its old signature and creates a new quantum-safe output, so its size depends on the old input type, not on post-quantum signatures. Spending the new coins later is what carries the post-quantum signature size."))}</div>`;
    typeset($("#qc-mig"));
  }
  draw();
}
