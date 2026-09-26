// Main demo · money — a weighted money scorecard.
// Five monies × eight properties, scored 0–5 (a teaching simplification, not a measurement).
// Pick what you need money FOR (or set the weights yourself) and see how the ranking changes;
// click a property to read why each money scores the way it does. The point: every money is a trade-off.
import { seg, onSeg, barChart, esc } from "./_viz.js";

const MONIES = [
  { id: "shell", zh: "贝壳", en: "Shells" },
  { id: "gold", zh: "黄金", en: "Gold" },
  { id: "note", zh: "纸币", en: "Banknotes" },
  { id: "dep", zh: "银行存款", en: "Bank deposit" },
  { id: "btc", zh: "比特币", en: "Bitcoin" },
];

// scores in MONIES order, then a short reason per money [zh, en]
const PROPS = [
  { id: "scarce", zh: "难以增产", en: "Hard to produce more", s: [1, 4, 1, 1, 5], why: [
    ["找到新海滩或运来一船就能增产", "a new beach or a shipload adds supply"],
    ["年产量约为存量的 1.7%，SF ≈ 60", "yearly output ≈ 1.7% of stock, SF ≈ 60"],
    ["发行量由央行政策决定，没有硬上限", "issuance is a policy choice with no hard cap"],
    ["银行放贷时就会创造新存款", "banks create new deposits when they lend"],
    ["发行时间表由所有节点执行，上限 2,100 万", "issuance schedule enforced by every node, 21 M cap"],
  ] },
  { id: "durable", zh: "耐久", en: "Durable", s: [3, 5, 2, 4, 4], why: [
    ["会磨损破碎，但能保存很久", "chips and wears, but lasts a long time"],
    ["几乎不腐蚀，千年后还是金子", "barely corrodes; still gold after a millennium"],
    ["纸张会烂，需要央行不断回收更换", "paper wears out and must be replaced"],
    ["账目本身耐久，但依赖银行存续", "records last, as long as the bank does"],
    ["账本由上万节点保存；但私钥丢了，币就动不了", "ledger kept by thousands of nodes; lose the key and coins are stuck"],
  ] },
  { id: "portable", zh: "便携", en: "Portable", s: [2, 1, 4, 5, 5], why: [
    ["量大时很重", "heavy in large amounts"],
    ["一公斤就很重，跨境运输受限", "a kilo is heavy; crossing borders is hard"],
    ["口袋里就能装，但大额很占地方", "fits a pocket; large sums get bulky"],
    ["一次转账即可跨城跨国", "one transfer crosses cities and borders"],
    ["一串单词（助记词）就能带走任意金额", "any amount travels as a list of words (a seed phrase)"],
  ] },
  { id: "divisible", zh: "可分割", en: "Divisible", s: [2, 2, 4, 5, 5], why: [
    ["只能按个数计，小额不便", "counted one by one, awkward for small change"],
    ["可以熔化分割，但小额不实用", "can be melted and split, but tiny amounts are impractical"],
    ["有零钱，但最小到分", "coins and notes, down to cents"],
    ["记账到分，大额小额都方便", "accounting to the cent, any size"],
    ["1 BTC = 一亿聪", "1 BTC = 100 million sats"],
  ] },
  { id: "fungible", zh: "同质", en: "Fungible", s: [3, 4, 5, 5, 3], why: [
    ["大小成色不一", "sizes and quality vary"],
    ["同成色的金子彼此等价", "gold of equal purity is interchangeable"],
    ["一张 100 元就等于另一张", "one banknote equals another"],
    ["账户里的一元和另一元没有区别", "one dollar of balance equals another"],
    ["每枚币的历史公开可查，有时会被区别对待", "every coin's history is public and can be treated differently"],
  ] },
  { id: "verifiable", zh: "易验证", en: "Verifiable", s: [3, 2, 3, 3, 5], why: [
    ["认得出，但可以仿造", "recognizable, but can be imitated"],
    ["掺假需要专业检测", "fakes need an assay to detect"],
    ["有防伪，但假钞确实存在", "security features exist, and so do counterfeits"],
    ["你看到的是银行给的数字，只能相信它", "you see the bank's number and have to trust it"],
    ["任何人运行节点就能自己核对全部规则和余额", "anyone running a node can check every rule and balance"],
  ] },
  { id: "censor", zh: "抗审查", en: "Censorship-resistant", s: [3, 3, 4, 1, 4], why: [
    ["当面交付，无需许可", "hand-to-hand, no permission needed"],
    ["可当面交付，但大额难藏难运，历史上曾被没收", "hand-to-hand, but hard to hide in bulk; it has been confiscated"],
    ["当面交付，无需许可；只限本地", "hand-to-hand, no permission; local only"],
    ["可以被冻结、撤销、拒绝", "can be frozen, reversed or refused"],
    ["有私钥就能签名，无需许可；但交易所账户可被冻结", "a key is all you need to sign; exchange accounts can still be frozen"],
  ] },
  { id: "stable", zh: "短期价格稳定", en: "Short-term price stability", s: [2, 3, 4, 4, 1], why: [
    ["受供应冲击影响大", "vulnerable to supply shocks"],
    ["几年里能涨跌不少", "can move a lot over a few years"],
    ["央行以低而稳的通胀为目标", "central banks target low, steady inflation"],
    ["和纸币一样", "same as banknotes"],
    ["供应固定、需求多变，价格波动大", "fixed supply meets shifting demand: very volatile"],
  ] },
];

const PRESETS = {
  equal: [1, 1, 1, 1, 1, 1, 1, 1],
  spend: [0, 1, 3, 3, 2, 2, 1, 3],
  save: [3, 3, 1, 1, 1, 2, 2, 0],
  abroad: [1, 1, 3, 2, 1, 2, 3, 1],
  control: [2, 2, 2, 1, 1, 2, 3, 1],
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const L = (o) => (en ? o.en : o.zh);

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🪙 ${T("货币计分卡", "Money scorecard")} <small>${T("0–5 分是教学简化；你的用途决定权重", "0–5 scores are a teaching simplification; your purpose sets the weights")}</small></div>
    <div class="demo-block">
      <div class="demo-label">${T("你要这笔钱做什么？", "What do you need the money for?")}</div>
      ${seg("mpre", [["equal", T("一视同仁", "Weigh all equally")], ["spend", T("日常花销", "Everyday spending")], ["save", T("存 30 年", "Saving for 30 years")], ["abroad", T("汇款到国外", "Sending abroad")], ["control", T("资本管制下", "Under capital controls")]], "equal")}
    </div>
    <details class="demo-block"><summary class="demo-label" style="cursor:pointer">${T("自己调权重（0–3）", "Set the weights yourself (0–3)")}</summary>
      <div class="demo-grid" id="mo-w">${PROPS.map((p) => `<div>${`<label class="demo-label" for="mo-${p.id}">${L(p)}: <b id="mo-${p.id}-v"></b></label><input class="demo-slider" id="mo-${p.id}" type="range" min="0" max="3" step="1" value="1">`}</div>`).join("")}</div>
    </details>
    <div id="mo-chart"></div>
    <div style="overflow-x:auto"><table class="sc" id="mo-tab"></table></div>
    <div class="sc-verdict" id="mo-why"></div>
    <p class="demo-tip">${T("切换“日常花销”和“存 30 年”：排名第一的钱会换人。再点表格里的“短期价格稳定”或“同质”，看看比特币的短板在哪里。", "Switch between “Everyday spending” and “Saving for 30 years”: the winner changes. Then click “Short-term price stability” or “Fungible” in the table to see where bitcoin is weak.")}</p>
  </div>`;

  const $ = (s) => root.querySelector(s);
  let focus = "scarce";
  const dots = (n) => [1, 2, 3, 4, 5].map((i) => `<span class="sc-dot${i <= n ? " on" : ""}"></span>`).join("");

  function weights() { return PROPS.map((p) => +$(`#mo-${p.id}`).value); }
  function setWeights(ws) { PROPS.forEach((p, i) => { $(`#mo-${p.id}`).value = ws[i]; }); }

  function run() {
    const w = weights();
    PROPS.forEach((p, i) => { $(`#mo-${p.id}-v`).textContent = w[i]; });
    const wsum = w.reduce((a, b) => a + b, 0) || 1;
    const scores = MONIES.map((m, j) => (PROPS.reduce((a, p, i) => a + w[i] * p.s[j], 0) / (5 * wsum)) * 100);
    const best = scores.indexOf(Math.max(...scores));
    $("#mo-chart").innerHTML = barChart({
      bars: MONIES.map((m, j) => ({ label: L(m), value: scores[j], cls: j === best ? 0 : 1 })),
      ymax: 100, H: 200, yfmt: (v) => v.toFixed(0),
    }) + `<div class="demo-meta">${T(`加权得分（满分 100）。按当前权重，得分最高的是 <b>${L(MONIES[best])}</b>（${scores[best].toFixed(0)} 分）。`, `Weighted score (out of 100). With these weights the top scorer is <b>${L(MONIES[best])}</b> (${scores[best].toFixed(0)}).`)}</div>`;
    $("#mo-tab").innerHTML = `<thead><tr><th>${T("性质（点击看理由）", "Property (click for reasons)")}</th><th>${T("权重", "Weight")}</th>${MONIES.map((m) => `<th>${L(m)}</th>`).join("")}</tr></thead>
      <tbody>${PROPS.map((p, i) => `<tr style="${p.id === focus ? "background:var(--orange-soft)" : ""}${w[i] === 0 ? ";opacity:.45" : ""}"><td><button class="sc-col${p.id === focus ? " active" : ""}" data-p="${p.id}">${L(p)}</button></td><td>${w[i]}</td>${p.s.map((s) => `<td>${dots(s)}</td>`).join("")}</tr>`).join("")}</tbody>`;
    const fp = PROPS.find((p) => p.id === focus);
    $("#mo-why").innerHTML = `<b>${L(fp)}</b><ul style="margin:6px 0 0 18px;padding:0">${MONIES.map((m, j) => `<li><b>${L(m)}</b> (${fp.s[j]}/5): ${esc(fp.why[j][en ? 1 : 0])}</li>`).join("")}</ul>`;
  }

  onSeg(root, "mpre", (v) => { setWeights(PRESETS[v]); run(); });
  PROPS.forEach((p) => $(`#mo-${p.id}`).addEventListener("input", () => {
    root.querySelectorAll('[data-seg="mpre"] button').forEach((b) => b.classList.remove("on"));
    run();
  }));
  $("#mo-tab").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-p]");
    if (b) { focus = b.dataset.p; run(); }
  });
  run();
}
