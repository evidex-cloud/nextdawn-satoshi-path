---
id: utxo
prereqs: keys-addresses, wallets, send-receive, tx-journey, signatures
demo: utxo
---

# UTXO 模型：没有余额，只有一张张“数字现金”

## @hook
比特币里没有账户，也没有余额，只有一枚枚**币**：每枚币是一个金额加一把锁。交易把一些币整枚销毁，再造出新币；钱包里的“余额”只是软件替你做的一道加法。想通这一点，手续费、找零、双花和隐私就都顺理成章了。

## @bridge
第 3 阶段准备好了工具：哈希、密钥、[[signatures]] 和 [[merkle-trees]]。第 4 阶段打开交易本身。在 [[wallets]] 里我们说“余额 = 你所有 UTXO 之和”，却没解释 UTXO 是什么；在 [[tx-journey]] 里我们从外面跟随了 Alice 的付款。现在走进去看。这一课打磨的是第 ① 把钥匙“所有权”（每枚币自带一把锁）和第 ③ 把钥匙“规则”（每个节点都检查被花的币是否存在、有没有凭空造钱）。[[digital-cash]] 里那个双花难题，也在这里被彻底解决。

## @intuition
### 是一枚枚币，不是一个数字

银行账户就是一个数字。100 里花掉 30，银行把它改写成 70。比特币里没有这种东西，任何地方都找不到一条“Alice：125,000 聪”的记录。

取而代之的是一大堆彼此独立的**币**。每枚币是一个金额，并且上了锁，只有特定的钥匙能打开。它的技术名称叫 **UTXO**（unspent transaction output，未花费的交易输出）：这枚币是早先某笔**交易**的一个**输出**，而且至今**没被花掉**。

> [!ALICE] 买相机之前，Alice 的钱包
> Alice 的钱包显示“125,000 聪”。链上其实是两枚独立的币：从交易所提出来的 **80,000 聪**，和哥哥还回来的 **45,000 聪**，分别锁在 Alice 的两个不同地址上。125,000 这个数在区块链上哪儿都没有，是钱包自己算了 $80{,}000 + 45{,}000$。

币的行为很像纸币，只是规则更严格：

1. **一枚币要么整枚花掉，要么不动。**你不能从 80,000 聪的币上撕下 100,000 聪，也不能从里面取出 20,000 聪、把剩下的留在原处。
2. **没付出去的部分，以找零的形式回到自己手里。**交出去的币比要付的钱多，就给自己造一枚新币装差额。

### 把 Alice 付款画成币的流动

要付给 Bob 100,000 聪，单独哪枚币都不够，Alice 的钱包只能把**两枚**都用上。它交出价值 125,000 聪的币，造出两枚新币：100,000 聪给 Bob，23,955 聪回到 Alice 的一个新地址。剩下的 1,045 聪不写在任何地方，这个缺口就是手续费，由打包这笔交易的矿工领走。

<figure>
<svg viewBox="0 0 680 270" role="img" aria-label="Alice 的交易销毁两枚币，造出两枚新币">
<defs><marker id="utxo-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="105" y="24" text-anchor="middle" class="fx-t-sm">被花掉（销毁）</text>
<text x="575" y="24" text-anchor="middle" class="fx-t-sm">新造出来的币</text>
<rect x="20" y="40" width="170" height="62" rx="10" class="fx-blue"/>
<text x="105" y="67" text-anchor="middle" class="fx-t-b">80,000 聪</text>
<text x="105" y="88" text-anchor="middle" class="fx-t-sm">币 c832…64b3:1</text>
<rect x="20" y="140" width="170" height="62" rx="10" class="fx-blue"/>
<text x="105" y="167" text-anchor="middle" class="fx-t-b">45,000 聪</text>
<text x="105" y="188" text-anchor="middle" class="fx-t-sm">币 bf41…934f:0</text>
<rect x="255" y="70" width="170" height="104" rx="12" class="fx-hl"/>
<text x="340" y="102" text-anchor="middle" class="fx-t-b">Alice 的交易</text>
<text x="340" y="124" text-anchor="middle" class="fx-mono">b8f86e…a99b</text>
<text x="340" y="148" text-anchor="middle" class="fx-t-sm">输入 125,000 · 输出 123,955</text>
<line x1="190" y1="71" x2="252" y2="104" class="fx-line" marker-end="url(#utxo-ah1)"/>
<line x1="190" y1="171" x2="252" y2="140" class="fx-line" marker-end="url(#utxo-ah1)"/>
<rect x="490" y="36" width="170" height="60" rx="10" class="fx-ok"/>
<text x="575" y="62" text-anchor="middle" class="fx-t-b">Bob · 100,000</text>
<text x="575" y="82" text-anchor="middle" class="fx-t-sm">新币 b8f8…a99b:0</text>
<rect x="490" y="116" width="170" height="60" rx="10" class="fx-ok"/>
<text x="575" y="142" text-anchor="middle" class="fx-t-b">Alice · 23,955</text>
<text x="575" y="162" text-anchor="middle" class="fx-t-sm">找零 b8f8…a99b:1</text>
<rect x="490" y="202" width="170" height="50" rx="10" class="fx-box2"/>
<text x="575" y="224" text-anchor="middle" class="fx-t-b">手续费 · 1,045</text>
<text x="575" y="242" text-anchor="middle" class="fx-t-sm">不是输出，只是差额</text>
<line x1="425" y1="100" x2="487" y2="68" class="fx-line-ok" marker-end="url(#utxo-ah1)"/>
<line x1="425" y1="130" x2="487" y2="144" class="fx-line-ok" marker-end="url(#utxo-ah1)"/>
<line x1="425" y1="160" x2="487" y2="224" class="fx-line fx-dash" marker-end="url(#utxo-ah1)"/>
</svg>
<figcaption>图 1 · 把 Alice 的真实交易画成币的流动：两枚整币进去、消失，两枚全新的币出来。手续费没有自己的格子，它就是输出没有认领的那部分。</figcaption>
</figure>

比特币交易里没有“手续费”这个字段，手续费是减出来的：

$$
\text{fee} = \sum \text{inputs} - \sum \text{outputs}
$$

- $\sum \text{inputs}$：被花掉的币的总额（从币本身查出来，交易里不写）；
- $\sum \text{outputs}$：这笔交易新造出的币的总额；
- $\text{fee}$：两者之差，归矿工。它可以是 0，但绝不能是负数。

> [!EXAMPLE] 算出 Alice 的手续费
> $$\begin{aligned} \text{fee} &= (80{,}000 + 45{,}000) - (100{,}000 + 23{,}955) \\ &= 125{,}000 - 123{,}955 = 1{,}045\ \text{sat} \end{aligned}$$
> 这笔交易的大小是 209 个虚拟字节，所以**费率**是 $1{,}045 / 209 = 5$ 聪/vB。按本课程的示意价格 1 BTC = 100,000 美元，这笔手续费约合 1.05 美元。

> [!THINK] 付完 Bob 之后，Alice 又想付给 Carol 30,000 聪。手里还有哪些币？这笔交易会是什么样子？
> 先预测，再看答案。
> ---
> Alice 现在只剩一枚币：23,955 聪的找零。这比 30,000 少，所以在收到新钱之前，**根本付不了** Carol。原来那两枚 80,000 和 45,000 的币已经不存在了，付给 Bob 时就被销毁了。一个还“看得见”它们的钱包，其实是在尝试双花，所有节点都会拒绝。

## @mechanics
### ① 一枚币的构造，以及花它的输入

每笔交易的每个输出都有两个字段：

- **value（金额）**：一个 8 字节整数，单位是聪。Alice 的第一枚币是 80,000。
- **scriptPubKey（锁定脚本）**：这把**锁**是一小段程序，规定怎样才能花这枚币。Alice 第一枚币的锁是 22 个字节 `0014 5d49b61f…9668a6f6`，意思是“谁能出示一个哈希为 `5d49…a6f6` 的公钥，再附上这把公钥的有效签名，谁就能花”。锁怎样运行，见 [[script]]。

输出本身没有名字。它靠“出生地”来识别：造出它的那笔交易的 txid，加上它在输出列表里的序号。这一对叫做 **outpoint**（输出点），写成 `txid:vout`。Alice 的第一枚币是 `c832854b…359f64b3:1`，也就是交易 `c832…64b3` 的第 2 个输出（序号 1）。

**输入**里并不装钱，它装的是一个指向某枚币的**指针**，以及打开那把锁的**钥匙**：

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="输入用 txid 和序号指向早先的输出">
<defs><marker id="utxo-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="20" y="26" class="fx-t-b">更早的交易 c832…64b3</text>
<rect x="20" y="38" width="120" height="44" rx="6" class="fx-box2"/><text x="80" y="65" text-anchor="middle" class="fx-t-sm">输出 #0 …</text>
<rect x="150" y="38" width="120" height="44" rx="6" class="fx-blue"/><text x="210" y="58" text-anchor="middle" class="fx-t-b">输出 #1</text><text x="210" y="75" text-anchor="middle" class="fx-t-sm">就是这枚币</text>
<rect x="290" y="38" width="160" height="44" rx="6" class="fx-blue"/><text x="370" y="58" text-anchor="middle" class="fx-t">金额</text><text x="370" y="75" text-anchor="middle" class="fx-mono">80,000 sat</text>
<rect x="460" y="38" width="200" height="44" rx="6" class="fx-hl"/><text x="560" y="58" text-anchor="middle" class="fx-t">scriptPubKey（锁）</text><text x="560" y="75" text-anchor="middle" class="fx-mono">0014 5d49…a6f6</text>
<text x="20" y="140" class="fx-t-b">Alice 的交易 b8f8…a99b · 输入 #0</text>
<rect x="20" y="152" width="170" height="54" rx="6" class="fx-purple"/><text x="105" y="174" text-anchor="middle" class="fx-t">前一笔 txid</text><text x="105" y="194" text-anchor="middle" class="fx-mono">c832…64b3</text>
<rect x="200" y="152" width="80" height="54" rx="6" class="fx-purple"/><text x="240" y="174" text-anchor="middle" class="fx-t">vout</text><text x="240" y="194" text-anchor="middle" class="fx-mono">1</text>
<rect x="290" y="152" width="250" height="54" rx="6" class="fx-ok"/><text x="415" y="174" text-anchor="middle" class="fx-t">见证（钥匙）</text><text x="415" y="194" text-anchor="middle" class="fx-t-sm">签名 + 公钥</text>
<rect x="550" y="152" width="110" height="54" rx="6" class="fx-box2"/><text x="605" y="174" text-anchor="middle" class="fx-t">nSequence</text><text x="605" y="194" text-anchor="middle" class="fx-mono">fffffffd</text>
<path d="M150,152 C150,118 210,118 210,86" class="fx-line-hl" marker-end="url(#utxo-ah2)"/>
<text x="160" y="118" class="fx-t-hl">指向</text>
</svg>
<figcaption>图 2 · 输入里没有金额。它用 outpoint（txid + 序号）点名一枚币，并提供打开那把锁的钥匙。金额由节点自己去查。</figcaption>
</figure>

由此有两个推论。第一，**花费交易里从不写输入的金额。**节点通过查 outpoint 才知道。（所以硬件钱包必须另外被告知金额，这个故事留给 [[sighash]] 和 [[psbt]]。）第二，所有的币连成一张图：每枚币由一笔交易造出，最多被后来的一笔交易销毁。顺着指针往回走，每条链都终止于一笔币基交易，那是新币进入系统的地方（[[coinbase]]）。

### ② UTXO 集合：节点验证所需的全部状态

全节点保存整条链，截至 2026 年 9 月约 770 GB 的区块数据。但要判断一笔**新**交易是否有效，它只需要一个小得多的索引：当前存在的所有币的清单。这就是 **UTXO 集合**，每条记录把一个 outpoint 对应到它的金额、它的锁，以及它诞生时的区块高度。

一笔交易到达时，节点要检查的规则包括：

1. 每个输入都指向 **UTXO 集合里**的一条记录（一枚存在且未花费的币）；
2. 同一个 outpoint 不能在这笔交易里出现**两次**，也不能出现在同一区块的两笔交易里；
3. $\sum \text{outputs} \le \sum \text{inputs}$，并且每个金额都在 0 到 2100 万 BTC 之间；
4. 每个输入的钥匙确实能打开对应币的锁（[[script]]）。

一个区块被接受时，集合一次性更新：

$$
U_{\text{new}} = \big(U_{\text{old}} \setminus \text{spent}\big) \cup \text{created}
$$

- $U_{\text{old}}$：这个区块之前的币的集合；
- $\text{spent}$：区块里所有输入消耗掉的 outpoint，全部删除；
- $\text{created}$：区块里所有交易的输出，全部加入（可证明无法花费的除外，比如 `OP_RETURN` 输出）；
- $U_{\text{new}}$：下一个区块要对照检查的集合。

就 Alice 的交易而言：出去 2 枚，进来 2 枚，集合的总金额恰好少了 1,045 聪，这笔钱会出现在矿工写的币基交易输出里。

<figure>
<svg viewBox="0 0 680 210" role="img" aria-label="Alice 的交易被打包前后的 UTXO 集合">
<defs><marker id="utxo-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="150" y="24" text-anchor="middle" class="fx-t-b">区块之前的 UTXO 集合</text>
<text x="530" y="24" text-anchor="middle" class="fx-t-b">区块之后的 UTXO 集合</text>
<rect x="30" y="38" width="240" height="34" rx="6" class="fx-blue"/><text x="150" y="60" text-anchor="middle" class="fx-t">c832…64b3:1 · Alice · 80,000</text>
<rect x="30" y="80" width="240" height="34" rx="6" class="fx-blue"/><text x="150" y="102" text-anchor="middle" class="fx-t">bf41…934f:0 · Alice · 45,000</text>
<rect x="30" y="122" width="240" height="34" rx="6" class="fx-box2"/><text x="150" y="144" text-anchor="middle" class="fx-t-sm">…另外约 1.66 亿枚币…</text>
<rect x="410" y="38" width="240" height="34" rx="6" class="fx-bad"/><text x="530" y="60" text-anchor="middle" class="fx-t-bad">c832…64b3:1 已删除</text>
<rect x="410" y="80" width="240" height="34" rx="6" class="fx-bad"/><text x="530" y="102" text-anchor="middle" class="fx-t-bad">bf41…934f:0 已删除</text>
<rect x="410" y="122" width="240" height="34" rx="6" class="fx-ok"/><text x="530" y="144" text-anchor="middle" class="fx-t-ok">b8f8…a99b:0 · Bob · 100,000</text>
<rect x="410" y="164" width="240" height="34" rx="6" class="fx-ok"/><text x="530" y="186" text-anchor="middle" class="fx-t-ok">b8f8…a99b:1 · Alice · 23,955</text>
<line x1="285" y1="100" x2="398" y2="100" class="fx-line" marker-end="url(#utxo-ah3)"/>
<text x="340" y="90" text-anchor="middle" class="fx-t-sm">区块</text>
</svg>
<figcaption>图 3 · 区块修改 UTXO 集合：删掉被花的 outpoint，加入新的输出。之后任何指向 c832…64b3:1 的交易都过不了第 1 条规则，因为那条记录已经没了。</figcaption>
</figure>

这就是双花问题的完整答案。没人需要比较两笔付款、猜哪笔是诚实的。先被打包的那笔删掉了这枚币，后一笔就指向了一片空白。**防双花，就是在一个集合里查一下有没有**，每个节点都各自完成。剩下的问题只是“哪一笔算先”，那是挖矿（[[mining]]）和共识的工作。

::demo[utxo-validate]

> [!DEEP] 这些检查出过的 bug
> 第 3 条规则曾经不完整。2010-08-15，区块 74,638 里有一笔交易，输出大到让金额之和溢出了 64 位整数，看起来反而很小，结果凭空造出约 1,844 亿 BTC。修复版客户端几小时内就发布了，诚实的链第二天就反超了坏链。2018 年又发现，某些 Bitcoin Core 版本在一条代码路径上跳过了第 2 条规则的“重复输入”检查（CVE-2018-17144）。它在被人利用之前就已修补并公开。两件事都提醒我们：“不能凭空造钱”有多牢靠，取决于每个节点运行的代码。

### ③ 找零、手续费与粉尘

因为币只能整枚花，几乎每笔付款都有两个输出：一个给收款人，一个把**找零**还给付款人。好的钱包会把找零发到一个**新地址**（Alice 的找零去了 `bc1qnrg5…qhc`），而不是原路退回，原因和隐私有关，后面再说。

> [!WARN] 忘了找零，钱就归矿工
> 手续费就是你没认领的那部分。如果手工构造一笔交易，从 Alice 的 125,000 聪里付给 Bob 100,000 聪，却**没写**找零输出，这笔交易就付了 25,000 聪手续费，是 Alice 本意的 24 倍。网络会照单全收。确实有人手工构造交易时这样损失过大笔钱，所以钱包会对离谱的手续费发出警告，Bitcoin Core 默认也拒绝广播费率高得离谱的交易。

花哪几枚币是一个真正的决策，因为**输入才是交易里最占地方的部分**。一个原生 SegWit（P2WPKH）输入约 68 vB，一个输出约 31 vB。手续费主要取决于你花了几枚币。所以在给定费率下，每枚币都有一个**有效价值**：

$$
v_{\text{eff}} = v - r \times s_{\text{in}}
$$

- $v$：这枚币的金额，单位聪；
- $r$：你付的费率，单位聪/vB；
- $s_{\text{in}}$：花这枚币的那个输入的大小，单位 vB（P2WPKH 是 68）；
- $v_{\text{eff}}$：扣掉它占用空间的费用后，这枚币对付款的实际贡献。

> [!EXAMPLE] 一枚币什么时候比零还不值钱
> 在 $r = 5$ 聪/vB 时，Alice 那枚 80,000 聪的币贡献 $80{,}000 - 5 \times 68 = 79{,}660$ 聪。一枚 300 聪的币贡献 $300 - 340 = -40$ 聪：花它反而**倒贴**。费率降到 $r = 1$ 时，同一枚币值 $300 - 68 = 232$ 聪，又值得花了。

小到不值得花的币叫**粉尘**（dust）。Bitcoin Core 的转发政策拒绝转发会**造出**低于粉尘门槛的输出的交易：P2WPKH 输出是 294 聪，P2PKH 输出是 546 聪（由 3 聪/vB 的“粉尘转发费率”推算而来）。这是政策，是节点各自的选择，不是共识规则（[[policy-vs-consensus]]）。选哪几枚币、钱包用什么算法选，是 [[fees]] 的主题。

### ④ UTXO 与账户模型：一次公平的比较

以太坊和后来的大多数链用的是**账户模型**：状态是一张从地址到余额的表（外加一个叫 nonce 的计数器，以及合约代码和存储）。交易说“从 A 转 30 给 B”，网络把一个数减小、另一个数加大。两种设计各有长短，没有哪个简单地更好。

| | UTXO 模型（比特币） | 账户模型（如以太坊） |
|---|---|---|
| 状态里存什么 | 一堆币，每枚有金额和锁 | 每个地址一个余额（和 nonce） |
| 双花怎样失败 | 那枚币已经不在集合里 | nonce 已被用过，或余额不够 |
| 付一个人 | 常常要 2 个以上输入外加找零 | 一次转账，不需要找零 |
| 验证大量交易 | 互不相关的币可以并行检查 | 涉及同一账户的交易必须排序 |
| 默认隐私 | 每枚币、每次找零用新地址很自然 | 活动都堆在同一个地址上 |
| 可编程合约 | 每枚币上挂一段有限的脚本 | 丰富的共享状态，合约可读可写 |
| 钱包复杂度 | 要跟踪币、决定花哪几枚 | 读一个余额即可 |

比特币的选择符合它的优先级：让大量节点便宜、并行、互不依赖地验证，关于“谁拥有什么”的规则也简单。代价是合约更难写，因为每枚币都是带着自己那把锁的独立对象。

### ⑤ 为什么今天仍然重要：集合规模与隐私

> [!FACT] 截至 2026 年 9 月的 UTXO 集合
> UTXO 约有 **1.66 亿**个。2024 年 12 月，铭文和 Runes 热潮造出了海量小额输出，数量一度逼近 1.89 亿的峰值；2025 年年中以来大致稳定在 1.65 亿到 1.69 亿之间。每一个都要被每个全节点保存并能快速查到，所以节点软件会把集合尽量缓存在内存里。

这个规模是社区关心“谁在造输出、输出有多小”的原因之一。每个新输出都是强加给所有节点的一笔小小的永久成本，直到有人把它花掉。SegWit 的手续费折扣，部分目的就是让**花币**（缩小集合）相对**造币**更便宜（[[segwit]]）。研究和工具也在设法进一步减轻负担：Bitcoin Core 可以加载 UTXO 快照来更快地启动节点（assumeUTXO），Utreexo 等提案则让节点只保存一个紧凑的密码学摘要，而不是整个集合（[[node-types]]）。

币的模型也塑造了隐私。以局外人 Eve 的眼光看图 1：两枚币在同一笔交易里一起被花，所以 Eve 的第一个猜测是**两枚币属于同一个人**，这叫“共同输入所有权”启发式。一个输出是整数 100,000，另一个是零头 23,955，于是 Eve 猜出哪个是付款、哪个是找零。链上分析公司把这类启发式用在整张币的图上；[[privacy]] 会展示它们怎样工作，以及怎样破解。

## @analogy
想象一个小镇，每张钞票都有序列号，还挂着一把小挂锁，而且任何面额都能印。镇政府维护一本**公开登记簿**，列出所有仍在流通的钞票：序列号、面额、挂的是哪把锁。镇上根本没有“每个人存了多少钱”的清单。

付钱时，你把钞票拿到柜台，当着办事员的面打开它们的锁，交给柜台销毁。作为交换，办事员印出新钞：一张给收款人，挂上**对方**的锁；一张是你的找零，挂上你的锁。新钞加起来比销毁的少一点，差额是办事员收的手续费。登记簿划掉旧序列号，添上新的。如果你之后拿着一张已销毁钞票的复印件回来，办事员查一下序列号，发现已被划掉，就请你离开。没人需要记得你以前做过什么。

你的“存款”，就是你能打开锁的那些钞票；钱包则是帮你数钞票的朋友。

这个比喻不准的地方在于：并没有镇政府。每个全节点都保存一本一模一样的登记簿，执行同样的规则，所以没有哪个办事员能被收买，也没人能冻结你的钞票。而且挂锁不是实物，而是一小段程序，打开它意味着拿出一个数字签名，下一课就会看到。

## @misconceptions
- **“我的地址里存着余额。”** —— 地址只是对一把锁的描述。链上存的是一枚枚用它上锁的币；余额是钱包把它能打开的币加起来的结果。
- **“一枚 UTXO 可以只花一部分，剩下的留着。”** —— 币只能整枚花。没付出去的部分必须作为新的找零输出回来，否则就变成手续费。
- **“手续费是网络另外扣的一个字段。”** —— 没有这个字段。手续费就是 $\sum\text{in} - \sum\text{out}$；漏写找零，矿工就把它收走。
- **“找零会退回我付款用的那个地址。”** —— 只有钱包这样选时才会。好的钱包把找零发到你的新地址；重复使用地址会损害隐私。
- **“节点要把整条链的历史放在内存里，才能抓住双花。”** —— 它只需要 UTXO 集合（约 1.66 亿条记录）。双花失败，是因为它指向的币已经不在集合里了。
- **“很多小币和一枚大币一样好。”** —— 每枚币花出去都要付大约一个输入的手续费。费率高时，小币的价值可能还抵不上花它的成本。

## @takeaways
- 比特币的状态是**一堆币**（UTXO），每枚有金额和锁，用 outpoint `txid:vout` 标识；链上没有账户，也没有余额。
- 交易**整枚销毁旧币、造出新币**；差额 $\sum\text{in} - \sum\text{out}$ 就是手续费（Alice 是 1,045 聪）。
- 节点在 UTXO 集合里查输入、确认没有凭空造钱来完成验证；**双花失败，是因为那枚币已经被删掉了。**
- 输入比输出占地方，所以一枚币的有效价值是 $v - r \times s_{\text{in}}$；太小的币会变成不值得花的粉尘。
- UTXO 模型让验证可以并行、隐私更容易做到，代价是合约更难写，钱包还得管理一枚枚币。

## @quiz
1. Alice 有两枚币，80,000 聪和 45,000 聪，想付给 Dave 50,000 聪。下面哪种说法正确？
   - [ ] 可以从 125,000 的余额里转出 50,000，剩下 75,000 原地不动
   - [x] 可以整枚花掉 80,000 聪的币，造出 50,000 的输出和一笔找零，再扣掉手续费
   - [ ] 必须两枚都花，因为付款总是用上钱包里的每一枚币
   - [ ] 可以把 45,000 的币拆开，再从另一枚币里补 5,000
   > 币只能整枚花。一个 80,000 聪的输入就够了：50,000 给 Dave，其余（扣掉手续费）作为找零。链上没有可以“支取”的余额，也没有规定必须花掉所有币。
2. 一笔交易花掉 80,000 和 45,000 聪两枚币，造出 100,000 和 23,955 聪两个输出。它付了多少手续费？
   - [ ] 0，手续费写在另一个字段里
   - [ ] 23,955 聪
   - [x] 1,045 聪
   - [ ] 25,000 聪
   > 手续费是隐含的：$125{,}000 - 123{,}955 = 1{,}045$ 聪。如果漏写了找零输出，手续费才会是 25,000。
3. Alice 的付款被打包后，一笔再次花那枚 80,000 聪币的交易到达某个节点。它为什么被拒绝？
   - [ ] 节点记住了 Alice 的 IP 地址并屏蔽了这个 IP
   - [ ] 矿工投票拒绝了它
   - [x] 它的输入指向的 outpoint 已经不在 UTXO 集合里
   - [ ] 它的签名必须和第一笔不同
   > 第一笔交易已经把 `c832…64b3:1` 从 UTXO 集合里删掉了。新交易指向一片空白，第一项检查就过不去，签名再有效也没用。
4. 一笔交易有 1 个输入、3 个输出，都不是 `OP_RETURN`。它被打包后，UTXO 的数量怎样变化？
   - [ ] 减少 1 个
   - [ ] 不变
   - [x] 增加 2 个
   - [ ] 增加 3 个
   > 删掉一枚，造出三枚：$-1 + 3 = +2$。把许多币合并成一枚（整合）正好相反，会让集合变小。
5. 费率 5 聪/vB 时，钱包为什么可能拒绝花一枚 300 聪的 P2WPKH 币？
   - [ ] 共识规定低于 1,000 聪的币无效
   - [x] 这个输入会增加约 68 vB，要付 340 聪，比这枚币本身还多
   - [ ] 这枚币的签名太大，放不进区块
   - [ ] 小币只有矿工能花
   > 有效价值 $= 300 - 5 \times 68 = -40$ 聪，花它会让付款缩水。费率降到 1 聪/vB 时它又值得花了。共识没有规定币的最小面额，粉尘门槛只是转发政策。

## @further
- [比特币白皮书 §9 价值的合并与拆分](https://bitcoin.org/bitcoin.pdf) —— 中本聪用两段话描述了输入、输出和找零。
- [learnmeabitcoin：UTXO](https://learnmeabitcoin.com/technical/transaction/utxo/) —— 用清晰的图解释 outpoint、UTXO 集合，以及交易怎样首尾相连。
- [《精通比特币》第 6 章：交易](https://github.com/bitcoinbook/bitcoinbook/blob/develop/ch06_transactions.adoc) —— 深入讲解输入、输出和找零，附真实例子。
- [Bitcoin Core：CVE-2018-17144 完整披露](https://bitcoincore.org/en/2018/09/20/notice/) —— 修复者亲自讲述的“重复输入”漏洞。
- [Bitcoin Wiki：数值溢出事件](https://en.bitcoin.it/wiki/Value_overflow_incident) —— 2010 年那个让 1,844 亿 BTC 存在了一天的 bug。

## @next
每枚币都挂着一把锁，每个输入都带着一把钥匙。可那把锁到底是什么？节点又怎样判断钥匙对不对？下一课 [[script]] 把锁拆开：那是每个节点都在运行的一台小小的栈机器。我们会把中本聪 2009 年付给 Hal Finney 的那笔交易放进去跑一遍，连签名检查都是真的。
