// Main demo · quantum-holder — a calm, personal checklist. Answers → holderPlan() in _quantum.js (tested) → ordered actions.
// Not financial advice; no prices; nothing leaves the page.
import { esc } from "./_viz.js";
import { holderPlan } from "./_quantum.js";

const Q = [
  ["p2pk", "我有 2010 年前后挖出、从没动过的币（P2PK）", "I hold coins mined around 2010 that never moved (P2PK)"],
  ["reused", "我反复用同一个地址收款，而且从它花过钱", "I receive to the same address repeatedly and have spent from it"],
  ["taproot", "我的长期储蓄放在 bc1p… 开头的 Taproot 地址", "My long-term savings sit at bc1p… (Taproot) addresses"],
  ["longHorizon", "这些币我打算放 5 年以上不动", "I plan to leave these coins untouched for 5+ years"],
  ["xpub", "我把钱包的 xpub/zpub 给过记账软件、服务器或别人", "I gave my wallet's xpub/zpub to a portfolio app, a server or someone else"],
  ["exchange", "我有一部分币放在交易所或 ETF 里", "Some of my bitcoin sits on an exchange or in an ETF"],
];
const ACT = {
  "never-seed": ["永远不交出助记词，也不往陌生地址“先转币”", "Never hand over your seed phrase, and never “send first” to a stranger's address", "任何“抗量子迁移”“加密升级”如果要你输入助记词或先把币转过去，就是诈骗。真正的迁移会是你自己的钱包里的一个新地址类型。", "Any “quantum migration” or “encryption upgrade” that asks for your seed or for coins up front is a scam. A real migration will be a new address type inside your own wallet."],
  "move-p2pk": ["把 P2PK 老币挪到一个全新的哈希型地址", "Move old P2PK coins to a fresh hash-type address", "P2PK 的公钥一直摆在链上。挪到从未用过的 P2WPKH 地址后，链上就只剩哈希。先小额试一笔，确认能收到。", "A P2PK output has shown its key since day one. Moved to a never-used P2WPKH address, only a hash remains on chain. Test with a small amount first."],
  "move-reused": ["把复用地址上的余额挪到新地址", "Move balances off reused addresses", "从一个地址花过钱，它的公钥就永久公开了，剩下的余额是长期暴露。用钱包的“币控制”把这些币转到新地址，找零也去新地址。", "Once an address has been spent from, its key is public forever and the remaining balance is long-exposed. Use coin control to move those coins to fresh addresses, change included."],
  "no-reuse": ["每次收款都用新地址", "Use a fresh address for every receipt", "这是最便宜、最有效的一步：公钥只在你花钱的那几分钟露面。现代 HD 钱包默认就这样做，别手动复制旧地址。", "The cheapest and most effective habit: your key then shows only for the minutes a spend waits. Modern HD wallets do this by default; don't paste an old address."],
  "hashed-savings": ["长期储蓄考虑用 P2WPKH（bc1q…）而不是 P2TR", "For long-term savings, consider P2WPKH (bc1q…) over P2TR", "Taproot 输出里直接放着公钥。只要量子风险还没解除，长期不动的币放在只露哈希的地址里更稳妥。日常小额花销用 Taproot 没有问题。", "A Taproot output holds the key itself. While the quantum question is open, coins that will sit for years are better at addresses that show only a hash. Taproot is fine for everyday spending."],
  "xpub": ["别再到处分享 xpub；必要时换一个新账户", "Stop sharing xpubs; if needed, start a new account", "拿到 xpub 的人能算出你所有非硬化地址的公钥，包括还没用过的。如果 xpub 已经给了很多地方，可以在新账户（新的派生路径）里收新币。", "Whoever holds your xpub can compute the public keys of all your non-hardened addresses, even unused ones. If it has gone to many places, receive new coins in a new account (a new derivation path)."],
  "exchange": ["交易所/ETF 里的币：你控制不了钥匙，看托管方的公告", "Coins on an exchange or in an ETF: you don't hold the keys, so follow the custodian's official notices", "托管方会自己迁移（2026 年 12 月已有交易所把大量币挪到从未暴露公钥的新地址的报道）。只通过官方渠道核实，不要点私信里的链接。", "The custodian migrates on its own (in Dec 2026 an exchange was reported to move large balances to addresses that had never revealed a key). Verify only through official channels; never click links in DMs."],
  "watch-bips": ["关注真实的 BIP 和钱包更新，而不是新闻标题", "Watch real BIPs and wallet releases, not headlines", "截至 2026 年 12 月 9 日：BIP360（P2MR）和 BIP361 是草案；新的 SHRINCS + P-521 设计还只是论坛帖，BIP 草案预计 2027 年 1 月底前出来。什么都还没激活。", "As of 9 Dec 2026: BIP360 (P2MR) and BIP361 are Drafts; the new SHRINCS + P-521 design is a forum post, with BIP drafts expected by the end of January 2027. Nothing is active."],
  "test-small": ["真正的新地址类型上线后：先小额试，再搬大额", "When a real new address type ships: test small, then move the rest", "新代码、新签名方案都可能有实现错误。等它在你信任的钱包里正式发布、软分叉激活后，先转一小笔、再从它花出去一次，确认整个流程都通。", "New code and new signature schemes can have bugs. Once it ships in a wallet you trust and the soft fork is active, send a small amount, spend it back out once, and only then move the rest."],
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧭 ${T("我的量子清单", "My quantum checklist")} <small>${T("勾选符合你的情况", "tick what applies to you")}</small></div>
    <div class="demo-block">${Q.map(([k, zh, e]) => `<label class="demo-check" style="display:block"><input type="checkbox" data-q="${k}"> ${esc(en ? e : zh)}</label>`).join("")}</div>
    <div class="stat-row" id="qd-stats"></div>
    <div id="qd-plan"></div>
    <p class="demo-tip">${T("什么都不勾，清单也有四条——那是每个人都该做的。再勾“反复用同一个地址”，第一优先级里多了一条。注意清单里没有“现在就买/卖”：这不是投资建议，量子问题也不是靠交易解决的。", "With nothing ticked the list still has four items — those apply to everyone. Tick “same address repeatedly” and a new first-priority item appears. Notice the list never says “buy” or “sell”: this is not investment advice, and the quantum question is not solved by trading.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  function draw() {
    const a = {}; root.querySelectorAll("input[data-q]").forEach((c) => { a[c.dataset.q] = c.checked; });
    a.xpubShared = a.xpub;
    const plan = holderPlan(a);
    const n1 = plan.filter((p) => p.priority === 1).length;
    $("#qd-stats").innerHTML = `<div class="stat"><div class="k">${T("现在就做", "Do now")}</div><div class="v ${n1 > 1 ? "neg" : "pos"}">${n1}</div><div class="s">${T("优先级 1", "priority 1")}</div></div>
      <div class="stat"><div class="k">${T("这个月内", "This month")}</div><div class="v">${plan.filter((p) => p.priority === 2).length}</div><div class="s">${T("优先级 2", "priority 2")}</div></div>
      <div class="stat"><div class="k">${T("持续关注", "Keep watching")}</div><div class="v">${plan.filter((p) => p.priority === 3).length}</div><div class="s">${T("优先级 3", "priority 3")}</div></div>`;
    $("#qd-plan").innerHTML = plan.map((p, i) => {
      const [zt, et, zd, ed] = ACT[p.id];
      return `<div class="demo-block"><div class="demo-label"><span class="tag ${p.priority === 1 ? "bad" : p.priority === 2 ? "hl" : "ok"}">P${p.priority}</span> ${i + 1}. ${esc(en ? et : zt)}</div><div class="demo-meta" style="margin:0">${esc(en ? ed : zd)}</div></div>`;
    }).join("");
  }
  root.querySelectorAll("input[data-q]").forEach((c) => c.addEventListener("change", draw));
  draw();
}
