// Inline demo · data-on-chain-sats — ordinal numbers from the real subsidy schedule.
// Ordinal theory numbers sats in the order they were mined: block h's subsidy creates sats
// s0(h) … s0(h) + subsidy(h) − 1, with s0(h) = Σ_{i<h} subsidy(i) (fees create no new sats).
// Works both ways (block → sats, sat → block) with BigInt, and shows ord's rarity and degree notation.
import { subsidy, supplyAtHeight, HALVING_INTERVAL, MAX_SUPPLY_SATS } from "./_btc.js";
import { seg, onSeg, tex, typeset } from "./_viz.js";

const firstSat = (h) => (h === 0 ? 0n : supplyAtHeight(h - 1));
function satToBlock(s) {
  let start = 0n;
  for (let e = 0; e < 33; e++) {
    const sub = BigInt(subsidy(e * HALVING_INTERVAL));
    const span = sub * BigInt(HALVING_INTERVAL);
    if (s < start + span) { const off = s - start; return { h: e * HALVING_INTERVAL + Number(off / sub), offset: off % sub }; }
    start += span;
  }
  return null;
}
const grp = (b) => b.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🔢 ${T("聪编号查询器", "Sat-number finder")} <small>${T("序数理论：按挖出的先后给每一聪编号", "ordinal theory: number every sat by mining order")}</small></div>
    ${seg("os-mode", [["block", T("区块 → 聪", "block → sats")], ["sat", T("聪 → 区块", "sat → block")]], "block")}
    <div class="demo-row" style="margin-top:8px"><input class="demo-inp mono" id="os-in" value="840000" inputmode="numeric" aria-label="${T("输入数字", "enter a number")}"></div>
    <div class="demo-btns">
      <button class="demo-btn" data-q="0">${T("创世区块", "Genesis")}</button>
      <button class="demo-btn" data-q="170">${T("区块 170", "Block 170")}</button>
      <button class="demo-btn" data-q="840000">${T("第四次减半", "4th halving")}</button>
      <button class="demo-btn" data-q="968645">${T("2026-09-26 的高度", "Height on 2026-09-26")}</button>
    </div>
    <div class="kv" id="os-kv"></div>
    <div id="os-math"></div>
    <p class="demo-tip">${T("试试第四次减半的区块 840,000：它的第一聪是“史诗级”（每个减半纪元的第一聪），编号正好是 1,968,750,000,000,000。再切到“聪 → 区块”，随便输一个 16 位数，看它出生在哪个区块。这一切都只是约定：比特币的共识规则里没有“第几聪”这个概念。", "Try block 840,000, the 4th halving: its first sat is “epic” (the first sat of a halving epoch) and its number is exactly 1,968,750,000,000,000. Then switch to “sat → block”, type any 16-digit number and see which block it was born in. It is all convention: Bitcoin's consensus rules have no idea which sat is which.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let mode = "block";

  function rarity(h, off) {
    if (off !== 0n) return [T("普通（common）", "common"), ""];
    if (h === 0) return [T("神话级（mythic）", "mythic"), T("创世区块的第一聪", "the first sat of the genesis block")];
    if (h % 1260000 === 0) return [T("传奇级（legendary）", "legendary"), T("每个周期（6 次减半）的第一聪", "first sat of a cycle (6 halvings)")];
    if (h % HALVING_INTERVAL === 0) return [T("史诗级（epic）", "epic"), T("每个减半纪元的第一聪", "first sat of a halving epoch")];
    if (h % 2016 === 0) return [T("稀有（rare）", "rare"), T("每个难度周期的第一聪", "first sat of a difficulty period")];
    return [T("不常见（uncommon）", "uncommon"), T("每个区块的第一聪", "first sat of a block")];
  }

  function run() {
    const raw = $("#os-in").value.replace(/[^0-9]/g, "");
    const kv = $("#os-kv");
    if (!raw) { kv.innerHTML = `<span class="k">—</span><span class="v">${T("请输入一个非负整数", "enter a non-negative integer")}</span>`; $("#os-math").innerHTML = ""; return; }
    let h, off;
    if (mode === "block") {
      h = Number(raw); off = 0n;
      if (!Number.isSafeInteger(h) || subsidy(h) === 0) { kv.innerHTML = `<span class="k">—</span><span class="v">${T("这个高度已经没有区块补贴，不再产生新聪", "no subsidy at this height, so no new sats are created")}</span>`; $("#os-math").innerHTML = ""; return; }
    } else {
      const s = BigInt(raw);
      if (s >= MAX_SUPPLY_SATS) { kv.innerHTML = `<span class="k">—</span><span class="v">${T(`超出总量：一共只有 ${grp(MAX_SUPPLY_SATS)} 聪`, `out of range: there will only ever be ${grp(MAX_SUPPLY_SATS)} sats`)}</span>`; $("#os-math").innerHTML = ""; return; }
      ({ h, offset: off } = satToBlock(s));
    }
    const s0 = firstSat(h), sub = BigInt(subsidy(h));
    const [rar, why] = rarity(h, off);
    const cycle = Math.floor(h / 1260000), sinceHalving = h % HALVING_INTERVAL, sinceRetarget = h % 2016;
    kv.innerHTML = `
      <span class="k">${T("区块高度", "block height")}</span><span class="v">${grp(h)}</span>
      <span class="k">${T("该区块的补贴", "subsidy of that block")}</span><span class="v">${grp(sub)} ${T("聪", "sats")} (${Number(sub) / 1e8} BTC)</span>
      <span class="k">${T("该区块新聪的编号范围", "sats created by that block")}</span><span class="v hl">${grp(s0)} … ${grp(s0 + sub - 1n)}</span>
      ${mode === "sat" ? `<span class="k">${T("区块内的偏移", "offset inside the block")}</span><span class="v">${grp(off)}</span>` : ""}
      <span class="k">${T("十进制写法", "decimal notation")}</span><span class="v">${h}.${off}</span>
      <span class="k">${T("度数写法", "degree notation")}</span><span class="v">${cycle}°${sinceHalving}′${sinceRetarget}″${off}‴</span>
      <span class="k">${T("稀有度（ord 的约定）", "rarity (ord's convention)")}</span><span class="v">${rar}${why ? " · " + why : ""}</span>`;
    const E = Math.floor(h / HALVING_INTERVAL);
    $("#os-math").innerHTML = tex(`s_0(${h}) = \\sum_{i=0}^{${h}-1} \\text{subsidy}(i) = ${E > 0 ? `\\sum_{e=0}^{${E - 1}} 210{,}000 \\cdot \\left\\lfloor \\frac{50 \\times 10^8}{2^e} \\right\\rfloor + ` : ""}${h - E * HALVING_INTERVAL} \\times ${grp(sub).replace(/,/g, "{,}")} = ${grp(s0).replace(/,/g, "{,}")}`, true);
    typeset($("#os-math"));
  }
  onSeg(root, "os-mode", (v) => {
    mode = v;
    $("#os-in").value = v === "block" ? "840000" : "1968750000000000";
    run();
  });
  root.querySelectorAll("[data-q]").forEach((b) => b.addEventListener("click", () => {
    const h = +b.dataset.q;
    $("#os-in").value = mode === "block" ? String(h) : firstSat(h).toString();
    run();
  }));
  $("#os-in").addEventListener("input", run);
  run();
}
