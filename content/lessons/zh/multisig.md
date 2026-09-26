---
id: multisig
prereqs: script, security, custody, timelocks, descriptors, psbt
demo: multisig
---

# 多签与托管设计：别把鸡蛋放进一把锁

## @hook
一把钥匙会以两种相反的方式出事：丢了，币就再也动不了；泄露了，币就被偷走。**多签**要求 $n$ 把独立钥匙里的任意 $m$ 把。一点二项分布的计算就能看出，2-of-3 能把**两种**风险同时压下去；一点常识则告诉你代价：前提是这些钥匙真正相互独立，而且每位共同签名人都能重建这把锁。

## @bridge
[[security]] 列出了威胁，[[custody]] 问了“钥匙该由谁拿”。[[script]] 介绍了 `OP_CHECKMULTISIG`，[[descriptors]] 用一行字写出了 2-of-3 钱包，[[psbt]] 给了签名者传递同一笔交易的方式。现在把它们合在一起，设计一套真正的托管方案。这一课以最牢固的形态打磨第 ① 把钥匙：所有权。所有权被分散到几把钥匙、几个地点、几个人手里；再配上 [[timelocks]]，所有权还能传给继承人。之后，[[schnorr]] 和 [[taproot]] 会让同样的思路更小巧、更隐秘。

## @intuition
### 一把钥匙，两种出事方式

设想 Alice 的储蓄只靠一颗种子保护。接下来十年里，可能发生两类完全不同的坏事：

- **丢失。**种子备份烧了、被当废纸扔了，或者 Alice 忘了放在哪。币还在链上，但再也没人能动它。
- **被盗。**有人拍下了种子，假钱包 App 把它钓走了，或者小偷翻到了它。币被转给了别人。

只有一把钥匙时，治好一种风险，另一种就加重。给种子多抄一份，丢失的可能变小了，可小偷也多了一个可以找的地方。假设十年里每份备份丢失的概率是 5%、被盗的概率是 2%（示意数字）：

| 方案 | 什么情况下丢币 | 什么情况下被盗 | 丢失 | 被盗 |
|---|---|---|---|---|
| 1 份种子 | 这份丢了 | 这份被偷 | 5% | 2% |
| 同一种子抄 2 份 | 两份都丢了 | **任何一份**被偷 | 0.25% | 3.96% |

这是一个跷跷板：备份把一头压下去，另一头就翘起来。

### m-of-n 打破跷跷板

现在给币换一把锁，要求 **3 把不同钥匙中的任意 2 把**。每一把都是由不同设备生成的、完整而独立的私钥。只有 2 把或更多钥匙丢了，币才丢；只有小偷拿到 2 把或更多，币才被盗。

<figure>
<svg viewBox="0 0 680 280" role="img" aria-label="Alice 按地理分散的 2-of-3 布局">
<defs><marker id="multisig-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="250" y="105" width="180" height="70" rx="12" class="fx-hl"/>
<text x="340" y="132" text-anchor="middle" class="fx-t-b">2-of-3 金库</text>
<text x="340" y="152" text-anchor="middle" class="fx-mono">bc1qfsdjavew…hyx7x</text>
<rect x="15" y="20" width="200" height="80" rx="12" class="fx-blue"/>
<text x="115" y="46" text-anchor="middle" class="fx-t-b">家里</text>
<text x="115" y="66" text-anchor="middle" class="fx-t-sm">硬件钱包，厂商 X</text>
<text x="115" y="86" text-anchor="middle" class="fx-t-sm">钥匙 1 · 指纹 0f8847fa</text>
<rect x="465" y="20" width="200" height="80" rx="12" class="fx-purple"/>
<text x="565" y="46" text-anchor="middle" class="fx-t-b">银行保险箱</text>
<text x="565" y="66" text-anchor="middle" class="fx-t-sm">硬件钱包，厂商 Y</text>
<text x="565" y="86" text-anchor="middle" class="fx-t-sm">钥匙 2 · 指纹 fccc06e7</text>
<rect x="240" y="200" width="200" height="70" rx="12" class="fx-teal"/>
<text x="340" y="226" text-anchor="middle" class="fx-t-b">哥哥家</text>
<text x="340" y="246" text-anchor="middle" class="fx-t-sm">钥匙 3 · 指纹 33c04ae3</text>
<line x1="215" y1="75" x2="262" y2="112" class="fx-line-ok" marker-end="url(#multisig-ah1)"/>
<line x1="465" y1="75" x2="418" y2="112" class="fx-line-ok" marker-end="url(#multisig-ah1)"/>
<line x1="340" y1="200" x2="340" y2="178" class="fx-line fx-dash" marker-end="url(#multisig-ah1)"/>
<text x="340" y="30" text-anchor="middle" class="fx-t-sm">每个地点另存一份描述符</text>
<text x="340" y="48" text-anchor="middle" class="fx-t-sm">（含三个 xpub，花不了钱）</text>
<text x="520" y="200" class="fx-t-sm">任意两处能花钱；</text>
<text x="520" y="216" class="fx-t-sm">任何单独一处都不能</text>
</svg>
<figcaption>图 1 · Alice 计划中的储蓄金库。任意两把钥匙签名即可；一场火、一次入室盗窃、一台设备坏掉，都扛得住。图中的指纹和地址是用课程教学种子真实算出的。</figcaption>
</figure>

同样是 5% 和 2%，2-of-3 丢币的概率是 0.725%，被盗的概率是 0.118%。**两个**数字都低于单签。代价是麻烦：每次付款都要两个地方的两台设备，整套方案里可能出错的零件也更多。

> [!THINK] Alice 买了三台硬件钱包组成 2-of-3，三台全放在自家公寓的保险柜里。Alice 比只用一台硬件钱包更安全吗？
> 先预测。
> ---
> 只对**相互独立**的故障更安全，比如一台设备坏了、一份种子备份字迹褪了。对真正会降临到家里的故障，比如火灾、水灾、撬开保险柜的小偷，三把钥匙会一起完蛋，数学又退回到单签（甚至更糟：一个保险柜里放着三样可以一次偷走的东西）。**独立性是设计的一部分，不是细节。**主演示里的“同一栋房子”开关会用数字说明这一点。

## @mechanics
### ① 失败的数学

假设 $n$ 把钥匙在某段时间里各自独立地以概率 $p$ 丢失，各自独立地以概率 $q$ 落入攻击者之手。剩下的钥匙不到 $m$ 把，也就是丢了超过 $n - m$ 把时，币就**丢了**；攻击者手里至少有 $m$ 把时，币就**被盗**了：

$$
P(\text{丢失}) = \sum_{k = n-m+1}^{n} \binom{n}{k} p^k (1-p)^{n-k}
\qquad
P(\text{被盗}) = \sum_{k=m}^{n} \binom{n}{k} q^k (1-q)^{n-k}
$$

- $n$：钥匙总数；$m$：花钱需要的钥匙数；
- $k$：丢了几把（左式）或被拿走几把（右式）；
- $\binom{n}{k}$：从 $n$ 把里挑出是哪 $k$ 把的方法数；
- $p$、$q$：这段时间里单把钥匙丢失、被拿走的概率。

> [!EXAMPLE] 2-of-3，p = 5%，q = 2%
> 丢币需要 3 把里丢 2 把或 3 把：$3p^2(1-p) + p^3 = 3 \times 0.0025 \times 0.95 + 0.000125 = 0.725\%$。被盗需要被拿走 2 把或 3 把：$3q^2(1-q) + q^3 = 3 \times 0.0004 \times 0.98 + 0.000008 = 0.118\%$。和单签的 5%、2% 相比，丢失风险降了约 7 倍，被盗风险降了约 17 倍。

| 方案 | 丢失概率，p = 5% | 被盗概率，q = 2% | 点评 |
|---|---|---|---|
| 1-of-1 | 5% | 2% | 单点故障，两头都是 |
| 1-of-2（种子抄两份） | 0.25% | 3.96% | 跷跷板：不容易丢，更容易被偷 |
| 2-of-2 | 9.75% | 0.04% | 没有容错：任何一把丢了，币就锁死 |
| 2-of-3 | 0.725% | 0.118% | 最常见的平衡点 |
| 3-of-5 | 0.116% | 0.0078% | 更强，但要管五把钥匙 |

对这些数字有两点提醒。第一，模型的核心是**独立性**。如果一次事件就能毁掉所有钥匙（全放在一栋房子里，这栋房子出事的概率为 $f$），那么

$$
P(\text{丢失}) = f + (1 - f) \times P_{\text{二项}}(\text{丢失})
$$

- $f$：共同灾难的概率；
- $P_{\text{二项}}$：上面那条独立故障公式。

取 $f = 2\%$，2-of-3 的丢失概率就从 0.725% 升到 $0.02 + 0.98 \times 0.00725 \approx 2.7\%$。第二，现实中的 $p$ 和 $q$ 不是自然常数。钥匙越多，流程越多，**操作失误**（弄丢描述符、从没试过恢复）往往才是最大的风险。主演示可以拖动 $p$、$q$、$m$、$n$、$f$，同时看所有方案的变化。

### ② 锁的内部：逐字节看一个真实的 2-of-3

Alice 的金库是一个 P2WSH 输出。它的见证脚本由三把钥匙按字节排序（BIP67，`sortedmulti`）后组成：

`OP_2 <钥匙 3> <钥匙 1> <钥匙 2> OP_3 OP_CHECKMULTISIG`

一共 $1 + 3 \times 34 + 1 + 1 = 105$ 字节（公式见 [[descriptors]]）。输出本身只存 `OP_0` 和这段脚本的 32 字节 SHA-256，变成 62 个字符的地址 `bc1qfsdjavew…hyx7x`。花费时，见证必须提供

`<>  <钥匙 3 的签名>  <钥匙 1 的签名>  <见证脚本>`

然后脚本开始执行。`OP_CHECKMULTISIG` 先弹出 $n = 3$ 和三把公钥，再弹出 $m = 2$ 和两个签名，然后**再多弹一个**。多出来的这一次弹栈是中本聪原始代码里的一个 bug。不硬分叉就去不掉，所以每笔多签花费都得喂它一个占位元素；BIP147（NULLDUMMY，2017 年随隔离见证激活）要求这个占位元素必须是空的。

<figure>
<svg viewBox="0 0 680 210" role="img" aria-label="OP_CHECKMULTISIG 沿公钥列表只向前匹配">
<defs><marker id="multisig-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="20" y="35" class="fx-t-b">签名</text>
<rect x="130" y="15" width="140" height="34" rx="8" class="fx-ok"/><text x="200" y="37" text-anchor="middle" class="fx-t">钥匙 3 的签名</text>
<rect x="290" y="15" width="140" height="34" rx="8" class="fx-ok"/><text x="360" y="37" text-anchor="middle" class="fx-t">钥匙 1 的签名</text>
<text x="20" y="150" class="fx-t-b">公钥（脚本顺序）</text>
<rect x="130" y="130" width="140" height="34" rx="8" class="fx-box"/><text x="200" y="152" text-anchor="middle" class="fx-t">钥匙 3</text>
<rect x="290" y="130" width="140" height="34" rx="8" class="fx-box"/><text x="360" y="152" text-anchor="middle" class="fx-t">钥匙 1</text>
<rect x="450" y="130" width="140" height="34" rx="8" class="fx-box2"/><text x="520" y="152" text-anchor="middle" class="fx-t">钥匙 2</text>
<line x1="200" y1="49" x2="200" y2="127" class="fx-line-ok" marker-end="url(#multisig-ah2)"/>
<line x1="360" y1="49" x2="360" y2="127" class="fx-line-ok" marker-end="url(#multisig-ah2)"/>
<text x="210" y="95" class="fx-t-ok">✓ 匹配</text>
<text x="370" y="95" class="fx-t-ok">✓ 匹配</text>
<text x="20" y="195" class="fx-t-sm">每个签名只和后面还没用过的公钥逐个比对，从左到右，绝不回头。</text>
<text x="450" y="95" class="fx-t-sm">两个签名对调 → 失败</text>
</svg>
<figcaption>图 2 · OP_CHECKMULTISIG 怎样匹配。它只沿公钥列表向前走，所以签名的顺序必须和对应公钥的顺序一致。这就是占位元素和排序规则存在的原因，也是演示里“颠倒顺序”开关会让一对有效签名失败的原因。</figcaption>
</figure>

::demo[multisig-script]

这一切有多重？对 m-of-n 的 P2WSH 花费，按常见的 72 字节签名（DER 加 1 字节 sighash 类型）算，见证大约是

$$
w \approx \underbrace{1}_{\text{元素个数}} + \underbrace{1}_{\text{占位}} + \underbrace{73\,m}_{\text{签名}} + \underbrace{1 + (3 + 34n)}_{\text{见证脚本}}\ \text{WU}
$$

- $73$：1 个长度字节加 72 字节签名（实际在 71–73 之间浮动）；
- $3 + 34n$：上面算过的见证脚本大小；再加 1 是它的长度字节。

> [!EXAMPLE] Alice 的金库
> $1 + 1 + 146 + 1 + 105 = 254$ WU 的见证；演示里真跑一遍得到 252 WU，因为有个签名恰好短了一个字节。再加上输入的 41 个非见证字节，每字节 4 WU（$164$ WU），这个输入约重 418 WU ≈ 104.5 vB；Alice 的单签输入只有 68 vB。按 5 聪/vB 算，每个多签输入约 520 聪，单签是 340 聪。

几个值得记住的上限：P2SH 多签最多 15 把钥匙，因为赎回脚本的一次压栈最多 520 字节（$15 \times 34 + 3 = 513$）；`OP_CHECKMULTISIG` 本身最多只接受 20 把钥匙，P2WSH 可以用到这个上限。

### ③ Taproot：看起来像单签的多签

P2WSH 花费时会亮出整套策略：每一把公钥和“3 选 2”的规则，永远留在链上。Taproot 提供了两种更好的形状（见 [[taproot]]）：

- **用 MuSig2 走密钥路径**（BIP327）。签名者把各自的公钥合成一把聚合公钥，经过两轮通信，产出**一个 64 字节的 Schnorr 签名**（见 [[schnorr]]）。链上看起来和普通单签付款一模一样，输入只要约 57.5 vB。缺点是：普通 MuSig2 是 $n$-of-$n$，而且签名需要多方交互。
- **脚本叶子。**像 `multi_a(2,K1,K2,K3)` 这样的门限规则编译成 `<K1> OP_CHECKSIG <K2> OP_CHECKSIGADD <K3> OP_CHECKSIGADD OP_2 OP_NUMEQUAL`。OP_CHECKSIGADD 是数有效签名的个数，不再沿列表往前走，所以既不需要占位元素，也没有顺序陷阱。花费时只暴露实际用到的那片叶子。

<figure>
<svg viewBox="0 0 680 220" role="img" aria-label="Taproot 2-of-3：外层是 MuSig2 密钥路径，内部是脚本叶子">
<defs><marker id="multisig-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="230" y="12" width="220" height="50" rx="10" class="fx-hl"/>
<text x="340" y="34" text-anchor="middle" class="fx-t-b">输出公钥 Q（bc1p…）</text>
<text x="340" y="52" text-anchor="middle" class="fx-t-sm">看起来和任何单签一样</text>
<rect x="20" y="100" width="230" height="56" rx="10" class="fx-ok"/>
<text x="135" y="124" text-anchor="middle" class="fx-t-b">密钥路径：MuSig2(1,2)</text>
<text x="135" y="144" text-anchor="middle" class="fx-t-sm">日常：家里 + 银行，1 个签名</text>
<rect x="300" y="100" width="170" height="56" rx="10" class="fx-box"/>
<text x="385" y="124" text-anchor="middle" class="fx-t">叶子：2-of-2 (1,3)</text>
<text x="385" y="144" text-anchor="middle" class="fx-t-sm">银行那把丢了时</text>
<rect x="490" y="100" width="170" height="56" rx="10" class="fx-box"/>
<text x="575" y="124" text-anchor="middle" class="fx-t">叶子：2-of-2 (2,3)</text>
<text x="575" y="144" text-anchor="middle" class="fx-t-sm">家里那把丢了时</text>
<line x1="300" y1="62" x2="170" y2="98" class="fx-line-ok" marker-end="url(#multisig-ah3)"/>
<line x1="360" y1="62" x2="385" y2="98" class="fx-line fx-dash" marker-end="url(#multisig-ah3)"/>
<line x1="400" y1="62" x2="560" y2="98" class="fx-line fx-dash" marker-end="url(#multisig-ah3)"/>
<text x="340" y="190" text-anchor="middle" class="fx-t-sm">常用情况什么都不暴露；备用情况只暴露用到的那一片叶子</text>
</svg>
<figcaption>图 3 · 在 Taproot 上布置 2-of-3 的一种方式：最常用的一对钥匙用 MuSig2 走密钥路径，其余组合藏在叶子里。描述符写成 tr(musig(…),{…})；各钱包对 musig() 的支持还在陆续到位。</figcaption>
</figure>

FROST 这类门限 Schnorr 方案可以让 m-of-n 也只用一个签名走密钥路径，目前仍在积极开发中；截至 2026 年 9 月，钱包支持应视为早期阶段。

| 形式 | 花费时暴露什么 | 典型输入大小 |
|---|---|---|
| P2SH 2-of-3（3…） | 全部公钥 + 策略 | ≈ 297 vB（传统脚本，没有见证折扣） |
| P2WSH 2-of-3（bc1q…，62 字符） | 全部公钥 + 策略 | ≈ 104.5 vB |
| Taproot 叶子 `multi_a` | 只有用到的那片叶子 | 介于两者之间 |
| Taproot MuSig2 密钥路径 | 什么都不暴露：看起来像单签 | ≈ 57.5 vB |

### ④ 设计 Alice 的储蓄方案

数学选出 $m$ 和 $n$，工程让假设成真。好的设计遵循几条规则：

1. **地点分开。**让任何一场火灾、水灾或盗窃都够不着其中两把钥匙。
2. **厂商分开。**用不同厂家的硬件钱包，这样一个固件漏洞或一次供应链攻击，造不出两个签名。
3. **人要分开，但要慎重。**把一把钥匙交给亲属或协作托管公司，能增加独立性、也有助于恢复；持有人不能单独动币，但可以拒绝配合。公司持钥还会带来开户和身份认证的要求。
4. **每把钥匙旁边都备份描述符。**没有第三个 xpub，两颗种子也重建不出脚本（见 [[descriptors]]）。描述符花不了钱，所以在每把钥匙旁放一份，代价只是隐私。
5. **在每台设备上注册描述符。**知道全部三个 xpub 的签名设备，能证明某个找零输出回到的是**同一个** 2-of-3。不知道的设备要么只能相信笔记本，要么只能把找零当成付款显示。恶意软件把找零引到一个它控制的仿冒多签地址，钻的正是这个空子。
6. **演练。**先收一小笔钱，用每一对钥匙各花一次，再从备份完整恢复一遍，然后才把真正的储蓄转进去。

> [!ALICE] Alice 的方案，以及它的继承分支
> 钥匙 1：家里一台厂商 X 的硬件钱包。钥匙 2：银行保险箱里一台厂商 Y 的硬件钱包。钥匙 3：刻在钢板上的种子，放在哥哥家。每个地点都有一份描述符。每次付款就是一个依次拜访两台设备的 PSBT（见 [[psbt]]），由合并者把两个签名合起来。至于继承，Alice 在考虑加上 `or(thresh(2,pk(1),pk(2),pk(3)),and(pk(H),older(26280)))`：如果这些币连续约 6 个月没有动过（$26{,}280 = 144 \times 182.5$ 块），继承人的钥匙 H 就能单独花。有了这条分支，Alice 每年必须刷新两次币。怎么取舍由 Alice 自己决定；以上都不构成投资建议。

### ⑤ 现状（2026 年 9 月）

- **Bitcoin Core** 通过描述符处理多签。旧的 `addmultisigaddress` RPC 在 30.0 随旧钱包一起被移除；现在的做法是一个只读的 `wsh(sortedmulti(…))` 钱包加上 PSBT。
- **协调软件**（能处理描述符和 PSBT 的桌面钱包）和多家厂商的硬件钱包，通过这两个标准互通。正因为如此，“厂商分开”才切实可行。
- **闪电网络通道**本质上是 2-of-2 多签输出；[[payment-channels]] 就建立在这一课之上。
- **Taproot 多签**已有工具支持，但较老的 P2WSH 和 P2SH 形式仍然被大量使用，读链时三种都会遇到。

## @analogy
多签就像一张**需要三位董事中任意两位签字的公司支票**。

没有哪位董事能单独把账户掏空，所以一位董事不老实、甚至被绑架，都不至于酿成大祸。一位董事去度假，哪怕辞职了，公司也不会被冻住，因为另外两位还能签。这条规则同时防住了盗窃和缺席，这是任何单一签名人都做不到的。

公司章程列明了三位董事和“两人签字”的规则，它就是**描述符**。章程要是烧了，银行就不认一张带着两个真签名的支票，因为它不知道这两位是董事。所以每位董事手里都要有一份章程。

这个比喻有三处不准。第一，这里没有银行经理：“银行”是一段检查数学的脚本，不能申诉，没有例外。第二，两位董事串通，币就归他们处置；门限说的是“你需要信任多少方”。第三，把三位董事关在同一间办公室，整套安排就会一起失灵。对人来说这显而易见；可把三台硬件钱包锁进同一个保险柜的人，却比比皆是。

## @misconceptions
- **“多签就是把一把私钥切成几块。”** —— 它用的是 $n$ 把完整、独立的钥匙，任何一个地方都不会握有全部花费能力。SLIP-39 这类秘密分享方案不一样：它们切分的是一颗种子，签名时必须在一台设备上重新拼起来。
- **“钥匙越多越安全。”** —— 2-of-2 防丢失的能力反而**不如**单签（本例中 9.75% 对 5%），而且每多一把钥匙，就多一套可能出错的流程。要按你面对的真实风险选 m 和 n。
- **“2-of-3 只要备份我自己的种子就行。”** —— 没有全部三把公钥和确切的模板，就算有两颗种子也重建不出脚本。每把钥匙旁都要备份描述符。
- **“多签一定又贵又显眼。”** —— P2WSH 多签会暴露策略，输入成本约是单签的 1.5 倍。用 MuSig2 的 Taproot 看起来就是单签，而且是最便宜的输入类型。
- **“三把钥匙放在我的保险柜里，就是 2-of-3。”** —— 纸面上是。可面对火灾、水灾或撬开保险柜的小偷，它就是一把钥匙。数学假设的是独立性。

## @takeaways
- 单签面对一个跷跷板：多做备份降低丢失风险，却抬高被盗风险。m-of-n 打破了它；2-of-3 把两种风险都压到远低于单签。
- $P(\text{丢失}) = \sum_{k>n-m} \binom{n}{k}p^k(1-p)^{n-k}$，$P(\text{被盗}) = \sum_{k \ge m} \binom{n}{k}q^k(1-q)^{n-k}$，只在钥匙相互独立地出事时成立。
- 在 P2WSH 里，`OP_CHECKMULTISIG` 要求签名按公钥顺序排列，外加一个空的占位元素（差一错误被共识保留下来，BIP147 规定它必须为空）。
- Taproot 能让多签看起来像单签（MuSig2 密钥路径），或者只暴露用到的那片叶子。
- 好的托管设计：地点、厂商、人都分开；每把钥匙旁备份描述符、每台设备上注册描述符；恢复流程事先演练过。

## @quiz
1. 一个 2-of-3 的每把钥匙各自独立地有 10% 的概率丢失。币丢失的概率是多少？
   - [ ] 约 1%
   - [x] 约 2.8%
   - [ ] 10%
   - [ ] 约 27%
   > 丢币需要丢 2 把或 3 把：$3 \times 0.1^2 \times 0.9 + 0.1^3 = 0.027 + 0.001 = 2.8\%$。27% 那个选项是“至少丢一把”的概率（$1 - 0.9^3$），而 2-of-3 扛得住丢一把。
2. 和一颗种子相比，哪种安排会降低丢失概率、却提高被盗概率？
   - [x] 同一颗种子抄两份，放在两个地方
   - [ ] 分放三处的 2-of-3 多签
   - [ ] 2-of-2 多签
   - [ ] 3-of-5 多签
   > 同一颗种子的两份拷贝就是 1-of-2：两份都丢才丢币，但小偷只要找到一份。取 p = 5%、q = 2%，丢失降到 0.25%，被盗升到 3.96%。
3. Alice 的 2-of-3 的两个有效签名，在见证里的顺序和对应公钥的顺序正好相反。会怎样？
   - [ ] 通过：OP_CHECKMULTISIG 会拿每个签名去试每把公钥
   - [x] 失败：OP_CHECKMULTISIG 只沿公钥列表向前走，第一个签名把第二个签名需要的公钥“用掉”了
   - [ ] 通过，但要等时间锁到期
   - [ ] 失败，因为只会检查第一把公钥的签名
   > 匹配从左到右进行，绝不回头。所以钱包会按公钥在脚本里的位置排列签名。
4. 为什么每个 P2WSH 多签见证都以一个空元素开头？
   - [ ] 它为硬件钱包标出签名从哪开始
   - [ ] 它用来支付脚本多出来的重量
   - [x] OP_CHECKMULTISIG 会比实际需要多弹出一个元素，这个 bug 为兼容而保留；BIP147 要求这个元素为空
   - [ ] 它代表缺席的第三个签名
   > 这个差一错误从第一个版本就有。修复它需要硬分叉，所以花费时都喂它一个占位元素；隔离见证激活以来，这个占位元素必须是空的。
5. Alice 的硬件钱包**没有**注册这份 2-of-3 描述符。这留下了什么风险？
   - [ ] 它们根本无法签名
   - [x] 它们无法证明找零输出回到的是同一个 2-of-3，恶意软件可以把找零引到一个它控制的仿冒多签
   - [ ] 它们会把私钥泄露给笔记本
   - [ ] 没有风险：注册只是为了隐私
   > 要认出多签的找零，设备必须用**全部**共同签名人的公钥重建输出。没有描述符，它只能相信笔记本，或者把找零当成外部付款显示，而用户往往会直接点确认。

## @further
- [Bitcoin Optech：多重签名](https://bitcoinops.org/en/topics/multisignature/) —— 历史、几种脚本形式和周报报道。
- [learnmeabitcoin：P2MS 与 OP_CHECKMULTISIG](https://learnmeabitcoin.com/technical/script/p2ms/) —— 裸多签脚本和差一错误，配图讲解。
- [BIP67：多签公钥的确定性排序](https://github.com/bitcoin/bips/blob/master/bip-0067.mediawiki) —— `sortedmulti` 为什么要给公钥排序。
- [BIP48：多签钱包的多脚本层级](https://github.com/bitcoin/bips/blob/master/bip-0048.mediawiki) —— `m/48'/0'/0'/2'` 这类路径。
- [BIP147：处理占位栈元素的可塑性](https://github.com/bitcoin/bips/blob/master/bip-0147.mediawiki) —— NULLDUMMY 规则。
- [BIP327：MuSig2](https://github.com/bitcoin/bips/blob/master/bip-0327.mediawiki) —— Taproot 密钥路径的公钥聚合与两轮签名。

## @next
隔离见证的见证折扣让多签便宜了许多，Taproot 让它隐秘了许多。可这两次升级都来之不易。下一阶段从决定比特币如何扩容的那场争斗开始：[[block-size-war]]，一场持续数年的区块大小之争，最终以 [[segwit]] 和一次链分裂收场。
