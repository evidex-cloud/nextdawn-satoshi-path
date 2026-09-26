---
id: digital-cash
prereqs: money, fiat
demo: digital-cash
---

# 数字现金的难题：复制、双花与中间人

## @hook
在互联网上复制一个文件不花钱，复制一张“数字钞票”也不花钱。没有中间人记账，怎样阻止同一枚币被花两次？从 1982 年到 2008 年，一代密码学家各自拼上了一块拼图，最后一块直到比特币才补齐。

## @bridge
[[fiat]] 的结论是：钱存在别人的账本上，别人就能改它。那为什么不干脆去掉中间人，直接在网上传递数字钱？这一课讲清楚为什么这么难：**双花问题**、请记账员的代价、比特币之前的六次尝试，以及两个分布式系统里的老难题（拜占庭将军和女巫攻击）。这正是整门课的根本问题，它说明了为什么光有第 ① 把钥匙“所有权”（签名）不够，还必须有第 ② 把钥匙“顺序”。下一课 [[whitepaper]] 看中本聪怎样补上最后一块拼图。

## @intuition
### 一张可以无限复制的钞票

实物现金有一个天生的性质：一张钞票在同一时刻只能在一个人手里。我把它递给你，它就离开了我的口袋。

数字信息没有这个性质。一张照片发给一万个人，每一份都和原件一模一样，而且原件还在我手里。如果“数字钞票”只是一个文件，Mallory 就可以把同一个文件发给 Bob，再发给 Carol。两个人都以为自己收到了钱。这就是**双花**（double-spending）：同一笔钱被花了两次。

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="没有共享账本与有共享账本时的双花">
<defs><marker id="dc-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="170" y="24" text-anchor="middle" class="fx-t-b">没有共享账本</text>
<text x="510" y="24" text-anchor="middle" class="fx-t-b">有一本大家认可的账</text>
<line x1="340" y1="10" x2="340" y2="240" class="fx-grid"/>
<rect x="110" y="40" width="120" height="44" rx="8" class="fx-bad"/><text x="170" y="67" text-anchor="middle" class="fx-t-b">Mallory 的币 #7</text>
<rect x="20" y="160" width="120" height="44" rx="8" class="fx-ok"/><text x="80" y="187" text-anchor="middle" class="fx-t">Bob：收到了</text>
<rect x="200" y="160" width="120" height="44" rx="8" class="fx-ok"/><text x="260" y="187" text-anchor="middle" class="fx-t">Carol：收到了</text>
<line x1="150" y1="84" x2="90" y2="157" class="fx-line" marker-end="url(#dc-ah1)"/>
<line x1="190" y1="84" x2="250" y2="157" class="fx-line" marker-end="url(#dc-ah1)"/>
<text x="170" y="230" text-anchor="middle" class="fx-t-bad">同一枚币被花了两次</text>
<rect x="450" y="40" width="120" height="44" rx="8" class="fx-bad"/><text x="510" y="67" text-anchor="middle" class="fx-t-b">Mallory 的币 #7</text>
<rect x="450" y="105" width="120" height="36" rx="8" class="fx-hl"/><text x="510" y="128" text-anchor="middle" class="fx-t-b">账本：#7 → Bob</text>
<rect x="360" y="160" width="120" height="44" rx="8" class="fx-ok"/><text x="420" y="187" text-anchor="middle" class="fx-t">Bob：收到了</text>
<rect x="540" y="160" width="130" height="44" rx="8" class="fx-bad"/><text x="605" y="187" text-anchor="middle" class="fx-t">Carol：被拒绝</text>
<line x1="510" y1="84" x2="510" y2="102" class="fx-line" marker-end="url(#dc-ah1)"/>
<line x1="490" y1="141" x2="440" y2="157" class="fx-line" marker-end="url(#dc-ah1)"/>
<line x1="530" y1="141" x2="590" y2="157" class="fx-line fx-dash" marker-end="url(#dc-ah1)"/>
<text x="510" y="230" text-anchor="middle" class="fx-t-ok">账本只认第一笔</text>
</svg>
<figcaption>图 1 · 双花的本质：数据本身不记得“我已经被花过了”。只有一本大家都认可的账，才能说出哪一笔算数。难点在于：这本账由谁来记？</figcaption>
</figure>

### 签名也挡不住

很多人的第一反应是：用密码学啊，加个签名。数字签名确实很强，它能证明“这笔转账是 Mallory 用私钥签的，内容没被改过”，别人无法伪造。

问题是，Mallory 可以**签两次**。“币 #7 给 Bob”和“币 #7 给 Carol”是两条不同的消息，两个签名都是真的，都能验证通过。签名证明的是“Mallory 授权了这笔付款”，而不是“Mallory 没有把同一枚币付给别人”。**密码学能防伪造，防不了重复使用。**这就是为什么第 ① 把钥匙“所有权”还不够。

### 标准答案：请一个记账员

几十年来，解决双花的办法只有一个：找一个大家都信任的中间人，由这个中间人维护一本总账。Bob 收款时，银行或 PayPal 查一下账：币 #7 还没花过，就划给 Bob；Carol 再来时，账上显示已经花掉了，拒绝。

这个办法很有效，今天的电子支付几乎全靠它。但上一课已经列过它的代价：

- **手续费**：中间人要赚钱，跨境付款尤其贵；
- **可撤销**：付款可以被拒付和撤回，商家要承担欺诈风险，于是要求更多的个人信息；
- **可审查**：中间人可以冻结账户、拒绝某些付款；
- **要身份**：为了合规，中间人需要知道你是谁（KYC）；
- **单点故障**：中间人被黑、破产或关门，所有人一起受影响。

下面的主演示让 Mallory 在三种世界里各试一次双花：没有账本、有中央账本、以及有广播但没有排序规则的网络。

## @mechanics
### ① 双花问题的精确表述

把一枚数字币写成一条记录：“输出 $o$ 归公钥 $K$ 所有”。花掉它，就是用 $K$ 对应的私钥签一条消息“$o \to$ 收款人”。任何人都能用 $K$ 验证签名。

双花就是 Mallory 签出两条**都有效**的消息 $o \to \text{Bob}$ 和 $o \to \text{Carol}$。要防止它，所有参与者必须就两件事达成一致：

1. **唯一性**：同一个 $o$ 只能被花一次；
2. **顺序**：两条冲突的消息里，**哪一条在先**，另一条作废。

而且这个结论必须**事后改不了**，否则 Mallory 可以先拿到 Bob 的货，再回头“改写历史”，让付给 Carol 的那笔变成第一笔。

难就难在没有全局时钟。在一个真实的网络里，消息要经过不同的路径、不同的延迟。离 Bob 近的节点先看到“给 Bob”，离 Carol 近的节点先看到“给 Carol”。每个节点都诚实地“先到先得”，全网却分裂成了两派。**光有广播，没有排序规则，诚实的节点也无法达成一致。**

<figure>
<svg viewBox="0 0 680 210" role="img" aria-label="两个诚实节点看到的消息顺序不同">
<defs><marker id="dc-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="270" y="20" width="140" height="40" rx="8" class="fx-bad"/><text x="340" y="45" text-anchor="middle" class="fx-t-b">Mallory 同时发出</text>
<rect x="30" y="120" width="200" height="60" rx="10" class="fx-blue"/><text x="130" y="145" text-anchor="middle" class="fx-t-b">节点 A（靠近 Bob）</text><text x="130" y="167" text-anchor="middle" class="fx-t-sm">先收到 #7→Bob，后收到 #7→Carol</text>
<rect x="450" y="120" width="200" height="60" rx="10" class="fx-purple"/><text x="550" y="145" text-anchor="middle" class="fx-t-b">节点 B（靠近 Carol）</text><text x="550" y="167" text-anchor="middle" class="fx-t-sm">先收到 #7→Carol，后收到 #7→Bob</text>
<line x1="300" y1="60" x2="160" y2="117" class="fx-line-blue" marker-end="url(#dc-ah2)"/>
<line x1="380" y1="60" x2="520" y2="117" class="fx-line" marker-end="url(#dc-ah2)"/>
<text x="210" y="85" class="fx-t-sm">30 ms</text><text x="440" y="85" class="fx-t-sm">30 ms</text>
<line x1="230" y1="150" x2="447" y2="150" class="fx-line fx-dash"/>
<text x="340" y="142" text-anchor="middle" class="fx-t-bad">谁对？</text>
<text x="340" y="200" text-anchor="middle" class="fx-t-sm">两个节点都诚实地“先到先得”，结论却相反</text>
</svg>
<figcaption>图 2 · 没有全局时钟，“先”是相对的。要让全网只认一笔，需要一个所有人都能核对、又改不了的排序办法。</figcaption>
</figure>

### ② 比特币之前的六次尝试

从 1980 年代起，一批密码学家和“密码朋克”一直在尝试造出电子现金。每一次都解决了一部分，也留下了缺口。

<figure>
<svg viewBox="0 0 700 190" role="img" aria-label="电子现金尝试时间线">
<defs><marker id="dc-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="20" y1="95" x2="685" y2="95" class="fx-axis" marker-end="url(#dc-ah3)"/>
<circle cx="50" cy="95" r="6" class="fx-fill-blue"/><text x="50" y="70" text-anchor="middle" class="fx-t-b">1982</text><text x="50" y="120" text-anchor="middle" class="fx-t-sm">盲签名</text><text x="50" y="136" text-anchor="middle" class="fx-t-sm">拜占庭将军</text>
<circle cx="140" cy="95" r="6" class="fx-fill-blue"/><text x="140" y="70" text-anchor="middle" class="fx-t-b">1989</text><text x="140" y="120" text-anchor="middle" class="fx-t-sm">DigiCash</text>
<circle cx="230" cy="95" r="6" class="fx-fill-muted"/><text x="230" y="70" text-anchor="middle" class="fx-t-b">1996</text><text x="230" y="120" text-anchor="middle" class="fx-t-sm">e-gold</text>
<circle cx="310" cy="95" r="6" class="fx-fill-orange"/><text x="310" y="70" text-anchor="middle" class="fx-t-b">1997</text><text x="310" y="120" text-anchor="middle" class="fx-t-sm">Hashcash</text>
<circle cx="390" cy="95" r="6" class="fx-fill-orange"/><text x="390" y="70" text-anchor="middle" class="fx-t-b">1998</text><text x="390" y="120" text-anchor="middle" class="fx-t-sm">b-money</text>
<circle cx="470" cy="95" r="6" class="fx-fill-orange"/><text x="470" y="70" text-anchor="middle" class="fx-t-b">2004</text><text x="470" y="120" text-anchor="middle" class="fx-t-sm">RPOW</text>
<circle cx="550" cy="95" r="6" class="fx-fill-orange"/><text x="550" y="70" text-anchor="middle" class="fx-t-b">2005</text><text x="550" y="120" text-anchor="middle" class="fx-t-sm">bit gold</text>
<circle cx="640" cy="95" r="8" class="fx-fill-green"/><text x="640" y="70" text-anchor="middle" class="fx-t-b">2008</text><text x="640" y="120" text-anchor="middle" class="fx-t-ok">比特币</text>
<text x="350" y="175" text-anchor="middle" class="fx-t-sm">蓝：中心化的隐私电子现金 · 灰：中心化的数字黄金 · 橙：用计算成本造稀缺</text>
</svg>
<figcaption>图 3 · 从 1982 到 2008。前半段的系统都有一个中心服务器；后半段开始用“计算成本”制造稀缺，却一直没解决去中心化的排序问题。</figcaption>
</figure>

| 系统 | 作者 / 年代 | 解决了什么 | 缺了什么 |
|---|---|---|---|
| eCash / DigiCash | David Chaum，1982 年提出盲签名，公司 1989–1998 | 付款隐私：银行签发的币无法追踪到用户 | 靠中央铸币方记录已花掉的币；公司 1998 年破产，系统随之消失 |
| e-gold | 1996–2009 | 数字化的黄金账户，全球转账 | 完全中心化；运营者后来被以无牌经营汇款业务起诉，系统关闭 |
| Hashcash | Adam Back，1997 | 工作量证明：生产昂贵、验证便宜，用来防垃圾邮件 | 只是一次性“邮票”，不能转让，不是钱 |
| b-money | 戴维（Wei Dai），1998 | 所有参与者各自记账；用计算难题创造新币 | 没说清楚匿名的参与者怎样对同一本账达成一致 |
| RPOW | Hal Finney，2004 | 可转让的工作量证明代币 | 依赖一台运行在安全硬件里的服务器，仍是单点 |
| bit gold | Nick Szabo，1998 年构想，2005 年发表 | 把工作量证明串成链，打上时间戳，造出“数字黄金” | 所有权登记靠一组服务器投票，怕女巫攻击 |

比特币白皮书的参考文献第一条就是 b-money，工作量证明部分直接引用了 Hashcash。拼图的每一块都在这里，缺的是让它们在没有中心的情况下咬合的办法。

> [!HISTORY] 最早的比特币用户之一
> Hal Finney 做过 RPOW，也是比特币最早的支持者之一。2009 年 1 月 12 日，比特币的第一笔人与人之间的转账，就是中本聪在区块 170 里付给他的 10 BTC（[[whitepaper]] 会解码这笔交易）。

### ③ 拜占庭将军问题

1982 年，Lamport、Shostak 和 Pease 发表了一篇论文，用一个寓言描述分布式系统里最难的一类故障：几位拜占庭将军各带一支军队围住一座城，只能靠信使传话，必须**一起进攻或一起撤退**，分头行动就会失败。麻烦的是，其中一些将军是叛徒，会对不同的人说不同的话。

他们证明了一个经典结论：如果消息不带签名（信使可以转述），要在 $f$ 个叛徒存在的情况下达成一致，将军总数必须满足

$$
n \ge 3f + 1
$$

- $n$：参与者（将军）的总数；
- $f$：其中可能作恶或出错的叛徒数；
- 这个不等式的意思是：叛徒必须**少于三分之一**，诚实的人才能保证达成一致。

> [!EXAMPLE] 几位将军能容忍几个叛徒？
> 4 位将军能容忍 1 个叛徒（$4 \ge 3 \times 1 + 1$）；3 位将军里只要有 1 个叛徒，就无法保证一致。7 位将军最多容忍 2 个叛徒，因为 $7 \ge 7$，而 3 个叛徒需要至少 10 位。

带签名的消息能放宽这个界限，但所有这类经典协议都有一个共同前提：**参与者的名单是已知且固定的**。每个人都知道一共有几位将军、分别是谁。这在公司的几台服务器之间很自然，在一个任何人都能随时加入的开放网络里却不成立。

### ④ 女巫攻击：为什么“一人一票”在网上行不通

在互联网上，身份几乎是免费的。Mallory 可以开一万个节点、用一万个 IP 地址，每一个看起来都像独立的参与者。如果网络按“节点数”投票决定哪笔交易在先，Mallory 一个人就能凑出多数票。

这叫**女巫攻击**（Sybil attack），2002 年由微软研究院的 John Douceur 命名，名字来自一本讲多重人格的书。开放网络里的投票有三条路：

- **固定名单**：只让一群已知的机构投票。这又回到了“一群可信的中间人”。
- **实名认证**：一人一个身份。这需要一个发身份证的机构，还是中间人。
- **让投票花钱**：每一票都要消耗网络外部的真实资源，开再多节点也没用，能投多少票只看你愿意烧多少资源。

<figure>
<svg viewBox="0 0 680 200" role="img" aria-label="女巫攻击与工作量证明">
<text x="170" y="24" text-anchor="middle" class="fx-t-b">按节点数投票</text>
<text x="510" y="24" text-anchor="middle" class="fx-t-b">按计算量投票（工作量证明）</text>
<line x1="340" y1="10" x2="340" y2="190" class="fx-grid"/>
<circle cx="50" cy="70" r="14" class="fx-ok"/><circle cx="90" cy="70" r="14" class="fx-ok"/><circle cx="130" cy="70" r="14" class="fx-ok"/>
<circle cx="190" cy="60" r="10" class="fx-bad"/><circle cx="215" cy="60" r="10" class="fx-bad"/><circle cx="240" cy="60" r="10" class="fx-bad"/><circle cx="265" cy="60" r="10" class="fx-bad"/><circle cx="290" cy="60" r="10" class="fx-bad"/>
<circle cx="190" cy="85" r="10" class="fx-bad"/><circle cx="215" cy="85" r="10" class="fx-bad"/><circle cx="240" cy="85" r="10" class="fx-bad"/><circle cx="265" cy="85" r="10" class="fx-bad"/><circle cx="290" cy="85" r="10" class="fx-bad"/>
<text x="90" y="115" text-anchor="middle" class="fx-t-ok">3 个诚实的人</text>
<text x="240" y="115" text-anchor="middle" class="fx-t-bad">Mallory 的 10 个假身份</text>
<text x="170" y="160" text-anchor="middle" class="fx-t-bad">假身份免费：Mallory 赢</text>
<rect x="380" y="50" width="180" height="30" rx="4" class="fx-ok"/><text x="470" y="70" text-anchor="middle" class="fx-t">诚实算力 75%</text>
<rect x="560" y="50" width="60" height="30" rx="4" class="fx-bad"/><text x="590" y="70" text-anchor="middle" class="fx-t">25%</text>
<text x="510" y="115" text-anchor="middle" class="fx-t-sm">Mallory 开 1 个还是 10 个节点，算力都是 25%</text>
<text x="510" y="160" text-anchor="middle" class="fx-t-ok">票数 = 付出的计算：假身份没用</text>
</svg>
<figcaption>图 4 · 在开放网络里，身份可以随便造，计算却不能凭空造。把“投票权”绑定在难以伪造的成本上，女巫攻击就失效了。</figcaption>
</figure>

第三条路的工具早就有了：Adam Back 1997 年的 **Hashcash**。它要求发件人找到一个数，使“邮件信息 + 这个数”的哈希以 $k$ 个零比特开头。哈希输出像随机数，每次尝试成功的概率是 $2^{-k}$，所以

$$
\mathbb{E}[\text{尝试次数}] = 2^{k}
$$

- $k$：要求的前导零比特数，由验证方决定；
- $2^{-k}$：一次尝试恰好满足条件的概率；
- $\mathbb{E}[\text{尝试次数}]$：平均要试多少次。验证只需要算**一次**哈希。

> [!EXAMPLE] 一张 20 比特的邮票要多少工作？
> $k = 20$ 时，平均要试 $2^{20} = 1{,}048{,}576$ 次。浏览器每秒大约能算 50 万次 SHA-256，也就是约 2 秒；而收件人验证只算 1 次。对正常用户来说，每封邮件等 2 秒无所谓；对要发一百万封垃圾邮件的人来说，就是 2 百万秒，约 23 天。**生产昂贵、验证便宜**，这就是工作量证明的全部精髓。

::demo[digital-cash-hashcash]

中本聪在白皮书里把这个想法概括为“一 CPU 一票”：投票权按计算能力分配，而不是按 IP 地址或身份。[[mining]] 会讲比特币怎样把 Hashcash 变成一场持续的彩票，[[consensus]] 会讲节点怎样用“累计工作量最多的链”来决定顺序。

### ⑤ 拼图还差哪一块

到 2008 年，桌上已经摆着这些零件：

- **数字签名**：证明所有权（第 ① 把钥匙），见 [[signatures]]；
- **哈希链和时间戳**：Haber 和 Stornetta 1991 年提出，把文件串成一条改不了的链，见 [[ledger]]；
- **工作量证明**：Hashcash，制造难以伪造的成本；
- **P2P 网络**：不需要服务器也能传播消息；
- **计算造币的构想**：b-money、bit gold。

缺的是一个机制，让一群**匿名、可以随时进出、互不信任**的参与者，在没有名单、没有服务器的情况下，对交易顺序达成一致，并且这个一致事后很难推翻。比特币的回答是：把交易打包进区块，每个区块都要附上工作量证明并指向前一个区块，所有节点跟随累计工作量最多的那条链，而写区块的人可以领取奖励。这就是下一课 [[whitepaper]] 的内容。

> [!FACT] Chaum 的想法回来了（截至 2026 年 9 月）
> DigiCash 的盲签名技术并没有消失。Cashu 和 Fedimint 这类 ecash 系统把 Chaum 式的盲签名建在比特币之上：付款隐私很好，但铸币方仍然是需要信任的一方（Fedimint 用多方联盟降低风险）。两者都在积极开发中，目前没有可靠的使用量数据。它们在信任光谱上的位置见 [[l2-spectrum]]。

> [!THINK] 如果网络里有一个大家公认的、绝对诚实的时间戳服务器，双花问题还难吗？
> 先想一想：这样做解决了什么，又引入了什么？
> ---
> 技术上就不难了：所有交易交给这台服务器排序，它说谁先就是谁先。但这台服务器就是新的中间人：它可以审查、可以被关闭、可以被收买，也可以偷偷改顺序。RPOW 和 DigiCash 都倒在这一点上。比特币的思路是**把这台“服务器”换成一场任何人都能参加、结果任何人都能核对的彩票**。

## @analogy
想象一艘渡船只剩**最后一个座位**，Mallory 手里有这张船票，却同时在两个群聊里把它卖给了 Bob 和 Carol。

如果船票只是一张截图，两个人都会带着截图来登船，谁也说服不了谁。签名也帮不上忙：两张截图上 Mallory 的签名都是真的。

老办法是设一个**售票处**：所有转让都要去售票处登记，售票处只认第一笔。这很有效，但售票处可以收高价、可以不卖给某些人、可以关门，也可以被收买。

没有售票处的时候，人们试过让乘客投票决定座位归谁。可 Mallory 可以找一百个“朋友”来投票，因为在网上拉人不要成本。

比特币的办法像这样：每十分钟，所有愿意参加的人做一道很费力的题，最先做出来的人有权在公告栏上写下“这段时间里谁买到了哪些座位”，大家可以立刻核对他写得对不对。想推翻公告栏上已经写好的内容，就得比其他所有人加起来更快地把后面每一道题都重做一遍。

这个比喻不准的地方在于：真实的比特币里，“做题”的是专门的机器，题目也不需要聪明，只需要海量的重复尝试；而且座位（币）不需要提前登记，每一次转让本身就带着可以验证的签名。

## @misconceptions
- **“用更强的加密就能防止双花。”** —— 加密和签名能防伪造，不能防重复使用。Mallory 签给 Bob 和签给 Carol 的两条消息都是真的，必须有人对顺序作出一个大家都认的判定。
- **“比特币的零件都是中本聪发明的。”** —— 签名、哈希链、工作量证明、P2P 网络都早已存在。比特币的新意在于组合方式，让这些零件在没有中心的情况下解决了排序问题。
- **“让节点按多数投票就行了。”** —— 在开放网络里身份是免费的，Mallory 可以造出任意多个节点。这就是女巫攻击；投票权必须绑定在难以伪造的成本上。
- **“DigiCash 失败是因为技术不行。”** —— 盲签名技术很成熟，也有银行试用过。它的弱点是只有一家公司在运营：公司 1998 年破产，系统就没了。
- **“在比特币里，双花就是让同一枚币被花掉两次并且都有效。”** —— 规则保证同一枚币在链上只会被花一次。现实中的双花攻击是先让商家看到付款，再设法让另一笔冲突的交易进入最终的链，推翻前一笔，这取决于算力和确认数，见 [[fifty-one]]。

## @takeaways
- 数字信息复制免费，所以“数字钞票”天生可以被花两次；数据本身不记得自己是否已被花过。
- 签名防伪造、不防重复使用：解决双花需要全网对**顺序**达成一个事后改不了的一致。
- 传统答案是可信的中央账本，代价是手续费、可撤销、可审查、要身份和单点故障。
- 经典共识协议需要固定名单（拜占庭容错要求 $n \ge 3f+1$），开放网络里身份免费，按人头投票会被女巫攻击击穿。
- Hashcash 让投票花钱：$k$ 个零比特平均要 $2^k$ 次尝试、验证只要 1 次。比特币之前，缺的是把这些零件组合起来、在没有中心时决定顺序的机制。

## @quiz
1. Mallory 对“币 #7 给 Bob”和“币 #7 给 Carol”各签了一个名，两个签名都验证通过。缺的是什么？
   - [ ] 更长的私钥
   - [ ] 更强的哈希函数
   - [x] 一个大家都认可、事后改不了的办法来判定哪一笔在先
   - [ ] Bob 和 Carol 的签名
   > 签名只证明 Mallory 授权了这两笔付款。要让其中一笔作废，全网必须对顺序达成一致，并且这个结论改不了。这正是第 ② 把钥匙“顺序”的任务。
2. 一个新的数字货币让网络里的节点按“一个 IP 一票”投票决定交易顺序。最大的风险是什么？
   - [ ] 投票太慢
   - [x] 攻击者可以廉价地开出成千上万个节点，凑出多数票
   - [ ] 诚实节点太多，达不成一致
   - [ ] IP 地址会泄露用户的身份
   > 这就是女巫攻击。在开放网络里身份几乎免费，按人头计票等于把决定权交给最会造假身份的人。工作量证明把票数绑定在真实的计算成本上。
3. 一张 Hashcash 邮票要求 16 个前导零比特。生产者平均要试多少次，验证者要算多少次？
   - [ ] 16 次和 16 次
   - [ ] 65,536 次和 65,536 次
   - [x] 约 65,536 次和 1 次
   - [ ] 1 次和约 65,536 次
   > 每次尝试成功的概率是 $2^{-16}$，平均要 $2^{16} = 65{,}536$ 次；验证者只需算一次哈希看它是否以 16 个零比特开头。生产贵、验证便宜是工作量证明的关键。
4. 按经典拜占庭容错的结论（消息不带签名），7 位将军最多能容忍几个叛徒？
   - [ ] 1 个
   - [x] 2 个
   - [ ] 3 个
   - [ ] 6 个
   > 需要 $n \ge 3f + 1$。$f = 2$ 时 $3 \times 2 + 1 = 7 \le 7$ 成立；$f = 3$ 时需要至少 10 位将军。
5. RPOW 已经能转让工作量证明代币了，它为什么还不是比特币？
   - [ ] 它没有使用任何密码学
   - [ ] 它的代币无法验证
   - [x] 它依赖一台（运行在安全硬件里的）中心服务器来防止双花，仍然是单点
   - [ ] 它只能用来发邮件
   > RPOW 用公开可审计的安全硬件降低了对服务器的信任要求，但服务器本身仍是中心：它可以下线、被关闭。比特币要去掉的正是这个中心。

## @further
- [Adam Back：Hashcash 论文（2002）](http://www.hashcash.org/papers/hashcash.pdf) —— 工作量证明的经典描述，比特币白皮书直接引用了它。
- [Wei Dai：b-money（1998）](http://www.weidai.com/bmoney.txt) —— 白皮书的第一条参考文献，只有一页多，值得原文读一遍。
- [Nick Szabo：Bit Gold（2005）](https://unenumerated.blogspot.com/2005/12/bit-gold.html) —— 把工作量证明串成链的“数字黄金”构想。
- [Lamport、Shostak、Pease：The Byzantine Generals Problem（1982）](https://lamport.azurewebsites.net/pubs/byz.pdf) —— 分布式共识的奠基论文。
- [Wikipedia：Sybil attack（女巫攻击）](https://en.wikipedia.org/wiki/Sybil_attack) —— 女巫攻击的定义和常见防御。
- [Wikipedia：DigiCash](https://en.wikipedia.org/wiki/DigiCash) —— Chaum 的电子现金公司从兴起到破产的经过。

## @next
所有零件都在桌上，缺的是一个能在没有中心的情况下决定顺序的机制。2008 年 10 月 31 日，一个署名“中本聪”的人把答案写成了九页纸。下一课 [[whitepaper]] 逐节读它。
