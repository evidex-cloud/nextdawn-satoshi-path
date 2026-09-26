// Inline demo · welcome-units — BTC ⇄ sats ⇄ USD converter.
// Amounts inside the protocol are whole sats; the USD column uses an illustrative price the reader can change.
import { PRICE_USD, PAYMENT } from "./_cast.js";
import { SATS_PER_BTC, subsidy, MAX_SUPPLY_SATS } from "./_btc.js";
import { seg, onSeg, tex, typeset, texNum } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const n = (v, d = 0) => Number(v).toLocaleString("en-US", { maximumFractionDigits: d });

  const presets = [
    ["cam", T("Alice 的相机", "Alice's camera"), "sat", PAYMENT.amount],
    ["one", T("1 聪", "1 sat"), "sat", 1],
    ["fee", T("Alice 付的手续费", "Alice's fee"), "sat", PAYMENT.fee],
    ["sub", T("今天的区块补贴", "Today's block subsidy"), "btc", subsidy(840000) / SATS_PER_BTC],
    ["cap", T("全部上限", "The whole cap"), "sat", Number(MAX_SUPPLY_SATS)],
  ];

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🔁 ${T("单位换算：BTC、聪、美元", "Unit converter: BTC, sats, USD")} <small>${T("美元价格仅为教学假设", "the USD price is only an illustration")}</small></div>
    <div class="demo-grid">
      <div class="demo-block">
        <label class="demo-label" for="wu-amt">${T("数量", "Amount")}</label>
        <input class="demo-inp mono" id="wu-amt" type="number" min="0" step="any" value="${PAYMENT.amount}">
        <div style="margin-top:8px">${seg("wu-unit", [["sat", T("聪", "sat")], ["btc", "BTC"], ["usd", T("美元", "USD")]], "sat")}</div>
      </div>
      <div class="demo-block">
        <label class="demo-label" for="wu-px">${T("假设的价格：1 BTC = ? 美元", "Assumed price: 1 BTC = ? USD")}</label>
        <input class="demo-inp mono" id="wu-px" type="number" min="1" step="1000" value="${PRICE_USD}">
        <div class="demo-meta">${T("课程默认 100,000，只为好算，不是行情。", "The course default is 100,000 for easy math, not a quote.")}</div>
      </div>
    </div>
    <div class="demo-btns">${presets.map(([id, label]) => `<button class="demo-btn" data-p="${id}">${label}</button>`).join("")}</div>
    <div class="stat-row" id="wu-out"></div>
    <div id="wu-f"></div>
    <div class="demo-meta" id="wu-note"></div>
    <p class="demo-tip">${T("试试“1 聪”和“全部上限”：最小单位不到一美分，而全部上限只有约 2.1 × 10¹⁵ 聪——协议里每个金额都是这样的整数。", "Try “1 sat” and “The whole cap”: the smallest unit is a fraction of a cent, and the entire cap is only about 2.1 × 10¹⁵ sats — every amount in the protocol is a whole number like that.")}</p>
  </div>`;

  const $ = (s) => root.querySelector(s);
  let unit = "sat";
  const setUnit = (u) => { unit = u; root.querySelectorAll('[data-seg="wu-unit"] button').forEach((b) => b.classList.toggle("on", b.dataset.v === u)); };

  function run() {
    const amt = Math.max(0, +$("#wu-amt").value || 0);
    const px = Math.max(1, +$("#wu-px").value || PRICE_USD);
    const satsExact = unit === "sat" ? amt : unit === "btc" ? amt * SATS_PER_BTC : (amt / px) * SATS_PER_BTC;
    const sats = Math.floor(satsExact + 1e-9);
    const btc = sats / SATS_PER_BTC, usd = btc * px;
    $("#wu-out").innerHTML = `
      <div class="stat"><div class="k">${T("聪（整数）", "Sats (whole)")}</div><div class="v acc">${n(sats)}</div></div>
      <div class="stat"><div class="k">BTC</div><div class="v">${btc.toFixed(8)}</div></div>
      <div class="stat"><div class="k">${T("美元（示例价）", "USD (illustrative)")}</div><div class="v">${usd >= 0.01 ? n(usd, 2) : usd.toPrecision(2)}</div></div>`;
    $("#wu-f").innerHTML = tex(`${texNum(sats, 6)}\\ \\text{sat} \\div 10^{8} = ${texNum(btc, 6)}\\ \\text{BTC},\\quad ${texNum(btc, 6)} \\times ${texNum(px, 6)} \\approx ${texNum(usd, 4)}\\ \\text{USD}`, true);
    typeset($("#wu-f"));
    $("#wu-note").textContent = satsExact - sats > 1e-6
      ? T(`不足 1 聪的部分（${(satsExact - sats).toFixed(3)} 聪）在协议里无法表示，已舍去。`, `The fraction below 1 sat (${(satsExact - sats).toFixed(3)} sat) cannot exist in the protocol and was dropped.`)
      : T("这个金额正好是整数个聪。", "This amount is an exact whole number of sats.");
  }

  onSeg(root, "wu-unit", (v) => {
    // convert the current amount into the new unit so the value stays the same
    const px = Math.max(1, +$("#wu-px").value || PRICE_USD);
    const amt = +$("#wu-amt").value || 0;
    const sats = unit === "sat" ? amt : unit === "btc" ? amt * SATS_PER_BTC : (amt / px) * SATS_PER_BTC;
    unit = v;
    $("#wu-amt").value = v === "sat" ? Math.floor(sats) : v === "btc" ? +(sats / SATS_PER_BTC).toFixed(8) : +((sats / SATS_PER_BTC) * px).toFixed(2);
    run();
  });
  root.querySelectorAll("[data-p]").forEach((b) => b.addEventListener("click", () => {
    const p = presets.find((x) => x[0] === b.dataset.p);
    setUnit(p[2]);
    $("#wu-amt").value = p[3];
    run();
  }));
  ["#wu-amt", "#wu-px"].forEach((s) => $(s).addEventListener("input", run));
  run();
}
