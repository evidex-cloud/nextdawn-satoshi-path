// Inline demo · sighash-quadratic — why legacy signature hashing is O(n²) and BIP143 is O(n).
// Byte counts come from the exact serialization sizes; the "measure" button really runs the engine's legacy sighash
// for every input of a synthetic n-input transaction and compares it with a cached BIP143 loop (checked against
// B.sighashSegwitV0 for input 0).
import * as B from "./_btc.js";
import { lineChart, slider, tex, typeset, fmt, texNum } from "./_viz.js";

const M = 2; // outputs
const vi = (n) => B.varint(n).length;
const legacyBytes = (n) => n * (4 + vi(n) + 41 * n + 25 + vi(M) + 31 * M + 4 + 4); // each input re-serializes the whole tx
const bip143Bytes = (n) => 36 * n + 4 * n + 31 * M + 182 * n;                      // three shared hashes once + 182 B per input
const nFrom = (k) => Math.max(1, Math.round(10 ** (k / 10)));

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">📈 ${T("二次方哈希：输入越多，旧算法越吃力", "Quadratic hashing: more inputs, much more work")}</div>
    <div class="demo-block">${slider("sq-k", T("交易的输入个数 n", "Number of inputs n"), 0, 40, 1, 20)}</div>
    <div id="sq-chart"></div>
    <div class="stat-row" id="sq-stats"></div>
    <div id="sq-tex"></div>
    <div class="demo-btns"><button class="demo-btn" id="sq-run">⏱️ ${T("在你的设备上真算一次（最多 600 个输入）", "Measure it on your device (up to 600 inputs)")}</button></div>
    <div class="demo-log" id="sq-log"><div>${T("还没测。", "Not measured yet.")}</div></div>
    <p class="demo-tip">${T("把 n 从 100 拉到 1,000：新算法的工作量涨 10 倍，旧算法涨约 100 倍。再点“真算一次”，看秒表上的差距。", "Drag n from 100 to 1,000: the new algorithm's work grows 10×, the old one's about 100×. Then press “measure” and watch the stopwatch gap.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  function draw() {
    const n = nFrom(+$("#sq-k").value);
    $("#sq-k-v").textContent = n.toLocaleString("en-US");
    $("#sq-chart").innerHTML = lineChart({
      series: [
        { f: (x) => legacyBytes(10 ** x), cls: 3, label: T("旧式（legacy）：每个输入都重新哈希整笔交易", "Legacy: every input re-hashes the whole transaction") },
        { f: (x) => bip143Bytes(10 ** x), cls: 2, label: T("BIP143：公共部分只哈希一次", "BIP143: shared parts hashed once") },
      ],
      xmin: 0, xmax: 4, logY: true, H: 230, samples: 60,
      markers: [{ x: Math.log10(n), label: `n = ${n.toLocaleString("en-US")}` }],
      xlabel: T("输入个数 n（对数刻度）", "inputs n (log scale)"), xfmt: (x) => fmt(10 ** x), yfmt: (v) => fmt(v) + "B",
    });
    const L = legacyBytes(n), S = bip143Bytes(n);
    $("#sq-stats").innerHTML = `
      <div class="stat"><div class="k">${T("旧式要哈希的字节", "Bytes hashed, legacy")}</div><div class="v neg">${fmt(L)}B</div></div>
      <div class="stat"><div class="k">${T("BIP143 要哈希的字节", "Bytes hashed, BIP143")}</div><div class="v pos">${fmt(S)}B</div></div>
      <div class="stat"><div class="k">${T("倍数", "Ratio")}</div><div class="v acc">${fmt(L / S)}×</div></div>`;
    $("#sq-tex").innerHTML = tex(`C_{\\text{legacy}} \\approx n \\times (41n + ${4 + 25 + 1 + 31 * M + 8}) \\approx ${texNum(L)}\\ \\text{B} \\qquad C_{\\text{BIP143}} \\approx 222n + ${31 * M} \\approx ${texNum(S)}\\ \\text{B}`, true);
    typeset($("#sq-tex"));
  }

  $("#sq-run").addEventListener("click", async () => {
    const btn = $("#sq-run"); btn.disabled = true;
    const n = Math.min(600, nFrom(+$("#sq-k").value));
    const pk = B.unhex("02945066885dffd573b10f4f272f66b5172acb5c443a0cddc7357213375415665e");
    const sc = B.p2pkhScript(B.hash160(pk));
    const tx = { version: 2, locktime: 0, inputs: [], outputs: [{ value: 50000, script: B.p2wpkhScript(B.hash160(pk)) }, { value: 40000, script: B.p2wpkhScript(B.hash160(pk)) }] };
    for (let i = 0; i < n; i++) tx.inputs.push({ txid: B.hex(B.sha256(B.u32le(i))), vout: i % 3, sequence: 0xfffffffd });
    $("#sq-log").innerHTML = `<div>${T(`为 ${n} 个输入逐个计算旧式签名哈希…`, `Computing the legacy sighash for each of ${n} inputs…`)}</div>`;
    await new Promise((r) => setTimeout(r, 20));
    let t0 = performance.now();
    for (let i = 0; i < n && root.isConnected; i++) {
      B.sighashLegacy(tx, i, sc, 1);
      if (i % 50 === 49) await new Promise((r) => setTimeout(r));
    }
    const tL = performance.now() - t0;
    // cached BIP143: the three shared hashes once, then one 182-byte preimage per input
    t0 = performance.now();
    const op = (inp) => B.concat(B.reverse(B.unhex(inp.txid)), B.u32le(inp.vout));
    const hp = B.hash256(B.concat(...tx.inputs.map(op)));
    const hs = B.hash256(B.concat(...tx.inputs.map((i) => B.u32le(i.sequence))));
    const ho = B.hash256(B.concat(...tx.outputs.map((o) => B.concat(B.u64le(o.value), B.varint(o.script.length), o.script))));
    let first = null;
    for (let i = 0; i < n; i++) {
      const pre = B.concat(B.u32le(2), hp, hs, op(tx.inputs[i]), B.varint(sc.length), sc, B.u64le(1000), B.u32le(0xfffffffd), ho, B.u32le(0), B.u32le(1));
      const h = B.hash256(pre);
      if (i === 0) first = h;
    }
    const tS = performance.now() - t0;
    const same = B.hex(first) === B.hex(B.sighashSegwitV0(tx, 0, sc, 1000, 1).hash);
    $("#sq-log").innerHTML = `<div>${T(`n = ${n}：旧式 ${tL.toFixed(0)} 毫秒，BIP143 ${tS.toFixed(1)} 毫秒，相差约 ${fmt(tL / Math.max(tS, 0.1))} 倍。`, `n = ${n}: legacy ${tL.toFixed(0)} ms, BIP143 ${tS.toFixed(1)} ms — about ${fmt(tL / Math.max(tS, 0.1))}× apart.`)}</div>
      <div class="${same ? "ok" : "bad"}">${same ? "✓" : "✗"} ${T("缓存版 BIP143 的第 0 个摘要与引擎的 sighashSegwitV0 完全一致", "the cached BIP143 digest for input 0 matches the engine's sighashSegwitV0")}</div>
      <div class="demo-meta">${T(`旧式共哈希约 ${fmt(legacyBytes(n))}B，BIP143 约 ${fmt(bip143Bytes(n))}B。`, `Legacy hashed about ${fmt(legacyBytes(n))}B, BIP143 about ${fmt(bip143Bytes(n))}B.`)}</div>`;
    btn.disabled = false;
  });
  $("#sq-k").addEventListener("input", draw);
  draw();
}
