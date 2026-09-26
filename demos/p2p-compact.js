// Inline demo · p2p-compact — BIP152 compact blocks: bytes on the wire and round trips.
// A compact block = 80-byte header + 8-byte nonce + a count + 6-byte short ID per transaction + the prefilled coinbase.
// Transactions the receiver is missing cost one extra round trip (getblocktxn → blocktxn).
import { slider, tex, typeset, fmt, texNum } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">📦 ${T("致密区块能省多少？", "What do compact blocks save?")} <small>BIP152</small></div>
    <div class="demo-grid">
      <div class="demo-block">${slider("pc-n", T("区块里的交易数 n", "Transactions in the block n"), 500, 5000, 100, 3000)}</div>
      <div class="demo-block">${slider("pc-s", T("平均交易大小（字节）", "Average transaction size (bytes)"), 250, 800, 10, 530)}</div>
      <div class="demo-block">${slider("pc-hit", T("接收方交易池里已有的比例", "Share already in the receiver's mempool"), 80, 100, 0.5, 99.5)}</div>
      <div class="demo-block">${slider("pc-m", T("接收方交易池的交易数 m", "Transactions in the receiver's mempool m"), 5000, 300000, 5000, 50000)}</div>
    </div>
    <div id="pc-bars"></div>
    <div id="pc-f"></div>
    <div class="stat-row" id="pc-s"></div>
    <p class="demo-tip">${T("把“已有的比例”拉到 100%：高带宽模式下只要半个往返，区块就到了。降到 95%，缺的交易要多跑一个往返去补——所以交易池和别人越一致，出块传播越快。", "Push the “already in the mempool” share to 100%: in high-bandwidth mode the block arrives in half a round trip. Drop it to 95% and the missing transactions cost an extra round trip — the more your mempool matches everyone else's, the faster blocks travel.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  function run() {
    const n = +$("#pc-n").value, s = +$("#pc-s").value, hit = +$("#pc-hit").value / 100, m = +$("#pc-m").value;
    $("#pc-n-v").textContent = n.toLocaleString("en-US");
    $("#pc-s-v").textContent = s;
    $("#pc-hit-v").textContent = (hit * 100).toFixed(1) + "%";
    $("#pc-m-v").textContent = m.toLocaleString("en-US");
    const full = 80 + 3 + n * s;
    const compact = 80 + 8 + 3 + 6 * (n - 1) + 250;          // coinbase is sent in full ("prefilled")
    const missing = Math.round((n - 1) * (1 - hit));
    const extra = missing ? 32 + 3 + missing * 3 + (32 + 3 + missing * s) : 0; // getblocktxn (indexes) + blocktxn (the txs)
    const total = compact + extra;
    const pColl = (n * m) / 2 ** 48;
    const w = (b) => Math.max(0.6, (b / full) * 100).toFixed(2);
    $("#pc-bars").innerHTML = `
      <div class="demo-label">${T("完整区块", "Full block")} · ${fmt(full / 1000)} kB</div>
      <div style="height:14px;border-radius:6px;background:var(--blue-soft);border:1px solid var(--blue);width:100%"></div>
      <div class="demo-label" style="margin-top:8px">${T("致密区块 + 补发缺失交易", "Compact block + missing transactions")} · ${fmt(total / 1000)} kB</div>
      <div style="display:flex;gap:2px;height:14px">
        <div style="width:${w(compact)}%;background:var(--orange);border-radius:4px"></div>
        ${extra ? `<div style="width:${w(extra)}%;background:var(--red);border-radius:4px"></div>` : ""}
      </div>`;
    $("#pc-f").innerHTML = tex(`B_{\\text{cmpct}} \\approx 80 + 8 + 6n + B_{\\text{coinbase}} = 88 + 6 \\times ${n} + 250 \\approx ${fmt(compact / 1000)}\\ \\text{kB}`, true)
      + tex(`P_{\\text{collision}} \\approx \\frac{n \\cdot m}{2^{48}} = \\frac{${n} \\times ${m}}{2.81 \\times 10^{14}} \\approx ${texNum(pColl)}`, true);
    typeset($("#pc-f"));
    const rtt = missing ? 1.5 : 0.5;
    $("#pc-s").innerHTML = `
      <div class="stat"><div class="k">${T("节省的字节", "Bytes saved")}</div><div class="v pos">${((1 - total / full) * 100).toFixed(1)}%</div></div>
      <div class="stat"><div class="k">${T("缺失、需补发的交易", "Missing transactions to fetch")}</div><div class="v ${missing ? "neg" : "pos"}">${missing}</div></div>
      <div class="stat"><div class="k">${T("高带宽模式下的往返次数", "Round trips (high-bandwidth mode)")}</div><div class="v acc">${rtt}</div><div class="s">${missing ? T("多一次 getblocktxn / blocktxn", "one extra getblocktxn / blocktxn") : T("推送即到", "pushed, done")}</div></div>
      <div class="stat"><div class="k">${T("短 ID 撞车的概率", "Chance of a short-ID clash")}</div><div class="v">${pColl < 1e-3 ? pColl.toExponential(1) : pColl.toFixed(4)}</div><div class="s">${T("撞了就退回完整传输", "on a clash, fall back to a full fetch")}</div></div>`;
  }
  ["#pc-n", "#pc-s", "#pc-hit", "#pc-m"].forEach((s) => $(s).addEventListener("input", run));
  run();
}
