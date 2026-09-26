---
id: taproot
prereqs: merkle-trees, script, address-types, schnorr
demo: taproot
---

# Taproot：一把钥匙，背后藏一棵脚本树

## @hook
一个 Taproot 输出在链上只是一把 32 字节的公钥。可这把公钥背后，可以藏着一整棵“备用规则树”：大家配合时，用一个签名就能花掉，没人知道树的存在；出了意外，也只需亮出用到的那一条规则，其余的永远保密。这是比特币最近一次软分叉（2021 年）带来的核心设计。

## @bridge
[[schnorr]] 让很多人的签名看起来像一个人；[[merkle-trees]] 让你只出示一条路径就能证明“某片叶子在树里”；[[script]] 让每个输出都是一把可编程的锁；[[address-types]] 里见过以 `bc1p` 开头的地址。Taproot（BIP341、BIP342）把这四样东西拼在一起。它打磨第 ① 把钥匙“所有权”：怎样更私密、更省空间地表达复杂的花费条件；它也是第 ③ 把钥匙“规则”的最新一次升级：截至 2026 年 9 月，它仍是最后一次激活的软分叉。

## @intuition
### 一张共同存款的“正门”与“后门”

设想 Alice 和 Bob 合伙开店，共同存了一笔钱。他们想要这样的规则：

- **平时**：两人都同意，就能花；
- **Bob 失联**：等满约一年，Alice 一个人也能取出；
- **意外**：Alice 和 Bob 都出事，他们信任的 Dave 在约 450 天后可以取回。

在 Taproot 之前，这些条件要写进一个大脚本（P2WSH），每次花费都得把**整个脚本**亮出来：所有人都会看到“这是一个两人共管、带时间锁备用方案的账户”，哪怕这次只是两人正常签字。

Taproot 把规则分成两类：

1. **正门（密钥路径）**：把 Alice 和 Bob 的公钥用 MuSig2 聚合成一把“内部公钥”$P$（[[schnorr]]）。两人配合时，只出一个 64 字节签名。
2. **后门（脚本路径）**：每条备用规则写成一个小脚本，作为一片叶子放进默克尔树。树根被“揉进”内部公钥，得到最终写进输出的公钥 $Q$。

<figure>
<svg viewBox="0 0 700 300" role="img" aria-label="Taproot 输出的结构">
<defs><marker id="taproot-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="250" y="14" width="200" height="44" rx="10" class="fx-hl"/><text x="350" y="34" text-anchor="middle" class="fx-t-b">输出公钥 Q = P + t·G</text><text x="350" y="50" text-anchor="middle" class="fx-t-sm">链上只有这 32 字节</text>
<rect x="60" y="100" width="190" height="44" rx="10" class="fx-blue"/><text x="155" y="120" text-anchor="middle" class="fx-t-b">内部公钥 P</text><text x="155" y="136" text-anchor="middle" class="fx-t-sm">Alice + Bob（MuSig2）</text>
<rect x="450" y="100" width="190" height="44" rx="10" class="fx-box2"/><text x="545" y="120" text-anchor="middle" class="fx-t-b">默克尔根 m</text><text x="545" y="136" text-anchor="middle" class="fx-t-sm">t = H(P ‖ m)</text>
<line x1="170" y1="100" x2="290" y2="60" class="fx-line-blue" marker-end="url(#taproot-ah1)"/>
<line x1="530" y1="100" x2="410" y2="60" class="fx-line" marker-end="url(#taproot-ah1)"/>
<rect x="400" y="180" width="120" height="36" rx="8" class="fx-box"/><text x="460" y="203" text-anchor="middle" class="fx-t-sm">分支</text>
<line x1="460" y1="180" x2="530" y2="146" class="fx-line"/><line x1="610" y1="230" x2="560" y2="146" class="fx-line"/>
<rect x="330" y="244" width="120" height="44" rx="8" class="fx-ok"/><text x="390" y="263" text-anchor="middle" class="fx-t-sm">叶子 1</text><text x="390" y="279" text-anchor="middle" class="fx-t-sm">约 1 年后 Alice 独签</text>
<rect x="470" y="244" width="120" height="44" rx="8" class="fx-ok"/><text x="530" y="263" text-anchor="middle" class="fx-t-sm">叶子 2</text><text x="530" y="279" text-anchor="middle" class="fx-t-sm">Alice + Bob 脚本签</text>
<rect x="560" y="186" width="120" height="44" rx="8" class="fx-ok"/><text x="620" y="205" text-anchor="middle" class="fx-t-sm">叶子 3</text><text x="620" y="221" text-anchor="middle" class="fx-t-sm">约 450 天后 Dave</text>
<line x1="390" y1="244" x2="440" y2="216" class="fx-line"/><line x1="530" y1="244" x2="480" y2="216" class="fx-line"/>
<text x="60" y="190" class="fx-t-ok">密钥路径：一个签名</text>
<text x="60" y="210" class="fx-t-sm">看起来和任何单签付款一样</text>
<text x="60" y="250" class="fx-t-hl">脚本路径：只亮出一片叶子</text>
<text x="60" y="270" class="fx-t-sm">再加一条通往根的默克尔路径</text>
</svg>
<figcaption>图 1 · Taproot 的两层结构。蓝色是正门（密钥路径），绿色叶子是后门（脚本路径）。整棵树只以一个 32 字节的哈希 $m$ 参与计算，最终都浓缩进输出公钥 $Q$。</figcaption>
</figure>

### 两种花法

- **走正门**：Alice 和 Bob 一起签名。链上只出现一个 64 字节签名，看起来和任何一个普通人的单签付款完全一样。没人知道背后还有备用规则，甚至不知道是两个人。
- **走后门**：比如 Bob 失联一年后，Alice 亮出叶子 1 的脚本，外加一个“控制块”：内部公钥 $P$ 和通往树根的兄弟哈希。节点据此重算出 $Q$，确认这片叶子确实在树里，再执行脚本。叶子 2、叶子 3 的内容永远不会公开。

> [!ALICE] Alice 付款时的一个小变化
> Alice 付给 Bob 的那笔交易用的是 `bc1q` 地址。如果 Bob 给的是一个 Taproot 地址（`bc1p…`，62 个字符），Alice 的钱包照样能付：输出变成 `OP_1 <32 字节>`，占 43 vB，比 `bc1q` 输出多 12 vB；以后 Bob 花这笔钱时，一个密钥路径输入只要约 57.5 vB，比 P2WPKH 的约 68 vB 少。Bob 的钱包里到底藏没藏备用规则，Alice 看不出来，也不需要知道。

> [!THINK] 大部分时间大家都会配合。那为什么还要费劲设计后门？
> 想想如果没有后门，会发生什么。
> ---
> 因为“大部分时间”不等于“永远”。没有后门，只要 Bob 丢了钥匙或者不再配合，钱就永远锁死了。Taproot 的妙处在于，后门平时不占任何链上空间、也不暴露任何信息，只有真正用到时才付出代价。这让人们敢于设计更周全的托管方案，又不必为此天天付手续费、天天暴露隐私。

## @mechanics
### ① 调整公钥：把一棵树揉进一个点

设内部公钥为 $P$（32 字节 x-only），脚本树的默克尔根为 $m$（没有脚本时省略）。BIP341 规定：

$$
t = \Hash_{\text{TapTweak}}(P_x \,\|\, m), \qquad Q = P + t \cdot G
$$

- $P_x$：内部公钥的 $x$ 坐标；$m$：32 字节的默克尔根；
- $t$：调整值（tweak），一个带标签哈希得到的数；
- $Q$：输出公钥，它的 $x$ 坐标写进输出：`OP_1 <Q_x>`，共 34 字节。

**走正门时的私钥**：如果内部私钥是 $d$（$P = d \cdot G$，按 BIP340 取偶数 $y$ 的约定），那么 $d' = d + t$ 满足 $d' \cdot G = P + t \cdot G = Q$，用 $d'$ 做一个普通的 BIP340 签名即可。MuSig2 的参与者同样可以对聚合公钥做这个调整。

**为什么伪造不了另一棵树？**要让同一个 $Q$ 也对应另一个根 $m'$，就得找到 $P'$、$m'$ 使 $P' + \Hash(P' \| m') \cdot G = Q$，这相当于攻破带标签的 SHA-256。哈希把树“钉死”在了 $Q$ 上。

> [!EXAMPLE] BIP86：没有脚本的 Taproot 钥匙
> BIP86 的官方测试钥匙（助记词 abandon…about，路径 `m/86'/0'/0'/0/0`）的内部公钥为 `cc8a4bc6…cd6fc115`。没有脚本时 $t = \Hash_{\text{TapTweak}}(P_x)$ = `2ca01ed8…0a6f0258`，得到 $Q_x$ = `a60869f0…49dc684c`，地址为 `bc1p5cyxnuxmeuwuvkwfem96lqzszd02n6xdcjrs20cac6yqjjwudpxqkedrcr`，与 BIP86 文本逐字符一致。即使不藏脚本也要做这次调整，是为了防止多方场景中有人把一个“偷偷藏了脚本”的公钥冒充成普通公钥。

下面的小演示用这把公开的测试钥匙，把一个“等满 N 个区块后 Alice 可独签”的脚本揉进公钥，再分别用调整后和调整前的私钥签名，看链上验证者接受哪一个。

::demo[taproot-tweak]

### ② 脚本树：MAST

每条备用规则是一片叶子。叶子和分支的哈希分别是：

$$
\begin{aligned}
k_{\text{leaf}} &= \Hash_{\text{TapLeaf}}(v \,\|\, \text{len}(s) \,\|\, s) \\
k_{\text{branch}} &= \Hash_{\text{TapBranch}}\big(\min(a, b) \,\|\, \max(a, b)\big)
\end{aligned}
$$

- $s$：叶子里的脚本；$\text{len}(s)$：它的字节长度（compact size 编码）；
- $v$：叶子版本，今天的 Tapscript 用 `0xc0`；
- $a, b$：两个子节点的哈希，按字节大小排序后再拼接。

排序是个巧妙的细节：父节点的哈希和左右顺序无关，所以证明路径里不用标注每个兄弟节点的方位。树最深可以到 128 层，叶子数量几乎不受限制。

这种“只公开用到的分支”的结构叫 **MAST**（Merklized Alternative Script Trees）。树的形状可以自由选择：**常用的叶子放浅一些，罕用的放深一些**，就像哈夫曼编码，让期望的花费成本最小。

**真实叶子的哈希。**在主演示里，“Alice + Bob 两人都签”的叶子脚本是 70 字节（两把 32 字节公钥加上 `OP_CHECKSIG`、`OP_CHECKSIGADD`、`OP_2`、`OP_NUMEQUAL`），叶子哈希为 `dca2e8af…3469ff3c`；“Alice 等约 1 年”的叶子是 40 字节（`52560 OP_CHECKSEQUENCEVERIFY OP_DROP <Alice> OP_CHECKSIG`），哈希为 `6fdee1b2…da895f6c`。两者合成的分支哈希为 `28864694…a79c0c64`。52,560 个区块约等于一年，这正是 [[timelocks]] 里相对时间锁的写法。

### ③ 脚本路径花费与控制块

走后门时，见证里依次放：满足脚本的输入（签名、原像等）、叶子脚本本身、**控制块**。控制块的布局是：

$$
\begin{gathered}
\text{控制块} = \underbrace{(v \mid \text{parity})}_{1\ \text{字节}} \,\|\, \underbrace{P_x}_{32\ \text{字节}} \,\|\, \underbrace{e_1 \,\|\, \cdots \,\|\, e_{m}}_{32m\ \text{字节}}, \\
|\text{控制块}| = 33 + 32m
\end{gathered}
$$

- $v$：叶子版本；parity：$Q$ 的 $y$ 坐标奇偶位；
- $P_x$：内部公钥；$e_1, \dots, e_m$：从叶子到根路径上的兄弟哈希；
- $m$：叶子的深度。

节点的验证步骤（BIP341）：

1. 从叶子脚本算出 $k_0 = \Hash_{\text{TapLeaf}}(v \| \text{len}(s) \| s)$；
2. 依次 $k_j = \Hash_{\text{TapBranch}}(\text{排序}(k_{j-1}, e_j))$，得到根 $k_m$；
3. 算 $t = \Hash_{\text{TapTweak}}(P_x \| k_m)$，检查 $P + t \cdot G$ 的 $x$ 坐标等于输出里的 $Q_x$，且奇偶位与控制块一致；
4. 通过后，才用见证里的其余数据执行叶子脚本。

<figure>
<svg viewBox="0 0 700 170" role="img" aria-label="控制块与验证路径">
<defs><marker id="taproot-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="20" width="60" height="36" rx="5" class="fx-hl"/><text x="50" y="43" text-anchor="middle" class="fx-mono">c0|1</text>
<rect x="80" y="20" width="200" height="36" rx="5" class="fx-blue"/><text x="180" y="43" text-anchor="middle" class="fx-t-sm">内部公钥 P（32 字节）</text>
<rect x="280" y="20" width="150" height="36" rx="5" class="fx-box2"/><text x="355" y="43" text-anchor="middle" class="fx-t-sm">e₁（32 字节）</text>
<rect x="430" y="20" width="150" height="36" rx="5" class="fx-box2"/><text x="505" y="43" text-anchor="middle" class="fx-t-sm">e₂（32 字节）</text>
<text x="600" y="43" class="fx-t-sm">= 33 + 32×2</text>
<rect x="20" y="100" width="120" height="40" rx="8" class="fx-ok"/><text x="80" y="125" text-anchor="middle" class="fx-t-sm">k₀ = 叶子哈希</text>
<rect x="190" y="100" width="120" height="40" rx="8" class="fx-box"/><text x="250" y="125" text-anchor="middle" class="fx-t-sm">k₁ = 分支(k₀, e₁)</text>
<rect x="360" y="100" width="120" height="40" rx="8" class="fx-box"/><text x="420" y="125" text-anchor="middle" class="fx-t-sm">k₂ = 分支(k₁, e₂)</text>
<rect x="530" y="100" width="150" height="40" rx="8" class="fx-hl"/><text x="605" y="125" text-anchor="middle" class="fx-t-sm">P + H(P‖k₂)·G =? Q</text>
<line x1="140" y1="120" x2="187" y2="120" class="fx-line" marker-end="url(#taproot-ah2)"/>
<line x1="310" y1="120" x2="357" y2="120" class="fx-line" marker-end="url(#taproot-ah2)"/>
<line x1="480" y1="120" x2="527" y2="120" class="fx-line" marker-end="url(#taproot-ah2)"/>
<line x1="355" y1="56" x2="260" y2="97" class="fx-line fx-dash" marker-end="url(#taproot-ah2)"/>
<line x1="505" y1="56" x2="430" y2="97" class="fx-line fx-dash" marker-end="url(#taproot-ah2)"/>
</svg>
<figcaption>图 2 · 深度为 2 的叶子的控制块共 97 字节。节点从叶子哈希出发，依次并入 $e_1$、$e_2$，最后检查重算出的输出公钥是否等于链上的 $Q$。</figcaption>
</figure>

> [!EXAMPLE] 正门和后门各花多少
> 一个 Taproot 输入的非见证部分是 41 字节（前序输出 36 + 空 scriptSig 1 + sequence 4），计 164 WU。
> 走正门：见证 = 条目数 1 + 长度 1 + 签名 64 = 66 WU，合计 230 WU = **57.5 vB**。
> 走“Bob 出示原像”的哈希锁叶子（深度 1）：签名 1+64、原像 1+32、脚本 1+69、控制块 1+65，再加条目数 1，共 235 WU，合计 399 WU = **99.75 vB**。
> 叶子越深、脚本越长，后门越贵；可只要平时走正门，这些成本一分钱都不用付。

> [!DEEP] 只要后门、不要正门：NUMS 点
> 有时候没有任何一把钥匙应该拥有“随时可花”的特权，比如所有条件都必须经过时间锁。这时内部公钥要选一个**没人知道私钥**的点。BIP341 给出的标准选择是把生成点 $G$ 的未压缩编码做一次 SHA-256，再当作 $x$ 坐标取点：$H$ = `50929b74…ce803ac0`。SHA-256 的输出像随机数，没人能控制它对应哪个私钥，这类点叫 NUMS（nothing up my sleeve，“袖子里没藏东西”）。为了不让旁观者一眼认出“这是个只有后门的输出”，BIP341 还建议用 $H + r \cdot G$，其中随机数 $r$ 只告诉相关各方。主演示里可以把内部公钥切换成 NUMS 点，看看密钥路径按钮怎样消失。

### ④ Tapscript：为升级留好的接口

叶子里的脚本按 BIP342 的 **Tapscript** 规则执行。和旧 Script 相比，主要变化有：

- **签名换成 Schnorr**：`OP_CHECKSIG` 验 64 字节 BIP340 签名、32 字节公钥。
- **`OP_CHECKSIGADD` 取代 `OP_CHECKMULTISIG`**：$k$-of-$n$ 写成 `<A> OP_CHECKSIG <B> OP_CHECKSIGADD <C> OP_CHECKSIGADD 2 OP_NUMEQUAL`，每个签名单独验证、可以批量验证，也没有了旧多签那个多弹一个“哑元”的历史 bug。不签名的一方在见证里放一个空元素。
- **`OP_SUCCESSx`**：一批尚未定义的操作码，一旦出现在脚本里，脚本直接判定成功。这听起来危险，其实是给未来软分叉留的接口：将来可以把某个 `OP_SUCCESSx` 定义成新操作码，只会让原本“一律成功”的脚本变得更严格。例如提案中的 OP_CAT（BIP347，截至 2026 年 9 月状态为 Complete，尚未激活）就打算复用这样一个操作码（[[covenants]]）。
- **未知公钥类型与叶子版本**：长度既不是 0 也不是 32 字节的公钥被视为“未知类型”，签名检查直接通过，将来可以用软分叉引入新的签名算法；叶子版本号也可以用来引入全新的脚本语言。
- **资源限制重写**：取消了 10,000 字节的脚本大小上限和 201 个操作码的上限，签名检查改为按见证大小分配预算（每个输入 50 + 见证字节数，每次签名检查消耗 50）。
- **新的签名哈希**：BIP341 的签名哈希承诺了**所有输入的金额和锁定脚本**，硬件钱包可以直接确认手续费，也更难被骗（[[sighash]]）。

### ⑤ 激活、现状与争议

**激活。**Taproot 的构想由 Gregory Maxwell 在 2018 年 1 月提出，BIP340–342 在之后两年多里反复评审。激活采用“快速试验”（Speedy Trial）：从 2021 年 5 月起，在任一 2016 块的周期里，只要

$$
\lceil 0.9 \times 2016 \rceil = 1{,}815
$$

个区块发出信号即可锁定。这里 $0.9$ 是门槛、2016 是一个难度周期的区块数。2021 年 6 月达到门槛，11 月 14 日在区块 709,632 正式激活。和 [[block-size-war]] 相比，这次几乎没有争议。

> [!FACT] 截至 2026 年 9 月
> Taproot 仍是最后一次激活的软分叉，之后的 CTV、OP_CAT、BIP54 等提案都没有激活。链上输入仍以原生 SegWit v0 为主，Taproot 输入是少数。2023 年起的铭文把数据放进 Taproot 见证里的 `OP_FALSE OP_IF … OP_ENDIF` 信封，利用了 Tapscript 取消脚本大小上限这一点（[[data-on-chain]]）。量子方面：P2TR 输出直接写着公钥，一旦出现足够强的量子计算机就会暴露；BIP360 提议一种去掉密钥路径的类 Taproot 输出（P2MR），目前是草案，未激活（[[quantum]]）。

**隐私的边界。**走正门时，Taproot 花费和单签无法区分；走后门时，会暴露这是一次脚本花费、用到的那片叶子和它的深度。金额、交易图谱依旧公开（[[privacy]]）。

**谁在用它。**合作场景越常见，Taproot 的收益越大。多签托管方案可以把“所有人一起签”放进 MuSig2 聚合的内部公钥，把“部分人加时间锁”的各种组合放进叶子；闪电网络的“简单 Taproot 通道”把通道的注资输出做成 MuSig2 密钥路径，合作关闭时链上只出现一个普通签名；各种资产和二层协议也把自己的承诺藏进脚本树。这些用法都不需要新的共识改动，只需要钱包和协议逐步采用。

**钱包怎样描述它。**一个 Taproot 钱包需要记住内部公钥和整棵脚本树，输出描述符用 `tr(内部公钥, {叶子1, 叶子2})` 的写法把它们写成一行（[[descriptors]]）。备份时漏掉脚本树，后门就再也打不开了。

## @analogy
Taproot 像一把**外观普通的钥匙，齿形里暗藏着一个密封信封的指纹**。

街上每个人的钥匙看起来都差不多。你用这把钥匙开门（密钥路径），邻居只看到“有人用钥匙开了门”，不知道还有别的安排。

你另外写了几页备用指示，封进信封：“主人失联一年后，Alice 可以开门”“两年后，Dave 可以开门”。信封交给自己保管，锁匠在打钥匙时，把信封的指纹刻进了钥匙的齿形。哪天真要用备用方案，你只需拆开**其中一页**，连同“这一页如何算出信封指纹”的证明一起出示。门锁核对指纹和钥匙齿形吻合，就按那一页的指示放行。其他几页始终封着。

这个比喻有三处不准。第一，指纹是密码学哈希，改动信封里的一个字，指纹就面目全非，无法伪造。第二，出示一页时，别人能看出这页在信封里“夹得多深”，也就是叶子的深度。第三，钥匙本身永远有效：内部公钥的主人随时可以直接开门，备用指示不能约束这位主人。如果你希望时间锁对所有人都生效，就得让内部公钥由所有相关方共同控制，或者干脆用一个没人知道私钥的 NUMS 点。

## @misconceptions
- **“Taproot 输出是匿名的。”** —— 只有走密钥路径时，它才和单签无法区分。脚本路径会暴露用到的叶子和深度；金额和交易图谱始终公开。
- **“Taproot 的所有花费都更便宜。”** —— 输出本身比 P2WPKH 大 12 vB。脚本路径要为控制块付费：比如只有一片 2-of-3 `OP_CHECKSIGADD` 叶子的树，走这片叶子约 108.75 vB，略高于 P2WSH 2-of-3 的约 104.5 vB。省钱的关键是合作时走密钥路径（57.5 vB）。
- **“有了脚本树里的时间锁，密钥路径的主人也得等。”** —— 不会。密钥路径永远有效，内部公钥的持有者随时能花。要让条件对所有人生效，内部公钥必须由相关各方共同控制，或者使用 NUMS 点禁用密钥路径。
- **“Taproot 让比特币有了以太坊那样的智能合约。”** —— 没有。Tapscript 仍然不是图灵完备的，也没有新增契约能力。Taproot 主要改进的是隐私、效率和未来可升级性。
- **“`bc1p` 就是换了个字母的 `bc1q`。”** —— 两者见证版本不同（1 对 0），校验和算法也不同（Bech32m 对 Bech32）。一些不支持 Bech32m 的旧钱包曾经无法向 `bc1p` 地址付款。

## @takeaways
- Taproot 输出公钥 $Q = P + \Hash_{\text{TapTweak}}(P_x \| m) \cdot G$：内部公钥 $P$ 是正门，默克尔根 $m$ 承诺了全部后门。
- 密钥路径只需一个 64 字节签名（约 57.5 vB），与任何单签无法区分；脚本路径亮出一片叶子和控制块，控制块长 $33 + 32m$ 字节。
- 叶子与分支用带标签的哈希，分支对子节点排序，所以证明路径不需要标注左右；常用叶子放浅处更省钱。
- Tapscript 用 Schnorr 签名和 `OP_CHECKSIGADD`，并通过 `OP_SUCCESSx`、未知公钥类型和叶子版本为未来软分叉留好了接口。
- Taproot 于 2021-11-14 在区块 709,632 以快速试验激活；截至 2026 年 9 月，它仍是最后一次软分叉，采用率还是少数。

## @quiz
1. 一个 Taproot 输出没有任何脚本。它的输出公钥是什么？
   - [ ] 就是内部公钥 $P$ 本身
   - [x] $Q = P + \Hash_{\text{TapTweak}}(P_x) \cdot G$
   - [ ] $Q = P + \Hash_{\text{TapLeaf}}(P_x) \cdot G$
   - [ ] 一个 NUMS 点
   > 即使没有脚本，BIP341/BIP86 也要求用 $\Hash_{\text{TapTweak}}(P_x)$ 调整一次，防止有人把藏了脚本的公钥冒充成普通公钥。BIP86 测试钥匙正是这样得到 `bc1p5cyxnu…` 地址的。
2. 某片叶子在脚本树里的深度是 3。花它时控制块有多长？
   - [ ] 33 字节
   - [ ] 96 字节
   - [x] 129 字节
   - [ ] 161 字节
   > $33 + 32 \times 3 = 129$：1 字节叶子版本与奇偶位、32 字节内部公钥、3 个 32 字节的兄弟哈希。96 字节漏掉了前 33 字节。
3. Alice 和 Bob 用 MuSig2 聚合出内部公钥，树里有一片叶子“约 1 年后 Alice 可独签”。下面哪种说法正确？
   - [ ] 两人一起签名也要等满一年
   - [x] 两人一起签名随时可以花；Alice 一个人要等满约一年
   - [ ] Alice 一个人随时可以花
   - [ ] 必须先公开整棵树才能花
   > 密钥路径随时有效，需要两人合作签名；Alice 独自只能走脚本路径，受相对时间锁约束。无论走哪条路，都不需要公开整棵树。
4. 节点验证一次脚本路径花费时，核心检查是什么？
   - [ ] 检查所有叶子脚本都能执行成功
   - [ ] 检查内部公钥是否在 UTXO 集合里
   - [x] 用叶子脚本和控制块重算默克尔根与调整值，确认 $P + t \cdot G$ 等于输出里的 $Q$，然后执行这片叶子
   - [ ] 检查叶子脚本的哈希是否写在输出里
   > 输出里只有 $Q$。节点从叶子哈希沿兄弟哈希算到根，再算 $t$ 和 $P + t \cdot G$。吻合说明叶子确实被承诺过，然后才执行它。其他叶子根本不出现。
5. Tapscript 为什么要保留 `OP_SUCCESSx` 这类“遇到就成功”的操作码？
   - [ ] 为了让矿工能收走无主的币
   - [x] 为未来软分叉留接口：把它重新定义为新操作码只会让规则更严格
   - [ ] 为了兼容 SegWit v0 的脚本
   - [ ] 为了支持铭文
   > 今天含 `OP_SUCCESSx` 的脚本一律成功，将来给它一个具体含义，只会让部分原本成功的脚本变得失败，这正是软分叉的定义。OP_CAT 等提案就计划这样引入。

## @further
- [BIP341：Taproot（SegWit v1 花费规则）](https://github.com/bitcoin/bips/blob/master/bip-0341.mediawiki) —— 调整、控制块、签名哈希的正式定义，附完整测试向量。
- [BIP342：Tapscript](https://github.com/bitcoin/bips/blob/master/bip-0342.mediawiki) —— `OP_CHECKSIGADD`、`OP_SUCCESSx` 与新的资源限制。
- [BIP86：单密钥 Taproot 输出的派生](https://github.com/bitcoin/bips/blob/master/bip-0086.mediawiki) —— 本课用到的测试向量出处。
- [BIP350：Bech32m](https://github.com/bitcoin/bips/blob/master/bip-0350.mediawiki) —— 为什么 `bc1p` 地址要换一种校验和。
- [Gregory Maxwell：Taproot 的原始提案（2018）](https://lists.linuxfoundation.org/pipermail/bitcoin-dev/2018-January/015614.html) —— 只有几段，却把整个想法讲清楚了。
- [Bitcoin Optech：Taproot 专题](https://bitcoinops.org/en/topics/taproot/) —— 从提案、激活到钱包采用的资料索引。

## @next
Taproot 让一个输出可以同时装下“合作”和“不合作”两种结局，这正是两个人长期共管一笔钱所需要的。第 9 阶段从 [[payment-channels]] 开始：Alice 和 Bob 把钱锁进一个 2-of-2 输出，在链下来回付款成百上千次，只在开头和结尾各上一次链。
