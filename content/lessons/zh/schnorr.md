---
id: schnorr
prereqs: elliptic-curves, signatures, segwit
demo: schnorr
---

# Schnorr 签名：可以相加的签名

## @hook
ECDSA 能用，但别扭：要算模逆元，有个“双胞胎”签名，几个签名也没法合成一个。Schnorr 签名的核心只有一行：$s = k + e \cdot d$。因为它是**线性**的，几个人的签名可以直接相加，合成一个看起来像单人签名的签名。这种可加性威力很大，用起来也得格外小心：恶意公钥和重复使用的 nonce 都能把它变成陷阱。

## @bridge
在 [[elliptic-curves]] 里我们学了点的加法和标量乘法，在 [[signatures]] 里拆过 ECDSA 的签名方程 $s = k^{-1}(z + r d)$。[[segwit]] 留下了一个空插槽：见证版本 1。2021 年，BIP340 定义的 Schnorr 签名随 Taproot 一起在区块 709,632 激活，填进了这个插槽。这一课打磨第 ① 把钥匙“所有权”：怎样更简洁、更私密地证明“这笔钱我有权花”，也包括“我们几个人一起有权花”。

## @intuition
### 一行公式的签名

Schnorr 签名的全部流程只有三步：

1. 签名者随机选一个秘密数 $k$（nonce），公布点 $R = k \cdot G$；
2. 把 $R$、公钥 $P$ 和消息 $m$ 一起哈希，得到“挑战”$e$；
3. 算出 $s = k + e \cdot d$，签名就是 $(R, s)$。

验证者只知道 $P$、$m$ 和 $(R, s)$，检查一个等式：

$$
s \cdot G = R + e \cdot P
$$

- $G$：椭圆曲线的生成点；$d$：私钥；$P = d \cdot G$：公钥；
- $k$：一次性秘密数；$R = k \cdot G$：它的公开版本；
- $e$：由 $R$、$P$、$m$ 哈希得到的挑战；$s$：签名的第二部分。

为什么成立？把 $s$ 展开：$s \cdot G = (k + e d) \cdot G = k \cdot G + e \cdot (d \cdot G) = R + e \cdot P$。“乘以 $G$”这个操作对加法是**线性**的，所以等式两边自动相等。只有知道 $d$ 的人才能算出合格的 $s$；$e$ 又依赖 $R$，签名者没法先看到挑战再挑一个方便的 $R$。

> [!EXAMPLE] 在一个玩具世界里算一遍
> 为了看清代数，换一个“离散对数很容易”的玩具群：整数模 97 的加法，$G = 5$（真实比特币里这一步是椭圆曲线运算，而且无法倒推）。
> 设私钥 $d = 13$，公钥 $P = 13 \times 5 \bmod 97 = 65$；nonce $k = 30$，$R = 30 \times 5 \bmod 97 = 53$；假装哈希给出 $e = 7$。
> 签名：$s = 30 + 7 \times 13 = 121 \equiv 24 \pmod{97}$。
> 验证：一方面 $s \cdot G = 24 \times 5 = 120 \equiv 23$；另一方面 $R + e \cdot P = 53 + 7 \times 65 = 508 \equiv 23$。两边相等，签名有效。

<figure>
<svg viewBox="0 0 700 250" role="img" aria-label="Schnorr 签名与验证的方程">
<defs><marker id="schnorr-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="160" y="24" text-anchor="middle" class="fx-t-b">签名者（知道 d 和 k）</text>
<text x="540" y="24" text-anchor="middle" class="fx-t-b">验证者（只知道 P、m、R、s）</text>
<rect x="30" y="40" width="260" height="40" rx="8" class="fx-box2"/><text x="160" y="65" text-anchor="middle" class="fx-t">选秘密 k，公布 R = k·G</text>
<rect x="30" y="95" width="260" height="40" rx="8" class="fx-blue"/><text x="160" y="120" text-anchor="middle" class="fx-t">e = H(R ‖ P ‖ m)</text>
<rect x="30" y="150" width="260" height="40" rx="8" class="fx-hl"/><text x="160" y="175" text-anchor="middle" class="fx-t-b">s = k + e·d</text>
<rect x="410" y="95" width="260" height="40" rx="8" class="fx-blue"/><text x="540" y="120" text-anchor="middle" class="fx-t">重新算 e = H(R ‖ P ‖ m)</text>
<rect x="410" y="150" width="260" height="40" rx="8" class="fx-ok"/><text x="540" y="175" text-anchor="middle" class="fx-t-b">s·G =? R + e·P</text>
<line x1="290" y1="170" x2="407" y2="170" class="fx-line-hl" marker-end="url(#schnorr-ah1)"/>
<text x="348" y="160" text-anchor="middle" class="fx-t-sm">两边乘以 G</text>
<line x1="290" y1="60" x2="407" y2="112" class="fx-line fx-dash" marker-end="url(#schnorr-ah1)"/>
<text x="350" y="222" text-anchor="middle" class="fx-t-sm">(k + e·d)·G = k·G + e·(d·G) = R + e·P　——线性让等式自动成立</text>
</svg>
<figcaption>图 1 · 签名方程的每一项乘以 $G$，就变成验证方程里对应的一项：$k \to R$，$d \to P$。秘密只出现在签名者那一栏，验证者那一栏只有它们公开的影子。</figcaption>
</figure>

### 签名可以相加

线性带来一个 ECDSA 没有的能力。Alice 和 Bob 各自有私钥 $d_A$、$d_B$，把公钥加起来 $P = P_A + P_B$，nonce 的点也加起来 $R = R_A + R_B$，用同一个挑战 $e$ 各算一份部分签名，再相加：

$$
s = s_A + s_B = (k_A + e\,d_A) + (k_B + e\,d_B) \;\Rightarrow\; s \cdot G = R + e \cdot P
$$

- $s_A, s_B$：两人各自的部分签名；
- $P, R$：两人公钥之和、nonce 点之和；
- $e$：由合并后的 $R$、$P$ 和 $m$ 算出，两人共用。

> [!EXAMPLE] 玩具世界里的两人合签
> 接着用模 97、$G = 5$。Alice：$d_A = 13$，$P_A = 65$，$k_A = 30$，$R_A = 53$。Bob：$d_B = 20$，$P_B = 100 \bmod 97 = 3$，$k_B = 11$，$R_B = 55$。
> 合并：$P = 65 + 3 = 68$，$R = 53 + 55 = 108 \equiv 11$，假装 $e = 7$。
> 部分签名：$s_A = 30 + 7 \times 13 \equiv 24$，$s_B = 11 + 7 \times 20 = 151 \equiv 54$，合起来 $s = 78$。
> 验证：$78 \times 5 = 390 \equiv 2$；$11 + 7 \times 68 = 487 \equiv 2$。一个普通的验证等式，验证者完全看不出背后有两个人。

在链上，这就是一把 32 字节的公钥加一个 64 字节的签名，和单人付款一模一样：**更省空间，也更隐私**。可惜“直接相加”有个致命漏洞，后面第 ④ 节会让 Mallory 亲手演示，再看 MuSig 怎样修补。

> [!THINK] 链上出现一个 64 字节的 Schnorr 签名。你能看出是几个人签的吗？
> 想想验证者手里有哪些信息。
> ---
> 看不出来。验证者只有一把公钥、一个 $R$、一个 $s$。一个人签、三个人用 MuSig2 合签，得到的东西格式完全相同。这正是 Taproot 的隐私基础：合作场景下，多签钱包、闪电通道和普通单签钱包在链上无法区分。

## @mechanics
### ① BIP340 的精确定义

比特币用的 Schnorr 签名由 BIP340 规定，曲线仍是 secp256k1（[[elliptic-curves]]），但有几个精心设计的细节。

**x-only 公钥。**公钥只写 32 字节的 $x$ 坐标，约定对应的点取 $y$ 为偶数的那一个。如果私钥 $d$ 算出的点 $y$ 是奇数，签名时就改用 $n - d$，它对应的点正好是同一个 $x$、偶数 $y$。每把公钥因此省 1 个字节。nonce 点 $R$ 也按同样的方式处理。

**带标签的哈希。**所有哈希都写成 $\Hash_{\text{tag}}(x) = \SHA(\SHA(\text{tag}) \,\|\, \SHA(\text{tag}) \,\|\, x)$。不同用途用不同标签（`BIP0340/challenge`、`BIP0340/nonce`、`TapTweak`……），同一段数据在一个场合的哈希值，不可能被挪到另一个场合冒充（[[hashing]]）。

**签名：**

$$
e = \Hash_{\text{BIP0340/challenge}}(R_x \,\|\, P_x \,\|\, m) \bmod n, \qquad s = k + e \cdot d \bmod n
$$

- $R_x, P_x$：$R$ 和 $P$ 的 32 字节 $x$ 坐标；
- $m$：32 字节的消息，在比特币里就是 BIP341 定义的签名哈希；
- 签名 = $R_x \,\|\, s$，固定 **64 字节**。

**验证：**从 $P_x$ 恢复偶数 $y$ 的点 $P$，重新算 $e$，计算 $R' = s \cdot G - e \cdot P$，要求 $R'$ 不是无穷远点、$y$ 为偶数、且 $x(R') = R_x$。

挑战 $e$ 里放进了公钥 $P$（称为“公钥前缀”）。如果不放，攻击者可以把某人对 $P$ 的签名改造成对“$P$ 加一个已知偏移”的签名，而 Taproot 恰恰要对公钥做偏移，所以这一步必不可少。

**nonce 怎样生成。**BIP340 的 $k$ 由私钥、消息和 32 字节随机辅助数据一起哈希得到：随机数发生器坏了，$k$ 仍然因消息不同而不同；侧信道泄露也更难利用。为什么这么讲究？因为 Schnorr 是线性的，同一个 $k$ 用两次，私钥直接暴露：

$$
s_1 - s_2 = (e_1 - e_2)\, d \;\Rightarrow\; d = \frac{s_1 - s_2}{e_1 - e_2} \bmod n
$$

- $s_1, s_2$：用同一个 $k$ 对两条不同消息的签名；$e_1, e_2$：对应的挑战。

两个签名里的 $R$ 相同，任何人一眼就能认出来，然后用上面的除法算出私钥。主演示里有“nonce 用两次”按钮，会在真实曲线上把私钥算回来。

> [!EXAMPLE] BIP340 官方测试向量 #1
> 私钥 `B7E15162…5190CFEF`，消息 `243F6A88…EC4E6C89`，辅助随机数 `00…01`。按上面的步骤算出的签名是 `6896BD60…339E4B0A`，与 BIP340 文本逐字节一致。后面“动手玩一玩”里的演示会一步步显示 $P$、$k$、$R$、$e$、$s$，并用验证等式两边的点做对照。

### ② 和 ECDSA 比一比

| | ECDSA | Schnorr（BIP340） |
|---|---|---|
| 签名方程 | $s = k^{-1}(z + r d)$，需要模逆元 | $s = k + e d$，只有乘法和加法 |
| 大小 | DER 编码 70–72 字节，加 1 字节签名类型 | 固定 64 字节（非默认签名类型时加 1 字节） |
| 公钥 | 33 字节压缩公钥 | 32 字节 x-only |
| 可延展性 | $(r, n-s)$ 也有效，要靠 low-S 政策 | 签名唯一，第三方无法改写 |
| 安全证明 | 需要更强、更理想化的假设 | 在随机预言模型下可归约到离散对数问题 |
| 线性 | 无 | 有：可聚合、可做适配器签名 |
| 批量验证 | 基本不行 | 可以 |

既然 Schnorr 这么好，中本聪为什么用 ECDSA？Schnorr 在 1989 年提出，随后申请了专利，专利到 2008 年前后才过期；当时没有针对 secp256k1 的 Schnorr 标准，而 ECDSA 已经标准化，现成的密码学库（比如 OpenSSL）都支持。**两者用同一条曲线，私钥的安全强度相同，都约为 128 比特**，Schnorr 的优势在于结构，不在于“更难破解”。

> [!ALICE] Alice 的一个输入能省多少
> Alice 的每个 P2WPKH 输入，见证里是约 72 字节的 ECDSA 签名加 33 字节公钥。如果 Alice 用 Taproot 地址，走密钥路径时见证只有一个 64 字节签名，公钥早已写在输出里。按手续费的算法，一个输入从约 68 vB 降到约 57.5 vB（[[fees]]），同样 5 聪/vB，每个输入省约 50 聪。

### ③ 批量验证

一个区块里有成千上万个签名。Schnorr 的线性允许把 $u$ 个验证等式合成一个来检查：

$$
\Big(\sum_{i=1}^{u} a_i\, s_i\Big) \cdot G = \sum_{i=1}^{u} a_i \cdot R_i + \sum_{i=1}^{u} (a_i\, e_i) \cdot P_i
$$

- $s_i, R_i, P_i, e_i$：第 $i$ 个签名的各个部分；
- $a_i$：验证者自己随机选的系数（$a_1 = 1$），签名者事先不知道。

为什么要随机系数？如果直接相加，攻击者可以让一个签名的 $s$ 多出 $\delta$、另一个少 $\delta$，两个无效签名的误差正好抵消。有了随机的 $a_i$，这种抵消只能靠运气，成功概率可以忽略。等式后半部分是一个“多标量乘法”，可以用专门的算法一次算完，比逐个验证明显更快，批越大越省。如果整批失败，就退回逐个验证，找出坏签名。BIP340 的设计允许批量验证；节点软件是否以及何时采用，是实现层面的选择。

### ④ 密钥聚合：恶意密钥攻击与 MuSig

直觉部分的“公钥直接相加”有一个致命漏洞：**谁最后公布公钥，谁就能作弊。**

Alice 先公布 $P_A$。Mallory 看到后，随便选一个自己知道私钥的 $x$，公布

$$
P_M = x \cdot G - P_A \;\Rightarrow\; P_A + P_M = x \cdot G
$$

- $P_M$：Mallory 声称的“自己的公钥”，其实 Mallory 并不知道它的私钥；
- $x$：Mallory 真正掌握的秘密。

“两人共管”的聚合公钥变成了 $x \cdot G$，Mallory 一个人就能签名，Alice 从头到尾没参与。这叫**恶意密钥攻击**（rogue-key attack）。

**MuSig 的修补：**给每把公钥乘一个系数，系数由**全部公钥的列表**决定：

$$
L = \Hash(P_1 \,\|\, P_2 \,\|\, \cdots \,\|\, P_u), \qquad a_i = \Hash(L \,\|\, P_i), \qquad P = \sum_{i=1}^{u} a_i \cdot P_i
$$

- $L$：所有参与者公钥列表的哈希；
- $a_i$：第 $i$ 把公钥的系数；每个签名者的部分签名变成 $s_i = k_i + e\, a_i\, d_i$。

Mallory 每换一次 $P_M$，$L$ 和 $a_M$ 就跟着变，所以再也凑不出一个能“抵消”$P_A$ 的公钥。下面的演示用真实的 secp256k1 和 BIP340 验证器把三种情形各跑一遍：直接相加能合签、恶意密钥能独签、加了系数后恶意密钥失效。

::demo[schnorr-aggregate]

> [!WARN] 演示是教学版：为什么真实的 MuSig2 要两个 nonce
> 演示里每人只用一个 nonce，一次只开一个签名会话。现实中，如果攻击者能同时和你开大量并发会话，并且在看到你的 nonce 之后再选自己的，就可能利用一种“广义生日问题”算法伪造签名。最初的 MuSig 用“先承诺 nonce”多加一轮通信来防范；MuSig2（BIP327，Nick、Ruffing、Seurin 提出）改为每人提供两个 nonce 点 $R_{i,1}, R_{i,2}$，最终的 $R = R_1 + b \cdot R_2$，其中 $b$ 是对全部 nonce、聚合公钥和消息的哈希，于是只需两轮通信，第一轮还能提前做好。另外，多方签名里**不能**像单人签名那样确定性地生成 nonce：对方可以换掉自己的 nonce，让你用同一个 $k$ 回答两个不同的挑战，你的私钥就漏了。

MuSig2 产出的是一个完全普通的 BIP340 签名，验证者不需要知道它的存在，也**不需要任何共识改动**。它适合 $n$-of-$n$：所有人都要在线签名。多签钱包的日常花费、闪电通道的合作关闭都是这种场景（[[multisig]]）。

### ⑤ 门限签名、适配器签名与前沿

**FROST 门限签名。**$n$-of-$n$ 要求所有人到场。如果想要“5 人中任意 3 人”，又想让链上只有一个签名，就要用门限方案。FROST（Komlo 与 Goldberg，2020 年提出）让参与者先生成秘密分片，任意 $t$ 个人就能合作产出一个普通的 BIP340 签名。它同样不需要共识改动；截至 2026 年 9 月，已有产品在使用 FROST，例如二层项目 Spark。它的代价是设置和分片管理更复杂，在比特币里的标准化工作仍在进行。另一条路是 Taproot 的脚本树：把不同的 3 人组合放进叶子，用 `OP_CHECKSIGADD` 逐个验签（[[taproot]]）。

**适配器签名。**线性还能把“签名”和“秘密”绑在一起。设 $T = t \cdot G$ 是一个公开点，$t$ 是某个秘密。签名者先给出一个“预签名”$s' = s - t$，任何人都能验证 $s' \cdot G = R + e \cdot P - T$，但它本身不是有效签名。等到真正的签名 $s$ 公布上链，看到它的人立刻得到

$$
t = s - s'
$$

- $s'$：预签名（适配器签名），离线交换；
- $s$：最终公开的有效签名；$t$：因此被揭示的秘密。

这就是“无脚本脚本”（scriptless scripts）：原子交换、闪电网络里用点代替哈希的 PTLC、谨慎日志合约（DLC）都可以靠它实现，而链上看起来只是一个普通签名。PTLC 是闪电网络长期规划中的升级方向，用来取代基于哈希的 HTLC，提升隐私（[[lightning]]）。

**跨输入签名聚合**（一笔交易的所有输入只放一个签名）仍停留在研究和提案阶段，不在 Taproot 里。

## @analogy
Schnorr 签名像一个**合唱团**。

每个歌手（签名者）按照乐谱（消息和挑战）唱出自己的声部，声音在空气中直接叠加。听众（验证者）只听到一个和谐的和弦，就能判断“这是合格的演唱”，却分不出台上有几个人。一个人独唱，和三个人用 MuSig2 合唱，在听众耳朵里是同一种声音。

可是叠加也有漏洞。如果有个捣乱的歌手等所有人唱完、听清了别人的声音，再故意唱一个“反相”的音，就能把别人的声音抵消掉，让整个和弦只剩下捣乱者自己想要的声音。这就是恶意密钥攻击。MuSig 的办法相当于指挥给每位歌手的音量乘上一个系数，这个系数取决于全体歌手的名单，捣乱者事先算不出，就没法精确反相。

这个比喻有两处不准。第一，数学上的叠加是精确的，没有“听起来差不多”：差一个比特，验证就失败。第二，合唱里的 nonce 没有对应物：歌手重复唱同一段并不会泄露什么，而签名者重复使用 nonce 会直接交出私钥。

## @misconceptions
- **“Schnorr 比 ECDSA 更难破解。”** —— 两者用同一条曲线，私钥安全强度都约为 128 比特。Schnorr 的优势是更干净的安全证明、线性、固定大小和不可延展，不是“加密更强”。
- **“有了 Schnorr，多签自动变成一个签名。”** —— 需要参与者运行 MuSig2 或 FROST 这样的交互协议。如果改用 Taproot 脚本里的 `OP_CHECKSIGADD`，链上依然会出现多个签名。
- **“把公钥直接相加就能安全聚合。”** —— 会遭遇恶意密钥攻击：最后公布公钥的人可以让聚合公钥变成自己独享的钥匙。必须使用依赖全体公钥的系数（MuSig）或要求证明拥有私钥。
- **“所有比特币地址都能用 Schnorr 签名。”** —— 只有 Taproot（SegWit 版本 1，`bc1p…`）输出使用 BIP340；传统输出和 SegWit v0 输出仍然使用 ECDSA。
- **“批量验证会让坏签名混进来。”** —— 随机系数让误差无法互相抵消；整批验证失败时，节点逐个检查找出坏签名。批量验证只改变速度，不改变结果。
- **“Schnorr 是 2021 年的新发明。”** —— Schnorr 签名在 1989 年就已提出，因为专利和缺少标准，比特币最初选了 ECDSA；2021 年激活的是 BIP340 这个针对比特币的具体规范。

## @takeaways
- Schnorr 签名：$s = k + e d$，验证 $s \cdot G = R + e \cdot P$；因为乘以 $G$ 是线性的，等式自动成立。
- BIP340 细节：32 字节 x-only 公钥、带标签的哈希、挑战里包含公钥、固定 64 字节签名、nonce 由私钥、消息和随机数共同导出。
- 同一个 nonce 用两次，私钥 $d = (s_1 - s_2)/(e_1 - e_2)$ 直接暴露。
- 线性使签名可以聚合，但直接相加公钥会遭遇恶意密钥攻击；MuSig 用依赖全体公钥的系数修补，MuSig2（BIP327）用两个 nonce 保证并发安全。
- 聚合签名在链上和单人签名无法区分，这是 Taproot 隐私与效率的基础；FROST 和适配器签名把这种线性用到了门限签名和无脚本合约上。

## @quiz
1. BIP340 验证者用下面哪个等式检查签名 $(R, s)$？
   - [ ] $s = k + e \cdot d$
   - [x] $s \cdot G = R + e \cdot P$
   - [ ] $x\big(s^{-1}(zG + rP)\big) = r$
   - [ ] $R = s \cdot P + e \cdot G$
   > 验证者不知道 $k$ 和 $d$，只能用公开的 $R$、$P$ 检查 $s \cdot G = R + e \cdot P$。第一个是签名者的算法，第三个是 ECDSA 的验证方式。
2. 同一把私钥对两条不同消息的 Schnorr 签名里出现了相同的 $R$。旁观者能做什么？
   - [ ] 什么也做不了，签名都有效
   - [ ] 只能判断两条消息来自同一个人
   - [x] 用 $d = (s_1 - s_2)/(e_1 - e_2)$ 算出私钥
   - [ ] 能把其中一个签名改成对第三条消息的签名，但拿不到私钥
   > 相同的 $R$ 说明 $k$ 被重复使用。两式相减消掉 $k$，剩下 $s_1 - s_2 = (e_1 - e_2)d$，除一下就得到私钥。两个签名单独看确实都有效，这正是它危险的地方。
3. Alice 先公布公钥 $P_A$，Mallory 随后公布 $P_M = x \cdot G - P_A$，两人用 $P_A + P_M$ 作为“共管”公钥。结果是什么？
   - [ ] 聚合公钥无效，任何人都花不掉
   - [ ] 必须两人都签名才能花
   - [x] Mallory 用自己的 $x$ 一个人就能签名
   - [ ] Alice 一个人就能签名
   > $P_A + P_M = x \cdot G$，这把聚合公钥的私钥就是 Mallory 的 $x$。修补办法是给每把公钥乘上依赖全体公钥的系数 $a_i = \Hash(L \,\|\, P_i)$。
4. 链上的一个 Taproot 密钥路径花费，其实是 3 个人用 MuSig2 合签的。观察者能看出什么？
   - [ ] 能从签名长度看出签名人数
   - [ ] 能从公钥的前缀看出这是聚合公钥
   - [x] 看不出任何区别，它和单人签名一样是 32 字节公钥加 64 字节签名
   - [ ] 能看出是多签，但看不出是几个人
   > MuSig2 的输出是标准的 BIP340 公钥和签名，格式与单人签名完全相同。这正是 Schnorr 带给 Taproot 的隐私。
5. 批量验证时，为什么要给每个签名乘一个随机系数 $a_i$？
   - [ ] 为了让计算更快
   - [x] 否则两个无效签名的误差可能恰好互相抵消，让整批“通过”
   - [ ] 为了隐藏签名者的身份
   - [ ] 因为 BIP340 签名本身不含 $e$
   > 如果直接相加，攻击者可以让一个 $s$ 多 $\delta$、另一个少 $\delta$。随机系数由验证者选定，攻击者事先不知道，这种抵消几乎不可能成功。
6. 下面哪类输出的花费会使用 BIP340 Schnorr 签名？
   - [ ] 所有 SegWit 输出
   - [ ] P2PKH（`1…`）输出
   - [x] Taproot（SegWit 版本 1，`bc1p…`）输出
   - [ ] P2WPKH（`bc1q…`）输出
   > BIP340 只在 Taproot（见证版本 1）里启用。SegWit v0 的 P2WPKH、P2WSH 和传统输出仍然使用 ECDSA。

## @further
- [BIP340：secp256k1 上的 Schnorr 签名](https://github.com/bitcoin/bips/blob/master/bip-0340.mediawiki) —— 规范、设计理由（x-only、公钥前缀、nonce 生成）和测试向量。
- [BIP327：MuSig2](https://github.com/bitcoin/bips/blob/master/bip-0327.mediawiki) —— 可直接实现的两轮多签协议，附大量安全注意事项。
- [MuSig 论文（Maxwell、Poelstra、Seurin、Wuille）](https://eprint.iacr.org/2018/068) —— 恶意密钥攻击与带系数聚合的原始论文。
- [MuSig2 论文（Nick、Ruffing、Seurin）](https://eprint.iacr.org/2020/1261) —— 为什么两个 nonce 就够了。
- [FROST 论文（Komlo、Goldberg）](https://eprint.iacr.org/2020/852) —— 两轮的 Schnorr 门限签名。
- [Bitcoin Optech：Schnorr 签名专题](https://bitcoinops.org/en/topics/schnorr-signatures/) —— 从提案到激活的相关讨论索引。

## @next
Schnorr 让“很多人”可以看起来像“一个人”。可现实中的钱包还需要备用方案：一方失联怎么办？几年后要继承怎么办？下一课 [[taproot]] 把这些备用条件藏进一棵默克尔树，再揉进一把普通公钥：平时像单签一样花，出事时才亮出那一条需要的规则。
