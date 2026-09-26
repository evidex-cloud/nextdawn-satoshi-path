// Inline demo · privacy-tools-coinjoin — how big is Alice's anonymity set in one equal-output CoinJoin, really?
// N inputs → N equal outputs in shuffled order. Eve removes (a) outputs Eve owns (Sybil coins) and
// (b) outputs of careless participants who later co-spend their mixed coin with their change. What is left is
// Alice's anonymity set S; Eve's uncertainty is H = log2 |S| bits.
import { rng } from "./_btc.js";
import { slider, tex, typeset } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🌀 ${T("CoinJoin 的匿名集到底有多大", "How big is a CoinJoin's anonymity set, really?")}</div>
    <div class="demo-grid">
      <div class="demo-block">${slider("cj-n", T("参与人数 N（等额输出个数）", "Participants N (equal outputs)"), 2, 50, 1, 20)}</div>
      <div class="demo-block">${slider("cj-care", T("事后把混币和找零一起花的人（粗心者）", "Participants who later co-spend mixed coin + change (careless)"), 0, 60, 5, 20)}</div>
      <div class="demo-block">${slider("cj-sy", T("其中 Eve 自己控制的输入（女巫）", "Inputs secretly controlled by Eve (Sybil)"), 0, 20, 1, 3)}</div>
      <div class="demo-block">
        <label class="demo-check"><input type="checkbox" id="cj-alice"> ${T("Alice 自己也把混币和找零合在一起花了", "Alice also co-spends the mixed coin with the change")}</label>
        <div class="demo-btns"><button class="demo-btn" id="cj-new">🎲 ${T("换一轮随机排列", "Shuffle a new round")}</button></div>
      </div>
    </div>
    <div id="cj-svg"></div>
    <div id="cj-math"></div>
    <div class="stat-row" id="cj-stats"></div>
    <p class="demo-tip">${T("把 N 拉到 50、粗心者和女巫都调到 0：匿名集是 50，约 5.6 bit。再把粗心者调到 40%：每个被连上的输出都从候选名单里删掉，Alice 的匿名集跟着缩水。最后勾上“Alice 自己也合并了”——匿名集直接变成 1。决定匿名集的是其他人的行为，还有你自己的。", "Set N to 50 with no careless users and no Sybils: the set is 50, about 5.6 bits. Raise the careless share to 40%: every output that gets linked is crossed off the list and Alice's set shrinks. Finally tick “Alice co-spends too” — the set collapses to 1. The anonymity set depends on everyone else's behavior, and on yours.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let seed = 11;

  function run() {
    const N = +$("#cj-n").value, carePct = +$("#cj-care").value;
    const sy = Math.min(+$("#cj-sy").value, N - 1), aliceCareless = $("#cj-alice").checked;
    $("#cj-n-v").textContent = N; $("#cj-care-v").textContent = carePct + "%"; $("#cj-sy-v").textContent = sy;
    const r = rng(seed);
    // participant 0 = Alice; pick Sybils and careless users among the others
    const others = Array.from({ length: N - 1 }, (_, i) => i + 1);
    for (let i = others.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [others[i], others[j]] = [others[j], others[i]]; }
    const role = new Array(N).fill("honest"); role[0] = "alice";
    others.slice(0, sy).forEach((i) => (role[i] = "sybil"));
    const nCare = Math.round(((N - 1 - sy) * carePct) / 100);
    others.slice(sy, sy + nCare).forEach((i) => (role[i] = "careless"));
    // coordinator shuffles outputs: input i → output perm[i]
    const perm = Array.from({ length: N }, (_, i) => i);
    for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
    const known = (i) => role[i] === "sybil" || role[i] === "careless" || (i === 0 && aliceCareless);
    const S = aliceCareless ? 1 : role.filter((x, i) => !known(i)).length;
    const H = Math.log2(S);

    const W = 640, H0 = 190, x = (i) => 20 + (N === 1 ? 0 : (i * (W - 40)) / (N - 1)), rad = N > 30 ? 4 : 6;
    const cls = (i) => (i === 0 ? "fx-fill-orange" : role[i] === "sybil" ? "fx-fill-red" : role[i] === "careless" ? "fx-fill-blue" : "fx-fill-muted");
    let g = `<text x="10" y="22" class="fx-t-sm">${T("输入（每人一枚）", "inputs (one per person)")}</text><text x="10" y="182" class="fx-t-sm">${T("等额输出（顺序被打乱）", "equal outputs (shuffled)")}</text>`;
    for (let i = 0; i < N; i++) if (known(i)) g += `<line x1="${x(i)}" y1="48" x2="${x(perm[i])}" y2="142" class="${i === 0 ? "fx-line-hl" : "fx-line-bad"}"/>`;
    if (!aliceCareless) for (let i = 0; i < N; i++) if (!known(i)) g += `<line x1="${x(0)}" y1="48" x2="${x(perm[i])}" y2="142" class="fx-line fx-dash" opacity="0.35"/>`;
    for (let i = 0; i < N; i++) g += `<circle cx="${x(i)}" cy="42" r="${rad}" class="${cls(i)}"/>`;
    for (let i = 0; i < N; i++) g += `<circle cx="${x(perm[i])}" cy="148" r="${rad}" class="${cls(i)}"/>`;
    $("#cj-svg").innerHTML = `<figure style="margin:8px 0"><svg viewBox="0 0 ${W} ${H0}" role="img" aria-label="CoinJoin">${g}</svg>
      <figcaption>${T("橙：Alice　红：Eve 自己的币　蓝：粗心者（事后被连上）　灰：诚实且谨慎的参与者。虚线 = Eve 眼中 Alice 可能对应的输出。", "Orange: Alice · red: Eve's own coins · blue: careless users (linked later) · grey: honest, careful users. Dashed = outputs Eve still thinks could be Alice's.")}</figcaption></figure>`;
    $("#cj-math").innerHTML = tex(`|S| = N - s - c = ${N} - ${sy} - ${nCare} ${aliceCareless ? "\\;\\to\\; 1" : `= ${S}`},\\qquad H = \\log_2 |S| = ${H.toFixed(2)}\\ \\text{bit}`, true);
    typeset($("#cj-math"));
    $("#cj-stats").innerHTML = `
      <div class="stat"><div class="k">${T("名义匿名集（等额输出数）", "Nominal set (equal outputs)")}</div><div class="v">${N}</div></div>
      <div class="stat"><div class="k">${T("Alice 的真实匿名集", "Alice's real set")}</div><div class="v ${S <= 2 ? "neg" : "pos"}">${S}</div><div class="s">${H.toFixed(2)} bit</div></div>
      <div class="stat"><div class="k">${T("Eve 一猜即中的概率", "Eve's chance with one guess")}</div><div class="v acc">${((1 / S) * 100).toFixed(S > 20 ? 1 : 0)}%</div></div>`;
  }
  ["#cj-n", "#cj-care", "#cj-sy", "#cj-alice"].forEach((s) => $(s).addEventListener("input", run));
  $("#cj-alice").addEventListener("change", run);
  $("#cj-new").addEventListener("click", () => { seed = (seed * 7919 + 13) % 100003; run(); });
  run();
}
