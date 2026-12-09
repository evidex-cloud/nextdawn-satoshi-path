// Main demo · quantum-hype — "Triage the message": six made-up messages modelled on real December 2026 patterns.
// Tick the red flags you see; the verdict comes from hypeScore() in _quantum.js (tested). Compare with the course's reading.
import { esc } from "./_viz.js";
import { RED_FLAGS, hypeScore } from "./_quantum.js";

const FLAG_TEXT = {
  seed: ["要你的助记词、私钥或钱包文件", "Asks for your seed phrase, private key or wallet file"],
  sendFirst: ["要你先把币转过去“升级/验证/保护”", "Asks you to send coins first to “upgrade”, “verify” or “protect” them"],
  newToken: ["要你买一种新的“抗量子”币或代币", "Wants you to buy a new “quantum-safe” coin or token"],
  urgency: ["倒计时、截止日期、“24 小时内”", "Countdown, deadline, “within 24 hours”"],
  impersonation: ["自称交易所、钱包厂商或“比特币官方”", "Claims to be an exchange, wallet maker or “Bitcoin official”"],
  unverifiable: ["“AI/量子破解了”，却没有签名、没有论文", "“AI/quantum cracked it” with no signature and no paper"],
  noBip: ["“比特币已经升级”，却没有 BIP、没有发布、没有激活", "“Bitcoin has upgraded” with no BIP, no release, no activation"],
  guarantee: ["保证收益或“100% 抗量子”", "Guaranteed returns or “100% quantum-proof”"],
};
const SCENARIOS = [
  { flags: ["seed", "urgency", "impersonation"],
    zh: "【某交易所安全中心】检测到量子攻击风险！请在 24 小时内把 BTC 迁移到我们的抗量子金库：打开 exchange-quantum-safe 点 io，输入你的 12 个助记词完成验证。",
    en: "[Exchange Security Center] Quantum attack risk detected! Within 24 hours, migrate your BTC to our quantum-safe vault: open exchange-quantum-safe dot io and enter your 12 seed words to verify.",
    why: ["三个红旗，其中一个是致命的：任何正规机构都不会要助记词。2026 年 12 月 3 日，币安就公开说过它“永远不会”让你把资金转进“抗量子钱包”或交出助记词。", "Three flags, one of them fatal: no legitimate company ever asks for a seed phrase. On 3 Dec 2026 Binance said publicly that it will “never” ask you to move funds to a “quantum-safe wallet” or share your seed phrase."] },
  { flags: ["newToken", "urgency", "guarantee"],
    zh: "QBTC：唯一真正抗量子的比特币！预售周五结束，量子日一到，旧比特币归零，QBTC 保证百倍。",
    en: "QBTC: the only truly quantum-proof Bitcoin! Presale ends Friday. When Q-day comes, old bitcoin goes to zero and QBTC is guaranteed to 100x.",
    why: ["比特币的升级会以软分叉的形式在比特币本身上发生，不需要你买一种新币。“保证百倍”本身就足以判定。", "Bitcoin's upgrade would happen on Bitcoin itself as a soft fork; it does not require buying a new coin. “Guaranteed 100x” settles it on its own."] },
  { flags: ["unverifiable"],
    zh: "重磅：某 AI 刚刚在 0.8 秒内从公钥算出了中本聪的私钥！附截图。",
    en: "BREAKING: an AI just computed Satoshi's private key from the public key in 0.8 seconds! Screenshot attached.",
    why: ["截图什么也证明不了。真正拿到私钥的人可以用它对一条新消息签名，任何人几秒内就能验证（见本课的“拿出证明”小演示）。没有签名，就当它没发生。", "A screenshot proves nothing. Someone who really had the key could sign a fresh message with it, and anyone could check that in seconds (see this lesson's “prove it” widget). No signature, no claim."] },
  { flags: ["sendFirst", "noBip", "impersonation"],
    zh: "Bitcoin Core 官方：量子升级已上线。把你的 BTC 转到下面这个地址，系统会在新链上为你重新发行等量抗量子 BTC。",
    en: "Bitcoin Core official: the quantum upgrade is live. Send your BTC to the address below and the system will re-issue the same amount of quantum-safe BTC on the new chain.",
    why: ["Bitcoin Core 没有“官方客服”，也不会让任何人把币转给别人来“重新发行”。截至 2026 年 12 月 9 日，没有任何抗量子提案被激活，连 BIP 编号都还没有。", "Bitcoin Core has no “official support” and never asks anyone to send coins to be “re-issued”. As of 9 Dec 2026 no quantum-resistant proposal is active; the new design doesn't even have a BIP number yet."] },
  { flags: ["urgency", "unverifiable"],
    zh: "专家预测：Q-Day 就在 2027 年！你的比特币还剩不到 12 个月。点这里看倒计时。",
    en: "Experts predict Q-Day in 2027! Your bitcoin has less than 12 months left. Click here for the countdown.",
    why: ["没有人能给出 Q-Day 的日期，量子计算的资源估计也只是估计。倒计时页面通常是在卖课、卖币或卖“咨询”。不是诈骗也是恐慌营销。", "No one can date Q-day, and resource estimates are only estimates. Countdown pages are usually selling a course, a coin or “consulting”. If not a scam, it is fear marketing."] },
  { flags: [],
    zh: "Delving Bitcoin 论坛上，十位署名开发者发布了一种新输出类型的设计草稿，说会在 2027 年 1 月底前拿出带代码的 BIP 草案，欢迎公开评审；同时明确说“不知道有任何具体攻击”。",
    en: "On the Delving Bitcoin forum, ten named developers post a draft design for a new output type, say BIP drafts with code should follow by the end of January 2027, invite public review, and state that they are “not aware of any concrete attacks”.",
    why: ["这才是比特币升级真正的样子：署名、公开、可以反驳、慢，而且不要求你现在做任何事。它和上面几条最大的区别是：没有人向你要东西。", "This is what a real Bitcoin upgrade looks like: named, public, open to rebuttal, slow, and asking nothing of you right now. The biggest difference from the others: nobody wants anything from you."] },
];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const L = (pair) => (en ? pair[1] : pair[0]);
  const verdictTag = (v) => v === "scam" ? `<span class="tag bad">${T("诈骗", "scam")}</span>` : v === "suspicious" ? `<span class="tag hl">${T("可疑 / 恐慌营销", "suspicious / fear marketing")}</span>` : `<span class="tag ok">${T("没有红旗", "no red flags")}</span>`;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🚩 ${T("给这条消息分诊", "Triage the message")} <small>${T("六条虚构消息，套路来自 2026 年 12 月的真实情况", "six made-up messages, patterns from December 2026")}</small></div>
    <div class="demo-block"><div class="demo-btns" id="qh-tabs">${SCENARIOS.map((_, i) => `<button class="demo-btn" data-s="${i}">${T("消息", "Message")} ${i + 1}</button>`).join("")}</div></div>
    <div class="demo-block"><div class="demo-out" id="qh-msg" style="white-space:normal"></div></div>
    <div class="demo-block"><div class="demo-label">${T("你看到了哪些红旗？", "Which red flags do you see?")}</div>
      <div id="qh-flags">${Object.keys(RED_FLAGS).map((f) => `<label class="demo-check" style="display:block"><input type="checkbox" data-f="${f}"> ${esc(L(FLAG_TEXT[f]))}</label>`).join("")}</div>
      <div class="demo-btns" style="margin-top:8px"><button class="demo-btn" id="qh-go">${T("看判定", "Show verdict")}</button></div></div>
    <div id="qh-out"></div>
    <p class="demo-tip">${T("先自己勾，再点“看判定”。注意第 6 条：真正的升级没有一个红旗。任何一条“要助记词”或“先转币”都直接判为诈骗，不管别的看起来多专业。", "Tick first, then press “Show verdict”. Notice message 6: a real upgrade raises no red flags at all. Any “give us your seed” or “send coins first” is a scam outright, however professional the rest looks.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let cur = 0;
  function show(i) {
    cur = i;
    root.querySelectorAll("#qh-tabs button").forEach((b) => b.classList.toggle("sel", +b.dataset.s === i));
    $("#qh-msg").textContent = en ? SCENARIOS[i].en : SCENARIOS[i].zh;
    root.querySelectorAll("#qh-flags input").forEach((c) => { c.checked = false; });
    $("#qh-out").innerHTML = "";
  }
  function judge() {
    const S = SCENARIOS[cur];
    const mine = [...root.querySelectorAll("#qh-flags input")].filter((c) => c.checked).map((c) => c.dataset.f);
    const you = hypeScore(mine), ref = hypeScore(S.flags);
    const missed = S.flags.filter((f) => !mine.includes(f)), extra = mine.filter((f) => !S.flags.includes(f));
    $("#qh-out").innerHTML = `<div class="stat-row">
        <div class="stat"><div class="k">${T("按你勾的红旗", "From your flags")}</div><div class="v">${verdictTag(you.verdict)}</div><div class="s">${T("分数", "score")} ${you.score}/100</div></div>
        <div class="stat"><div class="k">${T("课程的判读", "The course's reading")}</div><div class="v">${verdictTag(ref.verdict)}</div><div class="s">${T("分数", "score")} ${ref.score}/100</div></div>
      </div>
      ${missed.length ? `<div class="demo-log warn">${T("漏掉的红旗：", "Missed flags: ")}${missed.map((f) => esc(L(FLAG_TEXT[f]))).join("；")}</div>` : ""}
      ${extra.length ? `<div class="demo-log">${T("你多勾的：", "You also ticked: ")}${extra.map((f) => esc(L(FLAG_TEXT[f]))).join("；")}</div>` : ""}
      <div class="demo-meta">${esc(L(S.why))}</div>`;
  }
  root.querySelectorAll("#qh-tabs button").forEach((b) => b.addEventListener("click", () => show(+b.dataset.s)));
  $("#qh-go").addEventListener("click", judge);
  show(0);
}
