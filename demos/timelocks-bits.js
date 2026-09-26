// Inline demo · timelocks-bits — decode the two 32-bit timelock fields bit by bit.
// nSequence (BIP68): bit 31 = disable flag, bit 22 = type flag (0 = blocks, 1 = 512-second units), bits 0–15 = value;
// plus its other jobs (0xffffffff = final, < 0xfffffffe = BIP125 RBF signal).
// nLockTime: 0 = none, < 500,000,000 = block height, otherwise a Unix timestamp compared with median-time-past.
import { u32le, hex } from "./_btc.js";
import { seg, onSeg, tex, typeset } from "./_viz.js";

const TIP = 968645, TIP_MS = Date.UTC(2026, 8, 26);

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const PRE = {
    seq: [[0xfffffffd, T("Alice 的交易", "Alice's tx")], [0xffffffff, T("最终（全关）", "final (all off)")], [144, T("144 块 ≈ 1 天", "144 blocks ≈ 1 day")], [0x004000a9, T("169×512 s ≈ 1 天", "169×512 s ≈ 1 day")], [0x0040ffff, T("时间上限", "time maximum")]],
    lt: [[0, T("Alice 的交易：0", "Alice's tx: 0")], [968645, T("当前高度（防费用狙击）", "current height (anti-fee-sniping)")], [1021560, T("一年后的高度", "a height one year out")], [1790812800, T("2026-10-01 的 Unix 时间", "Unix time for 2026-10-01")]],
  };
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🔢 ${T("拆开 32 位：nSequence 与 nLockTime", "Take the 32 bits apart: nSequence and nLockTime")}</div>
    <div class="demo-block">${seg("tb-f", [["seq", "nSequence"], ["lt", "nLockTime"]], "seq")}</div>
    <div class="demo-row"><input class="demo-inp mono" id="tb-in" style="max-width:220px" aria-label="value"><span class="demo-meta" id="tb-le"></span></div>
    <div class="demo-btns" id="tb-pre"></div>
    <div id="tb-bits" style="display:flex;flex-wrap:wrap;gap:10px;margin:10px 0"></div>
    <div class="kv" id="tb-kv"></div>
    <div id="tb-f2"></div>
    <p class="demo-tip">${T("点任意一个比特就能翻转它。把 Alice 的 0xfffffffd 的第 31 位关掉，它立刻变成一个 BIP68 相对锁；把第 22 位打开，单位就从“区块”变成“512 秒”。", "Click any bit to flip it. Clear bit 31 of Alice's 0xfffffffd and it instantly becomes a BIP68 relative lock; set bit 22 and the unit changes from blocks to 512-second chunks.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let field = "seq", v = 0xfffffffd;
  const fmtN = (n) => Number(n).toLocaleString("en-US");
  const date = (ms) => new Date(ms).toISOString().slice(0, 16).replace("T", " ") + " UTC";

  function presets() {
    $("#tb-pre").innerHTML = PRE[field].map(([x, l], i) => `<button class="demo-btn" data-p="${i}">${l}</button>`).join("");
    $("#tb-pre").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { const pr = PRE[field][+b.dataset.p]; if (!pr) return; v = pr[0] >>> 0; sync(); }));
  }
  function bitRole(i) {
    if (field === "lt") return "";
    if (i === 31) return "var(--red)";
    if (i === 22) return "var(--blue)";
    if (i < 16) return "var(--orange)";
    return "";
  }
  function sync() {
    $("#tb-in").value = "0x" + (v >>> 0).toString(16).padStart(8, "0");
    render();
  }
  function render() {
    $("#tb-le").textContent = T(`原始交易里的 4 个字节（小端序）：${hex(u32le(v))}`, `the 4 bytes as stored in a raw transaction (little-endian): ${hex(u32le(v))}`);
    let html = "";
    for (let byte = 3; byte >= 0; byte--) {
      html += `<div><div class="demo-meta" style="margin:0 0 3px">${T("第", "bits ")}${byte * 8 + 7}–${byte * 8}${T(" 位", "")}</div><div style="display:flex;gap:2px">`;
      for (let i = byte * 8 + 7; i >= byte * 8; i--) {
        const on = (v >>> i) & 1, c = bitRole(i);
        html += `<button type="button" data-b="${i}" title="bit ${i}" style="width:26px;height:30px;padding:0;border-radius:5px;font-family:var(--mono);font-size:13px;cursor:pointer;border:1.5px solid ${c || "var(--line)"};background:${on ? (c || "var(--muted)") : "var(--surface)"};color:${on ? "var(--surface)" : "var(--muted)"}">${on}</button>`;
      }
      html += "</div></div>";
    }
    $("#tb-bits").innerHTML = html;
    $("#tb-bits").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { v = (v ^ (1 << +b.dataset.b)) >>> 0; sync(); }));
    const rows = [];
    let f2 = "";
    if (field === "seq") {
      const dis = (v >>> 31) & 1, typ = (v >>> 22) & 1, val = v & 0xffff;
      rows.push([T("十进制", "Decimal"), fmtN(v)]);
      rows.push([T("第 31 位：禁用位", "Bit 31: disable flag"), dis ? T("1 → BIP68 相对锁关闭", "1 → BIP68 relative lock OFF") : T("0 → 相对锁开启（需 version ≥ 2）", "0 → relative lock ON (needs version ≥ 2)")]);
      if (!dis) {
        rows.push([T("第 22 位：类型位", "Bit 22: type flag"), typ ? T("1 → 以 512 秒为单位", "1 → units of 512 seconds") : T("0 → 以区块为单位", "0 → units of blocks")]);
        rows.push([T("低 16 位：数值", "Bits 0–15: value"), fmtN(val)]);
        if (typ) { const s = val * 512; f2 = tex(`${val} \\times 512\\ \\text{s} = ${fmtN(s).replace(/,/g, "{,}")}\\ \\text{s} \\approx ${(s / 86400).toFixed(2)}\\ \\text{${en ? "days" : "天"}}`, true); }
        else f2 = tex(`${val}\\ \\text{${en ? "blocks" : "块"}} \\times 10\\ \\text{min} \\approx ${(val / 144).toFixed(2)}\\ \\text{${en ? "days" : "天"}}`, true);
        const other = v & 0x7fbf0000;
        if (other) rows.push([T("其他位", "Other bits"), T("被 BIP68 忽略（留作将来之用）", "ignored by BIP68 (reserved for the future)")]);
      }
      rows.push([T("对 nLockTime 的影响", "Effect on nLockTime"), v === 0xffffffff ? T("0xffffffff：若所有输入都这样，nLockTime 失效", "0xffffffff: if every input has it, nLockTime is ignored") : T("< 0xffffffff：nLockTime 生效", "< 0xffffffff: nLockTime is enforced")]);
      rows.push([T("RBF 信号（BIP125）", "RBF signal (BIP125)"), v < 0xfffffffe ? T("是（< 0xfffffffe）；自 Core 28.0 起全额 RBF 默认开启，此信号已不再是替换的前提", "yes (< 0xfffffffe); since Core 28.0 full RBF is the default, so the signal is no longer required for replacement") : T("否", "no")]);
    } else {
      rows.push([T("十进制", "Decimal"), fmtN(v)]);
      if (v === 0) rows.push([T("含义", "Meaning"), T("0 → 没有绝对时间锁，随时可以上链", "0 → no absolute lock; can be mined any time")]);
      else if (v < 500000000) {
        const days = ((v - TIP) * 600) / 86400;
        rows.push([T("类型", "Type"), T("< 500,000,000 → 区块高度", "< 500,000,000 → block height")]);
        rows.push([T("最早可进入的区块", "Earliest block it can enter"), fmtN(v + 1)]);
        rows.push([T("大约在", "Roughly"), v <= TIP ? T("已经过去（2026-09-26 的高度约 968,645）", "already passed (height was about 968,645 on 2026-09-26)") : date(TIP_MS + (v - TIP) * 600000).slice(0, 10) + T(`（按每块 10 分钟估算，约 ${days.toFixed(0)} 天后）`, ` (at 10 min per block, about ${days.toFixed(0)} days after 2026-09-26)`)]);
      } else {
        rows.push([T("类型", "Type"), T("≥ 500,000,000 → Unix 时间戳（秒）", "≥ 500,000,000 → Unix timestamp (seconds)")]);
        rows.push([T("对应时间", "Moment"), date(v * 1000)]);
        rows.push([T("生效条件", "Condition"), T("前一块的中位时间（MTP）必须大于它", "the previous block's median-time-past (MTP) must exceed it")]);
      }
      f2 = tex(v < 500000000 ? `\\text{nLockTime} = ${fmtN(v).replace(/,/g, "{,}")} < 5 \\times 10^{8} \\Rightarrow \\text{${en ? "height" : "高度"}}` : `\\text{nLockTime} = ${fmtN(v).replace(/,/g, "{,}")} \\ge 5 \\times 10^{8} \\Rightarrow \\text{${en ? "time" : "时间"}}`, true);
    }
    $("#tb-kv").innerHTML = rows.map(([k, x]) => `<span class="k">${k}</span><span class="v">${x}</span>`).join("");
    $("#tb-f2").innerHTML = f2;
    typeset($("#tb-f2"));
  }
  $("#tb-in").addEventListener("input", () => {
    const s = $("#tb-in").value.trim();
    const n = /^0x/i.test(s) ? parseInt(s, 16) : /^\d+$/.test(s) ? Number(s) : NaN;
    if (Number.isFinite(n) && n >= 0 && n <= 0xffffffff) { v = n >>> 0; render(); }
  });
  onSeg(root, "tb-f", (f) => { field = f; v = PRE[f][0][0] >>> 0; presets(); sync(); });
  presets();
  sync();
}
