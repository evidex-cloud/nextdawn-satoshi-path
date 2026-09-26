// Inline demo · fiat-bank — how commercial banks create and destroy money, step by step (T-accounts).
// Broad money here = customer deposits. Watch which steps change the total and which only move money around.
export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);

  // each state: assets {reserves, loans_other, loan_bob, bonds}, liabilities {dave, carol, bob, equity}
  const start = { reserves: 5000, otherLoans: 20000, bobLoan: 0, dave: 15000, carol: 5000, bob: 0, equity: 5000 };
  const STEPS = [
    { t: T("起点", "Start"), d: T("银行持有 5,000 准备金和 20,000 旧贷款；储户 Dave 和 Carol 共有 20,000 存款。", "The bank holds 5,000 of reserves and 20,000 of old loans; depositors Dave and Carol hold 20,000 in total."), f: (s) => s },
    { t: T("Bob 借款 10,000", "Bob borrows 10,000"), d: T("银行在资产方记贷款，在负债方记存款。没有从任何人那里挪钱，准备金也没动：<b>新钱诞生</b>。", "The bank books a loan as an asset and a deposit as a liability. No one's money was moved and reserves didn't change: <b>new money is born</b>."), f: (s) => ({ ...s, bobLoan: 10000, bob: s.bob + 10000 }) },
    { t: T("Bob 向 Carol 买车", "Bob buys Carol's car"), d: T("存款从 Bob 转到 Carol。钱只是换了主人，总量不变。（如果 Carol 在另一家银行开户，这家银行就要转出准备金来结算，这是银行放贷的约束之一。）", "Deposits move from Bob to Carol. The money only changes hands; the total is unchanged. (If Carol banked elsewhere, this bank would have to send reserves to settle, one of the limits on lending.)"), f: (s) => ({ ...s, bob: s.bob - 10000, carol: s.carol + 10000 }) },
    { t: T("Bob 工作挣钱", "Bob earns a salary"), d: T("几年里 Dave 付给 Bob 共 10,000 工资。又是转手，总量不变。", "Over the years Dave pays Bob 10,000 in wages. Again the money only changes hands."), f: (s) => ({ ...s, dave: s.dave - 10000, bob: s.bob + 10000 }) },
    { t: T("Bob 还清贷款", "Bob repays the loan"), d: T("Bob 的存款和贷款同时减少 10,000：<b>钱被销毁了</b>。贷款创造的钱，还款时消失。", "Bob's deposit and loan both fall by 10,000: <b>money is destroyed</b>. What a loan creates, repayment removes."), f: (s) => ({ ...s, bobLoan: 0, bob: s.bob - 10000 }) },
    { t: T("央行量化宽松", "Central bank QE"), d: T("央行从 Dave 手里买入 5,000 国债，付款方式是给银行记上 5,000 新准备金，银行再给 Dave 记上 5,000 存款。准备金和存款同时增加。", "The central bank buys 5,000 of government bonds from Dave and pays by crediting the bank with 5,000 of new reserves; the bank credits Dave's deposit with 5,000. Reserves and deposits both rise."), f: (s) => ({ ...s, reserves: s.reserves + 5000, dave: s.dave + 5000 }) },
  ];
  const states = [start];
  for (let k = 1; k < STEPS.length; k++) states.push(STEPS[k].f(states[k - 1]));
  const money = (s) => s.dave + s.carol + s.bob;

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🏦 ${T("银行怎样造钱：一步一步看 T 字账", "How banks create money: a T-account, step by step")}</div>
    <div class="stepper" id="fb-steps"></div>
    <div class="demo-grid" id="fb-sheet" style="margin-top:12px"></div>
    <div class="stat-row" id="fb-stat"></div>
    <div class="demo-btns">
      <button class="demo-btn" id="fb-prev">← ${T("上一步", "Back")}</button>
      <button class="demo-btn" id="fb-next">${T("下一步", "Next")} →</button>
      <button class="demo-btn" id="fb-reset">↺ ${T("重来", "Reset")}</button>
    </div>
    <p class="demo-tip">${T("留意哪几步改变了“广义货币”：只有放贷、还款和央行买资产会改变总量；买卖和发工资只是把存款从一个人挪到另一个人。", "Notice which steps change broad money: only lending, repayment and the central bank buying assets change the total; buying a car or paying wages just moves deposits between people.")}</p>
  </div>`;

  const $ = (s) => root.querySelector(s);
  let k = 0;
  const n = (v) => v.toLocaleString("en-US");

  function row(label, v, prev) {
    const changed = v !== prev;
    const delta = v - prev;
    return `<div class="demo-row" style="margin:4px 0;${changed ? "background:var(--orange-soft);border-radius:6px;padding:2px 6px" : "padding:2px 6px"}"><span>${label}</span><b>${n(v)}${changed ? ` <small style="color:${delta > 0 ? "var(--green)" : "var(--red)"}">(${delta > 0 ? "+" : "−"}${n(Math.abs(delta))})</small>` : ""}</b></div>`;
  }

  function paint() {
    const s = states[k], p = states[Math.max(0, k - 1)];
    $("#fb-steps").innerHTML = STEPS.map((st, j) => `<div class="step${j === k ? " active" : j < k ? " done" : ""}"><div class="sn">${j}</div><div><div class="st">${st.t}</div>${j === k ? `<div class="sd">${st.d}</div>` : ""}</div></div>`).join("");
    const assets = s.reserves + s.otherLoans + s.bobLoan, liab = s.dave + s.carol + s.bob + s.equity;
    $("#fb-sheet").innerHTML = `
      <div class="demo-block"><div class="demo-label">${T("资产（别人欠银行的）", "Assets (owed to the bank)")}</div>
        ${row(T("在央行的准备金", "Reserves at the central bank"), s.reserves, p.reserves)}
        ${row(T("其他贷款", "Other loans"), s.otherLoans, p.otherLoans)}
        ${row(T("给 Bob 的贷款", "Loan to Bob"), s.bobLoan, p.bobLoan)}
        <div class="demo-meta">${T("合计", "Total")} ${n(assets)}</div></div>
      <div class="demo-block"><div class="demo-label">${T("负债与资本（银行欠别人的）", "Liabilities and equity (owed by the bank)")}</div>
        ${row(T("Dave 的存款", "Dave's deposit"), s.dave, p.dave)}
        ${row(T("Carol 的存款", "Carol's deposit"), s.carol, p.carol)}
        ${row(T("Bob 的存款", "Bob's deposit"), s.bob, p.bob)}
        ${row(T("银行资本", "Bank equity"), s.equity, p.equity)}
        <div class="demo-meta">${T("合计", "Total")} ${n(liab)}</div></div>`;
    const M = money(s), Mp = money(p);
    const loans = s.otherLoans + s.bobLoan;
    $("#fb-stat").innerHTML = `
      <div class="stat"><div class="k">${T("广义货币（存款总额）", "Broad money (all deposits)")}</div><div class="v acc">${n(M)}</div><div class="s">${M === Mp ? T("这一步没变", "unchanged this step") : (M > Mp ? "+" : "−") + n(Math.abs(M - Mp))}</div></div>
      <div class="stat"><div class="k">${T("资本 / 贷款", "Equity / loans")}</div><div class="v">${((s.equity / loans) * 100).toFixed(1)}%</div><div class="s">${T("放贷越多，这个比例越低——监管会设下限", "more lending lowers this ratio; regulators set a floor")}</div></div>`;
    $("#fb-prev").disabled = k === 0;
    $("#fb-next").disabled = k === STEPS.length - 1;
  }
  $("#fb-prev").addEventListener("click", () => { if (k > 0) { k--; paint(); } });
  $("#fb-next").addEventListener("click", () => { if (k < STEPS.length - 1) { k++; paint(); } });
  $("#fb-reset").addEventListener("click", () => { k = 0; paint(); });
  paint();
}
