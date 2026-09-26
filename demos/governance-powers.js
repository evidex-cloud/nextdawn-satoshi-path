// Inline demo · governance-powers — pick an action and see which groups can actually do it on their own.
// Four roles: developers/maintainers, miners/pools, economic nodes, users/holders. Each verdict is yes / partly / no
// with a one-line reason, so readers can test their mental model of "who controls Bitcoin".

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const ROLES = [["dev", T("开发者", "Developers")], ["min", T("矿工", "Miners")], ["eco", T("经济节点", "Economic nodes")], ["usr", T("用户与持有者", "Users & holders")]];
  // v: 2 = yes, 1 = partly / only for themselves, 0 = no
  const ACTIONS = [
    { q: T("把 2100 万上限改成 2200 万", "Change the 21 M cap to 22 M"),
      v: { dev: [1, T("能写代码，但没人必须运行", "can write the code; nobody has to run it")], min: [0, T("超发的区块会被所有节点拒绝", "blocks with extra coins are rejected by every node")], eco: [1, T("只能决定自己接受哪条链", "can only decide which chain they accept")], usr: [1, T("只能选择自己运行什么", "can only choose what they run themselves")] },
      out: T("任何一方都做不到。只有几乎所有人都自愿运行新规则才行，否则只会分叉出一种新币。", "No group can. Only if nearly everyone chooses to run the new rules; otherwise it just forks off a new coin.") },
    { q: T("拖延或拒绝打包某一笔交易", "Delay or refuse a particular transaction"),
      v: { dev: [0, T("代码管不到矿工选什么交易", "code doesn't choose miners' transactions")], min: [2, T("在自己的区块里可以，按算力占比生效", "in their own blocks, in proportion to their share")], eco: [1, T("可以不转发（政策），但拦不住矿工", "can refuse to relay (policy) but can't stop a miner")], usr: [1, T("同上：只管自己的节点", "same: only their own node")] },
      out: T("矿工能拖延，但只要还有别的矿工愿意打包，交易迟早会确认。", "Miners can delay it, but as long as some other miner will include it, it confirms eventually.") },
    { q: T("拒绝一个违反规则的区块", "Reject a block that breaks the rules"),
      v: { dev: [0, T("开发者不替你验证", "developers don't validate for you")], min: [2, T("不在它上面继续挖", "by not building on it")], eco: [2, T("每个全节点自动拒绝", "every full node rejects it automatically")], usr: [2, T("运行全节点就能", "if they run a full node")] },
      out: T("这是全节点每天都在做的事，不需要任何人协调。", "Full nodes do this every day, with no coordination needed.") },
    { q: T("把代码合并进 Bitcoin Core", "Merge code into Bitcoin Core"),
      v: { dev: [2, T("维护者有合并权限（经过评审）", "maintainers hold merge rights (after review)")], min: [0, T("没有合并权限", "no merge rights")], eco: [0, T("没有合并权限", "no merge rights")], usr: [1, T("可以评审，或者自己分叉代码", "can review, or fork the code themselves")] },
      out: T("合并进一个软件项目，不等于改变了比特币：还要有人安装。", "Merging into one software project is not changing Bitcoin: people still have to install it.") },
    { q: T("拖住一个由矿工激活的软分叉", "Stall a miner-activated soft fork"),
      v: { dev: [1, T("决定激活参数（门槛、时间）", "choose the activation parameters")], min: [2, T("95% 门槛下，略多于 5% 不发信号就够", "at a 95% threshold, a little over 5% not signaling is enough")], eco: [1, T("可以支持 UASF 来反制", "can back a UASF in response")], usr: [1, T("同上", "same")] },
      out: T("这正是 2016–2017 年 SegWit 的处境，最后靠 UASF 和 BIP91 打破僵局。", "That is exactly where SegWit stood in 2016–2017, until a UASF and BIP91 broke the deadlock.") },
    { q: T("决定分裂之后哪条链叫“比特币”", "Decide which chain is “bitcoin” after a split"),
      v: { dev: [0, T("只能表态", "can only give an opinion")], min: [1, T("算力往往跟着价格走", "hashrate tends to follow the price")], eco: [2, T("决定入账和交易哪条链", "decide which chain they credit and trade")], usr: [2, T("用买卖和持有给两条链定价", "price both chains by buying, selling, holding")] },
      out: T("经济多数和市场说了算；2017 年 BCH 分裂和 SegWit2x 取消都是这样定下的。", "The economic majority and the market decide; that is how the 2017 BCH split and SegWit2x's cancellation were settled.") },
    { q: T("改变默认的转发政策", "Change default relay policy"),
      v: { dev: [2, T("每个版本都可以改默认值", "each release can change defaults")], min: [2, T("自己的区块模板自己定", "they set their own templates")], eco: [2, T("自己的节点可以改配置", "can reconfigure their own nodes")], usr: [2, T("同上", "same")] },
      out: T("政策是本地的，谁都能改自己的；但这不改变共识，也不分裂链。", "Policy is local, and anyone can change their own; it changes neither consensus nor the chain.") },
    { q: T("花掉别人的币", "Spend someone else's coins"),
      v: { dev: [0, T("没有私钥", "no private key")], min: [0, T("无效签名的交易进不了有效区块", "an invalid signature can't be in a valid block")], eco: [0, T("托管的除外：那本来就是他们拿着钥匙", "except coins they custody, where they hold the keys")], usr: [0, T("只能花自己的", "only their own")] },
      out: T("只有私钥持有者能花。所以第 ① 把钥匙“所有权”不受治理左右。", "Only the keyholder can. That is why Key ① — Ownership is outside anyone's governance.") },
  ];
  const MARK = [["bad", T("不能", "No")], ["hl", T("部分 / 仅限自己", "Partly / only their own")], ["ok", T("能", "Yes")]];

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🗝️ ${T("谁能做到？", "Who can actually do it?")} <small>${T("先猜，再点", "guess first, then click")}</small></div>
    <div class="demo-btns" id="gp-acts">${ACTIONS.map((a, i) => `<button type="button" class="demo-btn" data-i="${i}">${a.q}</button>`).join("")}</div>
    <div id="gp-out"></div>
    <p class="demo-tip">${T("注意“能”一栏有多稀少：真正单方面能做到的，只有矿工拖延交易、节点拒绝无效区块、维护者合并代码、以及各自修改本地政策。改变共识规则那一行，四个格子都不是“能”。", "Notice how rare a plain “yes” is: miners delaying transactions, nodes rejecting invalid blocks, maintainers merging code, and everyone changing their own local policy. In the row that changes consensus, not one cell says “yes”.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  function show(i) {
    const a = ACTIONS[i];
    root.querySelectorAll("#gp-acts button").forEach((b) => { b.style.borderColor = +b.dataset.i === i ? "var(--orange)" : ""; });
    $("#gp-out").innerHTML = `<div class="detail"><div class="dk">${a.q}</div>
      <div class="kv">${ROLES.map(([k, name]) => `<span class="k">${name}</span><span class="v" style="font-family:inherit;font-size:13.5px"><span class="tag ${MARK[a.v[k][0]][0]}">${MARK[a.v[k][0]][1]}</span> ${a.v[k][1]}</span>`).join("")}</div>
      <div>${a.out}</div></div>`;
  }
  $("#gp-acts").addEventListener("click", (e) => { const b = e.target.closest("button[data-i]"); if (b) show(+b.dataset.i); });
  show(0);
}
