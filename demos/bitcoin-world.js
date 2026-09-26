// Main demo · bitcoin-world — who holds bitcoin? A dated holdings explorer (data from _research/facts.md, Sept 2026).
// Shows each holder as BTC, % of the 21 M cap, % of mined supply or USD at the course's illustrative price;
// ranges are drawn where sources conflict; click a holder for date, confidence and who controls the keys.
import { seg, onSeg, fmt } from "./_viz.js";
import { PRICE_USD, NET_2026, PAYMENT } from "./_cast.js";

const CAP = 21e6, MINED = 20089481;
const HOLDERS = [
  { id: "etf", lo: 1289507, hi: 1289507, date: "2026-09-25", ok: true, zh: "美国现货 ETF", en: "US spot ETFs",
    keysZh: "托管机构（例如 IBIT：Coinbase 为主，Anchorage Digital 为第二托管人）", keysEn: "Custodians (e.g. IBIT: Coinbase primary, Anchorage Digital second)",
    noteZh: "其中 IBIT 约 79.9 万、FBTC 约 18.4 万、GBTC 约 12.7 万；份额持有者不能提币。", noteEn: "Of which IBIT ~799k, FBTC ~184k, GBTC ~127k; shareholders cannot withdraw coins." },
  { id: "mstr", lo: 846000, hi: 846000, date: "2026-09-20", ok: true, zh: "Strategy 公司", en: "Strategy (company)",
    keysZh: "公司及其选定的托管方", keysEn: "The company and the custodians it chooses",
    noteZh: "总成本约 638 亿美元，平均约 75,416 美元/枚；主要靠发行股票和债务融资。", noteEn: "Total cost ~USD 63.8 B, average ~USD 75,416 per coin; financed mainly by issuing stock and debt." },
  { id: "usg", lo: 198000, hi: 328000, date: "2026-09", ok: false, zh: "美国政府", en: "US government",
    keysZh: "政府机构（执法没收所得）", keysEn: "Government agencies (law-enforcement seizures)",
    noteZh: "来源冲突：约 19.8 万到 32.8 万；第 14233 号行政令设立的储备不强制购买。", noteEn: "Sources conflict: ~198k to ~328k; the reserve created by EO 14233 mandates no buying." },
  { id: "slv", lo: 7786, hi: 7786, date: "2026-09-26", ok: true, zh: "萨尔瓦多政府", en: "El Salvador government",
    keysZh: "政府钱包", keysEn: "Government wallets",
    noteZh: "仍每天约转入 1 BTC；2025 年修法后商家接受改为自愿。", noteEn: "Still adds ~1 BTC a day; merchant acceptance became voluntary in 2025." },
  { id: "btn", lo: 3119, hi: 3119, date: "2026-05-12", ok: true, zh: "不丹政府", en: "Bhutan government",
    keysZh: "国有投资机构", keysEn: "State investment arm",
    noteZh: "2024 年 10 月高峰约 1.3 万，此后持续卖出；当前数量未知。", noteEn: "Peaked at ~13k in Oct 2024 and has been selling since; current amount unknown." },
];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const named = HOLDERS.reduce((a, h) => [a[0] + h.lo, a[1] + h.hi], [0, 0]);
  const rest = [MINED - named[1], MINED - named[0]];
  const ALL = [...HOLDERS,
    { id: "rest", lo: rest[0], hi: rest[1], date: "2026-09", ok: false, zh: "其余所有人", en: "Everyone else", keysZh: "个人、交易所、托管机构、早期矿工；部分已永久丢失", keysEn: "Individuals, exchanges, custodians, early miners; some lost forever", noteZh: "由已挖出总量减去上面各项得出；交易所地址背后是大量客户。", noteEn: "Mined supply minus the holders above; exchange addresses stand for many customers." },
    { id: "unmined", lo: CAP - MINED, hi: CAP - MINED, date: "2026-09-26", ok: true, zh: "尚未挖出", en: "Not yet mined", keysZh: "无人：将由未来的区块补贴逐步发行", keysEn: "Nobody: issued by future block subsidies", noteZh: "到 2140 年前后逐步发行完毕（见“2100 万与减半”一课）。", noteEn: "Issued gradually until around 2140 (see the supply lesson)." },
  ];
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🌍 ${T("谁持有比特币？", "Who holds bitcoin?")} <small>${T("截至 2026 年 9 月的快照", "snapshot as of Sept 2026")}</small></div>
    <div class="demo-block">
      <div class="demo-label">${T("显示方式", "Show as")}</div>
      ${seg("bw-u", [["cap", T("占 2100 万", "% of 21 M")], ["mined", T("占已挖出", "% of mined")], ["btc", "BTC"], ["usd", T("美元（示意价）", "USD (illustrative)")]], "cap")}
      <label class="demo-check"><input type="checkbox" id="bw-all"> ${T("包括“其余所有人”和“尚未挖出”（按同一比例尺）", "Include “everyone else” and “not yet mined” (same scale)")}</label>
    </div>
    <div id="bw-bars"></div>
    <div class="demo-out demo-out-sm" id="bw-detail"></div>
    <div class="stat-row" id="bw-stats"></div>
    <p class="demo-tip">${T("先只看具名持有者：ETF 最长。再勾上“包括其余所有人”，按同一比例尺，它们一下子缩成细条。点任意一行，看数据日期、可信度和“谁握着私钥”。", "Start with the named holders only: ETFs look huge. Then tick “include everyone else” and, on the same scale, they shrink to slivers. Click any row to see the data's date, confidence and who holds the keys.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let unit = "cap", pick = "etf";
  onSeg(root, "bw-u", (v) => { unit = v; draw(); });
  $("#bw-all").addEventListener("input", draw);
  $("#bw-all").addEventListener("change", draw);

  const val = (x) => (unit === "cap" ? (100 * x) / CAP : unit === "mined" ? (100 * x) / MINED : unit === "usd" ? x * PRICE_USD : x);
  const show = (v) => (unit === "cap" || unit === "mined" ? `${v < 0.1 ? v.toFixed(3) : v.toFixed(1)}%` : unit === "usd" ? `${en ? "USD " : ""}${fmt(v)}${en ? "" : " 美元"}` : `${fmt(v)} BTC`);

  function draw() {
    const all = $("#bw-all").checked;
    const list = all ? ALL : HOLDERS;
    const max = Math.max(...list.map((h) => val(h.hi)));
    $("#bw-bars").innerHTML = list.map((h) => {
      const lo = val(h.lo), hi = val(h.hi), w1 = (100 * lo) / max, w2 = (100 * (hi - lo)) / max;
      const txt = h.lo === h.hi ? show(lo) : `${show(lo)}–${show(hi)}`;
      return `<button type="button" class="bar2" data-h="${h.id}" style="width:100%;background:none;border:0;padding:0;cursor:pointer;text-align:left;font:inherit;color:inherit">
        <span class="lab">${en ? h.en : h.zh}</span>
        <span class="track"><span class="fill" style="display:inline-block;width:${Math.max(w1, 0.4)}%;background:var(--${h.id === pick ? "orange" : "blue"})"></span><span class="fill" style="display:inline-block;width:${w2}%;background:var(--blue-soft)"></span></span>
        <span class="val" style="width:auto;min-width:96px">${txt}</span></button>`;
    }).join("");
    root.querySelectorAll("[data-h]").forEach((b) => b.addEventListener("click", () => { pick = b.dataset.h; draw(); }));
    const h = ALL.find((x) => x.id === pick) || ALL[0];
    $("#bw-detail").innerHTML = `<b>${en ? h.en : h.zh}</b> · ${T("数据日期", "as of")} ${h.date} · <span class="tag ${h.ok ? "ok" : "hl"}">${h.ok ? T("已核实", "verified") : T("估计 / 来源冲突", "estimate / sources conflict")}</span><br>
      ${T("谁握着私钥：", "Who holds the keys: ")}${en ? h.keysEn : h.keysZh}<br>${en ? h.noteEn : h.noteZh}`;
    const perPerson = CAP / 8e9;
    $("#bw-stats").innerHTML = `
      <div class="stat"><div class="k">${T("具名持有者合计", "Named holders combined")}</div><div class="v">${((100 * named[0]) / CAP).toFixed(1)}–${((100 * named[1]) / CAP).toFixed(1)}%</div><div class="s">${T("占 2100 万", "of 21 M")}</div></div>
      <div class="stat"><div class="k">${T("已挖出", "Mined so far")}</div><div class="v">${((100 * MINED) / CAP).toFixed(1)}%</div><div class="s">${T("高度", "height")} ${NET_2026.height.toLocaleString("en-US")}</div></div>
      <div class="stat"><div class="k">${T("若 80 亿人平分 2100 万", "21 M shared by 8 billion people")}</div><div class="v">${Math.round(perPerson * 1e8).toLocaleString("en-US")} ${T("聪/人", "sats each")}</div><div class="s">${T(`Alice 的相机钱 ${PAYMENT.amount.toLocaleString("en-US")} 聪 ≈ 其 ${Math.round((100 * PAYMENT.amount) / (perPerson * 1e8))}%`, `Alice's camera money, ${PAYMENT.amount.toLocaleString("en-US")} sats ≈ ${Math.round((100 * PAYMENT.amount) / (perPerson * 1e8))}% of that`)}</div></div>`;
  }
  draw();
}
