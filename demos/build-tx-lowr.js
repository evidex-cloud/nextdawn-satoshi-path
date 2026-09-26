// Inline demo · build-tx-lowr — nonce grinding for a "low R" signature.
// RFC 6979 with extra data: k = RFC6979(d, z, extra), where extra = a 32-byte little-endian counter (none for the first try).
// Keep trying until r < 2^255, so DER needs no 0x00 pad and the signature is 1 byte shorter. The txid can't change (SegWit),
// the wtxid and weight do.
import * as B from "./_btc.js";
import { seg, onSeg, esc } from "./_viz.js";
import { ALICE, ALICE_UTXOS, ALICE_TX } from "./_cast.js";

const HALF = 1n << 255n;
function grind(d, z) {
  const rows = [];
  for (let c = 0; c < 64; c++) {
    const extra = c === 0 ? new Uint8Array(0) : (() => { const e = new Uint8Array(32); e.set(B.u32le(c)); return e; })();
    const k = B.rfc6979(d, z, extra);
    const sig = B.ecdsaSign(z, d, { k });
    const der = B.derEncode(sig);
    rows.push({ c, extra, sig, der, low: sig.r < HALF });
    if (sig.r < HALF) break;
  }
  return rows;
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const master = B.masterFromSeed(B.mnemonicToSeed(ALICE.mnemonic));
  const keys = ALICE_UTXOS.map((u) => B.derivePath(master, u.path));
  const orig = B.parseTx(ALICE_TX.hex).tx;
  const Z = ALICE_TX.sighashes.map((h) => B.unhex(h));
  const results = keys.map((k, i) => grind(k.priv, Z[i]));
  let inp = 0;

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🎲 ${T("磨一个“低 R”签名", "Grinding for a low-R signature")} <small>${T("RFC 6979 + 额外数据计数器", "RFC 6979 + an extra-data counter")}</small></div>
    ${seg("lr-in", [["0", T("输入 0", "input 0")], ["1", T("输入 1", "input 1")]], "0")}
    <div id="lr-table" style="overflow-x:auto;margin-top:8px"></div>
    <div class="stat-row" id="lr-stats"></div>
    <div class="demo-log" id="lr-log"></div>
    <p class="demo-tip">${T("输入 0 的第一个签名 r 以 b8 开头（最高位是 1），DER 要补一个 00，于是多出 1 字节；加一个计数器重算一次就得到低 R。输入 1 第一次就是低 R，不用磨。把两个都换成低 R：权重 833 → 832，vsize 209 → 208，txid 纹丝不动。", "Input 0's first signature has r starting with b8 (top bit set), so DER needs a 00 pad — one extra byte; one retry with a counter gives a low R. Input 1 is low-R on the first try. With both low-R: weight 833 → 832, vsize 209 → 208, and the txid doesn't move at all.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  onSeg(root, "lr-in", (v) => { inp = +v; run(); });

  function run() {
    const rows = results[inp];
    $("#lr-table").innerHTML = `<table class="demo-table" style="width:100%;font-size:12.5px;border-collapse:collapse">
      <tr><th style="text-align:left">${T("计数器", "counter")}</th><th style="text-align:left">${T("额外数据", "extra data")}</th><th style="text-align:left">r</th><th>r &lt; 2²⁵⁵?</th><th>${T("DER 字节", "DER bytes")}</th></tr>
      ${rows.map((r) => `<tr><td>${r.c}</td><td class="mono">${r.c === 0 ? T("（无）", "(none)") : B.hex(r.extra).slice(0, 8) + "…"}</td><td class="mono">${r.sig.r.toString(16).padStart(64, "0").slice(0, 12)}…</td><td style="text-align:center">${r.low ? "✓" : "✗"}</td><td style="text-align:center">${r.der.length}</td></tr>`).join("")}
    </table>`;
    // rebuild the transaction with low-R signatures on both inputs
    const tx = { ...orig, inputs: orig.inputs.map((i, n) => { const last = results[n][results[n].length - 1]; return { ...i, witness: [B.concat(B.derEncode(last.sig), Uint8Array.of(1)), keys[n].pub] }; }) };
    const w0 = B.txWeight(orig), w1 = B.txWeight(tx);
    const last = rows[rows.length - 1];
    const ok = B.ecdsaVerify(Z[inp], last.sig, keys[inp].pubPt);
    $("#lr-stats").innerHTML = `
      <div class="stat"><div class="k">${T("尝试次数", "tries")}</div><div class="v">${rows.length}</div><div class="s">${T("每次约 1/2 概率成功", "each ~½ chance")}</div></div>
      <div class="stat"><div class="k">${T("权重", "weight")}</div><div class="v">${w0.weight} → ${w1.weight} WU</div></div>
      <div class="stat"><div class="k">vsize</div><div class="v acc">${w0.vsize} → ${w1.vsize} vB</div><div class="s">${(1045 / w1.vsize).toFixed(2)} sat/vB</div></div>`;
    const same = B.txid(tx) === ALICE_TX.txid;
    $("#lr-log").innerHTML = [
      [ok ? "ok" : "bad", T("新签名验证", "new signature verifies"), ok ? "✓" : "✗"],
      [same ? "ok" : "bad", "txid", same ? T("不变：", "unchanged: ") + B.txid(tx).slice(0, 16) + "…" : B.txid(tx)],
      ["warn", "wtxid", B.wtxid(tx).slice(0, 16) + "… " + T("（原来 ", "(was ") + ALICE_TX.wtxid.slice(0, 8) + "…" + T("）", ")")],
    ].map(([c, k, v]) => `<div class="${c}"><b>${esc(k)}</b>: ${esc(v)}</div>`).join("");
  }
  run();
}
