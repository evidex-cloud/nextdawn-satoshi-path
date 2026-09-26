// Inline demo · mining-pools-shares — a tiny pool with real SHA256d hashing.
// Three members hash in a 5 : 3 : 2 ratio. A hash with ≥ ks leading zero bits is a share; with ≥ kb bits it is also
// a "block". Shares track hashrate smoothly; blocks are lumpy; pay is split by shares.
import { hash256, utf8 } from "./_btc.js";
import { slider, fmt, pct } from "./_viz.js";

const lz = (b) => { let n = 0; for (const x of b) { if (x === 0) { n += 8; continue; } n += Math.clz32(x) - 24; break; } return n; };
const MEMBERS = [
  { name: "Carol", w: 5, color: "var(--blue)" },
  { name: "Dave", w: 3, color: "var(--teal)" },
  { name: "Alice", w: 2, color: "var(--purple)" },
];
const PATTERN = [0, 0, 0, 0, 0, 1, 1, 1, 2, 2]; // who hashes the i-th attempt (5:3:2)
const TOTAL = 40000;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">⛏️ ${T("迷你矿池：真算 SHA256d，数份额、分奖励", "A tiny pool: real SHA256d, count shares, split the reward")} <small>${T("Carol : Dave : Alice 的算力 = 5 : 3 : 2", "hashrate Carol : Dave : Alice = 5 : 3 : 2")}</small></div>
    <div class="demo-grid">
      <div class="demo-block">${slider("ps-ks", T("份额目标：至少几个前导零比特", "Share target: leading zero bits required"), 4, 10, 1, 8)}</div>
      <div class="demo-block">${slider("ps-kb", T("“区块”目标：至少几个前导零比特", "“Block” target: leading zero bits required"), 11, 16, 1, 14)}</div>
    </div>
    <div class="demo-btns">
      <button class="demo-btn" id="ps-go">▶ ${T(`真算 ${TOTAL.toLocaleString()} 次 SHA256d`, `Compute ${TOTAL.toLocaleString()} real SHA256d hashes`)}</button>
      <span class="demo-meta" id="ps-status"></span>
    </div>
    <div class="demo-meta">${T("每个小格是一个份额（颜色 = 谁交的），橙框的是同时打过“区块”目标的份额：", "Each cell is one share (colour = who submitted it); cells with an orange outline also beat the “block” target:")}
      ${MEMBERS.map((m) => `<span style="display:inline-flex;align-items:center;gap:4px;margin-left:8px"><i style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${m.color}"></i>${m.name}</span>`).join("")}</div>
    <div class="var-strip" id="ps-strip"></div>
    <div id="ps-table"></div>
    <p class="demo-tip">${T("看两列的对比：份额数几乎精确地按 5 : 3 : 2 分布，而“谁挖到了区块”完全看运气，可能全落在 Alice 身上，也可能一个都没有。矿池按份额分钱，所以每个人的收入跟着算力走，而不是跟着运气走。把份额目标调低到 4 个零比特，份额更多、比例更准；调高到 10，份额稀少，比例就开始抖。", "Compare the two columns: share counts split almost exactly 5 : 3 : 2, while who found a block is pure luck (maybe all Alice, maybe nobody). The pool pays by shares, so each member's income follows hashrate, not luck. Lower the share target to 4 zero bits and shares become plentiful and the split precise; raise it to 10 and the split starts to wobble.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let res = null;

  const labels = () => { $("#ps-ks-v").textContent = `${$("#ps-ks").value} (${T("约每", "≈ 1 in")} ${fmt(2 ** +$("#ps-ks").value)}${T(" 次一个", "")})`; $("#ps-kb-v").textContent = `${$("#ps-kb").value} (${T("约每", "≈ 1 in")} ${fmt(2 ** +$("#ps-kb").value)}${T(" 次一个", "")})`; };
  $("#ps-ks").addEventListener("input", () => { labels(); if (res) draw(); });
  $("#ps-kb").addEventListener("input", () => { labels(); if (res) draw(); });

  function draw() {
    const ks = +$("#ps-ks").value, kb = Math.max(+$("#ps-kb").value, ks);
    const hashes = [0, 0, 0], shares = [0, 0, 0], blocks = [0, 0, 0];
    let cells = "", nCells = 0;
    for (const { who, z } of res.log) {
      hashes[who]++;
      if (z >= ks) {
        shares[who]++;
        const isBlock = z >= kb;
        if (isBlock) blocks[who]++;
        if (nCells < 600) { cells += `<span class="var-cell" style="background:${MEMBERS[who].color};border-color:${isBlock ? "var(--orange)" : "transparent"}${isBlock ? ";outline:2px solid var(--orange)" : ""}"></span>`; nCells++; }
      }
    }
    const N = res.log.length, totS = shares.reduce((a, b) => a + b, 0), totB = blocks.reduce((a, b) => a + b, 0);
    const reward = totB * 3.125;
    $("#ps-strip").innerHTML = cells || `<span class="demo-meta">${T("还没有份额", "no shares yet")}</span>`;
    const rows = MEMBERS.map((m, i) => `<tr><td><b style="color:${m.color}">${m.name}</b></td><td>${pct(m.w / 10, 0)}</td><td>${hashes[i].toLocaleString()}</td><td>${shares[i]} <small>(${totS ? pct(shares[i] / totS, 1) : "–"})</small></td><td>${blocks[i]}</td><td>${totB ? `${(reward * shares[i] / totS).toFixed(3)} BTC` : "–"}</td></tr>`).join("");
    $("#ps-table").innerHTML = `<div class="table-wrap"><table>
      <tr><th>${T("成员", "Member")}</th><th>${T("算力占比", "Hashrate")}</th><th>${T("哈希次数", "Hashes")}</th><th>${T("份额（占比）", "Shares (split)")}</th><th>${T("挖到的“区块”", "“Blocks” found")}</th><th>${T("按份额分到的奖励", "Pay by shares")}</th></tr>${rows}</table></div>
      <div class="demo-meta">${T(`${N.toLocaleString()} 次哈希：份额 ${totS} 个（理论 ${fmt(N / 2 ** ks)}），“区块” ${totB} 个（理论 ${fmt(N / 2 ** kb)}）。`, `${N.toLocaleString()} hashes: ${totS} shares (theory ${fmt(N / 2 ** ks)}), ${totB} “blocks” (theory ${fmt(N / 2 ** kb)}).`)}
      ${totB ? T(`矿池收下 ${totB} × 3.125 = ${reward.toFixed(3)} BTC，按份额分给三人。`, `The pool collects ${totB} × 3.125 = ${reward.toFixed(3)} BTC and splits it by shares.`) : T("这一轮一个“区块”都没挖到：PPLNS 成员暂时拿不到钱，FPPS 矿池照样按份额付款。", "No “block” this time: PPLNS members get nothing yet, while an FPPS pool would still pay per share.")}</div>`;
  }

  $("#ps-go").addEventListener("click", async () => {
    const btn = $("#ps-go"); btn.disabled = true;
    const salt = Math.floor(Math.random() * 1e9);
    res = { log: [] };
    const t0 = performance.now();
    for (let chunk = 0; chunk < 8 && root.isConnected; chunk++) {
      for (let j = 0; j < TOTAL / 8; j++) {
        const i = res.log.length, who = PATTERN[i % 10];
        res.log.push({ who, z: lz(hash256(utf8(`pool job ${salt} · ${MEMBERS[who].name} · extranonce ${i >>> 12} · nonce ${i}`))) });
      }
      $("#ps-status").textContent = `${res.log.length.toLocaleString()}…`;
      draw();
      await new Promise((r) => setTimeout(r));
    }
    $("#ps-status").textContent = T(`完成，用时 ${((performance.now() - t0) / 1000).toFixed(2)} 秒`, `done in ${((performance.now() - t0) / 1000).toFixed(2)} s`);
    btn.disabled = false;
  });
  labels();
  $("#ps-table").innerHTML = `<div class="demo-meta">${T("点上面的按钮开始挖。", "Press the button to start hashing.")}</div>`;
}
