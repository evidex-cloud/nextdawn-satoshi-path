---
id: mining-attacks
prereqs: game-theory, difficulty, mining-pools, timelocks
demo: mining-attacks
---

# 矿工的小算盘：自私挖矿、费用狙击与时间扭曲

## @hook
不偷任何人的钱，一个只占三分之一算力的矿池也能赚到超过自己份额的收入：挖到块先藏着，等别人追上来再放出。这一课用状态机推出这种“自私挖矿”的门槛 $\alpha > \dfrac{1-\gamma}{3-2\gamma}$，再看另外两种小算盘：重挖肥块的费用狙击，和伪造时间戳的时间扭曲。

## @bridge
[[game-theory]] 证明了：当别人都诚实时，双花对单个矿工不划算。但“偏离”不只有双花一种。这一课检查矿工能否用更隐蔽的方式钻规则的空子，它同时考验第 ② 把钥匙“顺序”（谁的区块留在链上）和第 ④ 把钥匙“激励”（收入怎样分配）。会用到 [[difficulty]] 的校准公式、[[timelocks]] 的 nLockTime 和 [[mining-pools]] 的份额机制。

## @intuition
### Mallory 把块藏了起来

Mallory 经营一个占全网 35% 算力的矿池。某天它挖到了高度 $h$ 的区块，但**没有广播**，而是悄悄在它后面继续挖。全网其他矿工不知道这个块存在，还在高度 $h$ 上白白努力。

接下来有几种走向：

- Mallory 运气好，又挖到一个，领先 2 块。之后只要别人挖出一个块，Mallory 就把自己的两个块一起放出来。它的链更长，别人的那一块被孤立（作废）。
- 别人先挖到了高度 $h$ 的块。Mallory 立刻放出自己藏着的那一块，两块同时在网络里竞争。这时一部分诚实矿工（比例记作 $\gamma$）会先看到 Mallory 的块，接着在它后面挖。

关键在于：**诚实矿工在“注定作废”的块上浪费的算力，比 Mallory 自己浪费的更多。**Mallory 挖出的块总数并没有变多，可它在最终主链里的**占比**变大了。难度调整（[[difficulty]]）之后，出块速度恢复到 10 分钟一块，占比就等于收入份额。

<figure>
<svg viewBox="0 0 680 270" role="img" aria-label="自私挖矿状态机">
<defs><marker id="mining-attacks-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<circle cx="80" cy="100" r="28" class="fx-ok"/><text x="80" y="105" text-anchor="middle" class="fx-t-b">0</text>
<circle cx="230" cy="100" r="28" class="fx-hl"/><text x="230" y="105" text-anchor="middle" class="fx-t-b">1</text>
<circle cx="380" cy="100" r="28" class="fx-hl"/><text x="380" y="105" text-anchor="middle" class="fx-t-b">2</text>
<circle cx="530" cy="100" r="28" class="fx-hl"/><text x="530" y="105" text-anchor="middle" class="fx-t-b">3</text>
<text x="630" y="105" text-anchor="middle" class="fx-t-b">…</text>
<circle cx="230" cy="215" r="28" class="fx-purple"/><text x="230" y="220" text-anchor="middle" class="fx-t-b">0′</text>
<path d="M104,86 Q155,55 206,86" class="fx-line-hl" marker-end="url(#mining-attacks-ah1)"/><text x="155" y="58" text-anchor="middle" class="fx-t-hl">α</text>
<path d="M254,86 Q305,55 356,86" class="fx-line-hl" marker-end="url(#mining-attacks-ah1)"/><text x="305" y="58" text-anchor="middle" class="fx-t-hl">α</text>
<path d="M404,86 Q455,55 506,86" class="fx-line-hl" marker-end="url(#mining-attacks-ah1)"/><text x="455" y="58" text-anchor="middle" class="fx-t-hl">α</text>
<path d="M554,86 Q590,62 615,88" class="fx-line-hl" marker-end="url(#mining-attacks-ah1)"/>
<path d="M506,114 Q455,140 404,114" class="fx-line" marker-end="url(#mining-attacks-ah1)"/><text x="455" y="148" text-anchor="middle" class="fx-t-sm">1−α：放出 1 块</text>
<path d="M360,122 Q230,175 102,120" class="fx-line" marker-end="url(#mining-attacks-ah1)"/><text x="315" y="180" text-anchor="middle" class="fx-t-sm">1−α：放出 2 块，全胜</text>
<line x1="230" y1="128" x2="230" y2="185" class="fx-line" marker-end="url(#mining-attacks-ah1)"/><text x="222" y="174" text-anchor="end" class="fx-t-sm">1−α：平局</text>
<path d="M202,212 Q95,205 80,132" class="fx-line fx-dash" marker-end="url(#mining-attacks-ah1)"/><text x="270" y="252" class="fx-t-sm">平局的三种结局（α、γ(1−α)、(1−γ)(1−α)）都回到 0</text>
<path d="M58,118 C20,150 30,40 60,78" class="fx-line" marker-end="url(#mining-attacks-ah1)"/><text x="22" y="60" class="fx-t-sm">1−α</text>
</svg>
<figcaption>图 1 · 自私挖矿的状态机。状态数字 = Mallory 私链领先公链的块数；0′ 是两条等长分支的竞赛。橙色箭头是 Mallory 挖到块（概率 α），灰色箭头是诚实矿工挖到块（概率 1−α）。</figcaption>
</figure>

> [!THINK] Mallory 采用自私挖矿之后，它每天实际挖出的块数变多了吗？收入为什么还能上升？
> 先自己想一想，再看答案。
> ---
> 没有变多，甚至略少：它自己也有一些块在竞赛中作废。可诚实矿工作废得更多，主链的增长整体变慢了。两周后难度下调，主链恢复每天约 144 块，Mallory 在主链里的占比从 35% 升到约 36.7%（$\gamma = 0$ 时），收入跟着上升。在第一次难度调整之前，自私挖矿其实是亏钱的。

### 另外两本小算盘

- **费用狙击（fee sniping）**：如果上一个区块手续费特别多，矿工可能不接着它挖，而是回头重挖那个块，把里面的手续费抢到自己手里。
- **时间扭曲（time warp）**：矿工控制时间戳，骗难度调整公式“时间过得很慢”，把难度一路压低，然后几乎不费力地大量出块。

三者都**偷不走任何人的币**，全节点也不会拒绝这些区块，因为它们没有违反任何一条共识规则。它们钻的是**激励和计量**上的空子。

## @mechanics
### ① 自私挖矿的规则（Eyal–Sirer，2013）

Ittay Eyal 和 Emin Gün Sirer 在 2013 年的论文《Majority is not Enough》里把策略写成了一个状态机。记 Mallory 的算力份额为 $\alpha$，**$\gamma$ 是平局时诚实矿工中选择在 Mallory 分支上挖的比例**（取决于谁的块先传到，网络位置越好 $\gamma$ 越大）。

| 当前状态 | Mallory 挖到块（概率 $\alpha$） | 诚实矿工挖到块（概率 $1-\alpha$） |
|---|---|---|
| 0：没有私块 | 藏起来，进入状态 1 | 诚实块上链，停在 0 |
| 1：领先 1 块 | 继续藏，进入状态 2 | 立刻放出私块，进入平局 0′ |
| 0′：平局竞赛 | 在自己分支再挖一块并放出，Mallory 得 2 块 | 以 $\gamma$ 的概率接在 Mallory 分支后：双方各得 1 块；否则诚实方得 2 块 |
| 2：领先 2 块 | 进入状态 3 | 放出全部私块，孤立对方，Mallory 得 2 块，回到 0 |
| $n \ge 3$ | 进入 $n+1$ | 放出 1 块（仍领先），回到 $n-1$，这 1 块最终归 Mallory |

注意状态 $n \ge 3$：Mallory 永远比公链多出至少 1 块，所以它的块最终全都会留在主链上，而诚实矿工在这段时间挖的块全部作废。

### ② 推导门槛：$\alpha > \dfrac{1-\gamma}{3-2\gamma}$

对这个马尔可夫链求平稳分布，再统计 Mallory 的块在主链里的比例，Eyal 和 Sirer 得到它的**相对收入**：

$$
R_{\text{pool}}(\alpha, \gamma) = \frac{\alpha(1-\alpha)^2\,\bigl(4\alpha + \gamma(1-2\alpha)\bigr) - \alpha^3}{1 - \alpha\,\bigl(1 + (2-\alpha)\,\alpha\bigr)}
$$

- $\alpha$：Mallory 的算力份额；
- $\gamma$：平局时站到 Mallory 一边的诚实算力比例，$0 \le \gamma \le 1$；
- $R_{\text{pool}}$：难度调整之后，Mallory 的块占主链的比例，也就是它的收入份额。诚实挖矿时这个值就是 $\alpha$。

自私挖矿有利可图的条件是 $R_{\text{pool}} > \alpha$。先解等号：把分母乘过去，两边除以 $\alpha$，展开整理：

$$
\begin{aligned}
(1-\alpha)^2\bigl(4\alpha + \gamma(1-2\alpha)\bigr) - \alpha^2 &= 1 - \alpha - 2\alpha^2 + \alpha^3 \\
\underbrace{3\alpha^3 - 7\alpha^2 + 5\alpha - 1}_{(1-\alpha)^2(3\alpha - 1)} + \gamma\,\underbrace{(1 - 4\alpha + 5\alpha^2 - 2\alpha^3)}_{(1-\alpha)^2(1-2\alpha)} &= 0 \\
(1-\alpha)^2\,\bigl[\,3\alpha - 1 + \gamma(1 - 2\alpha)\,\bigr] &= 0
\end{aligned}
$$

$\alpha < 1$ 时 $(1-\alpha)^2 > 0$，所以方括号必须为零：$3\alpha - 1 + \gamma - 2\gamma\alpha = 0$，即

$$
\alpha^{*} = \frac{1-\gamma}{3-2\gamma}
$$

$\alpha > \alpha^{*}$ 时方括号为正，自私挖矿比诚实挖矿多赚。

> [!EXAMPLE] 三个典型的 $\gamma$
> - $\gamma = 0$（平局时没有诚实矿工帮 Mallory）：$\alpha^* = \dfrac{1}{3}$。**只要超过三分之一的算力，自私挖矿就有利可图。**
> - $\gamma = \tfrac12$（一半诚实矿工先看到 Mallory 的块）：$\alpha^* = \dfrac{1/2}{2} = \dfrac14$。
> - $\gamma = 1$（Mallory 总能赢下平局）：$\alpha^* = 0$，任何规模都有利可图。
>
> 代回 Mallory 的 35%：$\gamma = 0$ 时 $R_{\text{pool}} \approx 36.7\%$，比诚实多出约 4.7% 的收入；$\gamma = \tfrac12$ 时约 41.6%，多出约 19%。下面的主演示用蒙特卡洛模拟逐块重现这些数字：$\alpha = 1/3, \gamma = 0$ 和 $\alpha = 1/4, \gamma = 1/2$ 两处，模拟结果都落在“公平线”上。

| $\alpha$ | $\gamma = 0$ | $\gamma = 0.5$ | $\gamma = 1$ |
|---|---|---|---|
| 25% | 19.5% | 25.0% | 30.5% |
| 30% | 27.3% | 32.7% | 38.1% |
| 35% | 36.7% | 41.6% | 46.6% |
| 40% | 48.4% | 52.6% | 56.7% |

这个结论的意义是：**比特币的激励相容性并不是“多数诚实即可”，而是要求任何单个矿池都别太大。**

> [!DEEP] 现实中的几条限制
> - **难度滞后。**Grunspan 和 Pérez-Marco（2018）指出，自私挖矿在第一次难度调整前是亏损的，要熬过至少一个约两周的窗口才开始盈利。
> - **看得见。**自私挖矿会让孤块率明显上升。比特币的公开数据里孤块一直很少见，没有发现有人长期这样做的可信证据。
> - **$\gamma$ 不是常数。**节点默认保留先收到的块（first-seen），紧凑区块中继（BIP152）让传播只需几秒。攻击者要提高 $\gamma$，就得在网络里布置大量节点抢先传播。
> - **更优的策略。**Sapirshtein、Sompolinsky 和 Zohar（2015）用马尔可夫决策过程搜索到比 Eyal–Sirer 更激进的变体，门槛还能再低一些。

### ③ 费用狙击与防狙击的 nLockTime

今天每个区块的补贴是 3.125 BTC，手续费约 0.022 BTC（截至 2026 年 9 月），各个区块的收入差不多。等手续费成为主力，区块之间的收入会差很多，这就引出**费用狙击**：上一个块特别肥，矿工就回头重挖它。

一个简化的比较：设狙击者的算力份额为 $\alpha$，被狙击的肥块收入为 $B_{\text{fat}}$，一个普通块的收入为 $\bar B$。狙击者要连挖两块才能反超，概率约 $\alpha^2$（忽略 $\gamma$，失败就放弃）；诚实挖接下来两块，期望收入约 $2\alpha \bar B$。狙击划算的条件是：

$$
\alpha^2\,(B_{\text{fat}} + \bar B) > 2\alpha\,\bar B
\quad\Longleftrightarrow\quad
B_{\text{fat}} > \bar B\left(\frac{2}{\alpha} - 1\right)
$$

- $B_{\text{fat}}$：被重挖的那个肥块里的补贴加手续费；
- $\bar B$：接下来一个普通区块的补贴加手续费；
- $\alpha$：狙击者的算力份额。

> [!EXAMPLE] 2024 年减半那天为什么没人狙击
> 25% 算力的矿池，门槛是 $\bar B \times (2/0.25 - 1) = 7\bar B$。
> - 按 2026 年的平常日子，$\bar B \approx 3.147$ BTC，门槛约 22 BTC。
> - 2024-04-20 第四次减半，区块 840,000 付出了约 37.7 BTC 手续费，加上 3.125 BTC 补贴共约 40.8 BTC，看起来超过了 22 BTC。
> - 但那一天手续费约占矿工收入的 75%，也就是说当天普通区块平均收入约 $3.125 / 0.25 = 12.5$ BTC，门槛是 $7 \times 12.5 = 87.5$ BTC。接着诚实挖同样很肥，狙击并不划算。

钱包有一个简单的防御：把交易的 **nLockTime 设为当前区块高度**（[[timelocks]]）。这笔交易只能进入下一个或更晚的区块，狙击者重挖旧块时就没法把它塞进去抢手续费。Bitcoin Core 等钱包默认这样做（偶尔故意设得略早一点，以免暴露钱包类型）。BIP326 提议 Taproot 交易用 nSequence 实现同样的保护。

> [!ALICE] Alice 的交易没有这层保护
> Alice 的教学交易最后 4 个字节是 `00000000`，也就是 nLockTime = 0，任何高度都能打包它。如果 Alice 用的是 Bitcoin Core，在高度 968,645 时钱包会写入 968,645，这笔交易就只能出现在 968,646 或之后的区块里。对一笔 1,045 聪手续费的小交易，这点差别无关紧要；等整个区块都由这样的手续费构成时，它就是抑制狙击的集体防线。

::demo[mining-attacks-snipe]

### ④ 时间扭曲攻击与 BIP54

[[difficulty]] 里提到过：校准公式只看每个 2016 块窗口**第一块和最后一块**的时间戳，而且窗口之间有一个不被测量的空隙（差一错误）。时间扭曲正是利用这一点：

1. 控制多数算力的攻击者，把窗口内除最后一块外的所有区块时间戳都设成允许的最小值：只比前 11 块时间戳的中位数（MTP）大一点，几乎不前进。
2. 每个窗口的**最后一块**，时间戳设成真实时间。
3. 下一个窗口的**第一块**又退回到极小的假时间。于是节点测到的窗口用时 = 真实时间 − 很久以前的假时间，被严重放大，难度被下调；而且每个窗口都能再下调，最多每次 ×¼。

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="时间扭曲攻击中的时间戳">
<defs><marker id="mining-attacks-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="50" y1="210" x2="650" y2="210" class="fx-axis" marker-end="url(#mining-attacks-ah2)"/>
<line x1="50" y1="210" x2="50" y2="20" class="fx-axis" marker-end="url(#mining-attacks-ah2)"/>
<text x="640" y="230" text-anchor="end" class="fx-t-sm">区块序号</text>
<text x="58" y="30" class="fx-t-sm">时间戳</text>
<line x1="50" y1="200" x2="640" y2="40" class="fx-line fx-dash"/>
<text x="560" y="52" text-anchor="end" class="fx-t-sm">真实时间</text>
<line x1="340" y1="30" x2="340" y2="210" class="fx-grid"/>
<text x="195" y="232" text-anchor="middle" class="fx-t-sm">窗口 k</text>
<text x="490" y="232" text-anchor="middle" class="fx-t-sm">窗口 k+1</text>
<polyline points="60,196 330,190 332,118 350,189 620,184 622,42" class="fx-line-bad"/>
<circle cx="332" cy="118" r="5" class="fx-fill-red"/>
<circle cx="350" cy="189" r="5" class="fx-fill-red"/>
<circle cx="622" cy="42" r="5" class="fx-fill-red"/>
<text x="300" y="112" text-anchor="end" class="fx-t-bad">最后一块：真实时间</text>
<text x="360" y="176" class="fx-t-bad">新窗口第一块：退回假时间</text>
<line x1="636" y1="182" x2="636" y2="46" class="fx-line-hl" marker-end="url(#mining-attacks-ah2)"/>
<text x="628" y="120" text-anchor="end" class="fx-t-hl">测得用时被放大</text>
<text x="360" y="140" class="fx-t-sm">BIP54：这一跳不得超过 2 小时</text>
</svg>
<figcaption>图 2 · 红线是攻击者写的时间戳。窗口内的块几乎不前进，每个窗口最后一块跳到真实时间，下一个窗口第一块又跳回去。难度公式只比较首尾，于是“看到”每个窗口都用了很久。</figcaption>
</figure>

::demo[mining-attacks-timewarp]

用上面的模拟器算一遍：算力不变，攻击从 1 号窗口开始（窗口从 0 编号）。从 2 号窗口起，节点测得的用时依次约为 28 天、35 天、38 天……难度每窗降到约 0.36 倍，窗口越来越短。**攻击开始大约 40 天后，难度已经低到攻击者可以几乎随心所欲地出块**，提前挖走未来多年的补贴。它需要多数算力，而且整个过程所有人都看得见，但一旦发生就很难收场。

**BIP54 共识清理**（Poinsot、Corallo）的修补很直接：新窗口第一块的时间戳不得比上一块早 2 小时以上。那一跳被堵上，测得的用时最多被多算约 2 小时，对两周的窗口只有约 0.6% 的影响。截至 2026 年 9 月，BIP54 的状态是 “Complete”，它同时修补最坏情况验证时间、64 字节交易和重复币基交易；但它**没有主网激活参数**，Bitcoin Core 的实现 PR 只在 regtest 上启用，尚未激活。testnet4 已经内置了类似的时间扭曲防护。

### ⑤ 矿池内部的背叛与审查

- **扣块攻击（block withholding）**：矿池成员照常提交份额（证明自己在干活），却把真正满足全网目标的那个解藏起来不交。矿池按份额付钱，却永远收不到这部分算力挖出的块。扣块者自己也少赚，但能拖垮竞争对手的矿池。Eyal 在 2015 年的《The Miner's Dilemma》里证明，矿池之间互相派人扣块，会陷入类似囚徒困境的局面。
- **审查**：矿工可以拒绝打包某些交易。只有一部分算力审查时，交易只是被**延迟**：

$$
\mathbb{E}[\text{等待}] \approx \frac{10\ \text{分钟}}{1 - c}
$$

- $c$：参与审查的算力比例；
- 分母 $1 - c$：愿意打包这笔交易的算力比例。

例如 $c = 50\%$ 时，平均等待约 20 分钟；$c = 90\%$ 时约 100 分钟。要彻底挡住一笔交易，审查者需要多数算力，并且孤立所有包含它的区块。2021 年曾有美国矿池短暂尝试过按制裁名单过滤交易，后来停止了。Stratum V2 的 Job Declaration 让矿工自己选择交易（截至 2026 年 9 月，首个 Job Declaration 主网区块是 2026-06-25 的 955,318），把选择权从矿池运营者手里分散出去（[[mining-pools]]）。

### ⑥ 这些攻击为什么与安全预算有关

截至 2026 年 9 月，手续费只占矿工收入的约 0.7%，区块之间收入差别很小，费用狙击几乎没有吸引力；自私挖矿需要单一矿池长期保持三分之一左右的算力并承受难度滞后，最大的矿池约占 25%；时间扭曲需要多数算力，BIP54 仍在等待激活。

但这些计算的输入都会随时间变化。补贴每四年减半，手续费占比上升，区块收入的方差变大，狙击和“挑块挖”的激励随之增强。这就是下一课 [[security-budget]] 要回答的问题；[[covenants]] 里还会谈到，BIP54 和其他软分叉提案的激活之路为何如此缓慢。

## @analogy
自私挖矿像一场**接力赛里的暗度陈仓**。

跑道上两队人比谁先跑完一段。Mallory 队跑完一段后不举旗，而是悄悄接着跑下一段；对手队还以为比赛停在原地，拼命追赶一段早已被跑完的路程。等对手终于也跑完那一段，Mallory 才把两面旗一起举起来，宣布自己早已领先，对手这一程的努力全部作废。只要 Mallory 队的实力超过某个比例，它“藏旗”的收益就超过偶尔被反超的损失；裁判是否先看到它的旗（$\gamma$）决定这个比例是多少。

时间扭曲则像**一个每两周看一次日历的裁判**：只看两个周期交界处那一页。作弊的人把中间所有的页都撕成同一天，只在每期最后一页写真实日期，裁判就以为每一期都拖了很久，于是把比赛难度一降再降。

比喻不完全贴切：真实网络里没有裁判，每个节点都用同一套规则独立判断；“藏旗”的代价要等到难度调整后才兑现，而且孤块率的异常会让所有人都看出有人在搞鬼。

## @misconceptions
- **“要攻击比特币，至少需要 51% 的算力。”** —— 双花和时间扭曲需要多数算力，但自私挖矿在 $\gamma = 0$ 时约三分之一、网络优势更大时更少就有利可图。它偷不走币，却能多拿收入，还会推动矿池进一步集中。
- **“自私挖矿一开始就能赚钱。”** —— 在第一次难度调整之前，它挖出的主链块反而更少，是亏损的；要熬过至少一个约两周的窗口才开始盈利，这段时间孤块率的异常也会暴露它。
- **“费用狙击是今天的现实威胁。”** —— 截至 2026 年 9 月，手续费约占矿工收入的 0.7%，区块之间的收入几乎一样，狙击不划算。它是补贴继续减少后的远期风险，钱包的防狙击 nLockTime 已经在为此做准备。
- **“时间扭曲漏洞早就修好了。”** —— BIP54 的状态是 “Complete”，意思是规范写完了，不等于已经激活。截至 2026 年 9 月，它没有主网激活参数，主网上这个漏洞仍然存在，只是需要多数算力才能利用。
- **“矿工可以用这些手段偷走别人的币。”** —— 三种手段都不涉及伪造签名，全节点照常验证每一条规则。它们改变的是“谁拿到奖励”和“出块节奏”，不是币的所有权。

## @takeaways
- 自私挖矿：藏块、抢先放出，让诚实矿工白费算力；当 $\alpha > \dfrac{1-\gamma}{3-2\gamma}$ 时有利可图（$\gamma = 0$ 时 1/3，$\gamma = 1/2$ 时 1/4）。
- 它只在难度调整后才赚钱，并且会抬高孤块率；它的真正教训是：单个矿池不应太大。
- 费用狙击在肥块满足 $B_{\text{fat}} > \bar B\,(2/\alpha - 1)$ 时才划算；钱包把 nLockTime 设为当前高度来抑制它。
- 时间扭曲利用难度公式只看窗口首尾，约 40 天就能把难度压到极低；BIP54 用“新窗口第一块不得早于上一块 2 小时以上”堵住它，截至 2026 年 9 月尚未激活。
- 这些攻击都不偷币，却都会随着手续费占比上升而变得更有吸引力。

## @quiz
1. 按 Eyal–Sirer 模型，$\gamma = 0$ 时一个占 30% 算力的矿池采用自私挖矿，结果如何？
   - [ ] 收入升到约 38%，因为它能孤立诚实矿工的区块
   - [x] 收入降到约 27%，因为它低于 1/3 的门槛
   - [ ] 收入不变，因为难度调整会抵消一切
   - [ ] 它能双花任意交易
   > $\gamma = 0$ 时门槛是 $\alpha^* = 1/3$。30% 低于门槛，它在平局竞赛中输掉的块比从诚实矿工那里“偷”来的多，相对收入约 27.3%，不如老老实实挖的 30%。
2. 为什么自私挖矿的收益要到难度调整之后才出现？
   - [ ] 因为节点在调整之前会拒绝它的区块
   - [x] 因为它并没有多挖块，只是让诚实矿工浪费更多；主链变慢后难度下调，占比才变成更多的奖励
   - [ ] 因为补贴在难度调整时才发放
   - [ ] 因为 $\gamma$ 只在调整后才生效
   > 自私挖矿让双方都有块作废，主链增长变慢，每天的出块奖励总数反而少了。难度下调后主链回到每天约 144 块，Mallory 更高的占比才兑现为更多收入。
3. 某矿池占 20% 算力，普通区块收入约 3.15 BTC。按本课的简化模型，被狙击的肥块至少要值多少才划算？
   - [ ] 约 6.3 BTC
   - [ ] 约 15.8 BTC
   - [x] 约 28.4 BTC
   - [ ] 约 63 BTC
   > 门槛是 $\bar B\,(2/\alpha - 1) = 3.15 \times (10 - 1) \approx 28.4$ BTC。算力越小，连挖两块的概率 $\alpha^2$ 越低，需要的肥块就越大。
4. 钱包把交易的 nLockTime 设为当前区块高度，主要是为了什么？
   - [ ] 让交易更快被确认
   - [ ] 允许以后用 RBF 替换交易
   - [x] 让这笔交易无法被塞进重挖的旧区块，减少费用狙击的收益
   - [ ] 防止交易被自私挖矿者双花
   > nLockTime = 当前高度的交易只能进入下一个或更晚的区块。狙击者重挖当前高度的块时拿不到它的手续费，狙击的诱惑就小了一些。
5. 关于时间扭曲攻击和 BIP54，截至 2026 年 9 月哪项说法正确？
   - [ ] 时间扭曲只需要 1/3 的算力
   - [ ] BIP54 已经在主网激活
   - [x] 它利用难度公式只看窗口首尾时间戳；BIP54 限制新窗口第一块不得早于上一块 2 小时以上，但尚未激活
   - [ ] 它会让难度无限升高，使网络停摆
   > 攻击者需要控制几乎所有时间戳，也就是多数算力；它把难度越压越低，而不是抬高。BIP54 的规范已是 “Complete”，但没有主网激活参数。

## @further
- [Eyal 与 Sirer：Majority is not Enough（arXiv 1311.0243）](https://arxiv.org/abs/1311.0243) —— 自私挖矿的原始论文，状态机和门槛公式都出自这里。
- [Sapirshtein 等：Optimal Selfish Mining Strategies（arXiv 1507.06183）](https://arxiv.org/abs/1507.06183) —— 用马尔可夫决策过程寻找更优的偏离策略。
- [BIP54：Consensus Cleanup](https://github.com/bitcoin/bips/blob/master/bip-0054.md) —— 时间扭曲等四个问题的修补规范原文。
- [Bitcoin Optech：共识清理软分叉](https://bitcoinops.org/en/topics/consensus-cleanup-soft-fork/) —— 时间扭曲与相关讨论的历史汇总。
- [Carlsten 等：On the Instability of Bitcoin Without the Block Reward](https://www.cs.princeton.edu/~arvindn/publications/mining_CCS.pdf) —— 费用主导时代的费用狙击与挑块挖矿分析。

## @next
这一课的每种小算盘都在同一个方向上变得更诱人：补贴越少，手续费越重要，区块收入越不均匀。补贴每四年减半，手续费今天只占约 0.7%。下一课 [[security-budget]] 追问：补贴淡出之后，谁来付钱守住这条链？
