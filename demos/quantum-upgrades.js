// Main demo · quantum-upgrades — build an output under the Dec 2026 design and stress-test it.
// Leaves and their rules follow the Delving Bitcoin post "Design for a Bitcoin cryptography upgrade" (2026-12-07, edited 12-08):
// a P2MR-like Merkle tree of leaves; PQC leaves (SHRINCS, SHRINCS+P-521, SHRINCS+P-521+secp256k1) and ECC leaves
// (P-521, P-521+secp256k1); a "tripwire" soft fork could later disable ECC leaves. Logic and sizes: _quantum.js (tested).
// Sizes are this course's model (P-521 encoding is our estimate; the design fixes none yet).
import { esc } from "./_viz.js";
import { LEAVES, outputStatus, leafSpendVB, txVB, keyPathInputVB } from "./_quantum.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const NAME = { shrincs: "SHRINCS", shrincs_p521: "SHRINCS + P-521", shrincs_p521_secp: "SHRINCS + P-521 + secp256k1", p521: "P-521", p521_secp: "P-521 + secp256k1" };
  const WORLD = {
    crqc: T("出现了真正的量子计算机（所有椭圆曲线都破）", "A real quantum computer appears (every elliptic curve falls)"),
    weak256: T("假设：经典数学削弱了 256 位曲线（P-521 不受影响）", "Hypothetical: classical math weakens 256-bit curves (P-521 unaffected)"),
    shrincsBroken: T("你的钱包把 SHRINCS 的状态用重了（或 SHRINCS 被攻破）", "Your wallet reused SHRINCS state (or SHRINCS is broken)"),
    tripwire: T("“绊线”软分叉已触发：ECC 叶子被禁用", "The “tripwire” soft fork fired: ECC leaves disabled"),
  };
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🌳 ${T("搭一个新输出，再给它出难题", "Build a new output, then stress-test it")} <small>${T("按 2026 年 12 月的设计草稿", "per the December 2026 design draft")}</small></div>
    <div class="demo-grid">
      <div class="demo-block"><div class="demo-label">${T("① 你的输出里放哪些叶子？", "① Which leaves go in your output?")}</div>
        ${Object.keys(LEAVES).map((k) => `<label class="demo-check" style="display:block"><input type="checkbox" data-leaf="${k}"${k === "shrincs" || k === "p521" ? " checked" : ""}> ${NAME[k]} <small class="tag ${LEAVES[k].kind === "pqc" ? "ok" : "hl"}">${LEAVES[k].kind === "pqc" ? T("PQC 叶子", "PQC leaf") : T("ECC 叶子", "ECC leaf")}</small></label>`).join("")}</div>
      <div class="demo-block"><div class="demo-label">${T("② 世界发生了什么？", "② What happened to the world?")}</div>
        ${Object.keys(WORLD).map((k) => `<label class="demo-check" style="display:block"><input type="checkbox" data-w="${k}"> ${esc(WORLD[k])}</label>`).join("")}</div>
    </div>
    <div id="qu-verdict"></div>
    <div id="qu-table"></div>
    <div id="qu-alice"></div>
    <p class="demo-tip">${T("勾上“真正的量子计算机”：只留 P-521 叶子的输出会被偷。再勾“绊线”：P-521 叶子被关掉，币靠 SHRINCS 叶子保住——这就是设计要求每个钱包都带一条 SHRINCS 路径的原因。再试“状态用重了”：混合叶子仍然安全，因为小偷得同时伪造两种签名。", "Tick “a real quantum computer”: an output with only a P-521 leaf can be stolen. Now tick “tripwire”: the P-521 leaf is switched off and the coin survives on its SHRINCS leaf — which is why the design requires every wallet to include a SHRINCS path. Then try “reused state”: the hybrid leaf stays safe, because a thief would have to forge both signatures.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  function draw() {
    const leaves = [...root.querySelectorAll("input[data-leaf]")].filter((c) => c.checked).map((c) => c.dataset.leaf);
    const world = {}; root.querySelectorAll("input[data-w]").forEach((c) => { world[c.dataset.w] = c.checked; });
    if (!leaves.length) { $("#qu-verdict").innerHTML = `<div class="demo-log warn">${T("至少选一片叶子。", "Pick at least one leaf.")}</div>`; $("#qu-table").innerHTML = ""; $("#qu-alice").innerHTML = ""; return; }
    const st = outputStatus(leaves, world);
    const hasPQC = leaves.some((k) => LEAVES[k].kind === "pqc");
    const v = st.stealable ? `<span class="tag bad">${T("可被偷走", "can be stolen")}</span>` : st.ownerCanSpend ? `<span class="tag ok">${T("安全，主人能花", "safe, owner can spend")}</span>` : `<span class="tag hl">${T("没人能花（卡住了）", "nobody can spend it (stuck)")}</span>`;
    $("#qu-verdict").innerHTML = `<div class="stat-row">
      <div class="stat"><div class="k">${T("这个输出", "This output")}</div><div class="v">${v}</div><div class="s">${T("小偷只要找到一片可伪造且没被禁用的叶子", "a thief needs one enabled leaf it can forge")}</div></div>
      <div class="stat"><div class="k">${T("SHRINCS 路径", "SHRINCS path")}</div><div class="v ${hasPQC ? "pos" : "neg"}">${hasPQC ? T("有", "present") : T("没有", "missing")}</div><div class="s">${T("设计要求每个钱包都提供", "the design requires one in every wallet")}</div></div>
    </div>${hasPQC ? "" : `<div class="demo-log warn">${T("没有 PQC 叶子：一旦“绊线”触发，这些币就再也动不了。设计草稿因此要求钱包必须带一条 SHRINCS 花费路径。", "No PQC leaf: once the tripwire fires, these coins can never move again. That is why the draft requires wallets to include a SHRINCS spending path.")}</div>`}`;
    $("#qu-table").innerHTML = `<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:13px">
      <tr><th style="text-align:left">${T("叶子", "Leaf")}</th><th style="text-align:left">${T("启用？", "Enabled?")}</th><th style="text-align:left">${T("小偷能伪造？", "Thief can forge?")}</th><th style="text-align:left">${T("花费大小（有状态 / 无状态）", "Spend size (stateful / stateless)")}</th></tr>
      ${st.leaves.map((s) => {
        const hasS = LEAVES[s.leaf].parts.includes("shrincs");
        const a = leafSpendVB(s.leaf, { stateful: true }), b = leafSpendVB(s.leaf, { stateful: false });
        return `<tr><td>${NAME[s.leaf]}</td><td>${s.enabled ? `<span class="tag ok">${T("是", "yes")}</span>` : `<span class="tag hl">${T("被绊线禁用", "disabled by tripwire")}</span>`}</td><td>${s.forgeable ? `<span class="tag bad">${T("能", "yes")}</span>` : `<span class="tag ok">${T("不能", "no")}</span>`}</td><td>${a.toFixed(1)} vB${hasS ? ` / ${b.toFixed(1)} vB` : ""}</td></tr>`;
      }).join("")}
    </table></div>`;
    const best = Math.min(...leaves.filter((k) => !st.leaves.find((s) => s.leaf === k && !s.enabled)).map((k) => leafSpendVB(k)).concat([Infinity]));
    if (best === Infinity) { $("#qu-alice").innerHTML = ""; return; }
    const today = 209, now = Math.round(txVB(best, 2, 2));
    $("#qu-alice").innerHTML = `<div class="demo-meta">${T(`Alice 付给 Bob 的交易（2 入 2 出）今天是 ${today} vB、手续费 1,045 聪（5 sat/vB）。如果两个输入都走最小的可用叶子（约 ${best.toFixed(1)} vB/输入），整笔约 ${now} vB，手续费约 ${(now * 5).toLocaleString("en-US")} 聪。Taproot 密钥路径输入只有 ${keyPathInputVB()} vB。`, `Alice's payment to Bob (2 inputs, 2 outputs) is ${today} vB today, a 1,045-sat fee at 5 sat/vB. If both inputs spent through the smallest enabled leaf (about ${best.toFixed(1)} vB per input), the whole transaction would be about ${now} vB and the fee about ${(now * 5).toLocaleString("en-US")} sats. A Taproot key-path input is only ${keyPathInputVB()} vB.`)}</div>`;
  }
  root.querySelectorAll("input[type=checkbox]").forEach((c) => c.addEventListener("change", draw));
  draw();
}
