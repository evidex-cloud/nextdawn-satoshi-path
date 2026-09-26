---
id: mining-pools
prereqs: mining, difficulty, block-timing, coinbase
demo: mining-pools
---

# 矿池：把彩票变成工资

## @hook
一台最新的矿机单独挖，平均大约 54 年才能挖到一个块，没人能靠这个交电费。矿池不改变中奖概率，却解决了这个问题：成千上万名矿工一起干活，按可验证的工作量分每一个块。期望收入不变，大起大落却消失了。代价更隐蔽：少数几个矿池运营者，决定了大多数区块里装什么。

## @bridge
在 [[mining]] 里我们看到，你挖到下一个块的概率等于你占全网算力的比例；在 [[block-timing]] 里，出块是一个没有记忆的泊松过程。[[coinbase]] 又告诉我们，一个区块的全部奖励都由它自己的币基交易发放。几件事放在一起，小矿工的收入就是一张彩票。这一课讲矿池怎样用**份额**（share）把彩票变成工资，份额就是“你确实算过这么多哈希”的廉价凭证；也讲这种便利让整个系统付出了什么。它打磨的是第 ④ 把钥匙“激励”（收入稳定，诚实矿工才能长期经营），也碰到第 ③ 把钥匙“规则”：谁来搭建区块模板，谁就决定哪些有效交易能进块。

## @intuition
### 平均来看没问题，几乎每个月都出问题

来认识一下 Carol。Carol 经营一个中等规模的矿场，算力约 100 PH/s，大概三百台当代矿机。截至 2026 年 9 月，全网算力约 900 EH/s，也就是 900,000 PH/s。所以 Carol 大约掌握全网九千分之一的算力。

全网每天出 144 个块。Carol 每天期望挖到 $144 / 9{,}000 = 0.016$ 个块，也就是平均 62.5 天一个，一年约 5.8 个。每个块包含 3.125 BTC 新币，外加最近平均约 0.02 BTC 的手续费。

纸面上，这是一门不错的生意。可平均数把痛苦藏起来了。区块不会按时到来：每次哈希都是一次独立抽签，Carol 什么时候中奖完全随机（就是 [[block-timing]] 里的泊松过程）。在任意一个 30 天的月份里，Carol **一个块都挖不到**的概率约为 62%，电费账单却每个月都来。拉长到一整年，Carol 可能挖到 3 个块，也可能挖到 9 个，这两种结果各自都有大约七分之一的可能。

矿工再小一点，情况就荒唐了。一台约 318 TH/s 的当代矿机，平均要**等 54 年左右**才挖到一个块；一台 1 TH/s 的业余小设备，平均要等约 17,000 年。偶尔确实会有小小的单干矿工挖到一整个块，上了新闻。那纯粹是运气，不是什么秘诀：按每一次哈希算，所有人的中奖概率完全一样。

### 办法：一起买彩票，一起分奖金

**矿池**（mining pool）是一群矿工组成的俱乐部。大家都在挖同一个区块，这个区块的奖励付给矿池。池里任何一个人算出中奖哈希，矿池就收下奖励，再按每个人贡献的工作量分给大家。

<figure>
<svg viewBox="0 0 680 210" role="img" aria-label="30 天里单干收入与矿池收入的对比">
<line x1="110" y1="95" x2="650" y2="95" class="fx-axis"/>
<line x1="110" y1="175" x2="650" y2="175" class="fx-axis"/>
<text x="16" y="80" class="fx-t-b">单干</text>
<text x="16" y="98" class="fx-t-sm">要么全有，要么全无</text>
<text x="16" y="160" class="fx-t-b">加入矿池</text>
<text x="16" y="178" class="fx-t-sm">每天分一点</text>
<rect x="488" y="30" width="12" height="65" rx="2" class="fx-fill-orange"/>
<text x="494" y="22" text-anchor="middle" class="fx-t-hl">一个块：3.125 BTC + 手续费</text>
<rect x="110" y="167" width="12" height="8" class="fx-fill-green"/><rect x="128" y="167" width="12" height="8" class="fx-fill-green"/><rect x="146" y="167" width="12" height="8" class="fx-fill-green"/><rect x="164" y="167" width="12" height="8" class="fx-fill-green"/><rect x="182" y="167" width="12" height="8" class="fx-fill-green"/><rect x="200" y="167" width="12" height="8" class="fx-fill-green"/><rect x="218" y="167" width="12" height="8" class="fx-fill-green"/><rect x="236" y="167" width="12" height="8" class="fx-fill-green"/><rect x="254" y="167" width="12" height="8" class="fx-fill-green"/><rect x="272" y="167" width="12" height="8" class="fx-fill-green"/><rect x="290" y="167" width="12" height="8" class="fx-fill-green"/><rect x="308" y="167" width="12" height="8" class="fx-fill-green"/><rect x="326" y="167" width="12" height="8" class="fx-fill-green"/><rect x="344" y="167" width="12" height="8" class="fx-fill-green"/><rect x="362" y="167" width="12" height="8" class="fx-fill-green"/>
<rect x="380" y="167" width="12" height="8" class="fx-fill-green"/><rect x="398" y="167" width="12" height="8" class="fx-fill-green"/><rect x="416" y="167" width="12" height="8" class="fx-fill-green"/><rect x="434" y="167" width="12" height="8" class="fx-fill-green"/><rect x="452" y="167" width="12" height="8" class="fx-fill-green"/><rect x="470" y="167" width="12" height="8" class="fx-fill-green"/><rect x="488" y="167" width="12" height="8" class="fx-fill-green"/><rect x="506" y="167" width="12" height="8" class="fx-fill-green"/><rect x="524" y="167" width="12" height="8" class="fx-fill-green"/><rect x="542" y="167" width="12" height="8" class="fx-fill-green"/><rect x="560" y="167" width="12" height="8" class="fx-fill-green"/><rect x="578" y="167" width="12" height="8" class="fx-fill-green"/><rect x="596" y="167" width="12" height="8" class="fx-fill-green"/><rect x="614" y="167" width="12" height="8" class="fx-fill-green"/><rect x="632" y="167" width="12" height="8" class="fx-fill-green"/>
<text x="380" y="130" text-anchor="middle" class="fx-t-sm">期望总收入相同，现金流完全不同</text>
<text x="110" y="200" class="fx-t-sm">第 1 天</text>
<text x="650" y="200" text-anchor="end" class="fx-t-sm">第 30 天</text>
</svg>
<figcaption>图 1 · 一个占全网 1/4,320 算力的矿工，期望正好每月一个块。单干时，整个月的收入在随机的某一天一次性到账；大约 37% 的月份，它根本不会到账。加入矿池后，同样的期望收入变成每天一小笔。</figcaption>
</figure>

接下来的问题很自然：矿池怎么知道每个成员干了多少活？没中的哈希不留痕迹，也没人能盯着别人的机器看。答案是一个巧妙的设计，叫**份额**。

矿池专门给成员设了第二个、容易得多的目标值。一个哈希打过了这个简单目标、却没打过真正的目标，就是一次“差一点中奖”。它对全网毫无用处，却能证明一件事：想找到这么好的“差一点”，平均必须做一定数量的哈希。于是成员把这些“差一点”交上去，矿池数个数，按个数分钱。隔很久才会有一次，某个“差一点”好到连真正的目标也打过了：这个份额就是一个真区块，矿池把它广播出去。

::demo[mining-pools-shares]

> [!KEY] 矿池改变的是波动，不是期望
> 加入矿池并不会让 Carol 的机器多挖出区块，矿池的手续费甚至会让期望收入略少一点。Carol 买到的是**可预测性**：不用再承受 62% 的概率整月颗粒无收，而是每天拿到差不多的一笔。对一个每月都要付账单的生意来说，这值得花钱买。

## @mechanics
### ① 单干为什么像买彩票：波动公式

设你的算力为 $h$，全网算力为 $H$，你的占比就是 $s = h/H$。每个块归你的概率是 $s$，全网每天出 144 个块，所以

$$
\mathbb{E}[\text{每天挖到的块数}] = 144 \times s
$$

- $144$：每天的区块数（$24 \times 60 / 10$）；
- $s$：你占全网算力的比例。

Carol：$144 \times \tfrac{1}{9{,}000} = 0.016$ 块每天，平均 62.5 天一块。

出块是泊松过程，所以你在 $d$ 天里挖到的块数 $N$ 服从均值 $\lambda = 144\, s\, d$ 的泊松分布。泊松分布的标准差是 $\sqrt{\lambda}$，所以收入的典型相对波动，也就是**变异系数**（CV），是

$$
\text{CV} = \frac{\sigma_N}{\mathbb{E}[N]} = \frac{\sqrt{\lambda}}{\lambda} = \frac{1}{\sqrt{144\, s\, d}}, \qquad P(N = 0) = e^{-144\, s\, d}
$$

- $\sigma_N$：你挖到块数的标准差；
- $d$：考察的天数；
- $P(N=0)$：这段时间里一个块都挖不到的概率。

> [!EXAMPLE] Carol 的一个月和一年
> 一个月（$d = 30$）：$\lambda = 144 \times \tfrac{1}{9{,}000} \times 30 = 0.48$，于是 $\text{CV} = 1/\sqrt{0.48} \approx 1.44$，$P(N=0) = e^{-0.48} \approx 62\%$。Carol 的月收入波动比收入本身还大。
> 一年（$d = 365$）：$\lambda = 5.84$，$\text{CV} = 1/\sqrt{5.84} \approx 0.41$。典型的一年会比计划高或低 41%，而 $P(N=0) = e^{-5.84} \approx 0.3\%$。

公式说明：波动只随规模的**平方根**缩小。想把收入的相对波动减半，你得把算力翻两番，或者把愿意等待的时间翻两番。

| 矿工（全网约 900 EH/s） | 每年块数 | 平均等待 | $P(\text{一年挖不到})$ | 一年的 CV |
|---|---|---|---|---|
| 业余小设备，1 TH/s | 0.00006 | 约 17,000 年 | 约 99.99% | 约 131 |
| 一台当代矿机，318 TH/s | 0.019 | 约 54 年 | 约 98% | 约 7.3 |
| Carol，100 PH/s | 5.8 | 约 62 天 | 约 0.3% | 约 0.41 |
| 大型上市矿企，10 EH/s | 584 | 约 15 小时 | 约 0 | 约 0.04 |
| 占全网 25% 的矿池 | 13,140 | 约 40 分钟 | 0 | 约 0.009 |

只有上市公司量级的矿企，才受得了单干的波动。其余所有人都会加入矿池。

### ② 份额：用“差一点中奖”证明工作量

矿池给每个成员一个更容易的**份额目标** $T_{\text{share}}$，通常用**份额难度** $d_{\text{share}} = T_{\max} / T_{\text{share}}$ 来描述，刻度和 [[difficulty]] 里的全网难度相同。每个落在 $T_{\text{share}}$ 以下的哈希都是一个份额。真正的目标 $T$ 小得多，所以区块的中奖区嵌在份额的中奖区里面。

<figure>
<svg viewBox="0 0 680 200" role="img" aria-label="哈希数轴上的份额目标与区块目标">
<defs><marker id="mining-pools-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="40" y1="110" x2="640" y2="110" class="fx-axis" marker-end="url(#mining-pools-ah2)"/>
<rect x="40" y="94" width="210" height="32" rx="4" class="fx-blue"/>
<rect x="40" y="94" width="28" height="32" rx="4" class="fx-hl"/>
<circle cx="54" cy="110" r="6" class="fx-fill-orange"/>
<circle cx="102" cy="110" r="5" class="fx-fill-blue"/><circle cx="151" cy="110" r="5" class="fx-fill-blue"/><circle cx="196" cy="110" r="5" class="fx-fill-blue"/><circle cx="231" cy="110" r="5" class="fx-fill-blue"/>
<circle cx="292" cy="110" r="5" class="fx-fill-muted"/><circle cx="351" cy="110" r="5" class="fx-fill-muted"/><circle cx="418" cy="110" r="5" class="fx-fill-muted"/><circle cx="470" cy="110" r="5" class="fx-fill-muted"/><circle cx="533" cy="110" r="5" class="fx-fill-muted"/><circle cx="589" cy="110" r="5" class="fx-fill-muted"/>
<text x="40" y="84" class="fx-t-hl">区块中奖区 [0, T]</text>
<text x="150" y="150" text-anchor="middle" class="fx-t-blue">份额中奖区 [0, T_share]</text>
<text x="150" y="168" text-anchor="middle" class="fx-t-sm">蓝点：份额，计入工资</text>
<text x="445" y="150" text-anchor="middle" class="fx-t-sm">灰点：普通未中，直接丢掉</text>
<text x="360" y="40" text-anchor="middle" class="fx-t">橙点：一个同时也是真区块的份额</text>
<text x="360" y="192" text-anchor="middle" class="fx-t-sm">未按比例：2026 年份额中奖区常常宽约一亿倍</text>
</svg>
<figcaption>图 2 · 同一条数轴上的两个目标。每个区块也都是份额，但大约一亿个份额里才有一个是区块。份额足够频繁，能把每个矿工的工作量量得很准。</figcaption>
</figure>

份额难度为 $d_{\text{share}}$ 的一个份额，平均需要 $d_{\text{share}} \times 2^{32}$ 次哈希，和区块的规则一样。所以每个份额都是一张“做了这么多功”的收据；某个份额恰好也是区块的概率是

$$
P(\text{份额恰好是区块}) = \frac{T}{T_{\text{share}}} = \frac{d_{\text{share}}}{D}
$$

- $T$、$D$：全网目标值和难度；
- $T_{\text{share}}$、$d_{\text{share}}$：矿池设定的份额目标和份额难度。

> [!EXAMPLE] 一台矿机一天的数字
> 假设矿池给 Carol 一台 318 TH/s 的矿机设定份额难度 1,000,000。一个份额平均要 $10^6 \times 2^{32} \approx 4.3 \times 10^{15}$ 次哈希，所以这台机器每分钟提交 $\dfrac{318 \times 10^{12} \times 60}{4.3 \times 10^{15}} \approx 4.4$ 个份额，一天约 6,400 个。全网难度 $D \approx 1.33 \times 10^{14}$，所以每个份额是区块的概率为 $\dfrac{10^6}{1.33 \times 10^{14}} \approx 7.5 \times 10^{-9}$，约一亿三千三百万分之一。

矿池会为每个连接单独调整 $d_{\text{share}}$（叫 vardiff，动态份额难度）：大矿机拿到更难的份额目标，每分钟交几个就好，不必每秒交几千个。这个选择只改变记账的精细程度，不改变任何人的期望收入。

矿池怎么检查份额？矿工又为什么没法作弊？在经典协议里，矿池给每个矿工发一份任务：上一个区块的哈希、版本号、时间和 bits、区块交易的默克尔路径，以及切成前后两半的 [[coinbase]] 交易。矿工只能填两半之间的一小段空隙，叫 extranonce，再加上区块头里的 nonce。矿池用交回来的数值重建出完全相同的区块头，哈希一次就能核对。检查只花一次哈希，伪造一个份额却要付出全部工作量。

> [!THINK] Carol 的机器算出一个打过全网目标值的哈希。Carol 能不能悄悄把这个块的奖励留给自己？
> 想一想这个哈希承诺了哪些内容。
> ---
> 不能。区块头里有默克尔根，默克尔根承诺了币基交易，而币基交易的输出付给的是**矿池**的地址。Carol 如果把币基改成付给自己，默克尔根会变，区块头会变，那个幸运的哈希也就没了，得为新的区块头从头再算。Carol 唯一**能**做的是把这个中奖份额扔掉。这损害矿池，Carol 自己也得不到好处，叫作**扣块攻击**（block withholding，详见 [[mining-attacks]]）。

### ③ 结算方式：运气风险由谁承担

矿池找到区块也是随机的，只是频繁得多。结算方式决定了矿池自身的运气由谁来消化。

**PPS 与 FPPS（按份额付费）。**矿池对每一个被接受的份额立即支付固定价格，不管最近有没有出块：

$$
\text{每个份额的收入} = (1 - f) \times \frac{d_{\text{share}}}{D} \times \left(\text{补贴} + \bar F\right)
$$

- $f$：矿池费率（小数）；
- $d_{\text{share}}/D$：一个份额是区块的概率，见第 ② 节；
- $\text{补贴}$：目前每块 3.125 BTC（见 [[supply]]）；
- $\bar F$：每块平均手续费。经典 PPS 不算手续费；**FPPS**（Full Pay Per Share，全额按份额付费）把手续费也算进去。

> [!EXAMPLE] 一个份额值多少钱
> $d_{\text{share}} = 10^6$，$D = 1.3276 \times 10^{14}$，$\text{补贴} + \bar F \approx 3.125 + 0.022 = 3.147$ BTC：
> $$\frac{10^6}{1.3276 \times 10^{14}} \times 3.147\ \text{BTC} \approx 2.37 \times 10^{-8}\ \text{BTC} \approx 2.37\ \text{聪}$$
> Carol 这台机器每天交约 6,400 个份额，扣费前每天约挣 15,000 聪。假设费率 $f = 2\%$，约 14,900 聪。

在 FPPS 下，矿工的收入几乎是一条平线，运气不好的月份由**矿池**扛。所以 FPPS 矿池收费更高，而且必须留足储备金；小型 FPPS 矿池如果在连续背运时耗尽储备，可能会倒闭。

**PPLNS（按最近 N 个份额付费）。**矿池只有真正挖到块才分钱，这个块的奖励在最近 $N$ 个份额之间分配：

$$
\text{收入}_i = (1 - f) \times R_{\text{块}} \times \frac{n_i}{N}
$$

- $R_{\text{块}}$：这个块实际的奖励（补贴加上它真实的手续费）；
- $n_i$：最近 $N$ 个份额里，矿工 $i$ 贡献了多少个；
- $N$：窗口大小，由矿池设定。

如果矿池挖到一个价值 3.2 BTC 的块时，Carol 占最近 $N$ 个份额的 2%，就能拿到 $0.98 \times 3.2 \times 0.02 \approx 0.063$ BTC（同样假设费率 2%）。现在是成员一起分担矿池的运气，所以费率更低。起伏有多大？对一个占全网 $S$ 的矿池，**你**收入的相对波动公式和前面一样，只是把你的规模换成矿池的规模：$1/\sqrt{144\, S\, d}$。一个占全网 2.5% 的矿池每天约出 3.6 个块，成员的日收入波动约 ±53%，按月算只有约 ±10%。

**按轮比例分配与“跳池”。**最早的矿池把每个块分给当前这一“轮”（自上一个块以来）的份额。这个设计有漏洞：一轮刚开始时，每个份额更值钱，因为这一轮可能很快就结束。“跳池者”（pool hopper）只在每轮开头来挖，轮次拖长就走，从忠实成员那里分走了价值。Meni Rosenfeld 在 2011 年的分析把这一点算得很清楚，PPLNS 式的滑动窗口就是解药：一个份额的价值不再取决于当前这一轮何时开始。

| 方式 | 运气风险由谁承担 | 费率 | 矿工的收入曲线 |
|---|---|---|---|
| 单干 | 矿工自己 | 无（在“单干矿池”里有一小笔费） | 彩票 |
| PPS / FPPS | 矿池 | 最高 | 几乎是平线 |
| PPLNS | 成员共同分担 | 较低 | 按天有起伏，按月很平稳 |
| 按轮比例（已淘汰） | 成员，且可被利用 | 不一 | 招来跳池者 |

> [!WARN] 矿池也是一个交易对手
> 大多数矿池会先把你的收益存在它自己的钱包里，攒到起付线才打给你，所以你得信任矿池会付钱。有些设计直接在币基交易的输出里给矿工付款，免去了这层托管，但要占用区块空间。无论哪种，矿池不付钱，你损失的只是尚未结算的收益；它碰不到你的机器，也碰不到你已经提走的币。

### ④ Stratum 协议与“模板归谁”

矿池成员在哈希的那个区块里，装哪些交易由谁决定？这份交易清单加上区块头字段，叫**区块模板**（block template）。矿池在这里碰到了第 ③ 把钥匙。

**Stratum V1（2012）。**几乎所有矿池至今仍在用 Slush 矿池 2012 年推出的 Stratum 协议：在 TCP 上传输明文 JSON 消息。矿池用自己的节点搭建模板，把同一份任务发给每台连上来的机器，矿工只负责滚动 nonce 和 extranonce。它简单，而且非常省带宽，但有两个弱点：交易只由矿池一方挑选；连接不加密，网络路径上的攻击者能偷看甚至劫持矿工的工作。2014 年就有研究人员记录过一次正是这样做的路由劫持。更早的替代方案 `getblocktemplate`（BIP22/23，2012）允许矿工自己搭模板，但很少有人用。去中心化矿池 P2Pool（2011，有自己的份额链）也一样没流行起来。

**Stratum V2** 分两层，千万别混为一谈：

1. **SV2 传输层**是一种二进制、加密且经过认证的协议（基于 Noise 协议框架）。它防止窃听和算力劫持，也更省带宽。截至 2026 年 9 月，它已在生产环境中使用：Braiins OS+ 固件支持它（只有传输层）；开源的 Bitaxe 固件（ESP-Miner/AxeOS）在 2026-06-04 发布的 v2.14.0 里加入了原生 SV2 传输。
2. **任务声明**（Job Declaration，JD）让**矿工**在自己的节点上搭建模板，再“声明”给矿池；矿池仍然负责数份额、发工资。**主网上第一个任务声明区块是 2026-06-25 的第 955,318 块**：由 GoMining 搭建模板，通过 DMND 矿池挖出。有些媒体称之为“第一个 Stratum V2 区块”，这是错的，因为 SV2 传输层早就在用了。截至 2026 年 9 月，JD 仍然小众、需要手工拼装，DMND（2025 年 11 月上线）实际上是唯一在生产环境中支持它的矿池。

**DATUM** 是另一条路。OCEAN 矿池于 2023 年 11 月上线，2024-09-29 宣布 DATUM，2024-09-30 挖出第一个 DATUM 区块。用 DATUM 时，矿工运行一个全节点和一个小网关，在本地搭建模板，而矿机仍然用 Stratum V1 和这个网关通信。**DATUM 不是 Stratum V2**，它用另一条路径达到了相似的目的。

Bitcoin Core 本身没有内置 Stratum V2 模板服务器。Core 30.0 发布了一个实验性的 IPC 挖矿接口，让外部软件（比如 Stratum V2 模板提供者）可以从未经修改的 Core 节点获取模板。

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="三种矿池设计中由谁搭建区块模板">
<defs><marker id="mining-pools-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="10" y="18" class="fx-t-b">① 经典矿池（Stratum V1）</text>
<rect x="10" y="26" width="100" height="44" rx="8" class="fx-box"/><text x="60" y="53" text-anchor="middle" class="fx-t">矿机</text>
<line x1="112" y1="48" x2="258" y2="48" class="fx-line" marker-start="url(#mining-pools-ah3)" marker-end="url(#mining-pools-ah3)"/><text x="185" y="40" text-anchor="middle" class="fx-t-sm">Stratum V1，明文</text>
<rect x="260" y="26" width="220" height="44" rx="8" class="fx-hl"/><text x="370" y="46" text-anchor="middle" class="fx-t-b">模板：矿池搭建</text><text x="370" y="62" text-anchor="middle" class="fx-t-sm">矿池的节点挑选交易</text>
<line x1="480" y1="48" x2="518" y2="48" class="fx-line" marker-end="url(#mining-pools-ah3)"/>
<rect x="520" y="26" width="150" height="44" rx="8" class="fx-box2"/><text x="595" y="53" text-anchor="middle" class="fx-t">矿池按份额付款</text>
<text x="10" y="102" class="fx-t-b">② OCEAN + DATUM（2024 年起）</text>
<rect x="10" y="110" width="100" height="44" rx="8" class="fx-box"/><text x="60" y="137" text-anchor="middle" class="fx-t">矿机</text>
<line x1="112" y1="132" x2="258" y2="132" class="fx-line" marker-start="url(#mining-pools-ah3)" marker-end="url(#mining-pools-ah3)"/><text x="185" y="124" text-anchor="middle" class="fx-t-sm">V1 连本地网关</text>
<rect x="260" y="110" width="220" height="44" rx="8" class="fx-ok"/><text x="370" y="130" text-anchor="middle" class="fx-t-b">模板：矿工搭建</text><text x="370" y="146" text-anchor="middle" class="fx-t-sm">矿工自己的全节点</text>
<line x1="480" y1="132" x2="518" y2="132" class="fx-line" marker-end="url(#mining-pools-ah3)"/>
<rect x="520" y="110" width="150" height="44" rx="8" class="fx-box2"/><text x="595" y="137" text-anchor="middle" class="fx-t">矿池按份额付款</text>
<text x="10" y="186" class="fx-t-b">③ Stratum V2 + 任务声明（2026 年首块）</text>
<rect x="10" y="194" width="100" height="44" rx="8" class="fx-box"/><text x="60" y="221" text-anchor="middle" class="fx-t">矿机</text>
<line x1="112" y1="216" x2="258" y2="216" class="fx-line" marker-start="url(#mining-pools-ah3)" marker-end="url(#mining-pools-ah3)"/><text x="185" y="208" text-anchor="middle" class="fx-t-sm">SV2，加密</text>
<rect x="260" y="194" width="220" height="44" rx="8" class="fx-ok"/><text x="370" y="214" text-anchor="middle" class="fx-t-b">模板：矿工搭建</text><text x="370" y="230" text-anchor="middle" class="fx-t-sm">声明给矿池</text>
<line x1="480" y1="216" x2="518" y2="216" class="fx-line" marker-end="url(#mining-pools-ah3)"/>
<rect x="520" y="194" width="150" height="44" rx="8" class="fx-box2"/><text x="595" y="221" text-anchor="middle" class="fx-t">矿池按份额付款</text>
</svg>
<figcaption>图 3 · “合伙分钱”和“搭建模板”是两件独立的事。经典矿池两件都做；DATUM 和任务声明把搭模板的权力还给矿工，同时保留合伙分钱。</figcaption>
</figure>

### ⑤ 现状（2026）：集中度，以及它意味着什么、不意味着什么

> [!FACT] 各矿池出块占比，截至 2026-09-26 的一周窗口（978 个块，mempool.space）
> Foundry USA 24.7%，AntPool 21.1%，F2Pool 15.5%，ViaBTC 9.1%，SpiderPool 8.1%，MARA 5.3%，SECPOOL 4.0%，Luxor 3.0%，OCEAN 2.6%，Binance Pool 1.8%。前三名合计出块约 61%。排名每周都在变；长期稳定的图景是：“前两三名矿池出了大约一半到六成的块，Foundry 一家约占四分之一”。

一个大矿池的运营者能用这份权力做什么？因为模板由它搭建，它可以**审查**：把某些有效交易排除在自己的区块之外。它可以把成员的算力用于自私挖矿之类的攻击策略（见 [[mining-attacks]]）。几个头部矿池如果串通，原则上可能越过 [[fifty-one]] 里讨论的多数算力红线。

有三件事限制这种权力。第一，**矿池并不拥有算力**。成千上万名独立矿工把机器指向它，几分钟内就能改指别处。第二，一个矿池的审查只能**推迟**一笔交易：任何其他矿工把它打包进块，就能拿走它的手续费。第三，矿池靠声誉和成员的信任吃饭，公开作恶等于自毁。这些都不是保证，所以 DATUM 和任务声明这类“让矿工自己搭模板”的协议才重要：决定区块内容的，应当是真正拥有算力的矿工，而不只是汇集算力的运营者。

> [!HISTORY] 一个矿池越过红线的时候
> 2014 年 6 月，矿池 GHash.io 的算力一度接近、按某些统计口径甚至超过了全网一半。并没有发生攻击，但社区反应强烈：矿工纷纷把机器迁走，该矿池公开承诺把份额控制在 40% 以下。这件事同时展示了风险和解药：集中可以来得很快，出走也一样快。

2026 年的一个例子说明“模板归谁”不只是理论。BIP-110 软分叉尝试在 2026-08-08 进入强制信号窗口时，AntPool 挖出了不带信号的第 961,632 块；而通过 OCEAN 挖矿的矿工 Roughnecks，挖出了同一高度的带信号版本。BIP-110 链一共只出了两个块就停滞了（完整经过见 [[governance]]）。不管你怎么看那个提案，区块里装什么、发出什么信号，是由掌握模板的一方决定的。

## @analogy
矿池就像**办公室里的彩票合买小组**。

每个同事都用自己的钱（电费）买彩票（哈希）。一个人单独买，可能买几十年都不中。于是办公室把彩票凑在一起：谁手里的票中了，就把奖金交给小组，小组再按每人买了多少张来分。每张票的中奖概率一点没变，只是办公室作为整体中奖频繁得多，每个人的收入变成了细水长流的一小笔一小笔。

小组需要证明谁买了多少张。我们这个办公室有条怪规定：每张**接近**中奖号码的票（比如对上了四位数），都必须上交。“差一点”的票足够常见，数一数就能准确量出每个人买了多少；而且不真买票就伪造不出来。这就是份额。又因为每张票上都印着“奖金归小组”，抽中头奖的同事也没法私下兑奖。

这个比喻不准的地方在于：真实的彩票合买里，组织者只管收钱。比特币里的矿池组织者还决定**每张票上印什么号码**，也就是区块模板，它决定哪些交易被记进账本。这就好比合买小组的组织者还能决定“中奖彩票上写着世界发生了什么”。正是这第二种权力，让矿池集中成为问题，也让“每个成员自己填票”的协议显得意义重大。

## @misconceptions
- **“加入矿池能多赚钱。”** —— 你能挖到多少个“等效区块”，只由你的算力占比决定。矿池降低的是收入的**波动**，它的手续费还会让期望收入略微下降。
- **“份额就是一个小区块。”** —— 份额只是打过矿池简单目标的哈希，对全网毫无用处，只是一张工作量收据。只有极少数同时打过全网目标的份额才是区块。
- **“矿池很久没出块，下一个块就快来了。”** —— 挖矿没有记忆。每次哈希都是独立抽签，一周没出块之后，下一次哈希的中奖概率和以前完全一样。
- **“最大的矿池拥有全网四分之一的矿机。”** —— 矿池汇集的是许多独立矿工的算力，他们几分钟内就能换池。矿池的出块占比衡量的是“此刻谁把算力接到了它这里”，不是“谁拥有矿机”。
- **“有了 Stratum V2，矿工就都自己挑交易了。”** —— SV2 **传输层**（加密）已在生产中使用，但**任务声明**是另一项功能。截至 2026 年 9 月它仍很小众：第一个任务声明区块在 2026-06-25 才挖出，生产环境中实际上只有一个矿池支持。
- **“挖到块的矿池成员可以把块据为己有。”** —— 付给矿池的币基交易通过默克尔根被区块头承诺。改了收款方，哈希就变了，幸运的结果随之消失；成员只能把块毁掉（扣块），偷不走。

## @takeaways
- 单干收入服从泊松分布：算力占比 $s$、时长 $d$ 天，期望 $144\,s\,d$ 个块，相对波动 $1/\sqrt{144\,s\,d}$。只有超大型矿工受得了。
- 矿池按**份额**分钱：份额是打过较易目标的哈希。每个份额证明约 $d_{\text{share}} \times 2^{32}$ 次哈希，其中 $d_{\text{share}}/D$ 的比例恰好是真区块。
- 结算方式决定谁扛运气：FPPS 按份额付固定价（矿池扛风险），PPLNS 把真实区块分给最近 $N$ 个份额（成员分担风险，费率更低）。
- 合伙分钱和搭建模板是两件事。Stratum V1 两件都交给矿池；DATUM 和 Stratum V2 任务声明把搭模板还给矿工，但截至 2026 年 9 月，它们承载的算力还很少。
- 前两三名矿池出了大约一半到六成的块。这带来真实的审查和串通风险，主要靠矿工随时可以离开来制衡。

## @quiz
1. Carol 大约占全网九千分之一的算力，单干挖矿。关于接下来 30 天，下面哪种说法正确？
   - [ ] Carol 会挖到约 0.48 个块，所以至少能拿到“半个块”的收入
   - [x] 一个块都挖不到的概率约为 62%
   - [ ] 如果上个月一无所获，这个月挖到块的可能性更大
   - [ ] Carol 的机会是零，因为只有矿池才能挖到块
   > $\lambda = 144 \times 30 / 9{,}000 = 0.48$，$P(N=0) = e^{-0.48} \approx 62\%$。区块要么整块到手，要么没有；挖矿没有记忆，上个月的坏运气什么也不改变。
2. 矿池数份额，而不是只等区块，得到的好处是什么？
   - [ ] 份额是小区块，全网也会给奖励
   - [ ] 份额让矿池挖得比全网难度允许的更快
   - [x] 份额是频繁出现、无法伪造的工作量收据，矿池能据此准确衡量每个成员的贡献
   - [ ] 份额证明矿工持有某把私钥
   > 一个份额平均需要约 $d_{\text{share}} \times 2^{32}$ 次哈希，所以数份额就是在量工作量。全网不理会份额；只有同时打过真正目标的份额才成为区块。
3. 矿池把某个矿工的份额难度从 100 万调到 200 万。这个矿工的期望收入会怎样？
   - [ ] 减半，因为提交的份额少了一半
   - [ ] 翻倍，因为每个份额更难了
   - [x] 不变：份额数减半，每个份额的价值翻倍
   - [ ] 降为零，直到矿工升级硬件
   > 每个份额的收入正比于 $d_{\text{share}}/D$。$d_{\text{share}}$ 翻倍，每个份额的价值翻倍、数量减半，只有记账的精细程度变了。
4. 哪种结算方式把矿池自身的运气风险放在运营者身上，而不是成员身上？
   - [ ] PPLNS
   - [x] FPPS（全额按份额付费）
   - [ ] 单干
   - [ ] 按轮比例分配
   > FPPS 对每个份额立即支付固定价格，连预期手续费都算进去，不管有没有出块。背运期由矿池消化，所以它收费更高，还必须留足储备金。
5. 在 Stratum V2 的历史上，2026-06-25 的第 955,318 块在主网上首次展示了什么？
   - [ ] 第一次使用加密的 SV2 传输层
   - [x] 第一个由矿工搭建模板、再声明给矿池的区块（任务声明）
   - [ ] 第一个由矿池挖出的区块
   - [ ] 第一个手续费超过收入一半的区块
   > SV2 传输层早已在生产中使用。第 955,318 块是第一个任务声明区块：GoMining 搭建模板，通过 DMND 挖出。
6. 为什么矿池成员没法把中奖份额的奖励转到自己的地址？
   - [ ] 矿池会核对成员的身份证件
   - [ ] 全网只接受登记过的矿池挖出的区块
   - [x] 付给矿池的币基交易通过默克尔根被承诺，改了它区块头就变了，中奖的哈希随之作废
   - [ ] 每个区块都需要矿池的签名
   > 区块头承诺了所有交易，包括币基交易。换一个收款方就是换一个区块头，需要全新的工作量。把块扣下来可以做到，偷走做不到。

## @further
- [Bitcoin Wiki：Mining pool reward FAQ](https://en.bitcoin.it/wiki/Mining_pool_reward_FAQ) —— 用浅白的话解释 PPS、FPPS、PPLNS 等结算方式。
- [Meni Rosenfeld：Analysis of Bitcoin Pooled Mining Reward Systems（2011）](https://arxiv.org/abs/1112.4980) —— 关于跳池、以及 PPLNS 类方案为何能抵御跳池的经典论文。
- [Stratum V2 规范](https://stratumprotocol.org/) —— 项目官方对传输层、挖矿通道和任务声明的说明。
- [mempool.space 挖矿面板](https://mempool.space/mining) —— 按不同时间窗口实时查看各矿池的出块份额。
- [OCEAN：DATUM 发布说明](https://ocean.xyz/docs/datum-press-release) —— 矿工自建模板如何与只懂 Stratum V1 的硬件配合。
- [Bitcoin Optech：矿池专题](https://bitcoinops.org/en/topics/pooled-mining/) —— 技术周报里关于矿池、模板和扣块的报道汇总。

## @next
矿池让收入变平稳了，可这份收入够不够付电费？下一课 [[mining-economics]] 给一个 TH/s 算力定价：一台矿机每天挣多少、烧多少电、盈亏平衡电价是多少，以及 2028 年的减半会让这一切怎样变化。
