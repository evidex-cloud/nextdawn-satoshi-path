---
id: elliptic-curves
prereqs: math-toolkit, keys-addresses, hashing
demo: elliptic-curves
---

# 椭圆曲线：从私钥到公钥的单行道

## @hook
你的私钥只是一个数 $d$，公钥是曲线上的一个点 $Q = d \cdot G$。从 $d$ 算出 $Q$，手机只要几毫秒；从 $Q$ 反推 $d$，全世界的计算机一起算也要约 $2^{128}$ 步。一条曲线怎么造出这样一条“只能正着走”的单行道？这一课先在实数上画图，再搬到一个只有 97 格的小钟面上，最后放大到比特币用的 secp256k1。

## @bridge
[[hashing]] 给每份数据都做了指纹，可指纹谁都能算，证明不了币归谁。在 [[keys-addresses]] 里，我们只说了“公钥由私钥单向推出”；在 [[math-toolkit]] 里，我们备好了模运算、逆元和“平方再相乘”。这一课把两者接起来，打造第 ① 把钥匙“所有权”的核心零件：一个任何人都能核对、却没人能倒推的数学关系。下一课 [[signatures]] 会用它签名；再往后，[[hd-wallets]]、[[schnorr]] 和 [[taproot]] 都建立在同样的点运算上。

## @intuition
### 一条曲线，和一种奇怪的“加法”

比特币用的曲线方程极其简单：

$$
y^2 = x^3 + 7
$$

- $x, y$：平面上一个点的坐标；
- 满足这个方程的所有点，连成一条曲线。

因为方程里是 $y^2$，所以只要 $(x, y)$ 在曲线上，$(x, -y)$ 也在：**曲线关于 $x$ 轴上下对称**。例如 $x = 2$ 时 $y^2 = 15$，$y = \pm 3.873$。

这条曲线最神奇的地方，是可以在它的点之间定义一种“加法”：

1. 过 $P$、$Q$ 两点画一条直线；
2. 这条直线一定会和曲线再交于**第三个点**；
3. 把第三个点关于 $x$ 轴翻折过去，得到的点就叫 $P + Q$。

<figure>
<svg viewBox="0 0 640 360" role="img" aria-label="实数上的弦线加法">
<line x1="40" y1="180" x2="420" y2="180" class="fx-axis"/><line x1="201.9" y1="14" x2="201.9" y2="346" class="fx-axis"/>
<text x="414" y="196" class="fx-t-sm">x</text><text x="208" y="24" class="fx-t-sm">y</text>
<path d="M420,337.3 L408.3,327.3 L396.9,317.9 L385.6,309.2 L374.5,301 L363.7,293.5 L353,286.6 L342.5,280.4 L332.2,274.8 L322.1,269.8 L312.2,265.5 L302.5,261.7 L293,258.6 L283.7,255.9 L274.6,253.8 L265.7,252.2 L256.9,250.9 L248.4,250 L240.1,249.4 L232,249 L224,248.8 L216.3,248.7 L208.7,248.6 L201.4,248.6 L194.2,248.6 L187.3,248.6 L180.5,248.5 L173.9,248.3 L167.6,248.1 L161.4,247.7 L155.4,247.2 L149.6,246.6 L144.1,245.9 L138.7,245 L133.5,244 L128.5,242.8 L123.7,241.5 L119.1,240.1 L114.7,238.6 L110.5,236.9 L106.4,235.1 L102.6,233.1 L99,231.1 L95.6,228.9 L92.3,226.6 L89.3,224.2 L86.4,221.7 L83.8,219.2 L81.3,216.5 L79.1,213.7 L77,210.9 L75.2,208 L73.5,205.1 L72,202 L70.8,199 L69.7,195.9 L68.8,192.8 L68.1,189.6 L67.6,186.4 L67.3,183.2 L67.2,180 L67.3,176.8 L67.6,173.6 L68.1,170.4 L68.8,167.2 L69.7,164.1 L70.8,161 L72,158 L73.5,154.9 L75.2,152 L77,149.1 L79.1,146.3 L81.3,143.5 L83.8,140.8 L86.4,138.3 L89.3,135.8 L92.3,133.4 L95.6,131.1 L99,128.9 L102.6,126.9 L106.4,124.9 L110.5,123.1 L114.7,121.4 L119.1,119.9 L123.7,118.5 L128.5,117.2 L133.5,116 L138.7,115 L144.1,114.1 L149.6,113.4 L155.4,112.8 L161.4,112.3 L167.6,111.9 L173.9,111.7 L180.5,111.5 L187.3,111.4 L194.2,111.4 L201.4,111.4 L208.7,111.4 L216.3,111.3 L224,111.2 L232,111 L240.1,110.6 L248.4,110 L256.9,109.1 L265.7,107.8 L274.6,106.2 L283.7,104.1 L293,101.4 L302.5,98.3 L312.2,94.5 L322.1,90.2 L332.2,85.2 L342.5,79.6 L353,73.4 L363.7,66.5 L374.5,59 L385.6,50.8 L396.9,42.1 L408.3,32.7 L420,22.7" class="fx-line-blue"/>
<line x1="47" y1="146.4" x2="413" y2="63.6" class="fx-line-hl"/>
<line x1="87.6" y1="137.2" x2="87.6" y2="222.8" class="fx-line fx-dash"/>
<circle cx="201.9" cy="111.4" r="6" class="fx-fill-blue"/><text x="208" y="104" class="fx-t-blue">P = (0, √7)</text>
<circle cx="342.6" cy="79.5" r="6" class="fx-fill-blue"/><text x="300" y="66" class="fx-t-blue">Q = (2, √15)</text>
<circle cx="87.6" cy="137.2" r="6" class="fx-box2"/><text x="96" y="128" class="fx-t-sm">第三个交点</text>
<circle cx="87.6" cy="222.8" r="7" class="fx-fill-orange"/><text x="96" y="244" class="fx-t-hl">P + Q ≈ (−1.62, −1.65)</text>
<text x="450" y="60" class="fx-t-b">三步做加法</text>
<text x="450" y="88" class="fx-t">① 过 P、Q 画直线</text>
<text x="450" y="112" class="fx-t">② 找到第三个交点</text>
<text x="450" y="136" class="fx-t">③ 上下翻折 → P + Q</text>
<text x="450" y="182" class="fx-t-b">两种特殊情况</text>
<text x="450" y="208" class="fx-t">P = Q：用切线代替割线</text>
<text x="450" y="232" class="fx-t">竖直线：交点在“无穷远”</text>
<text x="450" y="256" class="fx-t">→ P + (−P) = O</text>
</svg>
<figcaption>图 1 · 曲线 $y^2 = x^3 + 7$ 上的点加法。橙色点就是 $P + Q$。它不是坐标相加，而是“画线、找交点、翻折”这套几何规则的结果。</figcaption>
</figure>

两个特殊情况也有规定。$P$ 和自己相加（**倍点** $2P$）时，用 $P$ 处的切线代替割线。如果直线是竖直的，比如连接 $P = (x, y)$ 和 $-P = (x, -y)$，它就碰不到第三个点。数学家规定它交在“无穷远处”的一个特殊点 $O$，并规定 $P + (-P) = O$。$O$ 的角色就像普通加法里的 0：任何点加上 $O$ 都不变。

下面的演示可以拖动 $P$、$Q$，看直线、第三个交点和结果怎样跟着移动。

::demo[elliptic-curves-real]

### 同样的规则，放到一个 97 格的钟面上

实数有小数，会有舍入误差，不适合做密码学。于是把一切都放进 [[math-toolkit]] 里的“时钟”：坐标只取 $0$ 到 $96$ 的整数，所有运算都模 97。方程变成

$$
y^2 \equiv x^3 + 7 \pmod{97}
$$

- $\equiv \pmod{97}$：两边除以 97 的余数相同；
- $x, y \in \{0, 1, \dots, 96\}$：钟面上的 97 个刻度。

逐个检查 $97 \times 97$ 个格子，恰好有 **78 个点**满足方程。再加上无穷远点 $O$，一共 **79 个点，79 是质数**。曲线不再是一条光滑的线，而是一片看似杂乱的散点。

<figure>
<svg viewBox="0 0 640 360" role="img" aria-label="模 97 的曲线散点">
<defs><marker id="elliptic-curves-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead-hl"/></marker></defs>
<rect x="46" y="33" width="306" height="306" rx="4" class="fx-box"/>
<line x1="46" y1="184.7" x2="352" y2="184.7" class="fx-line fx-dash"/>
<circle cx="53.1" cy="121.1" r="2.8" class="fx-fill-blue"/><circle cx="65.5" cy="223.4" r="2.8" class="fx-fill-blue"/><circle cx="65.5" cy="145.9" r="2.8" class="fx-fill-blue"/><circle cx="87.2" cy="217.2" r="2.8" class="fx-fill-blue"/><circle cx="87.2" cy="152.1" r="2.8" class="fx-fill-blue"/><circle cx="90.3" cy="276.1" r="2.8" class="fx-fill-blue"/><circle cx="90.3" cy="93.2" r="2.8" class="fx-fill-blue"/><circle cx="93.4" cy="223.4" r="2.8" class="fx-fill-blue"/><circle cx="93.4" cy="145.9" r="2.8" class="fx-fill-blue"/><circle cx="102.7" cy="276.1" r="2.8" class="fx-fill-blue"/><circle cx="102.7" cy="93.2" r="2.8" class="fx-fill-blue"/><circle cx="112" cy="269.9" r="2.8" class="fx-fill-blue"/><circle cx="112" cy="99.4" r="2.8" class="fx-fill-blue"/><circle cx="115.1" cy="269.9" r="2.8" class="fx-fill-blue"/><circle cx="115.1" cy="99.4" r="2.8" class="fx-fill-blue"/><circle cx="121.3" cy="313.3" r="2.8" class="fx-fill-blue"/><circle cx="121.3" cy="56" r="2.8" class="fx-fill-blue"/><circle cx="133.7" cy="266.8" r="2.8" class="fx-fill-blue"/><circle cx="133.7" cy="102.5" r="2.8" class="fx-fill-blue"/><circle cx="139.9" cy="313.3" r="2.8" class="fx-fill-blue"/><circle cx="139.9" cy="56" r="2.8" class="fx-fill-blue"/><circle cx="149.2" cy="217.2" r="2.8" class="fx-fill-blue"/><circle cx="149.2" cy="152.1" r="2.8" class="fx-fill-blue"/><circle cx="152.3" cy="235.8" r="2.8" class="fx-fill-blue"/><circle cx="152.3" cy="133.5" r="2.8" class="fx-fill-blue"/><circle cx="158.5" cy="248.2" r="2.8" class="fx-fill-blue"/><circle cx="158.5" cy="121.1" r="2.8" class="fx-fill-blue"/><circle cx="161.6" cy="201.7" r="2.8" class="fx-fill-blue"/><circle cx="161.6" cy="167.6" r="2.8" class="fx-fill-blue"/><circle cx="186.4" cy="319.5" r="2.8" class="fx-fill-blue"/><circle cx="186.4" cy="49.8" r="2.8" class="fx-fill-blue"/><circle cx="189.5" cy="313.3" r="2.8" class="fx-fill-blue"/><circle cx="189.5" cy="56" r="2.8" class="fx-fill-blue"/><circle cx="211.2" cy="285.4" r="2.8" class="fx-fill-blue"/><circle cx="211.2" cy="83.9" r="2.8" class="fx-fill-blue"/><circle cx="214.3" cy="152.1" r="2.8" class="fx-fill-blue"/><circle cx="220.5" cy="242" r="2.8" class="fx-fill-blue"/><circle cx="220.5" cy="127.3" r="2.8" class="fx-fill-blue"/><circle cx="223.6" cy="269.9" r="2.8" class="fx-fill-blue"/><circle cx="223.6" cy="99.4" r="2.8" class="fx-fill-blue"/><circle cx="226.7" cy="242" r="2.8" class="fx-fill-blue"/><circle cx="226.7" cy="127.3" r="2.8" class="fx-fill-blue"/><circle cx="236" cy="195.5" r="2.8" class="fx-fill-blue"/><circle cx="236" cy="173.8" r="2.8" class="fx-fill-blue"/><circle cx="239.1" cy="248.2" r="2.8" class="fx-fill-blue"/><circle cx="239.1" cy="121.1" r="2.8" class="fx-fill-blue"/><circle cx="242.2" cy="201.7" r="2.8" class="fx-fill-blue"/><circle cx="242.2" cy="167.6" r="2.8" class="fx-fill-blue"/><circle cx="245.3" cy="195.5" r="2.8" class="fx-fill-blue"/><circle cx="245.3" cy="173.8" r="2.8" class="fx-fill-blue"/><circle cx="251.5" cy="319.5" r="2.8" class="fx-fill-blue"/><circle cx="251.5" cy="49.8" r="2.8" class="fx-fill-blue"/><circle cx="257.7" cy="276.1" r="2.8" class="fx-fill-blue"/><circle cx="257.7" cy="93.2" r="2.8" class="fx-fill-blue"/><circle cx="260.8" cy="285.4" r="2.8" class="fx-fill-blue"/><circle cx="270.1" cy="195.5" r="2.8" class="fx-fill-blue"/><circle cx="270.1" cy="173.8" r="2.8" class="fx-fill-blue"/><circle cx="273.2" cy="266.8" r="2.8" class="fx-fill-blue"/><circle cx="273.2" cy="102.5" r="2.8" class="fx-fill-blue"/><circle cx="276.3" cy="235.8" r="2.8" class="fx-fill-blue"/><circle cx="276.3" cy="133.5" r="2.8" class="fx-fill-blue"/><circle cx="279.4" cy="285.4" r="2.8" class="fx-fill-blue"/><circle cx="279.4" cy="83.9" r="2.8" class="fx-fill-blue"/><circle cx="291.8" cy="223.4" r="2.8" class="fx-fill-blue"/><circle cx="291.8" cy="145.9" r="2.8" class="fx-fill-blue"/><circle cx="304.2" cy="242" r="2.8" class="fx-fill-blue"/><circle cx="304.2" cy="127.3" r="2.8" class="fx-fill-blue"/><circle cx="313.5" cy="319.5" r="2.8" class="fx-fill-blue"/><circle cx="313.5" cy="49.8" r="2.8" class="fx-fill-blue"/><circle cx="322.8" cy="235.8" r="2.8" class="fx-fill-blue"/><circle cx="322.8" cy="133.5" r="2.8" class="fx-fill-blue"/><circle cx="344.5" cy="266.8" r="2.8" class="fx-fill-blue"/><circle cx="344.5" cy="102.5" r="2.8" class="fx-fill-blue"/><circle cx="347.6" cy="201.7" r="2.8" class="fx-fill-blue"/><circle cx="347.6" cy="167.6" r="2.8" class="fx-fill-blue"/>
<line x1="56" y1="245" x2="256" y2="88" class="fx-line-hl fx-dash" marker-end="url(#elliptic-curves-ah2)"/>
<line x1="258" y1="89" x2="217" y2="212" class="fx-line-hl fx-dash" marker-end="url(#elliptic-curves-ah2)"/>
<circle cx="53.1" cy="248.2" r="6" class="fx-fill-orange"/><text x="60" y="266" class="fx-t-hl">G</text>
<circle cx="260.8" cy="83.9" r="6" class="fx-fill-orange"/><text x="268" y="80" class="fx-t-hl">2G</text>
<circle cx="214.3" cy="217.2" r="6" class="fx-fill-orange"/><text x="222" y="232" class="fx-t-hl">3G</text>
<text x="46" y="354" class="fx-t-sm">x = 0</text><text x="352" y="354" text-anchor="end" class="fx-t-sm">x = 96</text>
<text x="372" y="60" class="fx-t-b">y² ≡ x³ + 7 (mod 97)</text>
<text x="372" y="88" class="fx-t">78 个点 + 无穷远点 O</text>
<text x="372" y="110" class="fx-t">= 79 个（质数）</text>
<text x="372" y="146" class="fx-t-hl">G = (1, 28)</text>
<text x="372" y="168" class="fx-t-hl">2G = (68, 81)</text>
<text x="372" y="190" class="fx-t-hl">3G = (53, 38)</text>
<text x="372" y="226" class="fx-t-sm">虚线 y = 48.5：上下对称轴</text>
<text x="372" y="246" class="fx-t-sm">(x, y) 与 (x, 97 − y) 成对出现</text>
<text x="372" y="282" class="fx-t-sm">G 的倍数在散点间毫无规律地跳</text>
</svg>
<figcaption>图 2 · 同一条曲线放进模 97 的钟面。光滑的线变成了 78 个散点，但“画线、找交点、翻折”的代数规则一字不改。从 $G$ 出发反复加 $G$，落点看起来是随机的。</figcaption>
</figure>

### 单行道：往前走很快，往回走只能一步步数

从一个大家约定好的起点 $G$ 出发，反复加 $G$：$G, 2G, 3G, \dots$。在模 97 的曲线上，这个序列会走遍全部 79 个点，然后回到起点。把“加了几次”记作 $d$，终点记作 $Q = d \cdot G$。

- **往前走**：知道 $d$，算 $Q$。靠“倍点再相加”，走 $d$ 步只要约 $\log_2 d$ 次倍点。
- **往回走**：只知道 $Q$，问 $d$ 是多少。落点毫无规律，只能从 $G$ 开始一步步数，或者用稍聪明一点、但本质仍是搜索的方法。

在 79 个点的小曲线上，往回数最多 79 步，瞬间就完。在 secp256k1 上，点的个数约是 $1.16 \times 10^{77}$，最好的方法也要约 $2^{128}$ 步。**这个不对称，就是“私钥 → 公钥”这条单行道。**$d$ 是私钥，$Q$ 是公钥。

> [!THINK] 在模 97 的曲线上，$G$ 的倍数一共 79 个不同的值。那么 $79 \cdot G$ 是什么？$80 \cdot G$ 呢？
> 先想一想，再看答案。
> ---
> $79 \cdot G = O$（无穷远点），$80 \cdot G = O + G = G$。79 个点排成一个圈，走满一圈回到起点，就像时钟走满 12 小时回到 0。这个“圈长” 79 叫作 $G$ 的**阶** $n$。所以私钥只需要在 $1$ 到 $n - 1$ 之间取值，更大的数只是在圈上多绕几圈。

## @mechanics
### ① 加法的代数公式：从几何到计算

几何画法要变成计算机能执行的公式。设 $P = (x_1, y_1)$，$Q = (x_2, y_2)$，先求直线的斜率 $\lambda$：

$$
\lambda = \begin{cases} \dfrac{y_2 - y_1}{x_2 - x_1}, & P \ne Q \ \text{（割线）} \\[2ex] \dfrac{3x_1^2}{2y_1}, & P = Q \ \text{（切线）} \end{cases}
$$

- 割线斜率：两点纵坐标之差除以横坐标之差；
- 切线斜率：对 $y^2 = x^3 + 7$ 两边求导，$2y\,y' = 3x^2$，所以 $y' = 3x^2/(2y)$。

然后

$$
x_3 = \lambda^2 - x_1 - x_2, \qquad y_3 = \lambda\,(x_1 - x_3) - y_1
$$

- $(x_3, y_3)$：结果 $P + Q$；
- $\lambda$：上面求出的斜率。

$x_3$ 为什么是这个样子？把直线 $y = \lambda x + \nu$ 代入曲线方程：

$$
\begin{aligned}
(\lambda x + \nu)^2 &= x^3 + 7 \\
x^3 - \lambda^2 x^2 - 2\lambda\nu\, x + (7 - \nu^2) &= 0
\end{aligned}
$$

这个三次方程的三个根，正是直线和曲线三个交点的横坐标 $x_1, x_2, x_3$。按韦达定理，三根之和等于 $x^2$ 项系数的相反数：$x_1 + x_2 + x_3 = \lambda^2$，于是 $x_3 = \lambda^2 - x_1 - x_2$。第三个交点的纵坐标是 $\lambda x_3 + \nu$，翻折后取相反数，化简就是 $y_3 = \lambda(x_1 - x_3) - y_1$。

用图 1 的数验证：$P = (0, 2.646)$，$Q = (2, 3.873)$，$\lambda = (3.873 - 2.646)/2 = 0.6136$，$x_3 = 0.3765 - 0 - 2 = -1.6235$，$y_3 = 0.6136 \times 1.6235 - 2.646 = -1.6496$。再代回方程：$(-1.6235)^3 + 7 = 2.721$，而 $(-1.6496)^2 = 2.721$，确实在曲线上。

### ② 搬到有限域：除法变成乘逆元

在模 $p$ 的世界里，公式一字不改，只有一处要翻译：**“除以 $a$”变成“乘以 $a^{-1} \bmod p$”**（[[math-toolkit]] 的逆元）。因为 $p$ 是质数，除了 0 以外每个数都有逆元，公式永远能算下去。

> [!EXAMPLE] 在模 97 的曲线上算 $2G$ 和 $3G$
> 取 $G = (1, 28)$。先验证它在曲线上：$28^2 = 784 = 8 \times 97 + 8 \equiv 8$，$1^3 + 7 = 8$。✓
> **倍点 $2G$：**$\lambda = \dfrac{3 \times 1^2}{2 \times 28} = 3 \times 56^{-1}$。因为 $56 \times 26 = 1456 = 15 \times 97 + 1$，所以 $56^{-1} \equiv 26$，$\lambda \equiv 78$。
> $x_3 = 78^2 - 1 - 1 = 6082 \equiv 68$，$y_3 = 78 \times (1 - 68) - 28 = -5254 \equiv 81$。于是 $2G = (68, 81)$。
> **相加 $3G = G + 2G$：**$\lambda = \dfrac{81 - 28}{68 - 1} = 53 \times 67^{-1} \equiv 53 \times 42 \equiv 92$，$x_3 = 92^2 - 1 - 68 \equiv 53$，$y_3 = 92 \times (1 - 53) - 28 \equiv 38$。于是 $3G = (53, 38)$。

注意坐标是怎样“乱跳”的：$G$ 在左下角，$2G$ 在右上，$3G$ 又回到中间偏下（图 2）。实数曲线上相邻的倍数挨得很近，模 $p$ 以后这种连续性彻底消失了，这正是反推困难的直观来源。

### ③ 群：点、无穷远点、阶与生成元

带上这种加法，曲线上的点（连同 $O$）构成数学上的一个**群**：

- **封闭**：两点相加还是曲线上的点（或 $O$）；
- **单位元**：$P + O = P$；
- **逆元**：$-P = (x, -y)$，且 $P + (-P) = O$；
- **结合律**：$(P + Q) + R = P + (Q + R)$。结合律用几何很难看出来，但可以用代数验证。正是结合律保证了“先算 $4G$ 再加 $9G$”和“直接算 $13G$”结果一样。

曲线上的点数有多少？哈塞定理给出一个很紧的范围：

$$
\#E(\mathbb{F}_p) = p + 1 - t, \qquad |t| \le 2\sqrt{p}
$$

- $\#E(\mathbb{F}_p)$：模 $p$ 的曲线上的点数（包括 $O$）；
- $t$：一个“偏差”，大小不超过 $2\sqrt p$。

模 97 时：$79 = 97 + 1 - 19$，$t = 19$，而 $2\sqrt{97} \approx 19.7$，刚好在范围内。所以**点数总是和 $p$ 差不多大**。secp256k1 的 $p \approx 1.16 \times 10^{77}$，点数也约是 $1.16 \times 10^{77}$。

一个点 $G$ 反复相加，回到 $O$ 所需的次数叫它的**阶** $n$。当总点数本身是质数时（模 97 的 79，和 secp256k1 的 $n$ 都是），除 $O$ 以外的**每个点都能生成整个群**，没有“小圈子”可以让攻击者钻空子。这就是选曲线时要求阶为大质数、余因子 $h = 1$ 的原因。

> [!DEEP] 为什么模 97 的点三个三个地共用一个 $y$
> 在图 2 里，$y = 28$ 的点有三个：$x = 1, 35, 61$。原因是 $35^3 \equiv 1 \pmod{97}$，把 $x$ 乘以 $\beta = 35$ 不改变 $x^3$，所以 $(\beta x, y)$ 也在曲线上。这需要 $p \equiv 1 \pmod 3$，secp256k1 的 $p$ 也满足。这个“免费映射”（自同态）让合法用户的点乘法快了一截，也让攻击者的搜索快了一点点，不过只相当于约 1 比特，远不足以动摇安全性。

### ④ 标量乘法：倍点再相加

$Q = d \cdot G$ 的意思是“$G$ 加自己 $d$ 次”。真的加 $d$ 次是不可能的：$d$ 有 256 比特。技巧和 [[math-toolkit]] 里的“平方再相乘”一样，把 $d$ 写成二进制：

$$
d = \sum_{i} b_i\, 2^i \quad\Longrightarrow\quad d \cdot G = \sum_{i:\ b_i = 1} 2^i\, G
$$

- $b_i$：$d$ 的第 $i$ 个二进制位（0 或 1）；
- $2^i G$：把 $G$ 倍点 $i$ 次就能得到，不需要一个个加。

从最高位往下扫：每一位先**倍点**一次，如果这一位是 1，再**加一次** $G$。以 $13 = 1101_2$ 为例：

<figure>
<svg viewBox="0 0 680 150" role="img" aria-label="用倍点再相加计算 13G">
<defs><marker id="elliptic-curves-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="40" y="26" class="fx-t-sm">二进制位</text>
<text x="70" y="50" text-anchor="middle" class="fx-t-hl">1</text><text x="250" y="50" text-anchor="middle" class="fx-t-hl">1</text><text x="400" y="50" text-anchor="middle" class="fx-t-b">0</text><text x="550" y="50" text-anchor="middle" class="fx-t-hl">1</text>
<rect x="40" y="64" width="60" height="36" rx="8" class="fx-hl"/><text x="70" y="87" text-anchor="middle" class="fx-t-b">G</text>
<rect x="150" y="64" width="60" height="36" rx="8" class="fx-box"/><text x="180" y="87" text-anchor="middle" class="fx-t-b">2G</text>
<rect x="220" y="64" width="60" height="36" rx="8" class="fx-hl"/><text x="250" y="87" text-anchor="middle" class="fx-t-b">3G</text>
<rect x="370" y="64" width="60" height="36" rx="8" class="fx-box"/><text x="400" y="87" text-anchor="middle" class="fx-t-b">6G</text>
<rect x="480" y="64" width="60" height="36" rx="8" class="fx-box"/><text x="510" y="87" text-anchor="middle" class="fx-t-b">12G</text>
<rect x="560" y="64" width="80" height="36" rx="8" class="fx-ok"/><text x="600" y="87" text-anchor="middle" class="fx-t-b">13G</text>
<line x1="100" y1="82" x2="147" y2="82" class="fx-line" marker-end="url(#elliptic-curves-ah3)"/><text x="124" y="120" text-anchor="middle" class="fx-t-sm">×2</text>
<line x1="210" y1="82" x2="217" y2="82" class="fx-line" marker-end="url(#elliptic-curves-ah3)"/><text x="228" y="120" text-anchor="middle" class="fx-t-sm">+G</text>
<line x1="280" y1="82" x2="367" y2="82" class="fx-line" marker-end="url(#elliptic-curves-ah3)"/><text x="324" y="120" text-anchor="middle" class="fx-t-sm">×2</text>
<line x1="430" y1="82" x2="477" y2="82" class="fx-line" marker-end="url(#elliptic-curves-ah3)"/><text x="454" y="120" text-anchor="middle" class="fx-t-sm">×2</text>
<line x1="540" y1="82" x2="557" y2="82" class="fx-line" marker-end="url(#elliptic-curves-ah3)"/><text x="552" y="120" text-anchor="middle" class="fx-t-sm">+G</text>
<text x="340" y="144" text-anchor="middle" class="fx-t">3 次倍点 + 2 次相加 = 5 次运算，而不是 12 次相加</text>
</svg>
<figcaption>图 3 · 从最高位开始：每读一位先 ×2，遇到 1 再 +G。在模 97 的曲线上，$13G = (13, 19)$。运算次数只和 $d$ 的**位数**有关，和 $d$ 的大小无关。</figcaption>
</figure>

一个 $k$ 比特的私钥，需要 $k - 1$ 次倍点，再加上“二进制里 1 的个数减 1”次相加。256 比特的私钥大约是 255 次倍点加 127 次相加，几百次点运算，毫秒级完成。

> [!ALICE] Alice 的私钥变成公钥
> Alice 第一个收款地址的私钥（公开的教学钱包，切勿往里转真币）是一个 252 比特的数，以 `0f66560b9…` 开头，二进制里有 110 个 1。倍点再相加一共做了 251 次倍点和 109 次相加，得到的点压缩后是 `02945066885dffd5…15665e`。这 33 个字节就出现在 Alice 那笔交易的见证数据里，节点用它来验证签名（[[signatures]]）。下面的演示会把这 360 步逐行列出来。

::demo[elliptic-curves-scalar]

### ⑤ 为什么倒着走这么难：离散对数问题

“已知 $G$ 和 $Q = dG$，求 $d$”叫作**椭圆曲线离散对数问题**（ECDLP）。点没有除法，$Q/G$ 这个写法没有意义。已知最好的通用算法（小步大步法、Pollard ρ 法）都要约 $\sqrt{n}$ 步：

$$
\text{代价} \approx \sqrt{\frac{\pi n}{4}} \approx 2^{127.8} \quad (n \approx 1.16 \times 10^{77})
$$

- $n$：secp256k1 上 $G$ 的阶；
- $\sqrt{\pi n / 4}$：Pollard ρ 法的期望步数（利用 $P$ 与 $-P$ 的对称性后）；
- 结果约 $2^{128}$，所以说 secp256k1 提供“128 比特安全性”。

$2^{128}$ 步是什么概念？在 [[hashing]] 里我们算过：就算每一步只和算一次哈希一样便宜，全比特币网络也要约 120 亿年。而一次点运算比一次哈希贵得多。

这里有两点要诚实说明。第一，“困难”是经验结论，不是数学定理：没有人证明过不存在更快的经典算法，只是几十年来最聪明的人都没找到。第二，量子计算机上的 Shor 算法可以在多项式时间内解离散对数。

> [!FACT] 截至 2026 年 9 月
> 还没有已知的、能威胁密码学的量子计算机。公开的量子硬件上被破解的最大椭圆曲线密钥只有 15 比特，比特币用的是 256 比特。2026 年 3 月 Google Quantum AI 等的估计是：破解 secp256k1 约需 1,200–1,450 个逻辑量子比特，少于 50 万个物理量子比特，估计值在持续下降。详见 [[quantum]]。

### ⑥ secp256k1：比特币的具体曲线

比特币用的曲线叫 **secp256k1**，出自 SEC 2 标准。“sec”是标准组织的名字，“p”表示模一个质数，“256”是位数，“k”表示 Koblitz 型（系数有特殊结构），“1”是编号。参数如下：

| 参数 | 值 | 含义 |
|---|---|---|
| $p$ | $2^{256} - 2^{32} - 977$ | 坐标取值的质数模数 |
| $a, b$ | $0, 7$ | 曲线 $y^2 = x^3 + ax + b$ |
| $G$ | 压缩写法 `0279be667e…16f81798` | 公认的生成元（起点） |
| $n$ | `ffff…fffebaaedce6af48a03bbfd25e8cd0364141` | $G$ 的阶，约 $1.158 \times 10^{77}$，质数 |
| $h$ | 1 | 余因子：所有点都在 $G$ 生成的群里 |

为什么是它？中本聪没有留下解释。常见的解读是：它的参数简单、结构清楚（$a = 0$、$b = 7$，$p$ 接近 $2^{256}$），留给设计者暗藏后门的余地很小；它的特殊结构还让计算更快。后来比特币开发者专门写了高度优化、经过严格审查的 libsecp256k1 库，Bitcoin Core 用它做所有的曲线运算。

**公钥怎么写成字节？**点有 $x$、$y$ 两个 32 字节的坐标。未压缩格式是 `04` + $x$ + $y$，共 65 字节。但知道 $x$，$y^2$ 就确定了，$y$ 只剩正负两种可能（在模 $p$ 下表现为一奇一偶）。所以只存 $x$ 和一个标记就够了：$y$ 为偶数用 `02`，为奇数用 `03`，共 33 字节，这就是**压缩公钥**。还原 $y$ 时要开平方，因为 $p \equiv 3 \pmod 4$，有一个现成的公式：

$$
y \equiv \pm\,(x^3 + 7)^{\frac{p+1}{4}} \pmod{p}
$$

- $(x^3 + 7)^{(p+1)/4}$：模 $p$ 的一个平方根（当它存在时）；
- $\pm$：两个根一奇一偶，前缀 `02`/`03` 指明要哪一个。

Taproot 更进一步，只存 32 字节的 $x$，约定 $y$ 取偶数（BIP340 的 x-only 公钥，见 [[schnorr]]）。

> [!WARN] 别自己写椭圆曲线代码去保管真钱
> 本课和演示里的代码是为了看清原理。生产环境的实现还要防侧信道（运算时间或耗电泄露私钥的比特）、检查输入的点是否真的在曲线上（否则会遭遇“无效曲线攻击”），以及许多边界情况。真实钱包请使用 libsecp256k1 这类久经审查的库。

## @analogy
把曲线上的点想象成一个巨大圆形跑道上的 $n$ 个站点，站点的编号顺序被彻底打乱了。

你从公认的起点站 $G$ 出发，按一个秘密次数 $d$ 往前“跳站”，最后停在站点 $Q$，然后把 $Q$ 公布出去。你有一个秘密武器：**倍速跳**。从任意一站可以直接跳到“两倍远”的那一站，所以跳一亿亿亿站也只要几百下。旁观者只能看到你停在哪里。站点编号是乱的，看不出离起点多远，也没法倒着“减半跳”。想知道 $d$，只能从起点一站站数，或者用稍聪明的办法，但最少也要数约 $\sqrt{n}$ 站。跑道有 $10^{77}$ 个站点，这就是 $2^{128}$ 步。

比喻不准的地方在于：真实跑道上的站点有远近，旁观者能看出你“大概跑了多远”；而曲线上的点在模 $p$ 之后没有任何“距离感”，$2G$ 和 $3G$ 可能隔着半个平面。另外，跑道比喻看不出结合律的妙处：正因为 $(aG) + (bG) = (a + b)G$，下一课的签名才能在不暴露 $d$ 的情况下，让别人验证“签名者知道 $d$”。

## @misconceptions
- **“椭圆曲线是椭圆。”** —— 不是。名字来自数学史上的“椭圆积分”，曲线本身长得一点也不像椭圆。比特币的曲线在实数上是一条上下对称、向右无限延伸的线。
- **“公钥是把私钥加密后的结果，能解密回去。”** —— 公钥是一个点 $Q = dG$，没有任何“解密”操作。从 $Q$ 得到 $d$ 就是离散对数问题，约需 $2^{128}$ 步。
- **“点相加就是把坐标相加。”** —— 不是。$(1, 28) + (68, 81)$ 在模 97 下等于 $(53, 38)$，靠的是斜率 $\lambda$ 和 $x_3 = \lambda^2 - x_1 - x_2$ 那套公式。
- **“知道 $Q$ 和 $G$，用 $Q$ 除以 $G$ 就得到私钥。”** —— 点之间没有除法。能做的只有加法和倍点，“除法”正是那个没人会解的难题。
- **“电脑够快，总能把私钥一个个试出来。”** —— 最好的算法也要约 $2^{128}$ 步。全比特币网络的算力换算过来也要上百亿年，瓶颈是数学，不是硬件。
- **“压缩公钥和未压缩公钥是两把不同的钥匙。”** —— 它们是同一个点的两种写法，对应同一个私钥。只是早期地址对公钥字节做哈希，所以两种写法会得到两个不同的地址。

## @takeaways
- 曲线 $y^2 = x^3 + 7$ 上的点可以“相加”：画线、找第三个交点、翻折；倍点用切线；$P + (-P) = O$。
- 公式 $\lambda$、$x_3 = \lambda^2 - x_1 - x_2$、$y_3 = \lambda(x_1 - x_3) - y_1$ 在模 $p$ 下照用，除法变成乘逆元。
- 点和加法构成一个群；阶 $n$ 为质数时每个点都能生成整个群。模 97 的例子有 79 个点，secp256k1 约有 $1.16 \times 10^{77}$ 个。
- 公钥 $Q = d \cdot G$ 用倍点再相加，几百次运算就能算出；反推 $d$ 是离散对数问题，经典算法约需 $2^{128}$ 步。
- 公钥写成 33 字节的压缩格式（`02`/`03` + $x$）；Taproot 用 32 字节的 x-only 公钥。

## @quiz
1. 模 97 的曲线 $y^2 = x^3 + 7$ 一共有 79 个点（含 $O$），79 是质数。以 $(1, 28)$ 为 $G$，$1G, 2G, \dots, 79G$ 中有多少个不同的点？
   - [ ] 39 个
   - [ ] 78 个
   - [x] 79 个，恰好是全部的点
   - [ ] 取决于 $G$ 选哪个点
   > 群的阶是质数 79，除 $O$ 外任何点的阶都只能是 79，所以 $G$ 的倍数会不重复地走遍全部 79 个点，第 79 个是 $O$。换任何一个非 $O$ 的点当 $G$，结论都一样。
2. 用倍点再相加计算 $Q = d \cdot G$，$d$ 是 256 比特的随机数。大约需要多少次点运算？
   - [ ] 约 $2^{256}$ 次
   - [ ] 约 $2^{128}$ 次
   - [x] 约 380 次（约 255 次倍点加约 127 次相加）
   - [ ] 恰好 256 次相加
   > 运算次数只和位数有关：每一位一次倍点，每个 1 一次相加。随机的 256 比特数约有一半是 1，所以大约 255 + 127 次。$2^{128}$ 是**反方向**的代价。
3. 压缩公钥为什么只需要 $x$ 坐标再加 1 个字节？
   - [ ] 因为 $y$ 坐标总是 0
   - [x] 因为知道 $x$ 以后，$y$ 由曲线方程决定到只剩两种可能，前缀 `02`/`03` 指明是偶数那个还是奇数那个
   - [ ] 因为 $y$ 可以从私钥算出来
   - [ ] 因为比特币只用到 $x$，$y$ 被丢掉了
   > $y^2 = x^3 + 7$ 确定了 $y$ 的平方，$y$ 只剩一正一负（模 $p$ 下一奇一偶）两个解。前缀告诉你取哪个，节点用 $y = \pm(x^3+7)^{(p+1)/4}$ 还原它，完整的点照样用来验签。
4. 点 $P = (x, y)$ 与点 $(x, p - y)$ 相加，结果是什么？
   - [ ] $(2x, 0)$
   - [ ] $2P$
   - [x] 无穷远点 $O$
   - [ ] 两点之间的中点
   > $(x, p - y)$ 就是 $(x, -y) = -P$。连接两者的直线是竖直的，没有第三个交点，按定义 $P + (-P) = O$。$O$ 在这个群里扮演 0 的角色。
5. 已知 secp256k1 上的公钥 $Q$，用已知最好的经典算法反推私钥，大约需要多少步？
   - [ ] 约 $2^{32}$ 步，一台矿机几秒钟
   - [ ] 约 $2^{64}$ 步，一个大型机房一年
   - [x] 约 $2^{128}$ 步，全世界的算力也远远不够
   - [ ] 约 $2^{256}$ 步，必须把所有私钥试一遍
   > Pollard ρ 这类通用算法利用“生日效应”，把 $n \approx 2^{256}$ 开平方，约 $2^{128}$ 步。比 $2^{256}$ 快得多，但仍然遥不可及。
6. 在模 97 的曲线上算 $2G$ 时，斜率 $\lambda = 3/56$。这个“除以 56”在计算中是怎么做的？
   - [ ] 算出 0.0536 再四舍五入
   - [ ] 直接丢掉余数，取整数商
   - [x] 乘以 56 模 97 的逆元 26，因为 $56 \times 26 \equiv 1 \pmod{97}$
   - [ ] 模 97 下不能做除法，只能换一个点
   > 有限域里没有小数，“除以 $a$”就是“乘以 $a^{-1}$”。$\lambda = 3 \times 26 = 78$。97 是质数，所以 1 到 96 都有逆元，公式永远能算下去。

## @further
- [Andrea Corbellini：Elliptic Curve Cryptography, a gentle introduction](https://andrea.corbellini.name/2015/05/17/elliptic-curve-cryptography-a-gentle-introduction/) —— 四篇连载，从实数图像一路讲到有限域和离散对数，配图极好。
- [SEC 2：Recommended Elliptic Curve Domain Parameters](https://www.secg.org/sec2-v2.pdf) —— secp256k1 参数的原始出处。
- [Bitcoin Wiki：Secp256k1](https://en.bitcoin.it/wiki/Secp256k1) —— 比特币所用曲线的参数与背景。
- [learnmeabitcoin：Public Key](https://learnmeabitcoin.com/technical/cryptography/public-key/) —— 压缩与未压缩公钥的格式，配真实例子。
- [libsecp256k1](https://github.com/bitcoin-core/secp256k1) —— Bitcoin Core 使用的曲线运算库，注释里有大量实现细节。

## @next
现在你有一个秘密数 $d$ 和一个公开的点 $Q = dG$。但只“拥有”还不够：花币时，你得向全世界证明你知道 $d$，却一个比特都不能泄露给别人。下一课 [[signatures]] 用 ECDSA 给 Alice 那笔真实交易签名，再亲手演示：如果签名时用错了一个随机数，私钥会怎样被当场算出来。
