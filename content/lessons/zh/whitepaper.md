---
id: whitepaper
prereqs: digital-cash
demo: whitepaper
---

# 中本聪的答案：九页白皮书

## @hook
2008 年 10 月 31 日，一个署名“中本聪”的人在密码学邮件列表上发出一篇九页的论文。它没有发明新的密码学，而是把签名、时间戳、工作量证明和激励拼成一个整体，第一次在不依赖可信第三方的情况下解决了双花。两个多月后，创世区块诞生。

## @bridge
[[digital-cash]] 的结尾，零件都摆在桌上，只差一个在没有中心时决定顺序的机制。这一课逐节读白皮书的 12 个部分，把每一节对应到后面的课程，并亲手解码两件真实的“文物”：创世区块里的报纸头条，以及区块 170 里的第一笔人与人之间的转账。这是四把钥匙第一次出现在同一个设计里：① 所有权（签名链）、② 顺序（工作量证明）、③ 规则（节点各自验证）、④ 激励（新币和手续费）。

## @intuition
### 一封邮件和九页纸

2008 年 8 月，域名 bitcoin.org 被注册。10 月 31 日，中本聪在 metzdowd.com 上的密码学邮件列表里发出一封邮件，标题大意是“比特币 P2P 电子现金论文”，附上论文链接：《Bitcoin: A Peer-to-Peer Electronic Cash System》（比特币：一种点对点的电子现金系统）。

论文的摘要一句话就说清了目标：一种纯粹点对点的电子现金，让一方可以直接在线付款给另一方，**不经过任何金融机构**。签名能解决一部分问题，但如果还需要可信的第三方来防止双花，好处就丢了大半。论文给出的方案是：用点对点网络和工作量证明，给交易盖上一条不断延长的时间戳链，想修改它，就得把工作量证明重做一遍。

邮件列表上的反应并不热烈。有人质疑它能否扩展到全世界的支付量，有人怀疑激励能否成立。最热情的回应者之一是 Hal Finney，就是上一课那位做过 RPOW 的密码学家。

### 整篇论文，一张图

<figure>
<svg viewBox="0 0 700 250" role="img" aria-label="白皮书的核心设计">
<defs><marker id="wp-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="30" width="150" height="70" rx="10" class="fx-hl"/><text x="85" y="58" text-anchor="middle" class="fx-t-b">交易</text><text x="85" y="80" text-anchor="middle" class="fx-t-sm">签名链证明所有权 §2</text>
<rect x="190" y="30" width="150" height="70" rx="10" class="fx-ok"/><text x="265" y="58" text-anchor="middle" class="fx-t-b">广播</text><text x="265" y="80" text-anchor="middle" class="fx-t-sm">发给所有节点 §5</text>
<rect x="370" y="30" width="150" height="70" rx="10" class="fx-blue"/><text x="445" y="58" text-anchor="middle" class="fx-t-b">打包成区块</text><text x="445" y="80" text-anchor="middle" class="fx-t-sm">时间戳 + 前一块哈希 §3</text>
<rect x="550" y="30" width="140" height="70" rx="10" class="fx-blue"/><text x="620" y="58" text-anchor="middle" class="fx-t-b">工作量证明</text><text x="620" y="80" text-anchor="middle" class="fx-t-sm">一 CPU 一票 §4</text>
<rect x="370" y="150" width="150" height="70" rx="10" class="fx-ok"/><text x="445" y="178" text-anchor="middle" class="fx-t-b">节点验证并延长</text><text x="445" y="200" text-anchor="middle" class="fx-t-sm">跟随工作量最多的链 §4–5</text>
<rect x="550" y="150" width="140" height="70" rx="10" class="fx-purple"/><text x="620" y="178" text-anchor="middle" class="fx-t-b">激励</text><text x="620" y="200" text-anchor="middle" class="fx-t-sm">新币 + 手续费 §6</text>
<rect x="100" y="150" width="240" height="70" rx="10" class="fx-box2"/><text x="220" y="178" text-anchor="middle" class="fx-t-b">攻击者追不上</text><text x="220" y="200" text-anchor="middle" class="fx-t-sm">落后越多，概率指数级下降 §11</text>
<line x1="160" y1="65" x2="187" y2="65" class="fx-line" marker-end="url(#wp-ah1)"/>
<line x1="340" y1="65" x2="367" y2="65" class="fx-line" marker-end="url(#wp-ah1)"/>
<line x1="520" y1="65" x2="547" y2="65" class="fx-line" marker-end="url(#wp-ah1)"/>
<line x1="600" y1="100" x2="520" y2="150" class="fx-line" marker-end="url(#wp-ah1)"/>
<line x1="640" y1="100" x2="640" y2="147" class="fx-line fx-dash" marker-end="url(#wp-ah1)"/>
<line x1="370" y1="185" x2="343" y2="185" class="fx-line" marker-end="url(#wp-ah1)"/>
<text x="350" y="240" text-anchor="middle" class="fx-t-sm">没有任何一个方框需要被信任：每一步都可以被任何节点独立检查</text>
</svg>
<figcaption>图 1 · 白皮书的骨架。签名管所有权，时间戳链加工作量证明管顺序，节点各自验证管规则，新币和手续费管激励。</figcaption>
</figure>

用五句话复述整篇论文：

1. 一枚币就是一串数字签名，每个主人签字把它转给下一个主人。
2. 为了防止双花，所有交易都要公开广播，大家按同一个顺序记账，最早的那笔算数。
3. 顺序由一条时间戳链决定：交易被打包成区块，每个区块包含前一个区块的哈希。
4. 要把区块接上链，必须付出工作量证明；大家跟随投入工作量最多的那条链。只要诚实的算力占多数，攻击者就追不上。
5. 写区块的人可以获得新币和手续费，这让诚实记账比攻击更划算。

### 创世区块：写在第一块砖上的报纸头条

2009 年 1 月 3 日 18:15:05（UTC），比特币的第一个区块，高度 0 的**创世区块**被挖出。它的币基交易（每个区块里创造新币的那笔特殊交易，见 [[coinbase]]）里嵌着一行字：

> The Times 03/Jan/2009 Chancellor on brink of second bailout for banks

这是当天英国《泰晤士报》头版的标题：“财政大臣即将对银行进行第二轮纾困”。这行字有两个作用：

- **时间证明**：它证明这个区块不可能早于这一天被挖出，没有人能偷偷提前挖好一条链；
- **立场注脚**：正值 2008 年金融危机，把“银行纾困”刻进第一块砖，很难不读出对 [[fiat]] 里那套体系的评论。

下面这个小演示直接从创世区块币基交易的真实字节里把这行字解码出来。

::demo[whitepaper-genesis]

> [!ALICE] Alice 的交易就是 §9 描述的样子
> 白皮书第 9 节说，一笔交易可以有多个输入和多个输出，通常是一个付款输出，外加一个找零输出。Alice 的交易正是如此：两个输入（80,000 聪 + 45,000 聪），两个输出（给 Bob 100,000 聪，找零 23,955 聪）。十七年过去了，这个结构没有变。

## @mechanics
### ① 十二节，一张地图

白皮书一共 12 节，加上 8 条参考文献。下表把每一节对应到这门课里详细讲它的地方。

| 节 | 标题 | 一句话要点 | 详见 |
|---|---|---|---|
| 1 | 引言 | 基于信任的支付可撤销，于是要调解、要更多个人信息；改用密码学证明代替信任 | [[digital-cash]] |
| 2 | 交易 | 币是一串数字签名；收款人无法自己确认没有双花，需要知道所有交易 | [[signatures]]、[[utxo]] |
| 3 | 时间戳服务器 | 把一批数据的哈希公开发布，每个时间戳包含前一个，形成链 | [[ledger]]、[[block-header]] |
| 4 | 工作量证明 | 类似 Hashcash：不断改 nonce 直到哈希满足条件；一 CPU 一票；难度随出块速度调整 | [[mining]]、[[difficulty]] |
| 5 | 网络 | 六个步骤：广播交易、打包、找工作量证明、广播区块、验证后接受、在其后继续挖 | [[tx-journey]]、[[p2p]] |
| 6 | 激励 | 区块的第一笔交易创造新币；也可以用手续费；攻击者会发现诚实挖矿更赚钱 | [[coinbase]]、[[supply]] |
| 7 | 回收磁盘空间 | 用默克尔树只保留根，花掉的交易可以删掉；区块头每年只增约 4.2 MB | [[merkle-trees]] |
| 8 | 简化支付验证 | 只存区块头，用默克尔分支证明交易已入块 | [[node-types]] |
| 9 | 合并与拆分价值 | 多个输入、多个输出，通常一个付款加一个找零 | [[utxo]] |
| 10 | 隐私 | 公钥匿名；每笔交易用新的密钥；多输入会暴露共同所有者 | [[privacy]] |
| 11 | 计算 | 攻击者追上诚实链的概率随落后区块数指数下降 | [[fifty-one]] |
| 12 | 结论 | 一个结构简单却稳健的网络，节点用 CPU 算力投票 | [[consensus]] |

<figure>
<svg viewBox="0 0 700 230" role="img" aria-label="白皮书各节对应的四把钥匙">
<rect x="10" y="20" width="105" height="70" rx="8" class="fx-box2"/><text x="62" y="48" text-anchor="middle" class="fx-t-b">§1</text><text x="62" y="70" text-anchor="middle" class="fx-t-sm">引言</text>
<rect x="125" y="20" width="105" height="70" rx="8" class="fx-hl"/><text x="177" y="48" text-anchor="middle" class="fx-t-b">§2 ①</text><text x="177" y="70" text-anchor="middle" class="fx-t-sm">交易</text>
<rect x="240" y="20" width="105" height="70" rx="8" class="fx-blue"/><text x="292" y="48" text-anchor="middle" class="fx-t-b">§3 ②</text><text x="292" y="70" text-anchor="middle" class="fx-t-sm">时间戳</text>
<rect x="355" y="20" width="105" height="70" rx="8" class="fx-blue"/><text x="407" y="48" text-anchor="middle" class="fx-t-b">§4 ②</text><text x="407" y="70" text-anchor="middle" class="fx-t-sm">工作量证明</text>
<rect x="470" y="20" width="105" height="70" rx="8" class="fx-ok"/><text x="522" y="48" text-anchor="middle" class="fx-t-b">§5 ③</text><text x="522" y="70" text-anchor="middle" class="fx-t-sm">网络</text>
<rect x="585" y="20" width="105" height="70" rx="8" class="fx-purple"/><text x="637" y="48" text-anchor="middle" class="fx-t-b">§6 ④</text><text x="637" y="70" text-anchor="middle" class="fx-t-sm">激励</text>
<rect x="10" y="110" width="105" height="70" rx="8" class="fx-ok"/><text x="62" y="138" text-anchor="middle" class="fx-t-b">§7 ③</text><text x="62" y="160" text-anchor="middle" class="fx-t-sm">回收空间</text>
<rect x="125" y="110" width="105" height="70" rx="8" class="fx-ok"/><text x="177" y="138" text-anchor="middle" class="fx-t-b">§8 ③</text><text x="177" y="160" text-anchor="middle" class="fx-t-sm">轻量验证</text>
<rect x="240" y="110" width="105" height="70" rx="8" class="fx-hl"/><text x="292" y="138" text-anchor="middle" class="fx-t-b">§9 ①</text><text x="292" y="160" text-anchor="middle" class="fx-t-sm">合并与拆分</text>
<rect x="355" y="110" width="105" height="70" rx="8" class="fx-teal"/><text x="407" y="138" text-anchor="middle" class="fx-t-b">§10</text><text x="407" y="160" text-anchor="middle" class="fx-t-sm">隐私</text>
<rect x="470" y="110" width="105" height="70" rx="8" class="fx-blue"/><text x="522" y="138" text-anchor="middle" class="fx-t-b">§11 ②</text><text x="522" y="160" text-anchor="middle" class="fx-t-sm">计算</text>
<rect x="585" y="110" width="105" height="70" rx="8" class="fx-box2"/><text x="637" y="138" text-anchor="middle" class="fx-t-b">§12</text><text x="637" y="160" text-anchor="middle" class="fx-t-sm">结论</text>
<text x="350" y="212" text-anchor="middle" class="fx-t-sm">橙 ① 所有权 · 蓝 ② 顺序 · 绿 ③ 规则 · 紫 ④ 激励 · 青 隐私</text>
</svg>
<figcaption>图 2 · 论文到课程的地图。蓝色的“顺序”占了四节：这正是比特币之前所有尝试缺的那一块。</figcaption>
</figure>

### ② §2 重画：一串数字签名

论文第 2 节把一枚币定义为**一串数字签名**。每个主人转让这枚币时，对“上一笔交易的哈希 + 下一位主人的公钥”签名，并把它附在币的末尾。收款人可以沿着签名一路验证下去，确认这条所有权链是完整的。

<figure>
<svg viewBox="0 0 700 250" role="img" aria-label="白皮书第 2 节：签名链">
<defs><marker id="wp-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="15" y="20" width="200" height="150" rx="10" class="fx-box"/><text x="115" y="42" text-anchor="middle" class="fx-t-b">交易 1</text>
<rect x="30" y="55" width="170" height="30" rx="5" class="fx-blue"/><text x="115" y="75" text-anchor="middle" class="fx-t">主人 1 的公钥</text>
<rect x="30" y="92" width="170" height="30" rx="5" class="fx-box2"/><text x="115" y="112" text-anchor="middle" class="fx-t">哈希</text>
<rect x="30" y="129" width="170" height="30" rx="5" class="fx-hl"/><text x="115" y="149" text-anchor="middle" class="fx-t">主人 0 的签名</text>
<rect x="250" y="20" width="200" height="150" rx="10" class="fx-box"/><text x="350" y="42" text-anchor="middle" class="fx-t-b">交易 2</text>
<rect x="265" y="55" width="170" height="30" rx="5" class="fx-blue"/><text x="350" y="75" text-anchor="middle" class="fx-t">主人 2 的公钥</text>
<rect x="265" y="92" width="170" height="30" rx="5" class="fx-box2"/><text x="350" y="112" text-anchor="middle" class="fx-t">哈希</text>
<rect x="265" y="129" width="170" height="30" rx="5" class="fx-hl"/><text x="350" y="149" text-anchor="middle" class="fx-t">主人 1 的签名</text>
<rect x="485" y="20" width="200" height="150" rx="10" class="fx-box"/><text x="585" y="42" text-anchor="middle" class="fx-t-b">交易 3</text>
<rect x="500" y="55" width="170" height="30" rx="5" class="fx-blue"/><text x="585" y="75" text-anchor="middle" class="fx-t">主人 3 的公钥</text>
<rect x="500" y="92" width="170" height="30" rx="5" class="fx-box2"/><text x="585" y="112" text-anchor="middle" class="fx-t">哈希</text>
<rect x="500" y="129" width="170" height="30" rx="5" class="fx-hl"/><text x="585" y="149" text-anchor="middle" class="fx-t">主人 2 的签名</text>
<line x1="215" y1="95" x2="262" y2="104" class="fx-line" marker-end="url(#wp-ah2)"/>
<line x1="450" y1="95" x2="497" y2="104" class="fx-line" marker-end="url(#wp-ah2)"/>
<line x1="200" y1="70" x2="300" y2="195" class="fx-line-blue fx-dash" marker-end="url(#wp-ah2)"/>
<text x="245" y="215" text-anchor="middle" class="fx-t-blue">用主人 1 的公钥验证</text>
<rect x="265" y="195" width="170" height="30" rx="5" class="fx-hl"/><text x="350" y="215" text-anchor="middle" class="fx-t-hl">主人 1 的私钥签名</text>
<line x1="350" y1="195" x2="350" y2="162" class="fx-line-hl" marker-end="url(#wp-ah2)"/>
</svg>
<figcaption>图 3 · 按白皮书图示重画。每一笔交易都对“前一笔交易 + 下一位主人的公钥”取哈希，由当前主人签名。它证明了所有权（第 ① 把钥匙），却证明不了“这枚币没被另签给别人”。</figcaption>
</figure>

论文紧接着指出了问题：收款人无法验证前一位主人**没有**把同一枚币双花。唯一的办法是让收款人知道所有交易，而“知道所有交易”又需要全网对一个唯一的历史达成一致。这把问题引向第 3、4 节。今天的比特币把“签名链”实现成了 UTXO 加上可编程的锁（[[utxo]]、[[script]]），但思路没变。

### ③ §3–§7：时间戳链、工作量证明和一个磁盘空间的算术题

第 3 节的**时间戳服务器**把一批交易的哈希公开发布，每个时间戳都包含前一个时间戳的哈希，于是后面的每一个都在加固前面的。第 4 节把“公开发布”换成**工作量证明**：找一个 nonce，使区块的哈希以足够多的零比特开头，也就是上一课 Hashcash 的思路。想改一个旧区块，就得重做它和它后面所有区块的工作量。

论文在这里提出了“一 CPU 一票”：多数人的决定由**投入工作量最多的最长链**代表。今天的节点比较的是链上累计的总工作量，而不是简单的区块个数，[[consensus]] 会讲清楚两者的区别。难度则按“每小时平均出块数的移动平均”自动调整；实际代码选择了每 2016 个区块调整一次（[[difficulty]]）。

第 7 节算了一道很具体的题：只保留区块头的话，存储需求有多大？

$$
80\ \text{字节} \times 6 \times 24 \times 365 \approx 4.2\ \text{MB/年}
$$

- $80$ 字节：一个区块头的大小（[[block-header]]）；
- $6 \times 24 \times 365$：每 10 分钟一个块，一年约 52,560 个块；
- 结果：区块头每年只增加约 4.2 MB。

> [!EXAMPLE] 十七年后，这道题的答案是多少？
> 截至 2026 年 9 月，区块高度约 969,000，全部区块头约为 $80 \times 969{,}000 \approx 77.5$ MB，一部手机轻松装下。这就是第 8 节**简化支付验证**（SPV）的基础：只存区块头，用默克尔分支证明某笔交易在某个区块里（[[merkle-trees]]）。而完整的区块数据已经约 770 GB，这是完整验证全部规则的代价（[[node-types]]）。

### ④ §11：攻击者追上的概率（预览）

第 11 节是论文里唯一的数学推导。设诚实节点找到下一个区块的概率是 $p$，攻击者是 $q = 1 - p$。攻击者落后 $z$ 个区块时，最终能追平的概率是一个经典的“赌徒破产”问题：

$$
q_z = \begin{cases} 1 & p \le q \\[4pt] \left(\dfrac{q}{p}\right)^{z} & p > q \end{cases}
$$

- $p$：诚实算力占全网的比例；
- $q$：攻击者算力占全网的比例；
- $z$：攻击者落后的区块数，也就是收款人等待的确认数；
- $q_z$：攻击者**最终**追平的概率。只要 $p > q$，它随 $z$ 指数下降。

> [!EXAMPLE] 10% 算力的攻击者落后 6 个区块
> $q = 0.1$，$p = 0.9$，$z = 6$：
> $$q_6 = \left(\frac{0.1}{0.9}\right)^{6} = \left(\frac{1}{9}\right)^{6} \approx 1.9 \times 10^{-6}$$
> 大约五十万分之一。论文随后加了一层修正：收款人等待的这段时间里，攻击者也在偷偷挖，它的进度服从泊松分布。修正后 $q = 0.1$、$z = 6$ 的成功概率约为 $2.4 \times 10^{-4}$，比上面的数大得多，但仍然很小。

论文给出了一张表：要让攻击成功率低于 0.1%，收款人需要等待多少个区块。

| 攻击者算力 $q$ | 0.10 | 0.15 | 0.20 | 0.25 | 0.30 | 0.35 | 0.40 | 0.45 |
|---|---|---|---|---|---|---|---|---|
| 所需确认数 $z$ | 5 | 8 | 11 | 15 | 24 | 41 | 89 | 340 |

主演示里的计算器用和论文相同的公式重算了这张表，你可以拖动 $q$ 和 $z$ 自己看。完整的推导、泊松修正的公式以及真实的 51% 攻击案例在 [[fifty-one]]。

> [!THINK] 表里 $q = 0.45$ 需要 340 个确认，$q = 0.5$ 需要多少？
> 先想一想公式里 $p \le q$ 那一行的意思。
> ---
> 无论等多少个确认都不够。$q \ge p$ 时 $q_z = 1$：拥有一半以上算力的攻击者迟早能追上。这就是“51% 攻击”这个名字的来历，它能做什么、不能做什么，见 [[fifty-one]]。

### ⑤ 白皮书没有写的东西

白皮书是一份设计草图，不是规格说明。很多今天被当作“比特币本身”的东西，论文里都没有：

- **2,100 万的上限和减半时间表**。第 6 节只说新币可以按“预先确定的数量”进入流通，之后完全依靠手续费。具体数字写在中本聪发布的代码里：每块 50 BTC，每 210,000 块减半，加起来约 2,100 万（[[supply]]）。
- **Script 脚本语言**。论文只说“签名链”，没有描述每个输出上那把可编程的锁（[[script]]）。
- **每 2016 块调整一次难度、10 分钟的目标**。论文只说按移动平均调整；论文里的 10 分钟，只是第 7 节一道算术题里的假设。
- **区块大小上限**。1 MB 的上限是 2010 年才加进代码的，后来引出了 [[block-size-war]]。
- 当然还有后来的一切：矿池、专用矿机、隔离见证、Taproot、闪电网络。

“区块链”（blockchain）这个词也没有出现在论文里，论文用的是“proof-of-work chain”（工作量证明链）这样的说法。

### ⑥ 从论文到网络

| 日期 | 事件 |
|---|---|
| 2008-08 | 域名 bitcoin.org 注册 |
| 2008-10-31 | 白皮书发布到密码学邮件列表 |
| 2009-01-03 | 创世区块（高度 0） |
| 2009-01-08/09 | 比特币 v0.1 软件发布，区块 1 被挖出 |
| 2009-01-12 | 区块 170：中本聪付给 Hal Finney 10 BTC，找零 40 BTC |
| 2010-05-22 | 比萨日：10,000 BTC 买两个比萨，首次有记录的实物购买 |
| 2010-08-15 | 数值溢出事故：区块 74,638 凭空造出约 1,844 亿 BTC，几小时内修复 |
| 2010-12-12 | 中本聪最后一次公开发帖 |
| 2011-04 | 中本聪最后的已知邮件，此后再无音讯 |

> [!FACT] 截至 2026 年 9 月
> 网络已经运行了近十八年，区块高度约 969,000，挖出了略多于 2,000 万 BTC。中本聪的真实身份至今未知；创世区块里那 50 BTC 因为代码的一个特点从一开始就无法花费。今天的规则由上万个独立运行的节点执行，没有任何人（包括中本聪本人，假如中本聪仍然活跃）能单方面修改。

## @analogy
白皮书像一张**建筑师的草图**。

草图画清楚了最关键的结构：承重墙在哪里（签名链），楼层怎样一层层叠上去（时间戳链），每一层为什么很难被拆掉重建（工作量证明），以及工人为什么愿意来盖楼（激励）。有了这张图，内行一看就知道这栋楼立得住。

但草图不是建筑本身。水管怎么走、电线怎么排、每扇门多宽（脚本语言、难度调整的具体周期、2,100 万这个数字）都是施工时定下来的，写在代码里。建成之后十几年，大楼又加装了电梯和新的侧楼（隔离见证、Taproot、闪电网络），但从来没有动过那几面承重墙。

这个比喻也有不准的地方。一栋普通建筑有业主，业主想改就能改；比特币这栋楼没有业主，任何改动都要说服成千上万个各自运行节点的“住户”一起同意，而草图的作者早就离开了工地。

## @misconceptions
- **“2,100 万的上限是白皮书规定的。”** —— 论文只说新币按“预先确定的数量”发行。2,100 万和减半时间表写在代码里，由每个节点执行。
- **“白皮书发明了区块链、工作量证明和数字签名。”** —— 这些零件都早已存在，论文的参考文献里就引用了 b-money、Hashcash、时间戳和默克尔树的前人工作。它的贡献是组合，而且“区块链”这个词在论文里根本没出现。
- **“最长链就是区块数最多的链。”** —— 论文说的是投入工作量最多的链。节点比较的是累计工作量；一条区块更多但难度更低的链不会胜出。
- **“中本聪是某家公司或某个已知的人。”** —— 中本聪是化名，2011 年后再无音讯，真实身份至今未知。没有一个可以被施压、被收买或被起诉的创始人，这反而让比特币更难被控制。
- **“今天的比特币就是白皮书描述的样子。”** —— 核心思路没变，但脚本语言、难度调整周期、区块大小上限、隔离见证、Taproot 等都是论文之外的设计或后来的升级。

## @takeaways
- 白皮书（2008-10-31）的目标是没有金融机构参与的点对点电子现金；它的贡献是把已有零件组合起来，而不是发明零件。
- 12 节对应四把钥匙：签名链管所有权，时间戳链加工作量证明管顺序，节点验证管规则，新币和手续费管激励。
- 创世区块（2009-01-03）里的《泰晤士报》头条既是时间证明，也是对银行纾困的注脚；区块 170 是第一笔人与人之间的转账。
- 第 11 节：只要诚实算力占多数，攻击者追上的概率随落后区块数指数下降，$q_z = (q/p)^z$。
- 2,100 万上限、Script、2016 块的难度周期都不在论文里，而是在代码里。

## @quiz
1. 收款人想知道“攻击者有多大机会推翻这笔已经有 6 个确认的付款”，应该去读白皮书的哪一节？
   - [ ] 第 2 节“交易”
   - [ ] 第 7 节“回收磁盘空间”
   - [x] 第 11 节“计算”
   - [ ] 第 12 节“结论”
   > 第 11 节把攻击者追赶诚实链建模成赌徒破产问题，并给出了不同算力、不同确认数下的成功概率表。
2. 创世区块里嵌入《泰晤士报》当天的头条，最重要的技术作用是什么？
   - [ ] 给报纸做广告
   - [x] 证明这个区块不可能在 2009 年 1 月 3 日之前被挖出
   - [ ] 让区块的哈希以更多的零开头
   - [ ] 确定比特币的发行总量
   > 头条是当天才存在的信息，所以它证明区块不早于这一天。它同时也是对银行纾困的一个注脚，但那是立场，不是技术作用。
3. Alice 用两个币（80,000 聪 + 45,000 聪）付给 Bob 100,000 聪并找零 23,955 聪。白皮书哪一节描述了这种结构？
   - [ ] 第 3 节“时间戳服务器”
   - [x] 第 9 节“合并与拆分价值”
   - [ ] 第 10 节“隐私”
   - [ ] 第 4 节“工作量证明”
   > 第 9 节说一笔交易可以有多个输入和输出，通常是一个付款加一个找零。不过第 10 节也提醒：多输入会暴露这些币属于同一个人，见 [[privacy]]。
4. 按简化公式 $q_z = (q/p)^z$，拥有 20% 算力的攻击者落后 3 个区块，最终追上的概率约为多少？
   - [ ] 20%
   - [ ] 8%
   - [x] 1.6%
   - [ ] 0.0008%
   > $q/p = 0.2/0.8 = 0.25$，$0.25^3 = 0.015625 \approx 1.6\%$。每多等一个确认，概率再乘以 0.25。
5. 下面哪一项**没有**出现在白皮书里？
   - [ ] 用工作量证明决定哪条链代表多数
   - [ ] 用默克尔树节省存储空间
   - [x] 总量上限为 2,100 万枚
   - [ ] 只下载区块头的简化支付验证
   > 论文只说新币按“预先确定的数量”发行。具体的 2,100 万和减半时间表是中本聪在代码里定下的。

## @further
- [比特币白皮书（英文原文）](https://bitcoin.org/bitcoin.pdf) —— 九页，读完这一课后可以直接读原文，每一节都能对上号。
- [比特币白皮书中文译本](https://bitcoin.org/files/bitcoin-paper/bitcoin_zh_cn.pdf) —— bitcoin.org 托管的中文译本。
- [中本聪发布白皮书的邮件（2008-10-31）](https://www.metzdowd.com/pipermail/cryptography/2008-October/014810.html) —— 密码学邮件列表上的原始公告。
- [mempool.space：创世区块](https://mempool.space/block/000000000019d6689c085ae165831e934ff763ae46a2a6c172b3f1b60a8ce26f) —— 在区块浏览器里看高度 0 的区块。
- [mempool.space：区块 170 里的交易](https://mempool.space/tx/f4184fc596403b9d638783cf57adfe4c75c605f6356fbc91338530e9831e9e16) —— 中本聪付给 Hal Finney 的 10 BTC。
- [Bitcoin Wiki：Genesis block](https://en.bitcoin.it/wiki/Genesis_block) —— 创世区块的字段、头条和那 50 BTC 为什么花不掉。

## @next
白皮书用“签名链”回答了第一个问题：什么让一枚币属于你？但签名背后的私钥、公钥和地址到底是什么，你的币凭什么是你的？第 1 阶段从 [[keys-addresses]] 开始，教你真正上手使用比特币。
