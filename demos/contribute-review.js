// Inline demo · contribute-review — review four pull requests that touch GetBlockSubsidy.
// Each patch is modelled faithfully in JS (including C++'s x86-64 shift behaviour and floating-point rounding);
// "Run the tests" compares it against the real rule (_btc.js subsidy(), identical to Core) at halving boundaries
// and sums the whole issuance schedule, exactly like a unit test would.
import * as B from "./_btc.js";
import { seg, onSeg, esc } from "./_viz.js";

const COIN = 100000000n;
const core = (h) => { const hv = Math.floor(h / 210000); return hv >= 64 ? 0n : (50n * COIN) >> BigInt(hv); };
const PATCHES = {
  refactor: {
    zh: "重构：给变量改个更清楚的名字", en: "Refactor: clearer variable names",
    diff: ["-    int halvings = nHeight / consensusParams.nSubsidyHalvingInterval;", "+    const int halving_count = nHeight / consensusParams.nSubsidyHalvingInterval;", "-    if (halvings >= 64)", "+    if (halving_count >= 64)", "-    nSubsidy >>= halvings;", "+    nSubsidy >>= halving_count;"],
    f: core,
  },
  noguard: {
    zh: "“简化”：删掉看似多余的 >= 64 判断", en: "“Simplify”: drop the seemingly redundant >= 64 check",
    diff: ["-    // Force block reward to zero when right shift is un­defined.", "-    if (halvings >= 64)", "-        return 0;"],
    // C++: shifting int64 by >= 64 is undefined; on x86-64 the count is taken mod 64
    f: (h) => { const hv = Math.floor(h / 210000); return (50n * COIN) >> BigInt(hv & 63); },
  },
  float: {
    zh: "“更易读”：用浮点除法代替右移", en: "“Readability”: use floating-point division instead of a shift",
    diff: ["-    CAmount nSubsidy = 50 * COIN;", "-    nSubsidy >>= halvings;", "+    CAmount nSubsidy = std::llround(50 * COIN / std::pow(2.0, halvings));"],
    f: (h) => { const hv = Math.floor(h / 210000); return hv >= 64 ? 0n : BigInt(Math.round(5e9 / 2 ** hv)); },
  },
  offbyone: {
    zh: "“修正”：高度从 1 开始数", en: "“Fix”: count heights from 1",
    diff: ["-    int halvings = nHeight / consensusParams.nSubsidyHalvingInterval;", "+    int halvings = (nHeight + 1) / consensusParams.nSubsidyHalvingInterval;"],
    f: (h) => core(h + 1),
  },
};
const HEIGHTS = [0, 209999, 210000, 839999, 840000, 1050000, 2100000, 6930000, 13439999, 13440000];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const nf = (n) => BigInt(n).toLocaleString("en-US");
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧐 ${T("你来评审：四个修改 GetBlockSubsidy 的 PR", "You review: four PRs that touch GetBlockSubsidy")}</div>
    <div class="demo-block">${seg("rv-p", Object.entries(PATCHES).map(([k, p]) => [k, T(p.zh, p.en)]), "refactor")}</div>
    <pre class="demo-out demo-out-sm" id="rv-diff" style="white-space:pre;overflow-x:auto"></pre>
    <div class="demo-btns">
      <button class="demo-btn" id="rv-ack">👍 ACK</button>
      <button class="demo-btn" id="rv-nack">👎 NACK</button>
      <button class="demo-btn" id="rv-run">🧪 ${T("运行测试", "Run the tests")}</button>
      <span class="demo-meta" id="rv-guess"></span>
    </div>
    <div id="rv-out"></div>
    <p class="demo-tip">${T("先读 diff、给出你的 ACK 或 NACK，再运行测试。四个 PR 里只有一个应该合并；其余三个都会改变发行曲线，而改变发行曲线就是分叉。", "Read the diff and give your ACK or NACK before running the tests. Only one of the four PRs should be merged; the other three all change the issuance curve — and changing the issuance curve is a fork.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let cur = "refactor", guess = null;

  function show() {
    const p = PATCHES[cur];
    $("#rv-diff").textContent = `--- a/src/validation.cpp\n+++ b/src/validation.cpp\n@@ GetBlockSubsidy @@\n${p.diff.join("\n")}`;
    $("#rv-out").innerHTML = "";
    guess = null; $("#rv-guess").textContent = T("你的结论：尚未给出", "Your verdict: not given yet");
  }
  function supply(f) {
    let s = 0n;
    for (let e = 0; e < 70; e++) { const a = e * 210000; s += f(a) + 209998n * f(a + 1) + f(a + 209999); }
    return s;
  }
  function run() {
    const p = PATCHES[cur];
    const rows = HEIGHTS.map((h) => { const want = BigInt(B.subsidy(h)), got = p.f(h); return { h, want, got, ok: want === got }; });
    const sGot = supply(p.f), sWant = B.MAX_SUPPLY_SATS, supOk = sGot === sWant && supply(core) === sWant;
    const pass = rows.every((r) => r.ok) && supOk;
    const why = {
      refactor: T("行为完全不变：所有边界值和总供应量都与原函数一致。这类 PR 的评审重点是“确实没有改变行为”。", "Behavior is unchanged: every boundary value and the total supply match the original. Reviewing such a PR is about confirming that it truly changes nothing."),
      noguard: T("第 13,440,000 块（第 64 次减半）起，移位位数在 x86-64 上被取模 64，50 BTC 的补贴重新出现，而且每 64 个时代循环一次，总量无限增长。", "From block 13,440,000 (the 64th halving) the shift count wraps modulo 64 on x86-64, the 50 BTC subsidy returns, and it cycles every 64 eras, so supply grows without bound."),
      float: T("右移是向下取整，llround 是四舍五入：从第 10 个时代起，凡是余数不小于一半的时代都多出 1 聪（共 11 个时代，包括第 33 个时代：0.58 聪被舍入成 1 聪）。讽刺的是，总量恰好变成整整 2100 万 BTC，但它变了，这就是一次硬分叉。", "A right shift rounds down; llround rounds to nearest. Starting in the 10th era, every era whose remainder is at least one half gains 1 sat (11 eras in all, including the 33rd, where 0.58 sat becomes 1 sat). Ironically, the total becomes exactly 21 million BTC — but it changed, and that makes it a hard fork."),
      offbyone: T("每个减半提前 1 块发生，第 209,999 块只剩 25 BTC。总量少了整整 50 BTC，而且新旧节点会在第 209,999 块这种边界上分道扬镳。", "Every halving happens one block early, so block 209,999 gets only 25 BTC. Total supply drops by exactly 50 BTC, and old and new nodes would part ways at boundaries like block 209,999."),
    }[cur];
    const verdictOk = guess ? (guess === "ack") === pass : null;
    $("#rv-out").innerHTML = `<div class="kv">${rows.map((r) => `<span class="k">h = ${nf(r.h)}</span><span class="v${r.ok ? "" : " hl"}">${T("期望", "want")} ${nf(r.want)} · ${T("得到", "got")} ${nf(r.got)} ${r.ok ? "✓" : "✗"}</span>`).join("")}
      <span class="k">${T("70 个时代的总发行", "Total issuance over 70 eras")}</span><span class="v${supOk ? "" : " hl"}">${T("期望", "want")} ${nf(sWant)} · ${T("得到", "got")} ${nf(sGot)} ${supOk ? "✓" : "✗"}</span></div>
      <div class="demo-log"><div class="${pass ? "ok" : "bad"}">${pass ? T("✓ 全部测试通过 → 可以 ACK", "✓ All tests pass → ACK is reasonable") : T("✗ 测试失败 → 应该 NACK", "✗ Tests fail → this deserves a NACK")}</div>
      ${verdictOk === null ? "" : `<div class="${verdictOk ? "ok" : "warn"}">${verdictOk ? T("你的评审结论正确。", "Your review verdict was right.") : T("你的评审结论与测试不符。再读一遍 diff。", "Your verdict disagrees with the tests. Read the diff again.")}</div>`}
      <div>${esc(why)}</div></div>`;
  }
  onSeg(root, "rv-p", (v) => { cur = v; show(); });
  $("#rv-ack").addEventListener("click", () => { guess = "ack"; $("#rv-guess").textContent = T("你的结论：ACK", "Your verdict: ACK"); });
  $("#rv-nack").addEventListener("click", () => { guess = "nack"; $("#rv-guess").textContent = T("你的结论：NACK", "Your verdict: NACK"); });
  $("#rv-run").addEventListener("click", run);
  show();
}
