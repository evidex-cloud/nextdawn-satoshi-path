// Main demo · fees — a byte-accurate size and fee calculator.
// Every input/output type is built from its real field sizes (outpoint 36 B, scriptSig, sequence 4 B, witness items…),
// split into base bytes (×4 WU) and witness bytes (×1 WU); weight = 4·base + witness, vsize = ⌈weight/4⌉.
// Preset "Alice pays Bob" reproduces the real 209 vB transaction (the real one is 1 WU lighter: one signature is 71 bytes).
import { varint } from "./_btc.js";
import { PRICE_USD } from "./_cast.js";
import { barChart, tex, typeset } from "./_viz.js";

// sizes with a typical 72-byte DER signature (incl. sighash byte) and 33-byte compressed keys
const IN = {
  P2PKH: { base: 32 + 4 + 1 + 107 + 4, wit: 0, note: "scriptSig = <sig 72> <pubkey 33>" },
  "P2SH-P2WPKH": { base: 32 + 4 + 1 + 23 + 4, wit: 1 + 1 + 72 + 1 + 33, note: "scriptSig = <0014…>; witness = sig, pubkey" },
  P2WPKH: { base: 32 + 4 + 1 + 4, wit: 1 + 1 + 72 + 1 + 33, note: "witness = sig 72, pubkey 33" },
  P2TR: { base: 32 + 4 + 1 + 4, wit: 1 + 1 + 64, note: "witness = Schnorr sig 64" },
  "P2WSH 2-of-3": { base: 32 + 4 + 1 + 4, wit: 1 + 1 + 2 * 73 + 1 + 105, note: "witness = ∅, sig, sig, script 105" },
};
const OUT = { P2PKH: 8 + 1 + 25, P2SH: 8 + 1 + 23, P2WPKH: 8 + 1 + 22, P2WSH: 8 + 1 + 34, P2TR: 8 + 1 + 34 };
const DUST = { P2PKH: 546, P2SH: 540, P2WPKH: 294, P2WSH: 330, P2TR: 330 }; // Core's dust threshold at the default 3 sat/vB dust-relay rate

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const PRESETS = [
    ["alice", T("Alice 付给 Bob", "Alice pays Bob"), { in: { P2WPKH: 2 }, out: { P2WPKH: 2 } }],
    ["legacy", T("同样 2 进 2 出，传统地址", "Same 2-in 2-out, legacy"), { in: { P2PKH: 2 }, out: { P2PKH: 2 } }],
    ["taproot", T("同样 2 进 2 出，Taproot", "Same 2-in 2-out, Taproot"), { in: { P2TR: 2 }, out: { P2TR: 2 } }],
    ["consol", T("合并 20 枚小币", "Consolidate 20 small coins"), { in: { P2WPKH: 20 }, out: { P2WPKH: 1 } }],
    ["batch", T("交易所批量付 50 人", "Exchange batch: pay 50 people"), { in: { P2WPKH: 1 }, out: { P2WPKH: 51 } }],
  ];
  const cnt = { in: {}, out: {} };
  const row = (side, k) => `<div class="demo-row" style="margin:4px 0"><span style="font-size:13.5px">${k}</span><span style="display:flex;align-items:center;gap:6px">
      <button class="demo-btn" style="padding:3px 11px" data-side="${side}" data-k="${k}" data-d="-1" aria-label="minus">−</button>
      <b id="fe-${side}-${k.replace(/\W/g, "")}" style="min-width:26px;text-align:center;font-variant-numeric:tabular-nums">0</b>
      <button class="demo-btn" style="padding:3px 11px" data-side="${side}" data-k="${k}" data-d="1" aria-label="plus">+</button></span></div>`;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">⚖️ ${T("交易称重台", "Transaction weighbridge")} <small>${T("按真实字段逐字节计算", "computed from real field sizes, byte by byte")}</small></div>
    <div class="demo-btns">${PRESETS.map(([id, l]) => `<button class="demo-btn" data-pre="${id}">${l}</button>`).join("")}</div>
    <div class="demo-grid">
      <div class="demo-block"><div class="demo-label">${T("输入（要花掉的币）", "Inputs (coins being spent)")}</div>${Object.keys(IN).map((k) => row("in", k)).join("")}</div>
      <div class="demo-block"><div class="demo-label">${T("输出（新产生的币）", "Outputs (coins being created)")}</div>${Object.keys(OUT).map((k) => row("out", k)).join("")}</div>
    </div>
    <div class="demo-block"><label class="demo-label" for="fe-r">${T("费率", "Fee rate")}: <b id="fe-r-v"></b></label><input class="demo-slider" id="fe-r" type="range" min="0" max="100" step="1" value="57"></div>
    <div class="stat-row" id="fe-stats"></div>
    <div id="fe-split"></div>
    <div id="fe-f"></div>
    <div class="demo-label">${T("同样的输入输出个数，如果所有输入都换成某一种类型：", "Same counts, if every input were one type:")}</div>
    <div id="fe-cmp"></div>
    <div class="demo-meta" id="fe-note"></div>
    <p class="demo-tip">${T("点“Alice 付给 Bob”：10.5 + 2×68 + 2×31 = 208.5，向上取整 209 vB，乘 5 sat/vB 正好 1,045 聪。再点“传统地址”，同样的付款变成 374 vB；点“批量付 50 人”，看每个收款人只分摊到三十来个 vB。", "Click “Alice pays Bob”: 10.5 + 2×68 + 2×31 = 208.5, rounded up to 209 vB, times 5 sat/vB is exactly 1,045 sats. Then try “legacy”: the same payment grows to 374 vB. Try “pay 50 people”: each recipient costs only about thirty-odd vB.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const rate = () => { const x = +$("#fe-r").value; const r = 0.1 * Math.pow(1000, x / 100); return r < 1 ? Math.round(r * 10) / 10 : r < 10 ? Math.round(r * 2) / 2 : Math.round(r); };
  const fmtN = (n) => Number(n).toLocaleString("en-US");

  function size(ins, outs) {
    const nIn = Object.values(ins).reduce((a, b) => a + b, 0), nOut = Object.values(outs).reduce((a, b) => a + b, 0);
    const segwit = Object.entries(ins).some(([k, n]) => n && IN[k].wit);
    let base = 4 + 4 + varint(nIn).length + varint(nOut).length, wit = segwit ? 2 : 0;
    const parts = [{ k: T("固定开销", "overhead"), base, wit }];
    for (const [k, n] of Object.entries(ins)) if (n) {
      const w = IN[k].wit || (segwit ? 1 : 0); // a non-witness input in a SegWit tx still needs a 1-byte empty witness
      parts.push({ k: `${n} × ${T("输入", "in")} ${k}`, base: n * IN[k].base, wit: n * w }); base += n * IN[k].base; wit += n * w;
    }
    for (const [k, n] of Object.entries(outs)) if (n) { parts.push({ k: `${n} × ${T("输出", "out")} ${k}`, base: n * OUT[k], wit: 0 }); base += n * OUT[k]; }
    const weight = 4 * base + wit;
    return { nIn, nOut, base, wit, total: base + wit, weight, vsize: Math.ceil(weight / 4), parts, segwit };
  }

  function render() {
    for (const side of ["in", "out"]) for (const k of Object.keys(side === "in" ? IN : OUT)) $(`#fe-${side}-${k.replace(/\W/g, "")}`).textContent = cnt[side][k] || 0;
    const r = rate();
    $("#fe-r-v").textContent = `${r} sat/vB`;
    const S = size(cnt.in, cnt.out);
    if (!S.nIn || !S.nOut) {
      $("#fe-stats").innerHTML = `<div class="demo-warn">${T("一笔交易至少要有 1 个输入和 1 个输出。", "A transaction needs at least one input and one output.")}</div>`;
      $("#fe-split").innerHTML = $("#fe-f").innerHTML = $("#fe-cmp").innerHTML = $("#fe-note").innerHTML = "";
      return;
    }
    const fee = Math.ceil(r * S.vsize);
    $("#fe-stats").innerHTML = `
      <div class="stat"><div class="k">${T("基础 / 见证字节", "Base / witness bytes")}</div><div class="v">${fmtN(S.base)} / ${fmtN(S.wit)}</div><div class="s">${T("总字节", "total")} ${fmtN(S.total)}</div></div>
      <div class="stat"><div class="k">${T("重量", "Weight")}</div><div class="v acc">${fmtN(S.weight)} WU</div><div class="s">4 × ${fmtN(S.base)} + ${fmtN(S.wit)}</div></div>
      <div class="stat"><div class="k">vsize</div><div class="v">${fmtN(S.vsize)} vB</div><div class="s">⌈${fmtN(S.weight)} / 4⌉</div></div>
      <div class="stat"><div class="k">${T("手续费", "Fee")}</div><div class="v">${fmtN(fee)} ${T("聪", "sat")}</div><div class="s">≈ ${(Math.round((fee * PRICE_USD) / 1e6) / 100).toFixed(2)} ${T("美元（示意价）", "USD (illustrative)")}</div></div>
      <div class="stat"><div class="k">${T("一个满块能装", "Fits in one full block")}</div><div class="v">${fmtN(Math.floor(4000000 / S.weight))}</div><div class="s">${T("笔这样的交易", "such transactions")}</div></div>`;
    const rows = S.parts.map((p) => `<tr><td style="text-align:left">${p.k}</td><td>${fmtN(p.base)}</td><td>${fmtN(p.wit)}</td><td>${fmtN(4 * p.base + p.wit)}</td><td>${((4 * p.base + p.wit) / 4).toFixed(2).replace(/\.00$/, "").replace(/(\.\d)0$/, "$1")}</td></tr>`).join("");
    $("#fe-split").innerHTML = `<div style="overflow-x:auto"><table class="sc" style="font-size:13px"><thead><tr><th style="text-align:left">${T("部分", "Part")}</th><th>${T("基础字节", "base B")}</th><th>${T("见证字节", "witness B")}</th><th>WU</th><th>vB</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    $("#fe-f").innerHTML = tex(`\\text{fee} = r \\times \\left\\lceil \\frac{4 \\times ${S.base} + ${S.wit}}{4} \\right\\rceil = ${r} \\times ${S.vsize} = ${fmtN(fee).replace(/,/g, "{,}")}\\ \\text{sat}`, true);
    typeset($("#fe-f"));
    const bars = Object.keys(IN).slice(0, 4).map((k, i) => ({ label: k, value: size({ [k]: S.nIn }, cnt.out).vsize, cls: [3, 1, 2, 4][i] }));
    $("#fe-cmp").innerHTML = barChart({ bars, H: 190, yfmt: (v) => fmtN(v) + " vB" });
    const outs = Object.entries(cnt.out).filter(([, n]) => n).map(([k]) => `${k} ${DUST[k]}`).join(" · ");
    const isAlice = S.nIn === 2 && S.nOut === 2 && cnt.in.P2WPKH === 2 && cnt.out.P2WPKH === 2;
    $("#fe-note").innerHTML = (isAlice ? T("估算重量 834 WU；Alice 真实交易是 833 WU，因为第二个签名只有 71 字节（DER 编码时 r 不需要补 00）。vsize 同为 209 vB。<br>", "Estimated weight 834 WU; Alice's real transaction is 833 WU because the second signature is only 71 bytes (its r needed no 00 pad). Both round to 209 vB.<br>") : "")
      + T(`粉尘门槛（Core 默认，按 3 sat/vB 的粉尘费率算）：${outs}聪。低于它的输出不会被默认节点转发。`, `Dust thresholds (Core default, at the 3 sat/vB dust-relay rate): ${outs} sats. Outputs below them are not relayed by default nodes.`);
  }

  root.querySelectorAll("[data-d]").forEach((b) => b.addEventListener("click", () => {
    const side = b.dataset.side, k = b.dataset.k;
    cnt[side][k] = Math.max(0, Math.min(side === "out" ? 300 : 100, (cnt[side][k] || 0) + +b.dataset.d));
    render();
  }));
  root.querySelectorAll("[data-pre]").forEach((b) => b.addEventListener("click", () => {
    const p = PRESETS.find((x) => x[0] === b.dataset.pre)[2];
    cnt.in = { ...p.in }; cnt.out = { ...p.out };
    if (b.dataset.pre === "alice") $("#fe-r").value = 57; // 5 sat/vB
    render();
  }));
  $("#fe-r").addEventListener("input", render);
  cnt.in = { P2WPKH: 2 }; cnt.out = { P2WPKH: 2 };
  render();
}
