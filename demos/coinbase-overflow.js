// Inline demo · coinbase-overflow — the 15 August 2010 value-overflow bug, recomputed with real 64-bit arithmetic.
// Output values are signed 64-bit integers (satoshis). Summing two huge outputs wraps around to a negative number,
// so the old check "sum of outputs ≤ sum of inputs" passed. The fix: every amount and every running total must lie in
// MoneyRange = [0, 21,000,000 × 10^8].
import { seg, onSeg } from "./_viz.js";

const MAX_MONEY = 2100000000000000n;
const toBig = (s) => { const t = String(s).replace(/[,_\s]/g, ""); return /^\d{1,19}$/.test(t) ? BigInt(t) : null; };
const btc = (sats) => { const neg = sats < 0n, a = neg ? -sats : sats; return `${neg ? "−" : ""}${(a / 100000000n).toLocaleString("en-US")}.${(a % 100000000n).toString().padStart(8, "0")} BTC`; };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">💥 ${T("2010 年数值溢出事件，重算一遍", "The 2010 value overflow, recomputed")} <small>${T("有符号 64 位整数加法", "signed 64-bit addition")}</small></div>
    <div class="demo-grid">
      <div><label class="demo-label" for="ov-a">${T("每个输出的金额（聪）", "Each output's value (sat)")}</label><input class="demo-inp mono" id="ov-a" value="9223372036854277039"></div>
      <div><label class="demo-label" for="ov-in">${T("输入金额（聪，任意小额）", "Input value (sat, any small amount)")}</label><input class="demo-inp mono" id="ov-in" value="50000000"></div>
    </div>
    <div class="demo-block"><div class="demo-label">${T("用哪一版规则检查？", "Which rules check it?")}</div>${seg("ov-rule", [["old", T("2010 年 8 月的旧软件", "August 2010 software")], ["new", T("修复后（MoneyRange）", "After the fix (MoneyRange)")]], "old")}</div>
    <div class="demo-btns"><button class="demo-btn" id="ov-hist">📜 ${T("填入历史上的输出金额", "Load the historical output values")}</button><button class="demo-btn" id="ov-small">🙂 ${T("换成正常金额", "Use normal amounts")}</button></div>
    <div id="ov-out"></div>
    <p class="demo-tip">${T("用历史上的输出金额和“旧软件”：两个输出加起来“变成”负数，于是“输出 ≤ 输入”居然成立。切到“修复后”：单个输出就已超过 2100 万 BTC，直接拒绝。再试试把每个输出改成 4,611,686,018,427,387,904（即 2⁶²），看它怎样恰好溢出。", "With the historical output values and the old software, the two outputs “add up” to a negative number, so “outputs ≤ inputs” passes. Switch to “after the fix”: a single output already exceeds 21 million BTC and is rejected. Then try 4,611,686,018,427,387,904 (that is 2⁶²) per output and watch it overflow exactly.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let rule = "old";

  function run() {
    const a = toBig($("#ov-a").value), inp = toBig($("#ov-in").value);
    if (a === null || inp === null || a > 9223372036854775807n || inp > 9223372036854775807n) { $("#ov-out").innerHTML = `<div class="demo-warn">${T("请输入 0 到 9,223,372,036,854,775,807（2⁶³ − 1）之间的整数。", "Enter whole numbers between 0 and 9,223,372,036,854,775,807 (2⁶³ − 1).")}</div>`; return; }
    const trueSum = 2n * a;
    const wrapped = BigInt.asIntN(64, trueSum);
    const overflowed = wrapped !== trueSum;
    const oldPass = wrapped <= inp && a >= 0n;
    const rangeA = a <= MAX_MONEY, rangeSum = trueSum <= MAX_MONEY;
    const newPass = rangeA && rangeSum && trueSum <= inp;
    const pass = rule === "old" ? oldPass : newPass;
    const hex64 = (v) => BigInt.asUintN(64, v).toString(16).padStart(16, "0");
    $("#ov-out").innerHTML = `
      <div class="kv">
        <span class="k">${T("输出 1", "Output 1")}</span><span class="v">${a.toLocaleString("en-US")} sat = ${btc(a)} · 0x${hex64(a)}</span>
        <span class="k">${T("输出 2", "Output 2")}</span><span class="v">${a.toLocaleString("en-US")} sat = ${btc(a)}</span>
        <span class="k">${T("真实的和", "True sum")}</span><span class="v">${trueSum.toLocaleString("en-US")} sat = ${btc(trueSum)}</span>
        <span class="k">${T("64 位寄存器里的和", "Sum in a 64-bit register")}</span><span class="v ${overflowed ? "hl" : ""}">${wrapped.toLocaleString("en-US")} sat = ${btc(wrapped)} · 0x${hex64(wrapped)}${overflowed ? T("（溢出，绕回负数）", " (overflowed and wrapped negative)") : ""}</span>
        <span class="k">${T("输入", "Input")}</span><span class="v">${inp.toLocaleString("en-US")} sat = ${btc(inp)}</span>
      </div>
      ${rule === "old"
        ? `<div class="demo-meta">${T("旧检查：只看“输出之和 ≤ 输入之和”（在 64 位里算）。", "Old check: only “sum of outputs ≤ sum of inputs”, computed in 64 bits.")} ${wrapped.toLocaleString("en-US")} ≤ ${inp.toLocaleString("en-US")} ? ${oldPass ? "✓" : "✗"}</div>`
        : `<div class="demo-meta">${T("新检查：每个金额和每个累计值都必须在 [0, 2,100,000,000,000,000] 聪之内，然后才比较输入输出。", "New check: every amount and every running total must lie in [0, 2,100,000,000,000,000] sat before inputs and outputs are compared.")}
           ${T("单个输出", "single output")} ${rangeA ? "✓" : "✗"} · ${T("输出总和", "output total")} ${rangeSum ? "✓" : "✗"} · ${T("输出 ≤ 输入", "outputs ≤ inputs")} ${trueSum <= inp ? "✓" : "✗"}</div>`}
      <div class="demo-row"><span class="pill ${pass ? (overflowed ? "bad" : "ok") : "ok"}">${pass ? (overflowed ? T(`✗ 被当成有效交易接受：凭空造出 ${btc(trueSum - inp)}`, `✗ Accepted as valid: ${btc(trueSum - inp)} created from nothing`) : T("✓ 有效交易", "✓ valid transaction")) : T("✓ 被拒绝：没有钱能凭空产生", "✓ Rejected: no money from nothing")}</span></div>`;
  }
  $("#ov-a").addEventListener("input", run);
  $("#ov-in").addEventListener("input", run);
  $("#ov-hist").addEventListener("click", () => { $("#ov-a").value = "9223372036854277039"; run(); });
  $("#ov-small").addEventListener("click", () => { $("#ov-a").value = "20000000"; $("#ov-in").value = "50000000"; run(); });
  onSeg(root, "ov-rule", (v) => { rule = v; run(); });
  run();
}
