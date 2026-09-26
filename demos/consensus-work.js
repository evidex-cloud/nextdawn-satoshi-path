// Inline demo · consensus-work — "most work", not "most blocks".
// work(b) = 2^256 / (T_b + 1) ≈ D_b × 2^256/(T_max+1) = D_b × 4,295,032,833 (exactly 4,295,032,833 at difficulty 1).
// Compare two branches by block count and by accumulated work.
import { MAX_TARGET } from "./_btc.js";
import { seg, onSeg, tex, typeset, fmt } from "./_viz.js";

const W1 = Number((1n << 256n) / (MAX_TARGET + 1n)); // work of one difficulty-1 block = 4,295,032,833
const PRESETS = {
  fork: [3, 1.3276e14, 2, 1.3276e14],
  boundary: [2, 1.2837e14, 2, 1.3276e14],
  fake: [1000, 1, 1, 1.3276e14],
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const inp = (id, v) => `<input class="demo-inp mono" id="${id}" value="${v}" inputmode="decimal">`;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">⚖️ ${T("比长度，还是比工作量？", "Longest, or most work?")}</div>
    <div class="demo-block">${seg("cw-pre", [["fork", T("普通分叉：3 块 vs 2 块", "Ordinary fork: 3 vs 2 blocks")], ["boundary", T("难度调整边界：一样长", "Retarget boundary: equal length")], ["fake", T("1,000 个简单块 vs 1 个真块", "1,000 easy blocks vs 1 real block")]], "fork")}</div>
    <div class="demo-grid">
      <div class="demo-block"><div class="demo-label">${T("分支 A：块数 / 每块难度", "Branch A: blocks / difficulty per block")}</div>${inp("cw-na", 3)}${inp("cw-da", "1.3276e14")}</div>
      <div class="demo-block"><div class="demo-label">${T("分支 B：块数 / 每块难度", "Branch B: blocks / difficulty per block")}</div>${inp("cw-nb", 2)}${inp("cw-db", "1.3276e14")}</div>
    </div>
    <div class="stat-row" id="cw-stats"></div>
    <div id="cw-f"></div>
    <div class="demo-meta" id="cw-msg"></div>
    <p class="demo-tip">${T("选“1,000 个简单块 vs 1 个真块”：按块数，A 以 1000:1 大胜；按工作量，A 还不到 B 的百亿分之一。节点比的是工作量，所以靠堆一大串低难度块来“变长”没有用。", "Pick “1,000 easy blocks vs 1 real block”: by count, A wins 1000 to 1; by work, A is less than a ten-billionth of B. Nodes compare work, so padding a chain with lots of low-difficulty blocks gets nowhere.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const num = (id, lo) => { const v = Number(String($(id).value).replace(/,/g, "")); return isFinite(v) && v >= lo ? v : lo; };

  function run() {
    const na = Math.floor(num("#cw-na", 1)), nb = Math.floor(num("#cw-nb", 1)), da = num("#cw-da", 1), db = num("#cw-db", 1);
    const wa = na * da * W1, wb = nb * db * W1;
    const byLen = na === nb ? T("平手", "tie") : na > nb ? "A" : "B", byWork = wa === wb ? T("平手（先收到谁跟谁）", "tie (first seen wins)") : wa > wb ? "A" : "B";
    $("#cw-stats").innerHTML = `
      <div class="stat"><div class="k">${T("A 的累计工作量", "A's accumulated work")}</div><div class="v">${fmt(wa)}</div><div class="s">${T("次哈希（期望）", "hashes (expected)")}</div></div>
      <div class="stat"><div class="k">${T("B 的累计工作量", "B's accumulated work")}</div><div class="v">${fmt(wb)}</div><div class="s">${T("次哈希（期望）", "hashes (expected)")}</div></div>
      <div class="stat"><div class="k">${T("按块数，赢家是", "Winner by block count")}</div><div class="v">${byLen}</div></div>
      <div class="stat"><div class="k">${T("按工作量，赢家是（节点真正的规则）", "Winner by work (the real rule)")}</div><div class="v acc">${byWork}</div></div>`;
    $("#cw-f").innerHTML = tex(`\\text{chainwork} = \\sum_b \\frac{2^{256}}{T_b + 1} \\approx \\sum_b D_b \\times 4{,}295{,}032{,}833`, true);
    const lenTie = na === nb, workTie = wa === wb;
    $("#cw-msg").textContent = lenTie && !workTie
      ? T("块数一样，工作量却不同：只数块数根本分不出胜负，节点跟随工作量更大的一支。难度调整边界上的分叉就可能出现这种情况。", "Same number of blocks, different work: counting blocks can't even pick a winner, and nodes follow the heavier branch. A fork right at a retarget boundary can look like this.")
      : !lenTie && !workTie && byLen !== byWork
        ? T("两种比法给出了不同答案。比特币节点按工作量选链，所以跟随工作量更大的一支。", "The two methods disagree. Bitcoin nodes choose by work, so they follow the branch with more work.")
        : T("这一次两种比法结论一致：同一个难度窗口里的普通分叉，块数多就等于工作量多。", "Here both methods agree: within one difficulty window, more blocks simply means more work.");
    typeset($("#cw-f"));
  }
  onSeg(root, "cw-pre", (v) => { const [a, b, c, d] = PRESETS[v]; $("#cw-na").value = a; $("#cw-da").value = b; $("#cw-nb").value = c; $("#cw-db").value = d; run(); });
  ["#cw-na", "#cw-da", "#cw-nb", "#cw-db"].forEach((s) => $(s).addEventListener("input", run));
  run();
}
