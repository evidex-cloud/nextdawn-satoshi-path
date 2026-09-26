// Main demo · custody — scenario engine: pick a way of holding bitcoin and a bad day; see what happens and why.
// Also shows the whole scenario × custody matrix at once. Outcomes are qualitative teaching judgements, not legal advice.
import { seg, onSeg } from "./_viz.js";

const ROUTES = [
  ["ex", "🏦", "交易所账户", "Exchange account"],
  ["etf", "📈", "现货 ETF", "Spot ETF"],
  ["hot", "📱", "手机热钱包（纸质备份在家）", "Phone hot wallet (paper backup at home)"],
  ["hw", "🔐", "硬件钱包（金属备份在家）", "Hardware wallet (metal backup at home)"],
  ["ms", "🗝️", "2-of-3 协作多签", "2-of-3 collaborative multisig"],
];
// outcome: [level 0 ok / 1 depends / 2 loss, zh, en]
const S = {
  hack: { t: ["托管方被黑或破产", "The custodian is hacked or goes bust"], o: {
    ex: [2, "你成了排队的债权人。Mt. Gox 的债权人等了十年才开始拿到还款。", "You become a creditor in a queue. Mt. Gox creditors waited ten years for repayments to begin."],
    etf: [1, "币由受监管的托管人隔离保管，风险低得多但不为零；你依赖信托、托管人和券商这条法律链条。", "Coins sit segregated with a regulated custodian: much lower risk, but not zero. You rely on the legal chain of trust, custodian and broker."],
    hot: [0, "没有托管方，这件事与你无关。", "There is no custodian, so this doesn't touch you."],
    hw: [0, "没有托管方，这件事与你无关。", "There is no custodian, so this doesn't touch you."],
    ms: [0, "服务商只持 1 把钥匙。它倒闭了，你用自己的 2 把照样能花。", "The service holds only 1 key. If it vanishes, your own 2 keys still spend."] } },
  freeze: { t: ["账户被冻结（合规审查、法院命令、制裁）", "Account frozen (compliance review, court order, sanctions)"], o: {
    ex: [2, "提币按钮失效，何时解冻由对方决定。", "The withdraw button stops working; when it thaws is up to them."],
    etf: [2, "券商可以限制账户，份额卖不出去。", "The broker can restrict the account and block sales."],
    hot: [0, "技术上没人能替你冻结或转走链上的币（法律义务仍然适用）。", "Technically nobody can freeze or move your on-chain coins for you (legal obligations still apply)."],
    hw: [0, "技术上没人能替你冻结或转走链上的币（法律义务仍然适用）。", "Technically nobody can freeze or move your on-chain coins for you (legal obligations still apply)."],
    ms: [1, "服务商可能拒绝联署，但你自己持有的 2 把钥匙足够花钱。", "The service may refuse to co-sign, but your own 2 keys are enough to spend."] } },
  lost: { t: ["手机或签名设备丢了", "Your phone or signing device is lost"], o: {
    ex: [0, "换台设备登录，走账户找回流程。", "Log in from another device and go through account recovery."],
    etf: [0, "换台设备登录券商账户即可。", "Log into the broker from another device."],
    hot: [0, "在新手机上用助记词恢复。（捡到手机的人若能解锁，就可能先下手，所以尽快把币转到新钱包。）", "Restore from the seed phrase on a new phone. (If the finder can unlock the phone they might move first, so sweep to a new wallet quickly.)"],
    hw: [0, "买一台新设备，用助记词恢复；设备有 PIN，捡到的人用不了。", "Buy a new device and restore from the seed; the lost one is PIN-protected."],
    ms: [0, "丢 1 把还剩 2 把。尽快换一套新钥匙，重新建立多签。", "Lose 1, keep 2. Rotate to a fresh key set and rebuild the multisig soon."] } },
  fire: { t: ["家里失火：设备和家里的备份一起受损", "House fire: devices and the home backup are damaged"], o: {
    ex: [0, "与你家的火灾无关。", "Unrelated to your house fire."],
    etf: [0, "与你家的火灾无关。", "Unrelated to your house fire."],
    hot: [2, "手机和唯一的纸质备份都烧了：币永远锁死。这就是要有异地第二份的原因。", "Phone and the only paper backup both burned: the coins are locked forever. This is why you need a second copy elsewhere."],
    hw: [1, "钢板备份一般能扛住住宅火灾，找出来就能恢复；但如果它和设备一起丢了或被偷，就危险了。", "A steel backup usually survives a house fire and can be dug out; but if it is lost or stolen along with the device, you are in trouble."],
    ms: [0, "三把钥匙分放三处，一处失火只少 1 把。", "Three keys in three places: one fire costs you only 1 key."] } },
  death: { t: ["你意外离世，没留下任何说明", "You die unexpectedly with no instructions"], o: {
    ex: [1, "继承人可以凭死亡证明等材料走交易所的继承流程：繁琐，但通常可行，前提是他们知道这个账户存在。", "Heirs can go through the exchange's estate process with a death certificate: tedious but usually workable, if they know the account exists."],
    etf: [0, "券商账户按常规遗产流程处理。", "The brokerage account goes through the normal estate process."],
    hot: [2, "家人不知道助记词在哪、是什么、怎么用：币大概率永远锁死。", "Family don't know where the seed is, what it is, or how to use it: the coins are most likely locked forever."],
    hw: [2, "一个设备加一块刻着 12 个单词的钢板，家人未必认得出来，更未必会用。", "A device and a steel plate with 12 words: family may not recognize them, let alone use them."],
    ms: [1, "服务商可以配合继承人，但要事先写好说明、安排好流程。", "The service can help heirs, but only if instructions and a process were set up in advance."] } },
  phish: { t: ["你在钓鱼网站上输入了登录信息或助记词", "You type your login or seed phrase into a phishing site"], o: {
    ex: [1, "骗子登录后会尝试提币。硬件密钥两步验证和提币白名单能挡住大部分。", "The scammer logs in and tries to withdraw. Hardware-key 2FA and withdrawal allow-lists stop most of it."],
    etf: [1, "券商账户被盗用的风险存在，但卖出后把现金转走通常更难。", "Account takeover is possible, but selling and moving the cash out is usually harder."],
    hot: [2, "输入助记词 = 交出全部币。几分钟内就会被转空。", "Typing the seed = handing over everything. It will be emptied within minutes."],
    hw: [2, "硬件钱包也救不了：你交出去的是助记词本身。", "The hardware wallet can't help: you gave away the seed phrase itself."],
    ms: [0, "一组助记词只对应 1 把钥匙，骗子还差 1 把。赶快换掉被泄露的那把。", "One seed phrase is only 1 key; the scammer is still 1 short. Replace the leaked key quickly."] } },
  malware: { t: ["电脑或手机中了恶意软件", "Your computer or phone gets malware"], o: {
    ex: [1, "会话可能被劫持；提币白名单和延迟提币是保护。", "Sessions can be hijacked; allow-lists and withdrawal delays protect you."],
    etf: [1, "同样有账户被盗用的风险，但把钱转出去更难。", "Same account-takeover risk, but getting money out is harder."],
    hot: [2, "恶意软件可以读走私钥，或偷换你复制的地址。", "Malware can read the key, or swap the addresses you copy."],
    hw: [0, "私钥不出设备；只要在设备屏幕上核对收款地址，偷换就会被发现。", "The key never leaves the device; check the address on its screen and a swap is caught."],
    ms: [0, "每个签名设备都会显示交易内容，恶意软件一台电脑拿不到 2 把钥匙。", "Each signer shows the transaction; malware on one computer can't reach 2 keys."] } },
  wrench: { t: ["有人上门胁迫你转账", "Someone threatens you in person to make you pay"], o: {
    ex: [1, "提币可能有延迟和审核，但你多半只能照办。人身安全永远第一。", "Withdrawals may have delays and reviews, but you will likely have to comply. Your safety comes first."],
    etf: [1, "卖出、转账都要时间，但你多半只能照办。人身安全永远第一。", "Selling and transferring take time, but you will likely have to comply. Your safety comes first."],
    hot: [2, "手机在手就能立刻转空。低调、不炫富是最好的防护。", "With the phone in hand, it can be emptied at once. Discretion is the best protection."],
    hw: [2, "设备和 PIN 就在家里，同样可以当场转走。", "Device and PIN are at home; it can be moved on the spot."],
    ms: [1, "其他钥匙在别处，你物理上无法立刻转出；这种延迟只有在别人知道时才有威慑力。", "The other keys are elsewhere, so you physically can't pay at once; that delay deters only if attackers know about it."] } },
  fork: { t: ["比特币分叉出一个新币", "Bitcoin forks and a new coin appears"], o: {
    ex: [1, "由交易所决定是否支持、是否分给你。", "The exchange decides whether to support it and credit you."],
    etf: [2, "按发行文件，信托通常不会把分叉币分给份额持有人。", "Per the offering documents, the trust generally doesn't pass fork coins to shareholders."],
    hot: [0, "你的私钥在两条链上都有效，由你自己决定（小心重放攻击）。", "Your keys work on both chains; you decide (beware of replay attacks)."],
    hw: [0, "你的私钥在两条链上都有效，由你自己决定（小心重放攻击）。", "Your keys work on both chains; you decide (beware of replay attacks)."],
    ms: [0, "你们的钥匙在两条链上都有效，按多签规则一起决定。", "Your keys work on both chains; decide together under the multisig rules."] } },
  pay: { t: ["你想直接付款给别人（链上或闪电）", "You want to pay someone directly (on chain or Lightning)"], o: {
    ex: [1, "要先提币或使用交易所自带的转账功能，可能有手续费和审核。", "You must withdraw first or use the exchange's own transfer feature; fees and reviews may apply."],
    etf: [2, "份额不能用来付款，只能先卖出换成现金。", "Shares can't pay anyone; you must sell them for cash first."],
    hot: [0, "扫码、签名、广播，几秒完成。", "Scan, sign, broadcast: done in seconds."],
    hw: [0, "拿出设备确认一下就能付。", "Bring out the device, confirm, and pay."],
    ms: [0, "可以付，只是要凑齐 2 个签名，比单签慢一些。", "You can, but gathering 2 signatures is slower than single-sig."] } },
};
const ICON = ["✓", "△", "✗"], CLS = ["ok", "hl", "bad"];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const L = (a) => (en ? a[1] : a[0]);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧪 ${T("托管方式 × 倒霉的一天", "How you hold × a bad day")} <small>${T("定性判断，不是法律或投资建议", "qualitative, not legal or investment advice")}</small></div>
    <div class="demo-block"><div class="demo-label">${T("你怎样持有比特币？", "How do you hold your bitcoin?")}</div>${seg("cu-r", ROUTES.map((r) => [r[0], `${r[1]} ${en ? r[3] : r[2]}`]), "hot")}</div>
    <div class="demo-block"><div class="demo-label">${T("发生了什么？", "What happens?")}</div>${seg("cu-s", Object.entries(S).map(([k, v]) => [k, L(v.t)]), "phish")}</div>
    <div class="scn" id="cu-out"></div>
    <div class="demo-btns"><button class="demo-btn" id="cu-mx">🗺️ ${T("显示 / 隐藏完整矩阵", "Show / hide the full matrix")}</button></div>
    <div id="cu-matrix"></div>
    <p class="demo-tip">${T("固定一个场景，逐个切换持有方式；再打开完整矩阵，看看没有哪一列全是 ✓。多签那一列在“被骗走助记词”和“失火”下特别稳，代价是在“付款”和“继承”上需要多一些安排。", "Fix one scenario and switch between routes; then open the full matrix and notice that no column is all ✓. The multisig column holds up especially well against “phishing” and “fire”, at the cost of a bit more arrangement for “paying” and “inheritance”.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let r = "hot", s = "phish", showMx = false;
  function draw() {
    const o = S[s].o[r], route = ROUTES.find((x) => x[0] === r);
    const score = Object.values(S).reduce((a, sc) => a + (sc.o[r][0] === 0 ? 1 : 0), 0);
    $("#cu-out").innerHTML = `<div class="scn-q">${route[1]} ${en ? route[3] : route[2]} · ${L(S[s].t)}</div>
      <div><span class="tag ${CLS[o[0]]}">${ICON[o[0]]} ${[T("基本没事", "Largely fine"), T("看情况", "Depends"), T("很可能损失", "Likely loss")][o[0]]}</span> ${en ? o[2] : o[1]}</div>
      <div class="scn-meta">${T(`这种方式在 ${Object.keys(S).length} 个场景里有 ${score} 个“基本没事”。`, `This route is “largely fine” in ${score} of ${Object.keys(S).length} scenarios.`)}</div>`;
    $("#cu-matrix").innerHTML = !showMx ? "" : `<div style="overflow-x:auto"><table style="border-collapse:collapse;font-size:13px;min-width:520px">
      <tr><th style="text-align:left;padding:4px">${T("场景", "Scenario")}</th>${ROUTES.map((x) => `<th style="padding:4px" title="${en ? x[3] : x[2]}">${x[1]}</th>`).join("")}</tr>
      ${Object.entries(S).map(([k, v]) => `<tr style="border-top:1px solid var(--line)"><td style="padding:4px">${L(v.t)}</td>${ROUTES.map((x) => `<td style="text-align:center;padding:4px"><span class="tag ${CLS[v.o[x[0]][0]]}">${ICON[v.o[x[0]][0]]}</span></td>`).join("")}</tr>`).join("")}
    </table></div><div class="demo-meta">${ROUTES.map((x) => `${x[1]} ${en ? x[3] : x[2]}`).join(" · ")}</div>`;
  }
  onSeg(root, "cu-r", (v) => { r = v; draw(); });
  onSeg(root, "cu-s", (v) => { s = v; draw(); });
  $("#cu-mx").addEventListener("click", () => { showMx = !showMx; draw(); });
  draw();
}
