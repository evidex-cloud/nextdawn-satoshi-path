// Inline demo · rpc-maturity — why `generatetoaddress 101` shows a balance of 50, not 5050.
// Regtest: subsidy s(h) = ⌊50·10^8 / 2^⌊h/150⌋⌋ sat (halving every 150 blocks). Core's wallet treats a coinbase as
// spendable once it has ≥ 101 confirmations, i.e. heights 1 … N−100 after mining N blocks to your wallet.
import { slider, tex, typeset } from "./_viz.js";

const s = (h) => Math.floor(5000000000 / 2 ** Math.floor(h / 150));
const btc = (sats) => (sats / 1e8).toLocaleString("en-US", { maximumFractionDigits: 8 });

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">⏳ ${T("币基成熟期：挖了 N 块，能花多少？", "Coinbase maturity: mine N blocks, how much can you spend?")} <small>regtest</small></div>
    <div class="demo-block">${slider("rm-n", T("挖到你钱包的区块数 N", "Blocks mined to your wallet, N"), 1, 400, 1, 101)}</div>
    <div id="rm-strip"></div>
    <div id="rm-f"></div>
    <div class="stat-row" id="rm-stats"></div>
    <p class="demo-tip">${T("N = 100 时余额是 0；N = 101 时才第一次出现 50 BTC。把 N 拉过 150、300，看橙色块变矮：regtest 每 150 块减半一次，而不是主网的 210,000 块。", "At N = 100 the balance is 0; only at N = 101 do the first 50 BTC appear. Drag N past 150 and 300 and watch the bars get shorter: regtest halves every 150 blocks, not mainnet's 210,000.")}</p>
  </div>`;
  const $ = (q) => root.querySelector(q);
  $("#rm-n").addEventListener("input", run);

  function run() {
    const N = +$("#rm-n").value;
    $("#rm-n-v").textContent = N;
    let mature = 0, immature = 0;
    for (let h = 1; h <= N; h++) (h <= N - 100 ? (mature += s(h)) : (immature += s(h)));
    const W = 640, H = 120, x0 = 20, w = (W - 40) / 400;
    let g = "";
    for (let h = 1; h <= N; h++) {
      const bh = (s(h) / 5e9) * 70;
      g += `<rect x="${(x0 + (h - 1) * w).toFixed(2)}" y="${(84 - bh).toFixed(1)}" width="${Math.max(w - 0.3, 0.6).toFixed(2)}" height="${bh.toFixed(1)}" class="${h <= N - 100 ? "fx-fill-green" : "fx-fill-orange"}"/>`;
    }
    for (const hv of [150, 300]) g += `<line x1="${x0 + (hv - 1) * w}" y1="8" x2="${x0 + (hv - 1) * w}" y2="90" class="fx-line fx-dash"/><text x="${x0 + (hv - 1) * w + 4}" y="18" class="fx-t-sm">${T("减半", "halving")} @${hv}</text>`;
    g += `<line x1="${x0}" y1="86" x2="${W - 20}" y2="86" class="fx-axis"/><text x="${x0}" y="104" class="fx-t-sm">h = 1</text><text x="${W - 20}" y="104" text-anchor="end" class="fx-t-sm">400</text>`;
    g += `<rect x="${x0}" y="110" width="10" height="8" class="fx-fill-green"/><text x="${x0 + 14}" y="118" class="fx-t-sm">${T("已成熟（≥ 101 个确认）", "mature (≥ 101 confirmations)")}</text><rect x="${x0 + 250}" y="110" width="10" height="8" class="fx-fill-orange"/><text x="${x0 + 264}" y="118" class="fx-t-sm">${T("未成熟", "immature")}</text>`;
    $("#rm-strip").innerHTML = `<svg viewBox="0 0 ${W} ${H + 4}" role="img" aria-label="coinbase maturity strip" style="width:100%">${g}</svg>`;
    const top = N - 100;
    $("#rm-f").innerHTML = tex(top >= 1 ? `B_{\\text{mature}}(${N}) = \\sum_{h=1}^{${top}} s(h) = ${btc(mature)}\\ \\text{BTC}` : `B_{\\text{mature}}(${N}) = 0 \\quad (N - 100 = ${top} < 1)`, true);
    typeset($("#rm-f"));
    $("#rm-stats").innerHTML = `
      <div class="stat"><div class="k">${T("getbalance（可花）", "getbalance (trusted)")}</div><div class="v pos">${btc(mature)} BTC</div><div class="s">${Math.max(0, top)} ${T("个币基", "coinbases")}</div></div>
      <div class="stat"><div class="k">${T("immature（未成熟）", "immature")}</div><div class="v acc">${btc(immature)} BTC</div><div class="s">${Math.min(N, 100)} ${T("个币基", "coinbases")}</div></div>
      <div class="stat"><div class="k">${T("下一块的补贴", "Next block's subsidy")}</div><div class="v">${btc(s(N + 1))} BTC</div><div class="s">${T("高度", "height")} ${N + 1}</div></div>`;
  }
  run();
}
