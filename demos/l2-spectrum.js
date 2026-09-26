// Main demo · l2-spectrum — scenario × system outcome grid.
// Pick a scenario (operator vanishes / turns malicious / freeze order / you go offline / fees spike) and see what happens to
// your money in each layer-2 design. The fee-spike column is computed: exit size (vB) × fee rate vs your balance.
// Exit sizes are rough illustrations: statechain backup tx ≈ 150 vB; Ark exit ≈ log2(N)·150 vB; Lightning force close as opener
// ≈ 281 vB commitment + 122 vB sweep; a later on-chain spend ≈ 141 vB.
import { seg, onSeg, slider } from "./_viz.js";

const SYS = [
  { id: "cust", zh: "托管钱包", en: "Custodial wallet" },
  { id: "cashu", zh: "Cashu（单一铸币厂）", en: "Cashu (single mint)" },
  { id: "fedi", zh: "Fedimint（监护人联邦）", en: "Fedimint (guardian federation)" },
  { id: "liquid", zh: "Liquid（11-of-15 联邦）", en: "Liquid (11-of-15 federation)" },
  { id: "state", zh: "状态链 / Spark", en: "Statechain / Spark" },
  { id: "ark", zh: "Ark", en: "Ark" },
  { id: "bitvm", zh: "BitVM2 桥", en: "BitVM2 bridge" },
  { id: "ln", zh: "闪电通道", en: "Lightning channel" },
  { id: "l1", zh: "一层自托管", en: "Layer-1 self-custody" },
];
// status: ok (safe) · warn (delayed / conditional / costly) · bad (loss or freeze) · na (not applicable)
const CELLS = {
  vanish: {
    cust: ["bad", "钱随运营者一起消失，最多指望破产清算追回一部分。", "Your money disappears with the operator; at best part of it comes back in bankruptcy."],
    cashu: ["bad", "代币再也无法兑换，实际归零。", "Tokens can never be redeemed again; effectively zero."],
    fedi: ["warn", "少数监护人下线仍能运行；超过 n−m 位同时消失，资金被冻结。", "Survives a few guardians going offline; if more than n−m vanish at once, funds are frozen."],
    liquid: ["warn", "少于 5 位功能者消失照常运行；5 位以上同时消失，peg-out 停止。", "Runs normally with fewer than 5 functionaries gone; with 5 or more gone at once, peg-outs stop."],
    state: ["warn", "用手里最新的退出交易，等它的时间锁到期后取回：要等，但拿得回来。", "Use your latest exit transaction once its timelock matures: you wait, but you get it back."],
    ark: ["warn", "在到期前广播自己那条路径退出；要付约 log₂N 笔交易的手续费。", "Broadcast your own path before expiry; you pay fees for about log₂N transactions."],
    bitvm: ["warn", "桥上的钱不会被偷（1-of-N），但没有运营者处理取款，资金可能被卡住。", "Bridge funds aren't stolen (1-of-N), but with no operator to process withdrawals, funds can be stuck."],
    ln: ["ok", "对手方消失：强制关闭，等 to_self_delay 之后取回自己的钱。", "Counterparty vanishes: force-close and collect your money after to_self_delay."],
    l1: ["ok", "没有运营者。", "There is no operator."],
  },
  evil: {
    cust: ["bad", "运营者可以直接把钱转走。", "The operator can simply move the money."],
    cashu: ["bad", "铸币厂可以拒绝兑换或卷款跑路。盲签名保护隐私，不保护资金。", "The mint can refuse to redeem or run off. Blind signatures protect privacy, not funds."],
    fedi: ["warn", "需要门限数量的监护人合谋才能偷；少数人作恶无效。", "Theft needs a threshold of guardians colluding; a few bad actors achieve nothing."],
    liquid: ["warn", "需要 11/15 合谋才能偷；少于这个数偷不走。", "Theft needs 11 of 15 colluding; fewer can't steal."],
    state: ["warn", "运营者单独偷不走；若它保留了旧份额并和前主人合谋，就能抢先转走。Spark 需要全体运营者都作恶。", "The operator alone can't steal; if it kept old shares and colludes with a previous owner, it can move the coins first. Spark needs every operator to cheat."],
    ark: ["ok", "服务器偷不走轮次内收到的 VTXO（到期前可退出）。轮次外刚收到、尚未续杯的付款有被双花的风险。", "The server can't steal VTXOs received in a round (you can exit before expiry). Out-of-round payments not yet refreshed can be double-spent."],
    bitvm: ["warn", "只要有一个诚实的挑战者，虚假的报销申请就会被驳回；全体作恶才会失窃。", "One honest challenger is enough to reject a false reimbursement claim; theft needs everyone to cheat."],
    ln: ["ok", "对手方广播旧状态会被惩罚（前提是你或瞭望塔在看链）；路由节点偷不走 HTLC。", "A counterparty broadcasting an old state gets penalized (if you or a watchtower watch the chain); routing nodes can't steal HTLCs."],
    l1: ["ok", "没有运营者。", "There is no operator."],
  },
  freeze: {
    cust: ["bad", "运营者会照办：账户冻结。", "The operator complies: account frozen."],
    cashu: ["warn", "铸币厂认不出哪个代币是你的，很难针对个人；但可以被要求整体停止兑换。", "The mint can't tell which tokens are yours, so targeting one person is hard; but it can be ordered to stop redeeming entirely."],
    fedi: ["warn", "盲签名让监护人难以针对个人；若足够多监护人被要求停运，所有人一起冻结。", "Blind signatures make individuals hard to target; if enough guardians are ordered to stop, everyone is frozen together."],
    liquid: ["warn", "法令若同时约束 5 位以上功能者，peg-out 可以被卡住。", "If an order binds 5 or more functionaries at once, peg-outs can be blocked."],
    state: ["ok", "运营者可以拒绝协助转手，但你仍能用退出交易取回。", "The operator can refuse to help with transfers, but you can still leave with your exit transaction."],
    ark: ["ok", "服务器可以不让你进入新轮次，但不能阻止你在到期前单方面退出。", "The server can keep you out of new rounds but can't stop your unilateral exit before expiry."],
    bitvm: ["warn", "运营者可以拒绝为你处理取款。", "Operators can refuse to process your withdrawal."],
    ln: ["ok", "对手方或路由节点可以拒绝为你转发，但你能强制关闭通道取回自己的钱。", "Counterparties and routers can refuse to forward for you, but you can force-close and take your money."],
    l1: ["ok", "没人能冻结 UTXO；要持续审查你，需要几乎所有矿工长期配合。", "Nobody can freeze a UTXO; censoring you persistently would take nearly all miners cooperating for a long time."],
  },
  offline: {
    cust: ["ok", "不需要你在线。", "You don't need to be online."],
    cashu: ["ok", "代币存在手机里就行（前提是铸币厂还在）。", "Tokens just sit on your phone (as long as the mint survives)."],
    fedi: ["ok", "不需要你在线。", "You don't need to be online."],
    liquid: ["ok", "不需要你在线。", "You don't need to be online."],
    state: ["warn", "平时没问题；但一旦有人开始单方面关闭，你要赶在前任主人的时间锁到期前广播自己的退出交易。", "Usually fine; but if someone starts a unilateral close, you must broadcast your exit before a previous owner's timelock matures."],
    ark: ["bad", "VTXO 在你离线期间到期，服务器可以收回树里剩下的钱。", "Your VTXO expires while you're away, and the server can sweep what remains in the tree."],
    bitvm: ["ok", "不需要你在线；桥上资金由挑战者守护。", "You don't need to be online; challengers guard the bridge funds."],
    ln: ["warn", "对手方可能趁机广播旧状态；没有瞭望塔的话，延迟期（常见 1–14 天）一过就来不及。", "The counterparty could broadcast an old state; without a watchtower, once the delay (commonly 1–14 days) passes, it's too late."],
    l1: ["ok", "不需要你在线。", "You don't need to be online."],
  },
};
const EXIT_VB = { state: 150, ark: 1500, ln: 403, l1: 141 };
const FEE_NA = {
  cust: ["无法自行退出，取款手续费由运营者决定。", "No self-exit; the operator sets the withdrawal fee."],
  cashu: ["没有链上退出路径，兑换要通过铸币厂（常经闪电）。", "No on-chain exit path; redemption goes through the mint (often via Lightning)."],
  fedi: ["没有链上退出路径，取款要通过监护人。", "No on-chain exit path; withdrawals go through the guardians."],
  liquid: ["peg-out 由联邦批量处理，费用分摊；但没有单方面退出。", "Peg-outs are batched by the federation with shared fees; but there's no unilateral exit."],
  bitvm: ["取款由运营者垫付和处理，不需要你单独上链。", "Operators front and process withdrawals; you don't go on-chain yourself."],
};
const SCN = [["vanish", "运营者消失", "Operator vanishes"], ["evil", "运营者作恶", "Operator turns malicious"], ["freeze", "冻结令", "Freeze order"], ["offline", "你离线 3 个月", "You're offline 3 months"], ["fees", "手续费飙升", "Fees spike"]];
const MARK = { ok: ["✓", "ok"], warn: ["!", "hl"], bad: ["✗", "bad"], na: ["–", ""] };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧭 ${T("二层压力测试：同一件事，九种结局", "Layer-2 stress test: one event, nine outcomes")}</div>
    <div class="demo-block">
      <div class="demo-label">${T("发生了什么？", "What happens?")}</div>
      ${seg("scn", SCN.map(([v, zh, e]) => [v, T(zh, e)]), "vanish")}
    </div>
    <div class="demo-grid">
      <div class="demo-block">${slider("l2-bal", T("你在这个系统里的余额（聪）", "Your balance in the system (sats)"), 1000, 1000000, 1000, 50000)}</div>
      <div class="demo-block">${slider("l2-fee", T("链上费率（sat/vB）", "On-chain fee rate (sat/vB)"), 1, 500, 1, 200)}</div>
    </div>
    <div class="demo-log" id="l2-list"></div>
    <div class="demo-label" style="margin-top:14px">${T("总览（✓ 安全 · ! 有条件/有代价 · ✗ 损失或冻结 · – 不适用）", "Overview (✓ safe · ! conditional/costly · ✗ loss or freeze · – n/a)")}</div>
    <div class="table-wrap"><table><thead><tr><th>${T("系统", "System")}</th>${SCN.map(([, zh, e]) => `<th>${T(zh, e)}</th>`).join("")}</tr></thead><tbody id="l2-grid"></tbody></table></div>
    <p class="demo-tip">${T("逐个点五种情景，看哪一行始终是 ✓：只有一层自托管。再选“手续费飙升”，把余额降到 20,000 聪、费率拉到 300：能单方面退出的系统也会因为退出成本超过余额而变成 ✗。“能退出”和“值得退出”是两件事。", "Click through the five scenarios and see which row stays ✓ throughout: only layer-1 self-custody. Then pick “Fees spike”, drop the balance to 20,000 sats and push fees to 300: even systems with a unilateral exit turn ✗ once exiting costs more than the balance. “Can exit” and “worth exiting” are different things.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let scn = "vanish";
  onSeg(root, "scn", (v) => { scn = v; run(); });
  ["#l2-bal", "#l2-fee"].forEach((s) => $(s).addEventListener("input", run));

  function feeCell(id, bal, r) {
    if (!(id in EXIT_VB)) return ["na", T(FEE_NA[id][0], FEE_NA[id][1])];
    const vb = EXIT_VB[id], cost = vb * r, ratio = cost / bal;
    if (id === "l1") return ["ok", T(`钱本来就在一层，不需要“退出”，也没人能卡住你。只是以后花它时，同样要付 ≈ 141 vB × ${r} = ${cost.toLocaleString("en-US")} 聪的手续费（${(ratio * 100).toFixed(ratio < 0.1 ? 1 : 0)}% 的余额）。`, `The money is already on layer 1: nothing to exit, nobody to block you. Spending it later still costs ≈ 141 vB × ${r} = ${cost.toLocaleString("en-US")} sats in fees (${(ratio * 100).toFixed(ratio < 0.1 ? 1 : 0)}% of the balance).`)];
    const what = { state: T("广播退出交易", "broadcast the exit tx"), ark: T("广播约 10 笔树交易（1,024 个用户的一轮）", "broadcast about 10 tree txs (a 1,024-user round)"), ln: T("强制关闭 + 取款（你是开通道方）", "force close + sweep (you opened the channel)"), l1: T("以后花这笔钱时的一笔普通交易", "one plain transaction when you later spend it") }[id];
    const st = ratio >= 1 ? "bad" : ratio >= 0.1 ? "warn" : "ok";
    const tail = ratio >= 1 ? T("退出成本超过余额，不值得退出。", "Exiting costs more than the balance: not worth it.") : ratio >= 0.1 ? T("能退出，但要花掉余额的一大块。", "You can exit, but it eats a big share of the balance.") : T("成本可以接受。", "The cost is acceptable.");
    return [st, `${what}：≈ ${vb.toLocaleString("en-US")} vB × ${r} = ${cost.toLocaleString("en-US")} ${T("聪", "sats")}（${(ratio * 100).toFixed(ratio < 0.1 ? 1 : 0)}% ${T("的余额", "of balance")}）。${tail}`];
  }
  const cell = (s, id, bal, r) => (s === "fees" ? feeCell(id, bal, r) : [CELLS[s][id][0], T(CELLS[s][id][1], CELLS[s][id][2])]);

  function run() {
    const bal = +$("#l2-bal").value, r = +$("#l2-fee").value;
    $("#l2-bal-v").textContent = bal.toLocaleString("en-US");
    $("#l2-fee-v").textContent = `${r} sat/vB`;
    $("#l2-list").innerHTML = SYS.map((sy) => {
      const [st, txt] = cell(scn, sy.id, bal, r);
      const [sym, cls] = MARK[st];
      return `<div><span class="tag ${cls}">${sym}</span> <b>${T(sy.zh, sy.en)}</b> — ${txt}</div>`;
    }).join("");
    $("#l2-grid").innerHTML = SYS.map((sy) => `<tr><td>${T(sy.zh, sy.en)}</td>${SCN.map(([s]) => { const [st] = cell(s, sy.id, bal, r); const [sym, cls] = MARK[st]; return `<td style="text-align:center${s === scn ? ";background:var(--orange-soft)" : ""}"><span class="tag ${cls}">${sym}</span></td>`; }).join("")}</tr>`).join("");
  }
  run();
}
