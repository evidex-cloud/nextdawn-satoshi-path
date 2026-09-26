---
id: security-budget
prereqs: supply, fees, mining-economics, fifty-one, game-theory, mining-attacks
demo: security-budget
---

# 安全预算：补贴归零后，手续费撑得住吗？

## @hook
每个区块付给矿工约 3.147 BTC，正是这笔钱让改写历史变得昂贵。可其中 99% 以上是每四年减半的新币。**补贴淡出之后，手续费能不能接过这副担子？**没有人知道答案。这一课给你推理它的工具：几条公式、几个情景，而不是预测。

## @bridge
[[supply]] 把补贴的时间表写死了；[[mining-economics]] 说明矿工收入决定全网算力；[[fifty-one]] 和 [[game-theory]] 把算力和攻击成本连了起来；[[mining-attacks]] 又提醒我们，手续费占比越高，矿工的小算盘越多。这一课把它们串成一条账：**谁在为比特币的安全付钱，付多少，还能付多久。**它打磨的是第 ④ 把钥匙“激励”，也关系到第 ② 把钥匙“顺序”能保持多牢。

## @intuition
### 安全是按区块付费的

比特币没有保安公司，也没有年度预算表。它的安全来自一条链：

<figure>
<svg viewBox="0 0 680 200" role="img" aria-label="安全预算的传导链">
<defs><marker id="security-budget-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="20" width="130" height="50" rx="10" class="fx-hl"/><text x="75" y="42" text-anchor="middle" class="fx-t-b">新币补贴</text><text x="75" y="60" text-anchor="middle" class="fx-t-sm">协议发行，每 4 年减半</text>
<rect x="10" y="110" width="130" height="50" rx="10" class="fx-ok"/><text x="75" y="132" text-anchor="middle" class="fx-t-b">手续费</text><text x="75" y="150" text-anchor="middle" class="fx-t-sm">用户争抢区块空间</text>
<rect x="200" y="65" width="130" height="50" rx="10" class="fx-box2"/><text x="265" y="87" text-anchor="middle" class="fx-t-b">矿工收入</text><text x="265" y="105" text-anchor="middle" class="fx-t-sm">每块约 3.147 BTC</text>
<rect x="390" y="65" width="130" height="50" rx="10" class="fx-blue"/><text x="455" y="87" text-anchor="middle" class="fx-t-b">全网算力</text><text x="455" y="105" text-anchor="middle" class="fx-t-sm">约 0.9 ZH/s</text>
<rect x="560" y="65" width="110" height="50" rx="10" class="fx-bad"/><text x="615" y="87" text-anchor="middle" class="fx-t-b">攻击成本</text><text x="615" y="105" text-anchor="middle" class="fx-t-sm">改写 k 个块</text>
<line x1="140" y1="45" x2="198" y2="80" class="fx-line" marker-end="url(#security-budget-ah1)"/>
<line x1="140" y1="135" x2="198" y2="100" class="fx-line" marker-end="url(#security-budget-ah1)"/>
<line x1="330" y1="90" x2="388" y2="90" class="fx-line" marker-end="url(#security-budget-ah1)"/>
<line x1="520" y1="90" x2="558" y2="90" class="fx-line" marker-end="url(#security-budget-ah1)"/>
<text x="360" y="150" text-anchor="middle" class="fx-t-sm">长期看：矿工会一直进场，直到挖矿成本追平收入</text>
<text x="360" y="170" text-anchor="middle" class="fx-t-sm">所以“矿工收入”≈“全网每天花在安全上的钱”</text>
</svg>
<figcaption>图 1 · 安全预算的传导链。收入决定算力，算力决定改写历史要花多少钱。补贴这条入口正在一级级收窄。</figcaption>
</figure>

矿工会一直扩张，直到最后一台矿机刚好不赚不赔。所以在长期里，**矿工每天拿到多少钱，大致就是全网每天花多少钱在“守账本”上**。攻击者想追平这些算力，至少也要花差不多的钱。我们把这笔钱叫作**安全预算**（security budget）。

截至 2026 年 9 月的账是这样的：

- 每个区块：补贴 3.125 BTC，手续费约 0.022 BTC，合计约 3.147 BTC；
- 手续费只占约 **0.7%**；
- 一年约 52,560 个区块，合计约 165,400 BTC。按课程的示意价 1 BTC = 100,000 美元，约 165 亿美元一年。

### 一条注定收窄的入口

补贴每 210,000 个区块减半一次（[[supply]]）。下一次在区块 1,050,000，大约 2028 年 4 月，届时每块只有 1.5625 BTC。

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="各减半周期的区块补贴">
<line x1="50" y1="210" x2="660" y2="210" class="fx-axis"/>
<rect x="60" y="30" width="46" height="180" class="fx-hl"/><text x="83" y="24" text-anchor="middle" class="fx-t-sm">50</text><text x="83" y="228" text-anchor="middle" class="fx-t-sm">2009</text>
<rect x="126" y="120" width="46" height="90" class="fx-hl"/><text x="149" y="114" text-anchor="middle" class="fx-t-sm">25</text><text x="149" y="228" text-anchor="middle" class="fx-t-sm">2012</text>
<rect x="192" y="165" width="46" height="45" class="fx-hl"/><text x="215" y="159" text-anchor="middle" class="fx-t-sm">12.5</text><text x="215" y="228" text-anchor="middle" class="fx-t-sm">2016</text>
<rect x="258" y="187.5" width="46" height="22.5" class="fx-hl"/><text x="281" y="181" text-anchor="middle" class="fx-t-sm">6.25</text><text x="281" y="228" text-anchor="middle" class="fx-t-sm">2020</text>
<rect x="324" y="198.7" width="46" height="11.3" class="fx-hl"/><text x="347" y="192" text-anchor="middle" class="fx-t-hl">3.125</text><text x="347" y="228" text-anchor="middle" class="fx-t-hl">2024 起</text>
<rect x="390" y="204.4" width="46" height="5.6" class="fx-box2"/><text x="413" y="198" text-anchor="middle" class="fx-t-sm">1.56</text><text x="413" y="228" text-anchor="middle" class="fx-t-sm">2028</text>
<rect x="456" y="207.2" width="46" height="2.8" class="fx-box2"/><text x="479" y="201" text-anchor="middle" class="fx-t-sm">0.78</text><text x="479" y="228" text-anchor="middle" class="fx-t-sm">2032</text>
<rect x="522" y="208.6" width="46" height="1.4" class="fx-box2"/><text x="545" y="202" text-anchor="middle" class="fx-t-sm">0.39</text><text x="545" y="228" text-anchor="middle" class="fx-t-sm">2036</text>
<rect x="588" y="209.3" width="46" height="0.7" class="fx-box2"/><text x="611" y="203" text-anchor="middle" class="fx-t-sm">0.20</text><text x="611" y="228" text-anchor="middle" class="fx-t-sm">2040</text>
<text x="420" y="70" text-anchor="middle" class="fx-t">每块补贴（BTC），灰色为未来周期</text>
<text x="420" y="92" text-anchor="middle" class="fx-t-ok">今天的平均手续费约 0.022 BTC：在这张图上不到一根细线</text>
<text x="420" y="114" text-anchor="middle" class="fx-t-sm">2024-04-20 减半当天，手续费一度占矿工收入约 75%，那是尖峰，不是常态</text>
</svg>
<figcaption>图 2 · 补贴的阶梯。每一级都是上一级的一半；到 2040 年前后每块只剩约 0.2 BTC。手续费要补上的缺口，就是橙色柱与未来灰色柱之间的差。</figcaption>
</figure>

补贴减半并不等于安全预算减半，因为安全预算最终要换算成真实资源（电、矿机），也就是要乘以币价。四年里币价翻倍，按美元计的预算就不变。所以真正的问题有两个：**币价能不能抵消减半？手续费能不能长大？**

> [!THINK] 补贴从 3.125 减到 1.5625 BTC 的那一天，全网算力会减半吗？
> 先想一想，再看答案。
> ---
> 不一定，历史上也没有。算力取决于按美元计的收入和矿机的效率。减半当天，效率最差的矿机会关机，算力通常下跌一段，然后难度下调（[[difficulty]]）让剩下的矿工收入回升。如果之前几年币价或手续费涨了，减半可能几乎看不出来；如果都没涨，算力就会明显收缩，攻击也随之变便宜。

## @mechanics
### ① 两条公式：每块收入与年度安全支出

$$
R(h) = \text{subsidy}(h) + F
\qquad\qquad
B_{\text{yr}} = 52{,}560 \times R \times P
$$

- $h$：区块高度；$\text{subsidy}(h) = \left\lfloor 50 \times 10^8 / 2^{\lfloor h/210000 \rfloor} \right\rfloor$ 聪；
- $F$：一个区块里所有交易的手续费之和（BTC）；
- $R$：矿工每块收入（BTC）；
- $52{,}560 = 144 \times 365$：一年约多少个区块；
- $P$：币价（美元/BTC）；$B_{\text{yr}}$：一年的安全支出（美元）。

> [!EXAMPLE] 2026 年 9 月的账
> 在区块 968,645，$\text{subsidy} = 312{,}500{,}000$ 聪 $= 3.125$ BTC。最近 1,008 个区块的手续费合计 22.19 BTC，平均每块约 0.022 BTC，所以
> $$R \approx 3.125 + 0.022 = 3.147\ \text{BTC},\qquad \frac{F}{R} \approx 0.70\%$$
> 一年：$52{,}560 \times 3.147 \approx 165{,}400$ BTC。按示意价 $P = 100{,}000$ 美元，$B_{\text{yr}} \approx 165$ 亿美元。

> [!FACT] 截至 2026 年 9 月
> 手续费约占矿工收入的 0.70%（区块 967,638–968,645）。Glassnode 的数据显示这是十年来的低点，2026 年 4 月曾低到 0.52%。算力价格（hashprice）约为每 PH/s 每天 30–40 美元，处在历史低位。2024-04-20 减半当天手续费约占当天矿工收入的 75%，那是 Runes 上线带来的一次尖峰。

### ② 补贴时钟，与需要补上的手续费

要知道手续费得长多大，把缺口换算成用户能感受到的**平均费率**。一个装满的区块最多约 1,000,000 vB（4,000,000 WU ÷ 4，见 [[fees]]）：

$$
\bar r = \frac{F \times 10^8}{v_{\text{block}}}\ \ \text{sat/vB},\qquad v_{\text{block}} \approx 1{,}000{,}000\ \text{vB}
$$

- $\bar r$：整个区块的平均费率；
- $F \times 10^8$：把 BTC 换成聪；
- $v_{\text{block}}$：区块里交易的总虚拟大小。

| 目标 | 需要的每块手续费 | 平均费率 |
|---|---|---|
| 今天的实际水平 | 约 0.022 BTC | 约 2.2 sat/vB |
| 补上 2028 年减掉的 1.5625 BTC | 1.5625 BTC | 约 156 sat/vB |
| 完全替代今天的 3.125 BTC 补贴 | 3.125 BTC | 约 312.5 sat/vB |

> [!ALICE] 按 312.5 sat/vB，Alice 要付多少？
> Alice 的交易是 209 vB。今天付的是 5 sat/vB，也就是 1,045 聪。如果要让手续费单独撑起今天 3.125 BTC 的补贴，平均费率得是 312.5 sat/vB，这笔交易就要付 $209 \times 312.5 \approx 65{,}313$ 聪，按示意价约 65 美元，买一台 100 美元的相机时显然太贵了。这正是为什么很多人认为，小额支付会搬到 [[lightning]] 等二层上，链上区块空间主要卖给**大额、结算型**的交易。

::demo[security-budget-cover]

### ③ 攻击成本与被保护的价值

把年度安全支出除以比特币的总市值，价格会被约掉：

$$
\rho = \frac{52{,}560 \times R \times P}{S \times P} = \frac{52{,}560 \times R}{S}
$$

- $\rho$：每年花在安全上的钱占总市值的比例；
- $S$：流通量，约 2,009 万 BTC（截至 2026 年 9 月）；
- 分子里的 $P$ 和分母里的 $P$ 相互抵消：**这个比例只取决于协议和手续费，与币价无关。**

> [!EXAMPLE] 安全支出率的阶梯
> - 2026 年：$52{,}560 \times 3.147 / 20{,}090{,}000 \approx 0.82\%$。
> - 2028 年减半后（手续费不变）：约 0.41%。
> - 2032 年：约 0.20%；2036 年：约 0.10%。
>
> 币价再高，这个比例也不会因此变大；只有手续费占市值的比例上升才能改变它。

经济学家 Eric Budish 据此提出一个尖锐的论点：**安全是“流量”，被保护的价值是“存量”。**如果算力可以按市价租用，改写 $k$ 个区块的成本大约就是这 $k$ 个区块的收入：

$$
C_{\text{attack}}(k) \approx k \times R \times P
$$

- $k$：要改写的区块数；$R \times P$：每块收入的美元价值。

改写 6 个块（约 1 小时）的成本约为 $6 \times 3.147 \approx 18.9$ BTC，示意价下约 190 万美元，而一笔跨国结算可能是它的上千倍。

反方的回应同样有力，而且都能在前面几课找到根据：

- **算力租不到。**没有任何市场能租到接近 0.9 ZH/s 的算力；自己造则要约 280 万台最新矿机（[[game-theory]]），这是存量成本，不是流量成本。
- **本钱回路。**ASIC 只能挖比特币，攻击导致的贬值会吃掉攻击者自己的矿机和存币。Budish 后来的研究也讨论了这一点，但他指出，这份额外的安全恰恰来自“攻击会让系统价值崩溃”的威胁。
- **看得见，也能反应。**大额结算可以多等确认；节点和交易所可以协调拒绝攻击链；极端情况下更换挖矿算法的威胁，会让攻击者的矿机一夜归零。

所以这场争论的焦点并不是“流量公式对不对”，而是**在补贴只剩零头时，存量类的防线还能不能撑住**。

### ④ 情景，而不是预测

未来的安全预算由两个未知数决定：币价路径和手续费需求。它们各有乐观和悲观的一面：

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="币价与手续费的四种情景">
<text x="370" y="22" text-anchor="middle" class="fx-t-b">手续费需求</text>
<text x="255" y="44" text-anchor="middle" class="fx-t">停滞</text>
<text x="515" y="44" text-anchor="middle" class="fx-t">增长</text>
<text x="60" y="110" text-anchor="middle" class="fx-t-b">币价</text>
<text x="60" y="128" text-anchor="middle" class="fx-t">上涨</text>
<text x="60" y="198" text-anchor="middle" class="fx-t-b">币价</text>
<text x="60" y="216" text-anchor="middle" class="fx-t">停滞</text>
<rect x="130" y="56" width="250" height="88" rx="8" class="fx-hl"/>
<text x="255" y="88" text-anchor="middle" class="fx-t-b">美元预算暂时稳住</text>
<text x="255" y="110" text-anchor="middle" class="fx-t-sm">每次减半都需要币价约翻倍</text>
<text x="255" y="128" text-anchor="middle" class="fx-t-sm">安全支出率 ρ 仍在下降</text>
<rect x="390" y="56" width="250" height="88" rx="8" class="fx-ok"/>
<text x="515" y="88" text-anchor="middle" class="fx-t-b">最乐观</text>
<text x="515" y="110" text-anchor="middle" class="fx-t-sm">结算层 + 二层开关通道</text>
<text x="515" y="128" text-anchor="middle" class="fx-t-sm">填补补贴留下的缺口</text>
<rect x="130" y="150" width="250" height="88" rx="8" class="fx-bad"/>
<text x="255" y="182" text-anchor="middle" class="fx-t-b">最危险</text>
<text x="255" y="204" text-anchor="middle" class="fx-t-sm">算力随每次减半收缩</text>
<text x="255" y="222" text-anchor="middle" class="fx-t-sm">大额结算需要更多确认</text>
<rect x="390" y="150" width="250" height="88" rx="8" class="fx-blue"/>
<text x="515" y="182" text-anchor="middle" class="fx-t-b">手续费慢慢接班</text>
<text x="515" y="204" text-anchor="middle" class="fx-t-sm">用户付出更高的费率</text>
<text x="515" y="222" text-anchor="middle" class="fx-t-sm">区块空间成为稀缺商品</text>
</svg>
<figcaption>图 3 · 两个未知数、四种情景。主演示让你给每个未知数设一个假设，看 2040 年前后的安全预算落在哪一格。这些是情景推演，不是预测。</figcaption>
</figure>

几种会推高手续费需求的力量，今天都已经能看到苗头：二层网络开关通道、Ark 的轮次交易、桥和 rollup 的结算交易、偶发的数据铭刻热潮（[[data-on-chain]]），以及区块空间本身的硬上限。压低它的力量也同样真实：批量处理、SegWit 与 Taproot 的节省、更多支付搬到链下。

> [!WARN] 这不是投资建议
> 本课和下面的演示只做情景推演，币价增长率、手续费增长率都是你自己输入的假设。没有人能预测比特币的价格或手续费，任何“到某年必然涨到多少”的说法都不可信。

### ⑤ 手续费时代的稳定性问题

即使手续费总量足够，**它的波动**也会改变矿工行为。Carlsten、Kalodner、Weinberg 和 Narayanan（2016）分析了一个只有手续费、没有补贴的世界：

- **出块之后的空窗。**刚挖出一个块时，交易池里的手续费被清空一大截，矿工立刻开始挖的块几乎不值钱，有的矿工会选择暂停，这等于临时降低了算力。
- **挑块与压价（undercutting）。**上一个块很肥时，重挖它并把一部分手续费“留给”后来者，可能比接着挖更划算，这就是 [[mining-attacks]] 里费用狙击的推广版。
- **更大的收入方差。**小矿工更依赖矿池平滑收入，矿池的集中度可能上升。

缓冲的办法也在研究之中：一个始终有积压的交易池（每块都有稳定的“存货”可挖），钱包默认的防狙击 nLockTime，矿池的 FPPS 支付方式把手续费摊平给矿工，等等。

### ⑥ 争论的几种立场

| 立场 | 最强的论据 | 主要的反驳 |
|---|---|---|
| 手续费终将足够 | 区块空间有硬上限；如果比特币成为高价值结算层，稀缺空间自然值钱 | 需要的费率比今天高两个数量级，时间表并不确定 |
| 币价增长会抵消 | 过去几次减半后，按美元计的矿工收入都恢复了 | 安全支出率 $\rho$ 与币价无关，仍在逐级减半 |
| 加入尾部发行 | 给安全一个永久的底薪；Monero 在 2022 年起采用了小额永久发行 | 需要硬分叉，打破“2100 万”这个谢林点，大多数比特币用户明确反对 |
| 担心被夸大了 | 攻击需要专用硬件，存量成本远大于流量成本；社会共识是最后防线 | 这些防线在补贴归零后是否依然足够，没有经验可循 |

提出尾部发行的人包括比特币开发者 Peter Todd，他在 2022 年撰文论证小额永久发行只会抵消币的丢失。反对者认为，2100 万上限本身就是比特币的核心承诺，改动它的代价高于安全预算的风险（[[governance]]）。这场讨论没有定论，但补贴每四年减半一次，时间是它最好的检验者。

## @analogy
把比特币想象成一座**雇佣守夜人的古城**。

守夜人的工钱来自两处：一是城主每年从祖传金库里拨出的钱，二是过路商队交的通行费。守夜人越多，想趁夜翻墙的人就要带越多的人马。可祖训规定，金库每四年只能拨出上一期的一半，一百多年后就一文不剩。今天，工钱里 99% 以上还来自金库，通行费只是零头。

城里的人为此争论不休。有人说，等这座城成为最重要的商路，通行费自然水涨船高；有人说，通行费再贵，商人就绕去别的小路（二层）了；有人主张改祖训，让金库永远拨一点点，却遭到大多数人反对，因为“金库有限”是这座城最初吸引人的理由。

比喻的局限在于：比特币的守夜人不是雇来的，而是自己买装备、自负盈亏的；翻墙的人还得自己也养一支同样规模的队伍，而且这支队伍的装备在城破之后一文不值。这两点让“工钱少了城就守不住”的推论没有那么直接。

## @misconceptions
- **“补贴归零时比特币就会停止运行。”** —— 补贴要到 2140 年前后才真正归零，而且是逐级减半，不是某一天突然消失。只要有交易付费，矿工就有收入，问题在于收入够不够高，而不是有没有。
- **“币价上涨就能解决安全预算问题。”** —— 币价上涨能让美元预算保持不变，但安全支出占市值的比例 $\rho = 52{,}560 R / S$ 与币价无关，仍然每四年减半。要改变这个比例，只能靠手续费。
- **“手续费已经在 2024 年减半后接班了。”** —— 那是减半当天 Runes 上线带来的尖峰，约 75% 只持续了很短时间。截至 2026 年 9 月，手续费约占矿工收入的 0.7%，是十年来的低位。
- **“安全预算越大，比特币就越安全，所以越大越好。”** —— 安全支出是用户和持有者付出的真实成本，发行和手续费都来自他们。关键不是越大越好，而是它相对于攻击者能拿走的价值是否足够。
- **“比特币开发者可以随时加入尾部发行。”** —— 增加发行需要硬分叉，所有节点都要主动升级接受。它会触碰 2100 万这个最强的谢林点，在当前的比特币社区里得不到广泛支持。

## @takeaways
- 安全预算 = 矿工收入：每块 $R = \text{subsidy}(h) + F$，一年 $52{,}560 \times R \times P$；截至 2026 年 9 月约 3.147 BTC/块，手续费只占约 0.7%。
- 补贴每约四年减半；要让手续费单独替代今天的 3.125 BTC，平均费率需约 312.5 sat/vB。
- 安全支出率 $\rho = 52{,}560 R / S$ 与币价无关，从今天的约 0.82% 逐级减半，只有手续费能改变这个趋势。
- Budish 的“流量 vs 存量”论点指出了风险；专用矿机、本钱回路和社会共识是主要的反驳。
- 这是一个开放问题：用情景而不是预测来思考它；尾部发行等方案各有代价。

## @quiz
1. 如果从 2026 年到 2028 年减半之后，币价正好翻倍、手续费占比不变，下面哪项正确？
   - [ ] 按美元计的安全预算翻倍，安全支出率也翻倍
   - [x] 按美元计的安全预算大致不变，但安全支出率 $\rho$ 大约减半
   - [ ] 安全预算和安全支出率都不变
   - [ ] 安全预算减半，安全支出率不变
   > 补贴减半、币价翻倍，美元收入大致持平。但 $\rho = 52{,}560 R / S$ 里没有价格，$R$ 减半，$\rho$ 也就减半：相对于它保护的市值，花在安全上的钱变少了。
2. 截至 2026 年 9 月，要让手续费单独提供每块 3.125 BTC 的收入，装满的区块平均费率大约要多少？
   - [ ] 约 3 sat/vB
   - [ ] 约 31 sat/vB
   - [x] 约 312 sat/vB
   - [ ] 约 3,125 sat/vB
   > 3.125 BTC = 312,500,000 聪，除以约 1,000,000 vB，得到约 312.5 sat/vB，比今天约 2.2 sat/vB 的平均水平高两个数量级。
3. Budish 的论点“安全是流量，价值是存量”最依赖下面哪个假设？
   - [ ] 手续费永远为零
   - [x] 攻击者可以按市价租到足够的算力，不必承担矿机贬值
   - [ ] 比特币的价格会下跌
   - [ ] 全节点会接受无效区块
   > 如果算力可以短期租用，攻击成本就只是 $k$ 个区块的收入。反方正是抓住这一点：没有市场能租到接近全网的算力，自己购置则要承担矿机贬值的存量损失。
4. 关于 2024-04-20 减半当天“手续费约占矿工收入 75%”，最准确的理解是什么？
   - [ ] 从那以后手续费已经成为矿工的主要收入
   - [ ] 那是一个统计错误
   - [x] 那是 Runes 上线带来的短期尖峰；到 2026 年 9 月，手续费只占约 0.7%
   - [ ] 那说明补贴已经不重要了
   > 尖峰说明需求在特定时刻能把手续费推得很高，但它没有持续。安全预算要看长期平均水平，而那仍然由补贴主导。
5. 为什么在比特币里加入尾部发行难以实现？
   - [ ] 因为技术上无法实现
   - [ ] 因为矿工会反对拿到更多收入
   - [x] 因为它需要硬分叉，并且要改变“2100 万”这个几乎所有用户都依赖的谢林点
   - [ ] 因为它已经在 2024 年被激活并失败了
   > 增加发行会让旧节点拒绝新区块，所以是硬分叉；更大的障碍是社会层面的：2100 万上限是比特币最强的共同预期，改变它的协调成本和信任代价都极高。

## @further
- [Budish：The Economic Limits of Bitcoin and the Blockchain（NBER）](https://www.nber.org/papers/w24717) —— “流量 vs 存量”安全论点的原始论文。
- [Carlsten 等：On the Instability of Bitcoin Without the Block Reward](https://www.cs.princeton.edu/~arvindn/publications/mining_CCS.pdf) —— 只有手续费时矿工行为为何会变得不稳定。
- [mempool.space 挖矿面板](https://mempool.space/mining) —— 实时查看区块收入、手续费占比与各矿池份额。
- [Hashrate Index](https://hashrateindex.com/) —— 算力价格（hashprice）等矿工经济数据。
- [比特币白皮书 §6 激励](https://bitcoin.org/bitcoin.pdf) —— 中本聪原话：新币发完后，激励可以完全转为手续费。

## @next
安全预算最终以美元结算，这把我们带到协议之外的世界：谁在持有比特币，ETF、上市公司和国家各占多少，监管在往哪里走，价格为什么波动得如此剧烈。下一课 [[bitcoin-world]] 用有日期的数据把这张图画出来。
