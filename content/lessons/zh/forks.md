---
id: forks
prereqs: consensus, fifty-one, policy-vs-consensus
demo: forks
---

# 软分叉与硬分叉：规则怎样升级

## @hook
每个节点都必须运行完全相同的共识规则，可比特币的规则自 2009 年以来已经改过十几次。诀窍在于朝老软件能接受的方向去改。**软分叉只禁止以前允许的东西，所以老节点照样跟着同一条链走；硬分叉允许以前禁止的东西，所以老节点永远不会跟过去。**

## @bridge
在 [[policy-vs-consensus]] 里我们看到，共识规则必须在每个节点上一致；在 [[consensus]] 和 [[fifty-one]] 里我们看到，节点跟随累计工作量最大的有效链。把这两点放在一起，就冒出一个问题：如果一部分节点跑新规则、另一部分还跑旧规则，会发生什么？这一课回答它，并展示比特币用来安全切换规则的那套机制（版本位、门槛、截止时间）。这一课打磨的是第 ③ 把钥匙“规则”，也大量涉及第 ④ 把钥匙“激励”，因为分裂是愈合还是持续，取决于矿工的选择。

## @intuition
### 改规则的两个方向

拿一条真实存在过的规则来说：**一个区块最多 1,000,000 字节**。改它有两种方式。

- **收紧**，比如改成“最多 500,000 字节”。满足新规则的每个区块也满足旧规则。老节点对这次改动一无所知，但它照样接受每一个新区块，继续跟着同一条链。
- **放宽**，比如改成“最多 2,000,000 字节”。第一个 1.5 MB 的区块在老节点眼里是无效的。老节点拒绝它，也拒绝建在它上面的每一个区块，永远拒绝，不管后面堆了多少工作量。升级的节点和老节点从此走上不同的链。

第一种改动叫**软分叉**，第二种叫**硬分叉**。记 $V_{\text{old}}$ 为旧规则接受的区块集合，$V_{\text{new}}$ 为新规则接受的区块集合：

$$
V_{\text{new}} \subseteq V_{\text{old}} \;\Rightarrow\; \text{软分叉}, \qquad V_{\text{new}} \not\subseteq V_{\text{old}} \;\Rightarrow\; \text{硬分叉}
$$

- $V_{\text{old}}$：未升级节点认为有效的所有区块；
- $V_{\text{new}}$：已升级节点认为有效的所有区块；
- $\subseteq$：“包含于”，即每个新规则下有效的区块，在旧规则下也有效。

> [!EXAMPLE] SegWit（2017）是软分叉，扩大区块则不是
> Bob 的 P2WPKH 地址用脚本 `0 <20 字节哈希>` 锁住币。老节点花费它时，用空的 scriptSig 运行这段脚本：栈顶留下那 20 字节的哈希，非零，于是花费算有效。在老节点看来，这是“任何人都能花”的币。SegWit 节点加了一条规则：见证数据里必须有针对这个哈希的有效签名。所以每个按 SegWit 规则有效的区块，按旧规则也有效：$V_{\text{new}} \subseteq V_{\text{old}}$。把 4,000,000 WU 的重量上限提高到 8,000,000 则正好相反：一个 5,000,000 WU 的区块属于 $V_{\text{new}}$，却不属于 $V_{\text{old}}$。

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="软分叉与硬分叉的有效集合图">
<rect x="20" y="20" width="300" height="180" rx="14" class="fx-box2"/>
<text x="170" y="42" text-anchor="middle" class="fx-t-b">软分叉</text>
<ellipse cx="170" cy="120" rx="130" ry="68" class="fx-blue"/>
<text x="170" y="74" text-anchor="middle" class="fx-t-blue">老节点认为有效</text>
<ellipse cx="190" cy="132" rx="70" ry="40" class="fx-hl"/>
<text x="190" y="128" text-anchor="middle" class="fx-t-hl">新规则有效</text>
<text x="190" y="146" text-anchor="middle" class="fx-t-sm">（是个子集）</text>
<text x="170" y="220" text-anchor="middle" class="fx-t-sm">老节点接受每一个新区块</text>
<rect x="360" y="20" width="300" height="180" rx="14" class="fx-box2"/>
<text x="510" y="42" text-anchor="middle" class="fx-t-b">硬分叉</text>
<ellipse cx="470" cy="122" rx="95" ry="62" class="fx-blue"/>
<text x="440" y="96" text-anchor="middle" class="fx-t-blue">老规则有效</text>
<ellipse cx="560" cy="130" rx="85" ry="52" class="fx-hl"/>
<text x="585" y="124" text-anchor="middle" class="fx-t-hl">新规则有效</text>
<text x="590" y="142" text-anchor="middle" class="fx-t-bad">伸出去了</text>
<text x="510" y="220" text-anchor="middle" class="fx-t-sm">伸出去那部分的区块会被老节点拒绝</text>
</svg>
<figcaption>图 1 · 软分叉缩小有效集合；硬分叉加入旧规则从未允许过的区块。这一课其余的内容，都取决于一次改动长得像哪一张图。</figcaption>
</figure>

### 每个节点跟哪条链？

每个节点，不论新老，都用 [[consensus]] 里那条简单的程序：**跟随累计工作量最大的有效链**。唯一的区别是“有效”对它意味着什么。于是出现四种情况。

<figure>
<svg viewBox="0 0 700 270" role="img" aria-label="改规则的四种结局">
<rect x="130" y="10" width="280" height="30" rx="6" class="fx-box2"/><text x="270" y="30" text-anchor="middle" class="fx-t-b">多数算力运行新规则</text>
<rect x="415" y="10" width="280" height="30" rx="6" class="fx-box2"/><text x="555" y="30" text-anchor="middle" class="fx-t-b">多数算力运行旧规则</text>
<rect x="10" y="50" width="115" height="100" rx="6" class="fx-box2"/><text x="67" y="96" text-anchor="middle" class="fx-t-b">软分叉</text><text x="67" y="114" text-anchor="middle" class="fx-t-sm">规则收紧</text>
<rect x="10" y="160" width="115" height="100" rx="6" class="fx-box2"/><text x="67" y="206" text-anchor="middle" class="fx-t-b">硬分叉</text><text x="67" y="224" text-anchor="middle" class="fx-t-sm">规则放宽</text>
<rect x="130" y="50" width="280" height="100" rx="8" class="fx-ok"/>
<rect x="148" y="70" width="26" height="18" rx="3" class="fx-fill-muted"/><rect x="184" y="70" width="26" height="18" rx="3" class="fx-fill-muted"/><rect x="220" y="70" width="26" height="18" rx="3" class="fx-fill-orange"/><rect x="256" y="70" width="26" height="18" rx="3" class="fx-fill-orange"/><rect x="292" y="70" width="26" height="18" rx="3" class="fx-fill-orange"/><rect x="328" y="70" width="26" height="18" rx="3" class="fx-fill-orange"/>
<text x="270" y="112" text-anchor="middle" class="fx-t-ok">一条链</text>
<text x="270" y="132" text-anchor="middle" class="fx-t-sm">违规区块会成为孤块</text>
<rect x="415" y="50" width="280" height="100" rx="8" class="fx-bad"/>
<rect x="433" y="62" width="26" height="18" rx="3" class="fx-fill-muted"/><rect x="469" y="62" width="26" height="18" rx="3" class="fx-fill-muted"/><rect x="505" y="62" width="26" height="18" rx="3" class="fx-fill-muted"/><rect x="541" y="62" width="26" height="18" rx="3" class="fx-fill-muted"/><rect x="577" y="62" width="26" height="18" rx="3" class="fx-fill-muted"/>
<rect x="505" y="86" width="26" height="18" rx="3" class="fx-fill-orange"/>
<text x="555" y="124" text-anchor="middle" class="fx-t-bad">新规则节点被分出去</text>
<text x="555" y="142" text-anchor="middle" class="fx-t-sm">落在一条慢链上（BIP-110，2026）</text>
<rect x="130" y="160" width="280" height="100" rx="8" class="fx-bad"/>
<rect x="148" y="172" width="26" height="18" rx="3" class="fx-fill-muted"/><rect x="184" y="172" width="26" height="18" rx="3" class="fx-fill-muted"/><rect x="220" y="172" width="26" height="18" rx="3" class="fx-fill-orange"/><rect x="256" y="172" width="26" height="18" rx="3" class="fx-fill-orange"/><rect x="292" y="172" width="26" height="18" rx="3" class="fx-fill-orange"/><rect x="328" y="172" width="26" height="18" rx="3" class="fx-fill-orange"/>
<rect x="220" y="196" width="26" height="18" rx="3" class="fx-fill-muted"/>
<text x="270" y="234" text-anchor="middle" class="fx-t-bad">两条链，两种币</text>
<text x="270" y="252" text-anchor="middle" class="fx-t-sm">除非每个老节点都升级</text>
<rect x="415" y="160" width="280" height="100" rx="8" class="fx-bad"/>
<rect x="433" y="172" width="26" height="18" rx="3" class="fx-fill-muted"/><rect x="469" y="172" width="26" height="18" rx="3" class="fx-fill-muted"/><rect x="505" y="172" width="26" height="18" rx="3" class="fx-fill-muted"/><rect x="541" y="172" width="26" height="18" rx="3" class="fx-fill-muted"/><rect x="577" y="172" width="26" height="18" rx="3" class="fx-fill-muted"/>
<rect x="505" y="196" width="26" height="18" rx="3" class="fx-fill-orange"/>
<text x="555" y="234" text-anchor="middle" class="fx-t-bad">新链成为少数派币</text>
<text x="555" y="252" text-anchor="middle" class="fx-t-sm">比特币现金，2017</text>
</svg>
<figcaption>图 2 · 灰色区块遵循旧规则，橙色区块使用或执行新规则。只有左上角能保持一条链：由多数算力执行的软分叉。注意其中的不对称：硬分叉不管有多少算力支持，都会分裂。</figcaption>
</figure>

为什么左上角是安全的？在软分叉下，新规则链对**所有人**都有效。如果它的工作量也最大，老节点也会跟着它走。任何违反新规则的区块都会被多数算力忽略，渐渐落后，老节点经过一次短暂的重组就把它抛弃。硬分叉则没有这种收敛：老节点永远不可能切换到一条含有它认为无效的区块的链上。

> [!THINK] 某个软分叉已经生效，70% 的算力执行它。一个未升级的矿工挖出了一个区块，里面有一笔违反新规则的交易。这个区块会怎样？老节点看到的是什么？
> 先预测，再展开。
> ---
> 那 70% 会无视这个区块，继续延长自己的链尖。几个块之后，它们的分支更长；老节点认为两个分支都有效，于是重组到更长的那条上。违规区块成为陈旧块，挖它的矿工失去奖励。有那么几分钟，老节点显示过一笔“已确认”的交易，后来却消失了。这就是软分叉需要大比例算力多数的原因，也是为什么在激活前后，总会提醒没升级的用户多等几个确认。

## @mechanics
### ① 软分叉怎样靠“重新定义随便花”来加功能

一个只会**禁止**东西的改动居然能增加新功能，听起来有点矛盾。诀窍是找一个老节点眼里“永远有效”的东西，给它加上带条件的含义：

- `OP_NOP2` 原本的意思是“什么也不做”。BIP65 把它重新定义为 `OP_CHECKLOCKTIMEVERIFY`：“除非花费交易的锁定时间至少为 X，否则失败”（[[timelocks]]）。老节点看到的仍然是一个空操作。
- P2SH（BIP16，2012）要求形如 `OP_HASH160 <h> OP_EQUAL` 的输出，除了哈希匹配，公开出来的脚本还必须执行成功。老节点只检查哈希。
- SegWit（2017）和 Taproot（2021）使用的见证程序，在老节点看来是“任何人都能花”，真正的条件放在见证数据里（[[segwit]]、[[taproot]]）。

这也是默认政策拒绝转发经由这些“随便花”槽位花费的交易的原因（[[policy-vs-consensus]]）：不能让没升级的矿工打包一笔将来会被软分叉禁止的交易。

软分叉是有代价的。老节点仍然留在正确的链上，但它不再检查所有规则。要是多数算力哪天真挖出一个违反新规则的区块，它也会接受。**它的安全性悄悄降级成了“相信多数矿工在执行新规则”**，直到运营者升级为止。

凡是让有效集合变大的改动都需要硬分叉：提高区块重量上限、改变 2100 万的发行计划、修掉 [[difficulty]] 里那个差一错误、在传统脚本里重新启用被禁用的操作码。按多数人的算法，比特币从未部署过针对主要规则的蓄意硬分叉；最接近的一次，是 2013 年意外分裂之后，协调移除一个旧数据库锁上限（BIP50）。

### ② 规则变更简史

| 时间 | 改动 | 怎样启用的 |
|---|---|---|
| 2010-08 | 区块 74,638 凭空造出约 1,844 亿 BTC 之后的溢出修复 | 几小时内发布紧急版本；修复后的链在区块 74,691 反超坏链 |
| 2010 | 1 MB 区块大小上限 | 悄悄加进代码，属于软分叉 |
| 2012 | P2SH（BIP16） | 矿工在币基里表态支持，然后到期切换 |
| 2013 | 币基里写入区块高度（BIP34） | “超级多数”：最近 1,000 个块里有 750 个用新版本号就开始执行，达到 950 个就拒绝旧版本号 |
| 2015 | 严格 DER 签名（BIP66）、CLTV（BIP65） | 同样的超级多数法 |
| 2016 | CSV 相对时间锁（BIP68/112/113） | 第一次使用 BIP9 版本位部署 |
| 2017 | SegWit（BIP141/143） | BIP9 的 95% 卡住了；BIP148 UASF 和 BIP91 打破僵局；在 479,808 锁定，481,824（2017-08-24）生效 |
| 2021 | Taproot（BIP340–342） | 90% 门槛的 Speedy Trial；2021 年 6 月锁定，区块 709,632（2021-11-14）生效 |

两次分裂也该放在同一页上。**2013-03-11**，从区块 225,430 开始，运行 v0.8（换了新数据库）的节点接受了一个大区块，而 0.8 之前的节点因为 Berkeley DB 的锁数量上限处理不了它。这是一次意外的硬分叉：网络分裂了几个小时，直到大矿池 BTC Guild 和 Slush 降级回 0.7，旧的一边胜出。**2017-08-01**，比特币现金（BCH）有意分了出去：478,558 是最后一个共同区块，478,559 是第一个只属于 BCH 的区块。[[block-size-war]] 会完整讲这段故事。

> [!HISTORY] 2015 年 7 月：软分叉之后老节点的风险
> BIP66 激活后不久，一个没升级的矿工挖出了一个仍用旧版本号的区块，按新规则它是无效的。当时有几家大矿池在**不验证**新区块的情况下直接在上面接着挖（“SPV 挖矿”），把这个无效块延长成了六个块的链。已升级的节点对它们一概不理；老节点和轻钱包却短暂地把这些区块当成了确认。教训是：软分叉的安全程度，取决于真正执行它的算力。

### ③ 激活：大家怎样约定“从哪一块开始”

新规则要生效，所有执行它的人必须从同一个区块开始。比特币试过好几种约定这一刻的办法。

- **旗帜日**（flag day）：“从高度 $H$（或时间 $t$）起执行”。简单，但所有人必须在那之前升级完，而事先谁也看不出大家升级了没有。
- **超级多数**（BIP34 式）：统计最近 1,000 个区块的版本号。
- **BIP9 版本位**（2016 年起）：区块头的版本字段（见 [[block-header]]）以二进制 `001` 开头，剩下 29 位可以同时承载最多 29 个部署。每个提案分到一个比特位、一个开始时间和一个超时时间。在每个 2016 块的难度窗口里，节点数一数有多少区块设置了这个位。数量达到门槛，部署就锁定，再等一个窗口，然后生效。

<figure>
<svg viewBox="0 0 700 170" role="img" aria-label="BIP9 部署状态机">
<defs><marker id="forks-zh-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="40" width="110" height="46" rx="10" class="fx-box2"/><text x="65" y="68" text-anchor="middle" class="fx-t-b">DEFINED</text>
<rect x="185" y="40" width="110" height="46" rx="10" class="fx-blue"/><text x="240" y="68" text-anchor="middle" class="fx-t-b">STARTED</text>
<rect x="385" y="40" width="120" height="46" rx="10" class="fx-hl"/><text x="445" y="68" text-anchor="middle" class="fx-t-b">LOCKED_IN</text>
<rect x="580" y="40" width="110" height="46" rx="10" class="fx-ok"/><text x="635" y="68" text-anchor="middle" class="fx-t-b">ACTIVE</text>
<rect x="185" y="115" width="110" height="40" rx="10" class="fx-bad"/><text x="240" y="140" text-anchor="middle" class="fx-t-b">FAILED</text>
<line x1="120" y1="63" x2="182" y2="63" class="fx-line" marker-end="url(#forks-zh-ah)"/>
<line x1="295" y1="63" x2="382" y2="63" class="fx-line" marker-end="url(#forks-zh-ah)"/>
<line x1="505" y1="63" x2="577" y2="63" class="fx-line" marker-end="url(#forks-zh-ah)"/>
<line x1="240" y1="86" x2="240" y2="112" class="fx-line" marker-end="url(#forks-zh-ah)"/>
<text x="151" y="30" text-anchor="middle" class="fx-t-sm">到开始时间</text>
<text x="340" y="30" text-anchor="middle" class="fx-t-sm">一个窗口内</text>
<text x="340" y="52" text-anchor="middle" class="fx-t-sm">达到门槛</text>
<text x="541" y="30" text-anchor="middle" class="fx-t-sm">再过 1 个窗口</text>
<text x="541" y="52" text-anchor="middle" class="fx-t-sm">（2,016 块）</text>
<text x="310" y="104" class="fx-t-sm">先到超时时间</text>
</svg>
<figcaption>图 3 · BIP9 的状态，每个 2016 块窗口评估一次。多出来的那个 LOCKED_IN 窗口，给最后一批没升级的人留出两周时间。</figcaption>
</figure>

门槛是一个窗口里的区块个数：

$$
k = \left\lceil \theta \times 2016 \right\rceil
$$

- $\theta$：要求发信号的区块比例；
- $2016$：每个窗口的区块数（和难度调整用的是同一批窗口）；
- $\lceil \cdot \rceil$：向上取整到整数个区块。

> [!EXAMPLE] 真实部署中的三个门槛
> BIP9 在主网的默认值 $\theta = 95\%$：$\lceil 0.95 \times 2016 \rceil = \lceil 1915.2 \rceil = 1{,}916$ 块。
> Speedy Trial（Taproot，以及 2026 年的 CTV 客户端）$\theta = 90\%$：$\lceil 1814.4 \rceil = 1{,}815$。
> BIP-110（2026）$\theta = 55\%$：$\lceil 1108.8 \rceil = 1{,}109$。

因为出块是随机的，发信号也是随机的。如果比例为 $p$ 的算力在发信号，一个窗口内发信号的区块数 $X$ 服从二项分布：

$$
P(\text{锁定}) = P(X \ge k) = \sum_{j=k}^{2016} \binom{2016}{j}\, p^{j} (1-p)^{2016-j}
$$

- $X$：一个窗口内发信号的区块数；
- $p$：发信号的算力占比；
- $\binom{2016}{j}$：在 2016 个区块里安排 $j$ 个发信号区块的方式数。

$X$ 的均值是 $2016p$，标准差是 $\sqrt{2016\,p(1-p)}$，在 $p = 0.95$ 时只有约 10 个块。所以门槛就是一道刀锋。

> [!EXAMPLE] 95% 这道线有多锋利？
> 恰好 $p = 0.95$ 的算力发信号时，均值是 1,915.2，刚好比 1,916 少一点：一个窗口只有约 **49%** 的机会锁定。$p = 0.96$ 时约 98.6%；$p = 0.94$ 时约 2.5%；$p = 0.93$ 时约 0.01%。换句话说，**只要略多于 5% 的算力不发信号，就能否决一个 95% 门槛的部署**。2016–2017 年的 SegWit 正是这样卡住的。

::demo[forks-signaling]

这种否决权催生了两个思路。**BIP8** 按区块高度而不是时间计数，并加了一个参数 `lockinontimeout`（LOT）。LOT=true 时，最后一个窗口变成**强制发信号**：节点拒绝不发信号的区块，于是不管矿工怎么做，部署都会按时激活。**UASF**（用户激活软分叉）是同一个思路，只是由用户发起：BIP148 宣布从 2017-08-01 起，它的节点拒绝任何没有为 SegWit 发信号的区块。矿工为避免分裂，采用了 BIP91（一个由矿工执行、门槛 80% 的捷径），在那个日期之前就把 SegWit 锁定了。2021 年的 Taproot 用的是 **Speedy Trial**：90% 门槛的 BIP9，约三个月的短信号期，再加一个最低激活高度（709,632），让大家在锁定之后还有几个月时间升级。

记住发信号的本质：矿工在说“我准备好执行了”。规则随后由每个已升级的节点执行。矿工可以不发信号来拖延软分叉，却不能把无效区块变成有效。

### ④ 当分裂持续下去：两种币、重放与抹除

先说一个细节。**只是**放宽规则的硬分叉，本身并不保证分裂：已升级的节点仍然接受旧式区块，所以如果升级的一方算力更少，它的节点会直接跟随更长的旧链，自己挖出的新式区块则成为陈旧块。比特币现金有意避开了这一点：它的规则要求分叉后的第一个区块必须大于 1 MB，这是一个旧规则区块永远无法满足的“分叉块”，于是两条链干净地分开了。

如果分裂的两边都有人继续挖，分裂之前存在的币就同时存在于两条链上。随之而来三个问题。

- **重放。**在两条链上都有效的交易，可以从一条链复制到另一条。Alice 在链 A 上付款给 Bob，任何人都能把同样的签名字节拿到链 B 上再广播一次，把 Alice 在 B 链上的币也花掉。**重放保护**让两条链的交易互不兼容。比特币现金要求使用一个新的签名哈希标志（`SIGHASH_FORKID`），所以它的签名在比特币上无效。BIP-110 没有重放保护。
- **抹除。**软分叉造成的分裂并不对称。忽略新规则的那条链，在已升级节点看来无效；而执行新规则的链对所有人都有效。一旦执行新规则的链工作量反超，老节点和不执行的矿工会重组过去，自己那条分支被整个抹掉，只存在于那条分支上的交易也随之消失。2017 年的 UASF 之所以有威慑力，正是因为这一点：无视它的矿工要承担 UASF 链一旦反超、自己的区块全部作废的风险。
- **难度。**少数派链继承原来的难度，却只有比例为 $h$ 的算力：

$$
t_{\text{block}} = \frac{10\ \text{分钟}}{h}, \qquad t_{\text{到下次调整}} = 2016 \times \frac{10\ \text{分钟}}{h}
$$

- $h$：少数派链占原有算力的比例；
- $t_{\text{block}}$：它的平均出块间隔；
- $t_{\text{到下次调整}}$：离它第一次难度调整还要多久（假设分裂恰好从窗口边界开始）。

> [!EXAMPLE] 2026 年 8 月的 BIP-110 链
> BIP-110 的强制信号期从 2026-08-08 的区块 961,632 开始，正好是一个难度窗口的边界。此前信号峰值是 2.53%。取 $h = 0.025$，出块间隔是 $10 / 0.025 = 400$ 分钟，下一次难度调整要等 $2016 \times 400 = 806{,}400$ 分钟，约 **560 天**。现实中这条链只出了两个块（961,632 和 961,633）就停摆了；约 99.85% 的算力留在比特币上，这个 BIP 于 2026-08-09 被标为 Closed。2017 年的比特币现金碰到过同样的问题，它在自己的硬分叉里改了难度规则。

### ⑤ 2026 年 9 月的局面：Taproot 之后再无软分叉

截至 2026 年 9 月，**Taproot（2021-11-14，区块 709,632）仍然是最近的一次软分叉**。候选不少，先把几个词分清楚：BIP 标为“Complete”不等于已激活；有了“激活客户端”不等于激活；在 signet 上运行不等于上了主网。

- **BIP54（共识清理）**修补时间扭曲攻击、最坏情况验证时间、64 字节交易和重复币基。它的文本已是 Complete（2026-05-22），但没有主网激活参数；Core 的 PR #35793 只在 regtest 上实现了它。
- **CTV（BIP119）**是 Draft。2026-02-09 发布的一个只含 CTV 的激活客户端，使用版本位 5、90% 门槛（2,016 块中 1,815 块）、2026-03-30 到 2027-03-30 的信号窗口，以及 1,001,952 的最低激活高度。在所有被跟踪的时段里，信号都是 0.00%。
- **OP_CAT（BIP347）**是 Complete，通过 Bitcoin Inquisition 在 signet 上启用，没有激活客户端。其他契约提案和量子迁移草案（BIP360、BIP361）都还是 Draft。

这些提案能做什么，见 [[covenants]] 和 [[quantum]]；它们会不会发生、由谁决定，是下一课 [[governance]] 的问题。

## @analogy
想象一个拼字游戏（Scrabble）联赛和它的**官方词表**。

**软分叉**是从词表里删词：从周一起，“qi”不再算数。按新词表打的每一局，按旧词表也合法，所以没收到通知的老裁判照样给每一局新比赛签字。只要多数裁判执行新词表，整个联赛就保持一张排名表。谁要是还用“qi”，那局比赛就作废，很快大家都学乖了。

**硬分叉**是往词表里加词：从周一起，“yeet”也算数。老裁判会判每一局用了它的比赛无效。除非联赛里每一位裁判都更新，否则就会出现两个联赛、两张排名表，都说自己才是正宗的，选手们得决定自己过去的奖杯算在哪一边。

这个比喻不准的地方在于：拼字联赛里，裁判本身就是执法者。比特币里，老节点根本不执行被删掉的词。如果已升级的裁判是少数，老裁判会继续批准用“qi”的比赛，结果被分出去自成一派的反而是**执法者**。2026 年 BIP-110 的节点正是这样。另外，拼字游戏里也没有挖矿：比特币里哪个联赛的排名表长得最快，取决于算力流向哪里。

## @misconceptions
- **“软分叉不需要矿工。”** —— 规则由节点执行，但如果多数算力无视它，执行它的节点会落在一条慢吞吞的少数派链上。只有当多数算力执行时，软分叉才能保持一条链。
- **“硬分叉就是升级失败。”** —— 硬分叉是放宽规则的改动。只有当有人坚持旧规则时它才会分裂链；只是要让所有人都升级太难了，所以比特币一直避免蓄意的硬分叉。
- **“矿工用版本位投票决定升级。”** —— 版本位表达的是“准备好了”，用来协调时间。规则由节点执行；矿工能拖延由矿工激活的软分叉，却不能让无效区块变有效。
- **“软分叉对老节点没有影响。”** —— 老节点照常工作，但不再检查新规则，可能短暂地显示后来会消失的确认，就像 2015 年 7 月那样。
- **“分裂之后，算力多的那条链就是比特币。”** —— 算力决定的是“在节点认为有效的区块里，哪条分支最长”。经济体把哪种币叫作比特币，由接受它的节点和用户决定；算力随后往往跟着价格走。
- **“软分叉只能删功能。”** —— 软分叉可以通过给“随便花”的槽位赋予真正含义来增加功能：CLTV、P2SH、SegWit 和 Taproot 都是软分叉。

## @takeaways
- **软分叉**缩小有效集合（$V_{\text{new}} \subseteq V_{\text{old}}$），所以老节点会跟随新链；**硬分叉**扩大它，所以老节点永远不会跟过去。
- 只有多数算力执行时，软分叉才能保持一条链；否则执行它的节点会被分出去（BIP-110，2026）。
- BIP9 按每个 2016 块窗口统计发信号的区块，与门槛 $k = \lceil \theta \times 2016 \rceil$ 比较（95% 时是 1,916，90% 时是 1,815）；在门槛附近，锁定与否几乎是抛硬币，所以一小撮少数就能否决。
- UASF 和 BIP8 的 LOT=true 让发信号变成强制；Speedy Trial 把 90% 门槛和延后的激活高度结合在一起。
- 持续的分裂会产生两种币，需要重放保护；占算力比例为 $h$ 的少数派链，要等 $2016 \times 10/h$ 分钟才迎来第一次难度调整。
- 截至 2026 年 9 月，Taproot（2021）仍是最近一次软分叉；BIP54 和 OP_CAT 是“Complete”但未激活，CTV 客户端的信号为 0%。

## @quiz
1. 下面哪一项改动是**软分叉**？
   - [ ] 把区块重量上限从 4,000,000 提高到 8,000,000 WU
   - [x] 把区块重量上限从 4,000,000 降到 3,000,000 WU
   - [ ] 允许总供应量超过 2100 万
   - [ ] 重新启用一个被禁用的操作码，让用它的脚本可以成功
   > 降低上限只会禁止以前允许的区块，每个新规则下有效的区块在旧规则下依然有效。另外三项都会让以前无效的区块变有效，老节点会拒绝它们。
2. 某个软分叉的规则由节点执行，但只有 30% 的算力运行它。一个未升级的矿工挖出了违反新规则的区块。最可能发生什么？
   - [ ] 这个区块成为孤块，网络保持一条链
   - [x] 多数算力继续在它上面挖，执行新规则的节点被留在一条更慢的少数派链上
   - [ ] 老节点拒绝这个区块
   - [ ] 软分叉自动关闭
   > 不执行新规则的 70% 认为这个区块有效，会延长它，它们的链长得最快。执行新规则的节点拒绝它，跟着 30% 的链走。老节点跟着更长的链走，于是被分出去的是执行者。
3. 在门槛为 95% 的 BIP9 下，恰好 95% 的算力在发信号。某个 2016 块窗口锁定的概率大约是多少？
   - [ ] 必然锁定，因为 95% ≥ 95%
   - [x] 约 50%
   - [ ] 约 95%
   - [ ] 约 5%
   > 发信号区块数的均值是 $0.95 \times 2016 = 1915.2$，刚好比所需的 1,916 少一点，标准差约 10。大约一半的窗口会差一点点。
4. 为什么即使有 90% 的算力支持，硬分叉也会分裂链？
   - [ ] 因为那 10% 可以投票否决
   - [x] 因为老节点拒绝新区块，不管背后有多少工作量；只要还有矿工按旧规则挖，就会维持另一条链
   - [ ] 因为硬分叉会重置难度
   - [ ] 因为交易所必须上架新币
   > 有效性优先于工作量。老节点永远不会切换到一条含有它认为无效区块的链上，所以只要有人按旧规则挖矿，就存在两条链。
5. 一条少数派链在难度窗口边界分裂出去，只有原来 5% 的算力。它离第一次难度调整大约还要多久？
   - [ ] 两周
   - [ ] 约 40 天
   - [x] 约 280 天
   - [ ] 立刻调整
   > 出块间隔是 $10/0.05 = 200$ 分钟，一个窗口需要 2016 个块：$2016 \times 200 = 403{,}200$ 分钟，约 280 天。这就是算力极少的少数派链会停摆的原因。

## @further
- [BIP9：带超时和延迟的版本位](https://github.com/bitcoin/bips/blob/master/bip-0009.mediawiki) —— 信号状态机、门槛与窗口。
- [BIP8：按高度锁定的版本位](https://github.com/bitcoin/bips/blob/master/bip-0008.mediawiki) —— 强制信号与 LOT 参数。
- [BIP50：2013 年 3 月分叉事后分析](https://github.com/bitcoin/bips/blob/master/bip-0050.mediawiki) —— 一次意外硬分叉是怎样发生、又怎样解决的。
- [BIP148：强制激活 SegWit 部署](https://github.com/bitcoin/bips/blob/master/bip-0148.mediawiki) —— 2017 年 UASF 的原文。
- [Bitcoin Optech：软分叉激活](https://bitcoinops.org/en/topics/soft-fork-activation/) —— 历次激活争论与方法的整理。
- [BIP-110 原文](https://github.com/bitcoin/bips/blob/master/bip-0110.mediawiki) —— 2026 年 UASF 的参数，含关闭说明。
- [BIP-119 CTV 激活客户端](https://delvingbitcoin.org/t/bip-119-ctv-activation-client/2242) —— 2026 年这个客户端的参数与相关讨论。

## @next
分叉解释了规则**怎样**改变，却没有解释**谁**有资格发起改变，也没有解释为什么那么多提案一直没能激活。下一课 [[governance]] 画出开发者、矿工、节点运营者、交易所和持有者各自握着什么权力，并重放三场真实的争夺，看看到底是谁说了算。
