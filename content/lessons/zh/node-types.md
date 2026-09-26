---
id: node-types
prereqs: consensus, merkle-trees, block-header, p2p
demo: node-types
---

# 节点类型：全节点、剪枝节点与轻客户端

## @hook
一台只留 550 MB 旧区块的树莓派，和一台存着整条 770 GB 链的服务器，**验证的东西完全一样**。一个感觉同样“在线”的手机钱包，却几乎什么都不查，只相信回答它问题的那一方。存多少、验多少、信谁，是三个不同的旋钮。这一课告诉你每种节点把它们拧在哪里。

## @bridge
[[p2p]] 讲了区块和交易怎样传到节点手里；[[consensus]] 说执行规则的是节点，不是矿工。可“节点”这个词涵盖了差别很大的机器。这一课按“实际检查了什么”给它们分类，要用到 [[block-header]]（80 字节区块头）和 [[merkle-trees]]（包含证明）这两件工具。它打磨的是第 ③ 把钥匙“规则”：**一条规则只有在你自己的软件检查它时，才真正保护你**。它也磨利了第 ① 把钥匙“所有权”：钱包告诉你“你拥有什么”，可靠程度取决于它看链的方式。

## @intuition
### 三个旋钮：存、验、信

Dave 想让自己的自行车店收比特币。手边有三台机器可选：

- 一台带 2 TB 硬盘的旧台式机，
- 一台插着 64 GB 存储卡的小型单板电脑，
- Dave 的手机。

三台都能“跑比特币”，可当 Alice 付款给 Bob、或者 Mallory 想骗这家店时，它们做的事完全不同。

最清楚的比较方法，是问每一台：哪些东西你自己检查，哪些东西你只是听别人说：

<figure>
<svg viewBox="0 0 700 230" role="img" aria-label="各类节点的信任光谱">
<defs><marker id="node-types-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="20" y1="170" x2="680" y2="170" class="fx-axis" marker-end="url(#node-types-ah1)"/>
<line x1="680" y1="200" x2="20" y2="200" class="fx-axis" marker-end="url(#node-types-ah1)"/>
<text x="600" y="162" text-anchor="end" class="fx-t-sm">验证得越多、信任得越少 →</text>
<text x="100" y="220" class="fx-t-sm">← 更便宜、更轻，但要相信别人</text>
<rect x="20" y="40" width="90" height="110" rx="10" class="fx-bad"/><text x="65" y="80" text-anchor="middle" class="fx-t-b">交易所</text><text x="65" y="98" text-anchor="middle" class="fx-t-sm">一张欠条</text><text x="65" y="130" text-anchor="middle" class="fx-t-sm">全靠信任</text>
<rect x="118" y="40" width="90" height="110" rx="10" class="fx-bad"/><text x="163" y="80" text-anchor="middle" class="fx-t-b">Electrum</text><text x="163" y="98" text-anchor="middle" class="fx-t-sm">客户端</text><text x="163" y="130" text-anchor="middle" class="fx-t-sm">信服务器</text>
<rect x="216" y="40" width="90" height="110" rx="10" class="fx-hl"/><text x="261" y="80" text-anchor="middle" class="fx-t-b">BIP37</text><text x="261" y="98" text-anchor="middle" class="fx-t-sm">SPV</text><text x="261" y="130" text-anchor="middle" class="fx-t-sm">只有区块头</text>
<rect x="314" y="40" width="90" height="110" rx="10" class="fx-hl"/><text x="359" y="80" text-anchor="middle" class="fx-t-b">过滤器</text><text x="359" y="98" text-anchor="middle" class="fx-t-sm">BIP157/158</text><text x="359" y="130" text-anchor="middle" class="fx-t-sm">区块头 + 过滤器</text>
<rect x="412" y="40" width="90" height="110" rx="10" class="fx-blue"/><text x="457" y="80" text-anchor="middle" class="fx-t-b">assume-</text><text x="457" y="98" text-anchor="middle" class="fx-t-b">UTXO</text><text x="457" y="130" text-anchor="middle" class="fx-t-sm">后台补验中</text>
<rect x="510" y="40" width="80" height="110" rx="10" class="fx-ok"/><text x="550" y="80" text-anchor="middle" class="fx-t-b">剪枝</text><text x="550" y="98" text-anchor="middle" class="fx-t-sm">完整验证</text><text x="550" y="130" text-anchor="middle" class="fx-t-sm">约 12 GB</text>
<rect x="598" y="40" width="82" height="110" rx="10" class="fx-ok"/><text x="639" y="80" text-anchor="middle" class="fx-t-b">归档</text><text x="639" y="98" text-anchor="middle" class="fx-t-sm">完整验证</text><text x="639" y="130" text-anchor="middle" class="fx-t-sm">约 780 GB</text>
<text x="595" y="28" text-anchor="middle" class="fx-t-ok">验证完全相同</text>
</svg>
<figcaption>图 1 · 信任光谱。两个绿框验证的东西一模一样，区别只在硬盘上留了什么。越往左越省资源，代价是把一部分检查交给了别人。</figcaption>
</figure>

**全节点**下载 2009 年以来的每一个区块，检查每一条规则：签名、金额、有没有双花、有没有凭空造币、工作量证明。它谁也不信。如果 Mallory 给 Dave 的店发一笔假付款，或者 Carol 的矿池挖出一个多给自己发钱的区块，Dave 的全节点会自己把它拒掉。

多数人会意外的一点是：**剪枝节点仍然是全节点。**它像归档节点一样下载并检查每一个区块，只是检查完就把旧区块删掉——就像你对完账后把旧的银行对账单碎掉。它必须保留的，是当前存在的所有币的清单，也就是 **UTXO 集**，因为检查新交易要用的正是它。

> [!THINK] Dave 的剪枝节点只保留最近 550 MB 的区块。Alice 用一枚 2015 年收到的币付款给 Dave。Dave 的节点能确认这枚币是真的、而且没被花过吗？
> 先预测，再看答案。
> ---
> 能。节点用不着 2015 年那个区块，它只需要知道那个输出**此刻**在不在自己的 **UTXO 集**里——而它就在那里，因为这个集合是节点从创世块开始逐块检查（包括 2015 年那一块）之后亲手建起来的，删区块是在检查之后。剪枝扔掉的是历史，不是对“现在”的了解。

**轻客户端**（也叫 SPV，即“简化支付验证”）几乎跳过了这一切。它只保存区块头，请全节点出示“某笔交易在某个区块里”的证明。这对手机来说足够便宜，但它判断不了区块本身是否合规。它假设：工作量最多的那条链也遵守了规则。

最后，很多钱包根本不碰 P2P 网络。它们去问一台**服务器**——Electrum 服务器、区块浏览器、钱包公司——“我的余额是多少？”然后相信答案。

## @mechanics
### ① 全节点：“验证”具体指什么，剪枝又留下了什么

对每一个区块，全节点要检查的包括：

- 区块头哈希低于难度规则给出的目标值（[[difficulty]]），并且它所在的链累计工作量最多；
- 区块重量不超过 4,000,000 WU，默克尔根与区块里的交易一致；
- 每个输入花的输出都在 UTXO 集里、且没被花过——Alice 那两枚 80,000 聪和 45,000 聪的币都必须在；
- 每个脚本、每个签名都通过；
- 没有交易花出去的比拿进来的多，币基交易领取的不超过补贴加手续费（现在是 3.125 BTC 加手续费）。

它存三样东西：

1. **区块**：截至 2026 年 9 月约 771 GB 原始区块数据，每月增长约 7 GB；另有用于处理重组的撤销数据。
2. **链状态**（chainstate）：即 UTXO 集，约 1.66 亿个输出，在硬盘上占 10 GB 量级。
3. **可选索引**：例如 `txindex`（可以查任意交易）或 `blockfilterindex`（见 ④）。

**剪枝节点**（`prune=550` 或更大，单位 MiB）保留链状态，只保留最近的区块文件：

<figure>
<svg viewBox="0 0 680 200" role="img" aria-label="归档节点与剪枝节点在硬盘上保存的内容">
<text x="170" y="24" text-anchor="middle" class="fx-t-b">归档节点</text>
<rect x="30" y="36" width="280" height="80" rx="8" class="fx-blue"/><text x="170" y="70" text-anchor="middle" class="fx-t-b">2009 年以来的全部区块</text><text x="170" y="90" text-anchor="middle" class="fx-t-sm">约 771 GB，每月 +7 GB</text>
<rect x="30" y="124" width="280" height="36" rx="8" class="fx-ok"/><text x="170" y="147" text-anchor="middle" class="fx-t-b">链状态（UTXO 集）约 10 GB</text>
<text x="510" y="24" text-anchor="middle" class="fx-t-b">剪枝节点</text>
<rect x="370" y="36" width="280" height="80" rx="8" class="fx-box2"/><text x="510" y="66" text-anchor="middle" class="fx-t-sm">旧区块：下载、检查，</text><text x="510" y="84" text-anchor="middle" class="fx-t-sm">然后删除</text>
<rect x="590" y="36" width="60" height="80" rx="8" class="fx-blue"/><text x="620" y="80" text-anchor="middle" class="fx-t-sm">最近</text>
<rect x="370" y="124" width="280" height="36" rx="8" class="fx-ok"/><text x="510" y="147" text-anchor="middle" class="fx-t-b">链状态（UTXO 集）约 10 GB</text>
<text x="340" y="190" text-anchor="middle" class="fx-t">检查完全相同。剪枝节点只是没法再把旧区块提供给别人。</text>
</svg>
<figcaption>图 2 · 剪枝是在验证之后删掉历史。UTXO 集（此刻能花的所有币）始终完整保留，而验证新区块需要的正是它。</figcaption>
</figure>

硬盘需求很容易估算：

$$
D_{\text{archival}}(y) \approx \underbrace{771 + 84\,y}_{\text{原始区块，GB}} + D_{\text{chainstate}}, \qquad D_{\text{pruned}} \approx P + D_{\text{chainstate}}
$$

- $y$：从 2026 年 9 月起算的年数；$84$ GB 是 12 个月、每月约 7 GB；
- $D_{\text{chainstate}}$：硬盘上的 UTXO 集，约 10 GB（它随 UTXO 的个数变化，而不随链的长度变化）；
- $P$：剪枝目标，最少 550 MB。

五年后，归档节点需要约 $771 + 420 \approx 1{,}190$ GB 原始区块，再加链状态；剪枝目标 $P = 2$ GB 的剪枝节点仍然只要约 12 GB。**剪枝省的是存储，不是下载量，也不是 CPU**：两者都要处理每一个区块。剪枝节点放弃的只是两件事：给新节点提供旧区块，以及回答关于旧交易的查询——比如重新扫描一个旧钱包。

### ② 初始区块下载：区块头优先、assumevalid 与 assumeUTXO

新的全节点必须把整段历史重放一遍，这叫**初始区块下载**（IBD）。Bitcoin Core 采用**区块头优先**：先下载全部约 969,000 个区块头（每个 80 字节，共约 77.5 MB），选出工作量最多的区块头链，再从许多邻居那里并行下载这条链上的区块，按顺序验证。

有两项优化很关键：

- **assumevalid。**每个 Bitcoin Core 版本都会写入一个公开审查过的近期区块哈希。对这个区块的祖先区块，节点跳过**脚本和签名**检查——这是最贵的部分。其他一切照查，包括金额、UTXO 集和工作量证明。如果你的节点看到的是另一条链，这个捷径就不适用。设 `assumevalid=0` 可以关掉它。
- **dbcache。**UTXO 集的内存缓存越大，写硬盘越少。Core 31.0 在内存允许时把默认值从 450 MiB 提高到了 1,024 MiB。

一个好用的模型：下载和验证同时进行，所以由较慢的那条管道决定进度。

$$
t_{\text{IBD}} \approx \max\!\left(\frac{S}{B},\ \frac{S}{V}\right)
$$

- $S$：要处理的数据量（现在约 771 GB）；
- $B$：下载带宽；
- $V$：验证吞吐，即你的 CPU、硬盘和缓存每秒能检查多少 MB 区块。

> [!EXAMPLE] Dave 的台式机，100 Mbit/s 宽带
> $B = 100\ \text{Mbit/s} = 12.5\ \text{MB/s}$，光下载就要 $771{,}000 / 12.5 \approx 61{,}700\ \text{s} \approx 17$ 小时。如果这台机器每秒能验证约 $V = 12\ \text{MB}$，验证约需 18 小时，所以 IBD 约 18 小时完成，瓶颈在验证。换成千兆宽带，下载不到 2 小时，但总时间几乎不变：瓶颈是 CPU 和硬盘。一台性能弱的单板电脑验证可能慢好几倍，要花好几天。（这些速度只是示意，可以在下面换成你自己的。）

::demo[node-types-ibd]

**assumeUTXO** 走得更远。节点加载某个已知高度的 **UTXO 集快照**，用软件里硬编码的哈希核对它，几小时内就能从那个高度开始验证新区块。与此同时，它在后台从创世块起重新验证全部历史；补到快照高度时，再核对自己算出的 UTXO 集和快照是否一致。截至 2026 年 9 月，Bitcoin Core 从 28.0 起就有了主网快照参数（高度 840,000，后来又加了 880,000），加载快照要用 `loadtxoutset` RPC，图形界面里没有这个入口。

> [!WARN] “假定”不等于“相信某家公司”
> assumevalid 和 assumeUTXO 依赖的，都是写在 Bitcoin Core 源代码里、公开审查过的一个值，就在你本来就信任它检查签名的同一个软件里。assumeUTXO 的信任是暂时的：后台验证会复核快照。真正的取舍在别处：轻客户端和托管钱包是**永久地**信任别人的机器。

### ③ SPV：区块头加默克尔证明

白皮书第 8 节提出了**简化支付验证**。SPV 客户端：

1. 下载并检查区块头链——工作量证明和前后链接——代价是 $80 \times h$ 字节，现在约 $80 \times 969{,}000 \approx 77.5$ MB；
2. 请全节点出示某笔交易在某个区块里的**默克尔证明**：即 [[merkle-trees]] 里那 $\lceil \log_2 n \rceil$ 个兄弟哈希，4,000 笔交易的区块只要 12 个哈希（384 字节）；
3. 数确认数：它上面叠了多少个区块头。

::demo[node-types-spv]

SPV 做不到的，是看进区块**里面**。它判断不了区块里别的交易是否合规、币基是否多领、区块是否超重。它假设**工作量最多的链就是有效的**——实际上是假设大部分算力是诚实的。这个假设是有价码的。

要让 SPV 钱包看到一笔带 6 个确认的假付款，Mallory 必须用真实的工作量挖出 6 个会被诚实节点拒绝的区块。Mallory 每这样挖一个块，就放弃了一个诚实区块本可以拿到的奖励——现在约 3.125 BTC 加约 0.02 BTC 手续费——所以造假要让 Mallory 少赚约 $6 \times 3.15 \approx 19$ BTC，还得有足够的算力。只有金额很大时才值得。

实际中更大的问题是隐私和服务器是否诚实。最早的 SPV 协议 **BIP37** 让钱包把自己地址做成的**布隆过滤器**交给全节点，由全节点返回匹配的交易。2014 年的一项研究表明，这种过滤器会把钱包的大部分地址泄露给对方。提供这项服务还要消耗全节点的硬盘和 CPU，给拒绝服务攻击开了口子，所以 Bitcoin Core 从 2019 年（0.19 版）起默认不再提供 BIP37。而且服务器完全可以**漏报付款**，钱包无从察觉。

> [!ALICE] Bob 的手机钱包看到了 Alice 的付款
> 假设 Bob 用的是轻钱包。Alice 的交易被打包后，钱包得知这个区块的区块头，确认它的工作量证明，再核对一份默克尔证明，确认 txid `b8f86e…a99b` 就在其中。Bob 现在知道：**这笔付款在一个有真实工作量的区块里**。Bob 不知道这个区块是否遵守了每一条规则。对一台 100,000 聪的相机来说，这个赌注合理；要是卖房子，Bob 应该用自己的全节点核实。

### ④ 致密区块过滤器（BIP157/158）：把问题反过来问

**致密区块过滤器**（compact block filters）把“谁来过滤”反了过来，堵上了 BIP37 的隐私漏洞：

<figure>
<svg viewBox="0 0 680 190" role="img" aria-label="BIP37 与 BIP157：谁知道了钱包的地址">
<defs><marker id="node-types-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="170" y="22" text-anchor="middle" class="fx-t-b">BIP37 布隆过滤器</text>
<rect x="20" y="40" width="100" height="50" rx="8" class="fx-hl"/><text x="70" y="70" text-anchor="middle" class="fx-t-b">钱包</text>
<rect x="220" y="40" width="100" height="50" rx="8" class="fx-box2"/><text x="270" y="70" text-anchor="middle" class="fx-t-b">全节点</text>
<line x1="120" y1="55" x2="217" y2="55" class="fx-line-bad" marker-end="url(#node-types-ah2)"/><text x="170" y="48" text-anchor="middle" class="fx-t-bad">我的地址</text>
<line x1="220" y1="78" x2="123" y2="78" class="fx-line" marker-end="url(#node-types-ah2)"/><text x="170" y="104" text-anchor="middle" class="fx-t-sm">匹配的交易</text>
<text x="170" y="140" text-anchor="middle" class="fx-t-bad">对方知道了你的地址，</text>
<text x="170" y="160" text-anchor="middle" class="fx-t-bad">还可以漏报付款</text>
<text x="510" y="22" text-anchor="middle" class="fx-t-b">BIP157/158 过滤器</text>
<rect x="360" y="40" width="100" height="50" rx="8" class="fx-hl"/><text x="410" y="70" text-anchor="middle" class="fx-t-b">钱包</text>
<rect x="560" y="40" width="100" height="50" rx="8" class="fx-box2"/><text x="610" y="70" text-anchor="middle" class="fx-t-b">全节点们</text>
<line x1="560" y1="55" x2="463" y2="55" class="fx-line-ok" marker-end="url(#node-types-ah2)"/><text x="510" y="48" text-anchor="middle" class="fx-t-ok">每块一个过滤器</text>
<line x1="460" y1="78" x2="557" y2="78" class="fx-line" marker-end="url(#node-types-ah2)"/><text x="510" y="104" text-anchor="middle" class="fx-t-sm">命中时：“把第…块发给我”</text>
<text x="510" y="140" text-anchor="middle" class="fx-t-ok">匹配在你自己的设备上完成；</text>
<text x="510" y="160" text-anchor="middle" class="fx-t-ok">邻居只看到你下载了哪些区块</text>
</svg>
<figcaption>图 3 · 目标相同，方向相反。用过滤器时，钱包问的是“给我第 N 块的摘要”，而不是“这是我的地址”。</figcaption>
</figure>

全节点为每个区块生成一个小小的**过滤器**（BIP158），概括这个区块里新建的每个输出脚本和花掉的每个脚本，用的是参数 $P = 19$、$M = 784{,}931$ 的哥伦布编码集合。轻客户端下载过滤器，在本地用自己的脚本去测，命中了才下载完整区块。每个条目大约占 21 比特（约 2.6 字节），所以一个涉及 10,000 个脚本的区块，过滤器约 26 kB，仍远小于 1.6 MB 的区块。

过滤器会有**误报**，但不会漏报。一个不在区块里的脚本，被误判命中的概率约为 $1/M$，所以对一个监视 $k$ 个脚本的钱包：

$$
P(\text{每块误报}) \approx \frac{k}{M}
$$

- $k$：钱包监视的脚本（地址）个数；
- $M = 784{,}931$：BIP158 的误报参数。

> [!EXAMPLE] Bob 的钱包有 100 个地址
> $P \approx 100 / 784{,}931 \approx 1.3 \times 10^{-4}$（每块）。每天 144 个区块，平均每天约 $0.018$ 次多余的区块下载，大约每 54 天一次。偶尔多下载一个区块还是很好的掩护：邻居分不清哪些是真命中、哪些是误报。

过滤器并没有通过共识写进区块，所以说谎的邻居可能发一个错的过滤器来隐瞒付款。BIP157 的对策是一条**过滤器头链**：客户端从多个邻居那里比对过滤器头，一旦不一致，就下载那个区块，看是谁在说谎。**一个诚实邻居就够了**——和 [[p2p]] 里的原则一样。Bitcoin Core 用 `blockfilterindex=1` 和 `peerblockfilters=1` 启动时可以提供过滤器；一些闪电钱包使用的 Neutrino 客户端就靠它们工作。

### ⑤ 服务器钱包、未来方向与节点普查

大多数手机和桌面钱包并不直接使用 P2P 网络。**Electrum 协议**钱包把自己地址的脚本哈希发给一台 Electrum 服务器（例如 electrs、Fulcrum），服务器给整条链建好索引，返回历史和余额。好的客户端会像 SPV 一样用区块头和默克尔证明核对“交易在块里”，但服务器知道你的每一个地址，也可以扣下数据。区块浏览器和钱包公司的接口是同一种模式，检查得更少。**把这类钱包连到你自己的服务器、再架在你自己的节点上，这两个问题就都没了**——那正是 [[run-node]] 里的配置。

**Utreexo** 是一项缩小全节点存储的提案。它用一个基于哈希的累加器——一片默克尔树森林，树根只占几 KB——取代几个 GB 的 UTXO 集，并让交易自带“输入存在”的证明。这样节点几乎不需要存储也能完整验证。已有实验性实现，但它不在 Bitcoin Core 里。

> [!FACT] 截至 2026 年 9 月
> 约有 **25,500 个可达节点**（大约一半通过 Tor）。不接受入站连接的节点还有很多，无法直接统计，对总数的估计相差很大。按软件分，可达节点中约 **83% 是 Bitcoin Core，17% 是 Bitcoin Knots**，大约六个里有一个——这个比例随 2025 年的 OP_RETURN 争论起伏过（[[policy-vs-consensus]]）。原始区块数据约 771 GB，UTXO 集约 1.66 亿个输出。

最后一个区分：**挖矿不等于验证。**少数几个矿池产出了大部分区块（[[mining-pools]]），但决定这些区块算不算数的，是成千上万的全节点。正因为这种分工，改规则需要经济多数的节点一起跟进（[[governance]]）。

## @analogy
把区块链想成一个小镇的**土地登记簿**，各种节点就是“知道谁拥有什么”的不同方式。

**归档节点**是登记处本身：建镇以来的每一份地契都在，一页页交叉核对过。新来的人可以来抄一份完整的档案。

**剪枝节点**是一位公证人：先把整本登记簿通读过一遍，核对了每一次过户，然后只留下今天的产权图，旧档案全都碎掉。公证人依然能完美地核验任何一笔新交易——产权图是完整的——但没法借给你 1990 年代的地契。

**SPV 钱包**是一位买家：核对地契上盖着真的登记处印章（工作量证明），并且出现在一本盖了章的册子的目录里（默克尔证明），但从不去读同一本册子里的其他地契。一本印章真实、内容伪造的册子能骗过这位买家，只是真印章非常昂贵。

**过滤器客户端**拿到每本册子的简短目录，在家里查有没有自己的名字，只借出现了自己名字的那几本——所以没有哪个办事员知道它关心哪块地。

**Electrum 用户**打电话给一位办事员问：“我名下有什么？”办事员也许很诚实，但现在知道了你的全部家底，还可以漏说几项。

这个比喻有一处不准：真实的登记簿只有一个官方办公室，它说了算。比特币没有官方副本。每个全节点都是一间独立的登记处，它们之所以一致，只是因为都跑着同样的检查。

## @misconceptions
- **“剪枝节点是个缩水的、不完整的节点。”** —— 它验证的和归档节点完全一样，只是检查完就删掉旧区块，因此没法再提供给别人。
- **“轻钱包检查的规则一样，只是数据少一点。”** —— 它们只检查区块头和包含证明，假设工作量最多的链就是有效的，发现不了违反规则的区块。
- **“运行节点就是挖矿。”** —— 几乎没有全节点在挖矿。节点负责验证和转发，矿工负责生产区块；决定哪些区块算数的是节点运营者。
- **“assumevalid 和 assumeUTXO 意味着相信开发者手里的链。”** —— 它们是写在你所运行软件里、公开审查过的值。assumevalid 只跳过旧的签名检查；assumeUTXO 的快照会在后台被重新验证。
- **“用致密区块过滤器，邻居就能看到我用了哪些地址。”** —— 匹配在你自己的设备上完成。邻居只看到你下载了哪些区块，而误报连这点信息也搅浑了。
- **“手机钱包显示了我的余额，说明它在验证我的币。”** —— 如果背后是某家公司的服务器，你看到的只是那台服务器的说法。把钱包连到你自己的节点，余额才是你能亲自核实的。

## @takeaways
- 存储、验证和信任是三个独立的旋钮：剪枝节点和归档节点验证得一模一样，剪枝只省硬盘。
- 全节点检查每一条规则，它需要的是 UTXO 集（约 1.66 亿个输出，10 GB 量级），而不是旧区块。
- IBD 的时长由下载和验证中较慢的一方决定，$t \approx \max(S/B, S/V)$；assumevalid 跳过旧的签名检查，assumeUTXO 让节点几小时内可用，历史在后台补验。
- SPV 只验证区块头和默克尔包含关系，假设工作量最多的链有效。BIP37 泄露地址；BIP157/158 过滤器把匹配留在设备上。
- 依赖服务器的钱包在“是否完整”和“是否隐私”两方面都要信任服务器；连上自己的节点就去掉了这层信任。

## @quiz
1. Dave 运行着 `prune=550` 的剪枝节点。下面哪种说法正确？
   - [ ] 为了省时间，它跳过了对旧区块的检查
   - [ ] 它没法验证花的是多年前产生的币的付款
   - [x] 它像归档节点一样验证每一个区块，只是不能给其他节点提供旧区块
   - [ ] 它要靠归档节点来确认新区块是否有效
   > 剪枝发生在验证之后。UTXO 集是逐块检查建起来的，完整保留，所以任何付款都能验证。失去的只是把旧区块交给别人的能力。
2. 一个 SPV 钱包收到了自己那笔收款的有效默克尔证明，上面还叠了 6 个工作量有效的区块头。它仍然无法知道什么？
   - [ ] 这笔付款在不在那个区块里
   - [ ] 这些区块头有没有真实的工作量
   - [x] 区块里的交易是否都守规则，比如币基有没有多领
   - [ ] 这笔付款有几个确认
   > 区块头和默克尔证明能说明“包含”和“工作量”。检查规则需要区块里的每一笔交易和 UTXO 集，只有全节点才有。
3. 为什么致密区块过滤器（BIP157/158）比 BIP37 布隆过滤器更保护隐私？
   - [ ] 因为过滤器是加密的
   - [x] 钱包下载每个区块的过滤器，在本地匹配自己的地址，从不告诉任何人自己有哪些地址
   - [ ] 因为它只能在 Tor 上运行
   - [ ] 因为它附带钱包余额的零知识证明
   > BIP37 把钱包的地址（装在一个会漏的布隆过滤器里）交给服务器。BIP157/158 把方向反了过来：服务器给所有人发同样的小摘要，匹配在设备上完成。
4. Dave 的台式机下载速度 1 Gbit/s，但每秒只能验证约 10 MB 区块。IBD 用多久主要由什么决定？
   - [ ] 下载速度，因为 771 GB 数据量很大
   - [x] 验证吞吐：每秒约 10 MB，771 GB 大约要 21 小时，网速再快也没用
   - [ ] 邻居的数量，因为每个邻居每小时只能发一个区块
   - [ ] 什么都不决定——assumevalid 会整个跳过验证
   > 下载（每秒 125 MB 时约 1.7 小时）和验证同时进行，慢的一方说了算：$771{,}000 / 10 \approx 77{,}000$ 秒 ≈ 21 小时。assumevalid 只跳过旧的签名检查，并不跳过整个验证。
5. assumeUTXO 让新节点能做什么？还剩下什么要做？
   - [ ] 相信服务器给的快照，从此永远不必管历史
   - [x] 从快照出发，几小时内就能验证新区块，同时在后台重新验证全部历史，最后核对快照是否一致
   - [ ] 不需要 UTXO 集也能运行
   - [ ] 立刻开始挖矿
   > 快照的哈希硬编码在软件里，后台验证随后从创世块重建 UTXO 集并加以比对。这份信任是暂时的。
6. Carol 的矿池挖出一个工作量有效、却给自己发了 100 BTC 的区块。哪些配置会自己把它拒掉？
   - [ ] 所有钱包，因为到处都会检查工作量
   - [x] 归档全节点和剪枝全节点——SPV 和过滤器客户端不会
   - [ ] 只有归档节点，因为剪枝节点保存的数据不够
   - [ ] 没有——工作量有效的区块总会被接受
   > 检查币基领取的是否超过“补贴加手续费”，需要区块里的每一笔交易。归档和剪枝节点都会查；只看区块头的客户端做不到。

## @further
- [比特币白皮书 §8 简化支付验证](https://bitcoin.org/bitcoin.pdf) —— 中本聪对 SPV 及其信任假设的原始描述。
- [BIP157：客户端区块过滤](https://github.com/bitcoin/bips/blob/master/bip-0157.mediawiki) —— 过滤器与过滤器头的 P2P 协议。
- [BIP158：给轻客户端用的致密区块过滤器](https://github.com/bitcoin/bips/blob/master/bip-0158.mediawiki) —— 哥伦布编码集合，以及为什么取 $P = 19$、$M = 784{,}931$。
- [BIP37：连接级布隆过滤](https://github.com/bitcoin/bips/blob/master/bip-0037.mediawiki) —— 旧的 SPV 协议，读它有助于理解哪里出了问题。
- [Gervais 等：《轻量级比特币客户端中布隆过滤器的隐私保护》（2014）](https://eprint.iacr.org/2014/763) —— 量化 BIP37 地址泄露的研究。
- [Bitcoin Optech：assumeUTXO 专题](https://bitcoinops.org/en/topics/assumeutxo/) —— 快照与后台验证的原理，以及 Core 相关改动的链接。
- [bitcoin.org：运行全节点](https://bitcoin.org/en/full-node) —— 硬件要求与配置，包括剪枝。

## @next
每个全节点还保管着一样我们没打开过的东西：一间放着“有效但未确认”交易的候车室。为什么 Dave 的候车室和你的不一样？它满了会怎样？矿工又凭什么决定谁先出站？[[mempool]] 推开这扇门。
