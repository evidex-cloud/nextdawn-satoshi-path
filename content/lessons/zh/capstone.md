---
id: capstone
prereqs: tx-journey, raw-transaction, fifty-one, build-tx
demo: capstone
---

# 全景复盘：Alice 的付款穿过每一层

## @hook
在屏幕上，Alice 付给 Bob 100,000 聪只是点一下按钮。可这一下同时用上了整门课：一个随机数、一条椭圆曲线、一段脚本、371 个字节、一个签名、一次费率竞价、几万个节点的独立检查、约 $5.7 \times 10^{23}$ 次哈希，还有一条概率曲线。这一课把它们拼回一个整体。

## @bridge
上一课 [[build-tx]] 我们用代码把这笔交易逐字节造了出来。之前的十二个阶段，每一课只照亮它的一个切面：[[keys-addresses]] 讲钥匙，[[raw-transaction]] 讲字节，[[fifty-one]] 讲攻击者。这一课换一个方向：**拿着同一笔真实交易，从上到下穿过每一层**，看四把钥匙（① 所有权、② 顺序、③ 规则、④ 激励）怎样在同一个对象上同时咬合。

## @intuition
### 一笔交易，十个切面

> [!ALICE] 这一课的全部“样本”
> Alice 有两枚币：80,000 聪（从交易所提出来的）和 45,000 聪（Alice 的哥哥还的钱）。Alice 付给 Bob 100,000 聪买一台二手相机，找零 23,955 聪回到自己的新地址，手续费 1,045 聪（5 聪/vB × 209 vB）。txid 是 `b8f86e95…45dfea99b`。按课程的示意价格 1 BTC = 100,000 美元，相机值 100 美元，手续费约 1.05 美元。这笔交易的签名完全有效，但它花的是两笔虚构的资金交易，所以从未真正广播上链。**教学助记词是公开的，永远不要往这些地址转真钱。**

医生看病人，会用 CT 机一层层切片。我们也把 Alice 的这笔交易放进“CT 机”，从离人最近的一层（它值多少钱）一直切到离物理最近的一层（矿机上的哈希），每一层都对应课程里的一个阶段。

<figure>
<svg viewBox="0 0 700 462" role="img" aria-label="Alice 付款的十层切面">
<text x="350" y="18" text-anchor="middle" class="fx-t-sm">同一笔交易 b8f86e95…，十个切面（每行末尾标出它打磨的钥匙）</text>
<rect x="10" y="30" width="680" height="36" rx="8" class="fx-box"/><text x="24" y="53" class="fx-t-b">货币</text><text x="150" y="53" class="fx-t">100,000 聪 = 0.001 BTC ≈ 100 美元（示意价）</text><rect x="604" y="36" width="78" height="24" rx="12" class="fx-hl"/><text x="643" y="53" text-anchor="middle" class="fx-t-b">④</text>
<rect x="10" y="72" width="680" height="36" rx="8" class="fx-box2"/><text x="24" y="95" class="fx-t-b">钥匙</text><text x="150" y="95" class="fx-t">私钥 d → 公钥 Q = d·G → HASH160 → bc1q… 地址</text><rect x="604" y="78" width="78" height="24" rx="12" class="fx-blue"/><text x="643" y="95" text-anchor="middle" class="fx-t-b">①</text>
<rect x="10" y="114" width="680" height="36" rx="8" class="fx-box"/><text x="24" y="137" class="fx-t-b">脚本</text><text x="150" y="137" class="fx-t">输出上的锁 OP_0 ⟨20 字节⟩；见证里的钥匙：签名 + 公钥</text><rect x="604" y="120" width="78" height="24" rx="12" class="fx-blue"/><text x="643" y="137" text-anchor="middle" class="fx-t-b">①</text>
<rect x="10" y="156" width="680" height="36" rx="8" class="fx-box2"/><text x="24" y="179" class="fx-t-b">字节</text><text x="150" y="179" class="fx-t">371 字节 = 154 基础 + 217 见证 → 833 WU</text><rect x="604" y="162" width="78" height="24" rx="12" class="fx-teal"/><text x="643" y="179" text-anchor="middle" class="fx-t-b">③</text>
<rect x="10" y="198" width="680" height="36" rx="8" class="fx-box"/><text x="24" y="221" class="fx-t-b">签名</text><text x="150" y="221" class="fx-t">BIP143 摘要（承诺了金额）→ ECDSA 签名 (r, s)</text><rect x="604" y="204" width="78" height="24" rx="12" class="fx-blue"/><text x="643" y="221" text-anchor="middle" class="fx-t-b">①</text>
<rect x="10" y="240" width="680" height="36" rx="8" class="fx-box2"/><text x="24" y="263" class="fx-t-b">手续费</text><text x="150" y="263" class="fx-t">125,000 − 123,955 = 1,045 聪 = 5 聪/vB × 209 vB</text><rect x="604" y="246" width="78" height="24" rx="12" class="fx-hl"/><text x="643" y="263" text-anchor="middle" class="fx-t-b">④</text>
<rect x="10" y="282" width="680" height="36" rx="8" class="fx-box"/><text x="24" y="305" class="fx-t-b">网络</text><text x="150" y="305" class="fx-t">几秒内传遍全网；每个节点独立检查共识与政策</text><rect x="604" y="288" width="78" height="24" rx="12" class="fx-teal"/><text x="643" y="305" text-anchor="middle" class="fx-t-b">③</text>
<rect x="10" y="324" width="680" height="36" rx="8" class="fx-box2"/><text x="24" y="347" class="fx-t-b">区块</text><text x="150" y="347" class="fx-t">默克尔证明把它挂进区块头；SHA256d(区块头) ≤ T</text><rect x="604" y="330" width="78" height="24" rx="12" class="fx-purple"/><text x="643" y="347" text-anchor="middle" class="fx-t-b">②</text>
<rect x="10" y="366" width="680" height="36" rx="8" class="fx-box"/><text x="24" y="389" class="fx-t-b">确认</text><text x="150" y="389" class="fx-t">每多一个确认，攻击者追上的概率成倍下降</text><rect x="604" y="372" width="78" height="24" rx="12" class="fx-box2"/><text x="643" y="389" text-anchor="middle" class="fx-t-b">④</text>
<rect x="10" y="408" width="680" height="36" rx="8" class="fx-box2"/><text x="24" y="431" class="fx-t-b">隐私/二层</text><text x="150" y="431" class="fx-t">Eve 能推断什么；闪电网络上约 11 聪的替代路线</text><rect x="604" y="414" width="78" height="24" rx="12" class="fx-box"/><text x="643" y="431" text-anchor="middle" class="fx-t-b">③</text>
</svg>
<figcaption>图 1 · 同一笔交易的十个切面。上半部分回答“谁能花”，中间回答“什么算有效、谁先谁后”，“为什么大家守规矩”贯穿始终。下面的主演示可以逐层点开，看引擎现场算出的真实数据。</figcaption>
</figure>

读这张图有一个窍门：**每一层只信任它下面那一层给出的东西，并且自己再检查一遍。**地址只是公钥的哈希；脚本只认签名和公钥；签名只对摘要负责；摘要又由字节决定；字节被默克尔树挂进区块头；区块头由工作量证明保护。任何一层被篡改，上下相邻的层都会对不上号。

### 四把钥匙在同一笔交易上咬合

- **① 所有权。**只有知道私钥 $d$ 的人，才能给这两枚币造出能通过验证的签名。Bob 不需要认识 Alice，节点也不需要知道 Alice 是谁，只需要做一次数学检查。
- **② 顺序。**如果 Alice 事后反悔，再签一笔把同样两枚币付给自己的交易，全网只承认先被写进工作量最多的那条链上的那一笔。
- **③ 规则。**矿工 Carol 打包时不能顺手把 Bob 的 100,000 聪改成 1,000 聪，也不能给自己多发一枚币。Dave 家里的全节点会逐条检查，改过的区块直接被拒绝。
- **④ 激励。**Alice 付的 1,045 聪手续费加上 3.125 BTC 的区块补贴，就是 Carol 愿意烧电打包的理由；想改写历史的 Mallory 要放弃的奖励，比一台相机值钱几千倍。

> [!THINK] 假设全世界的矿工串通起来。图 1 的十层里，哪几层会失效？
> 先自己想一想，再看答案。
> ---
> 只有管“顺序”的“区块”和“确认”两层会受影响：串通的矿工可以拒绝打包 Alice 的交易（审查），也可以重组最近的区块，双花**他们自己的**币。他们伪造不了 Alice 的签名（① 所有权靠数学），也不能凭空增发、改动 Bob 的输出金额，因为每个全节点都会拒绝这样的区块（③ 规则由节点执行）。这就是 [[consensus]] 和 [[fifty-one]] 反复强调的边界。

## @mechanics
### ① 所有权的四层：钥匙、地址、脚本、签名

Alice 的第一枚币放在 `bc1qt4ymv86vm3ufpx4k2awuepeav2tx3fhkt4awv7`，它来自 Alice 的助记词沿路径 `m/84'/0'/0'/0/0` 派生出的钥匙（[[bip39]]、[[hd-wallets]]）。从私钥到地址是一条单行道：

$$
\underbrace{d}_{\text{私钥}} \xrightarrow{\ \times G\ } \underbrace{Q = d \cdot G}_{\text{公钥，33 字节}} \xrightarrow{\ \HASHONE\ } \underbrace{\text{程序}}_{\text{20 字节}} \xrightarrow{\ \text{Bech32}\ } \texttt{bc1q}\ldots
$$

- $d$：一个 256 位的随机数，只有 Alice 的钱包知道（[[keys-addresses]]）；
- $G$：secp256k1 曲线的生成点，$d \cdot G$ 就是把 $G$ “加”自己 $d$ 次（[[elliptic-curves]]）；
- $\HASHONE$：先 SHA-256、再 RIPEMD-160，得到 20 字节；
- Bech32：带校验和的编码，抄错一个字符一定会被发现（[[address-types]]）。

代入真实数据：输入 0 的见证里放着公钥 `02945066…5415665e`，对它做 HASH160，再做 Bech32 编码，得到的正是 `bc1qt4ymv…`。Bob 的输出锁是 22 字节 `0014f186e130…9a83fe`：`OP_0` 加一个 20 字节程序。花这种币时，节点先确认“见证里公钥的 HASH160 = 程序”，再执行相当于 `OP_DUP OP_HASH160 ⟨20 字节⟩ OP_EQUALVERIFY OP_CHECKSIG` 的检查（[[script]]）。

签名签的不是“整笔交易”这种模糊的东西，而是一个 32 字节的摘要 $z$。它由 BIP143 规定的 182 字节原像做 SHA256d 得到。原像里有版本、所有输入的出处、**这枚币的金额 80,000 聪**、所有输出和锁定时间（[[sighash]]）。验证时，节点计算：

$$
\begin{gathered}
u_1 = z\,s^{-1},\quad u_2 = r\,s^{-1} \pmod n, \\
\text{有效} \iff \left(u_1 G + u_2 Q\right)_x \bmod n = r
\end{gathered}
$$

- $z$：摘要，当作整数；输入 0 的摘要是 `d83c6861…7a966492`；
- $(r, s)$：签名的两部分，从见证里 72 字节的 DER 编码中解出（最后 1 字节 `01` 是 SIGHASH_ALL）；
- $Q$：公钥；$n$：曲线的阶，约 $1.16 \times 10^{77}$（[[signatures]]）。

输入 0 的 $r$ 以 `b805c2bf…` 开头，$s$ 落在低半区（low-S 规则，防止延展性）。把这组数代入公式，结果成立。只要把金额改成 80,001 聪，$z$ 就完全变了，同一个签名立刻失效。主演示的“签名”一层会现场算给你看。

### ② 字节与手续费：371 个字节怎样变成 1,045 聪

整笔交易 371 字节，分两部分：

- **基础部分 154 字节**：版本 4、输入个数 1、两个输入各 41（32 字节来源 txid + 4 字节序号 + 1 字节空 scriptSig + 4 字节 nSequence）、输出个数 1、两个输出各 31（8 字节金额 + 1 + 22 字节锁）、锁定时间 4；
- **见证部分 217 字节**：标记与标志 2 字节，加上两组“签名 + 公钥”（108 + 107）。

<figure>
<svg viewBox="0 0 680 210" role="img" aria-label="Alice 交易的字节与重量">
<text x="10" y="58" class="fx-t-b">按字节</text>
<rect x="110" y="36" width="224" height="36" rx="4" class="fx-blue"/><text x="222" y="59" text-anchor="middle" class="fx-t">基础 154 B</text>
<rect x="334" y="36" width="316" height="36" rx="4" class="fx-teal"/><text x="492" y="59" text-anchor="middle" class="fx-t">见证 217 B</text>
<text x="10" y="128" class="fx-t-b">按重量</text>
<rect x="110" y="106" width="399" height="36" rx="4" class="fx-blue"/><text x="310" y="129" text-anchor="middle" class="fx-t">154 × 4 = 616 WU</text>
<rect x="509" y="106" width="141" height="36" rx="4" class="fx-teal"/><text x="580" y="129" text-anchor="middle" class="fx-t">217 × 1 WU</text>
<text x="380" y="24" text-anchor="middle" class="fx-t-sm">371 字节</text>
<text x="380" y="96" text-anchor="middle" class="fx-t-sm">833 WU → ⌈833 / 4⌉ = 209 vB</text>
<text x="340" y="180" text-anchor="middle" class="fx-t-hl">手续费 = 5 聪/vB × 209 vB = 1,045 聪</text>
<text x="340" y="200" text-anchor="middle" class="fx-t-sm">见证在字节里占多数，在重量里只占约四分之一</text>
</svg>
<figcaption>图 2 · 同一笔交易的两种量法。签名和公钥放在见证里，按 1 WU/字节计；其余部分按 4 WU/字节计。txid 只哈希上面那 154 个基础字节。</figcaption>
</figure>

$$
\begin{aligned}
w &= 3 \times \text{base} + \text{total} = 3 \times 154 + 371 = 833\ \text{WU}, \\
\text{vsize} &= \left\lceil \frac{w}{4} \right\rceil = 209\ \text{vB}
\end{aligned}
$$

- $\text{base}$：去掉见证后的字节数；$\text{total}$：完整字节数；
- $w$：重量，一个区块最多 4,000,000 WU（[[segwit]]）；
- $\text{vsize}$：虚拟字节，手续费市场用它计价（[[fees]]）。

手续费在交易里没有专门的字段，它是“输入减输出”算出来的差额：

$$
\begin{aligned}
\text{fee} &= \sum \text{in} - \sum \text{out} = 125{,}000 - (100{,}000 + 23{,}955) \\
&= 1{,}045\ \text{聪} = 5\ \tfrac{\text{聪}}{\text{vB}} \times 209\ \text{vB}
\end{aligned}
$$

同样“两进两出”，如果用老式的 P2PKH 地址，大约是 $10 + 2 \times 148 + 2 \times 34 = 374$ vB，同样按 5 聪/vB 要付 1,870 聪。**隔离见证让 Alice 省了约 44% 的手续费。**另外，txid 只哈希基础部分，所以别人改不动签名的编码来改变 txid，这正是 [[segwit]] 修掉的延展性问题。

### ③ 网络与交易池：规则分成两种

Alice 的钱包把交易交给一个节点，几秒之内它就通过 [[p2p]] 的“传话”传遍全网。每个节点收到后都**自己**检查一遍，但检查的东西分两类：违反了就会让区块无效的**共识规则**，和节点自己决定是否转发、打包的**政策**（[[policy-vs-consensus]]）。

| 检查项 | Alice 的交易 | 类别 |
|---|---|---|
| 两个输入都存在且未被花费 | 两枚币都在 UTXO 集里 | 共识 |
| 每个签名都有效 | 两个 ECDSA 签名都通过 | 共识 |
| 输入总额 ≥ 输出总额 | 125,000 ≥ 123,955 | 共识 |
| 锁定时间已到 | nLockTime = 0 | 共识 |
| 输出是标准脚本类型 | 两个都是 P2WPKH | 政策 |
| 输出不是“粉尘” | 23,955 远大于 294 聪 | 政策 |
| 费率不低于最低转发费 | 5 远大于 0.1 聪/vB | 政策 |
| 重量不超过 400,000 WU | 833 WU | 政策 |

通过检查后，交易进入这个节点**自己的**交易池（[[mempool]]）。世界上没有“唯一的”交易池，只有几万个大同小异的副本。截至 2026 年 9 月，Bitcoin Core 的默认最低转发费是 0.1 聪/vB，所以 Alice 这 209 vB 最少只需付约 21 聪就能被转发；Alice 付 5 聪/vB，是为了在排队中更靠前。

两个输入的 nSequence 都是 `0xfffffffd`，这是 BIP125 “可替换”的信号。不过从 Core 29.0 起，完全 RBF 已经无条件生效：确认之前，任何一笔花同样币、付更高手续费的交易都可以替换它。**这也是 0 确认不可靠的原因**：Alice 自己（或者偷到 Alice 钥匙的人）可以用一笔付给自己的新交易，把付给 Bob 的那笔挤掉。

### ④ 区块与工作量证明：从交易池到链上

假设矿池运营者 Carol 正在搭下一个区块。矿池的节点按费率从高到低挑交易，近似地解一个“背包问题”：在 4,000,000 WU 之内让手续费总和最大。Alice 的交易只占 $833 / 4{,}000{,}000 \approx 0.02\%$ 的空间。

区块的第一笔是币基交易，它的输出不能超过“补贴 + 本块全部手续费”（[[coinbase]]）。截至 2026 年 9 月，补贴是 3.125 BTC，一个区块的手续费合计通常只有约 0.02 BTC。Alice 的 1,045 聪会进入这笔钱，约占整块收入的 0.0003%。

Alice 的 txid 成为默克尔树的一片叶子。一个约 4,000 笔交易的区块，证明它在块里只需要 $\lceil \log_2 4000 \rceil = 12$ 个哈希，也就是 384 字节（[[merkle-trees]]）。默克尔根写进 80 字节的区块头，矿机开始反复哈希这个区块头（[[block-header]]）：

$$
\HASH(\text{header}) \le T, \qquad \mathbb{E}[\text{哈希次数}] \approx D \times 2^{32}
$$

- $T$：目标值；$D$：难度，截至 2026 年 9 月约 $1.33 \times 10^{14}$（[[difficulty]]）；
- $2^{32}$：难度为 1 时平均需要的哈希次数。

代入：$1.33 \times 10^{14} \times 4.29 \times 10^{9} \approx 5.7 \times 10^{23} \approx 2^{79}$ 次。全网约 0.9 ZH/s（截至 2026 年 9 月），平均正好要做 10 分钟左右。**Alice 的 1,045 聪，就是由这样一次全球规模的抽签写进历史的。**

### ⑤ 确认、攻击者与激励

交易被写进区块，叫“1 个确认”；之后每多一个区块压在上面，就多一个确认。设 Mallory 掌握全网算力的比例 $q$（诚实的部分 $p = 1 - q$），想在 Bob 等到 $z$ 个确认、交出相机之后，偷偷挖一条更长的链，把付款换成付给自己。白皮书第 11 节给出了 Mallory 最终追上的概率（[[fifty-one]]）：

$$
P(q, z) = 1 - \sum_{k=0}^{z} \frac{\lambda^k e^{-\lambda}}{k!}\left(1 - \left(\frac{q}{p}\right)^{z-k}\right), \qquad \lambda = z\,\frac{q}{p}
$$

- $z$：Bob 等了几个确认；
- $k$：Bob 等待期间 Mallory 已经偷偷挖出的区块数，按泊松分布出现；
- $(q/p)^{z-k}$：落后 $z-k$ 块时最终追上的概率（赌徒破产问题）。

> [!EXAMPLE] Bob 该等几个确认？
> Mallory 有 10% 的算力：等 1 个确认时追上的概率是 20.5%，3 个是 1.3%，6 个只剩 0.024%。如果 Mallory 有 30%，6 个确认后仍有 13.2%。时间上，6 个确认平均要 60 分钟，但 60 分钟内凑齐 6 块的概率只有约 55%（[[block-timing]]）。
> 再算激励：哪怕只重组 1 个区块，Mallory 也要拿一整块的收入（约 3.147 BTC，按示意价约 31.5 万美元）去冒险，只为骗走一台 100 美元的相机，**赌注是奖品的 3,000 多倍**（[[game-theory]]）。所以对这笔小额付款，1 个确认已经足够；买房子才需要等 6 个甚至更多。

这份安全是有人付钱的。截至 2026 年 9 月，矿工收入里手续费不到 1%，其余都来自补贴，而补贴每四年减半（[[supply]]）。这份“安全预算”以后靠什么支付，是 [[security-budget]] 讨论的开放问题。

### ⑥ 隐私足迹，以及闪电网络这条岔路

链上一切公开。分析者 Eve 看到这笔交易，会用几条经验法则（[[privacy]]）：

<figure>
<svg viewBox="0 0 680 252" role="img" aria-label="Eve 眼中的 Alice 交易">
<defs><marker id="capstone-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="12" y="22" width="222" height="186" rx="12" class="fx-box2 fx-dash"/>
<text x="123" y="40" text-anchor="middle" class="fx-t-sm">共同输入 → 推断为同一主人</text>
<rect x="28" y="54" width="190" height="56" rx="8" class="fx-bad"/><text x="123" y="77" text-anchor="middle" class="fx-t-b">80,000 聪</text><text x="123" y="97" text-anchor="middle" class="fx-t-sm">来自交易所（实名）</text>
<rect x="28" y="130" width="190" height="56" rx="8" class="fx-box"/><text x="123" y="153" text-anchor="middle" class="fx-t-b">45,000 聪</text><text x="123" y="173" text-anchor="middle" class="fx-t-sm">来自哥哥</text>
<rect x="290" y="88" width="100" height="56" rx="8" class="fx-hl"/><text x="340" y="112" text-anchor="middle" class="fx-t-b">交易</text><text x="340" y="131" text-anchor="middle" class="fx-t-sm">b8f86e95…</text>
<line x1="218" y1="82" x2="288" y2="106" class="fx-line" marker-end="url(#capstone-ah1)"/>
<line x1="218" y1="158" x2="288" y2="128" class="fx-line" marker-end="url(#capstone-ah1)"/>
<rect x="450" y="40" width="210" height="56" rx="8" class="fx-ok"/><text x="555" y="63" text-anchor="middle" class="fx-t-b">100,000 聪</text><text x="555" y="83" text-anchor="middle" class="fx-t-sm">整数 → 多半是付款</text>
<rect x="450" y="136" width="210" height="56" rx="8" class="fx-blue"/><text x="555" y="159" text-anchor="middle" class="fx-t-b">23,955 聪</text><text x="555" y="179" text-anchor="middle" class="fx-t-sm">零头 → 多半是找零</text>
<line x1="390" y1="106" x2="448" y2="72" class="fx-line" marker-end="url(#capstone-ah1)"/>
<line x1="390" y1="128" x2="448" y2="160" class="fx-line" marker-end="url(#capstone-ah1)"/>
<path d="M450,196 C360,230 200,230 150,210" class="fx-line-bad fx-dash" marker-end="url(#capstone-ah1)"/>
<text x="330" y="246" text-anchor="middle" class="fx-t-bad">找零被并入 Alice 的簇</text>
</svg>
<figcaption>图 3 · Eve 的推理：两个输入被认为属于同一个人；整数金额多半是付款，零头多半是找零。这些只是经验法则，不是证明，但在实践中常常猜对。</figcaption>
</figure>

- **共同输入：**两枚币出现在同一笔交易里，多半属于同一个人。Alice 其实别无选择：80,000 和 45,000 都不够单独付 100,000 聪。于是交易所知道的实名身份，和“哥哥还的钱”被连在了一起；
- **找零识别：**100,000 是整数，23,955 是零头，找零一眼可辨；
- **钱包指纹：**nLockTime 为 0、nSequence 为 `0xfffffffd`、两个输出同为 P2WPKH。真实的 Bitcoin Core 钱包通常把 nLockTime 设为当前区块高度（防费用狙击），这类细节都会暴露用的是哪种钱包。

PayJoin 让收款方也贡献一个输入，打破“共同输入”的假设；Coin Control 和标签能让 Alice 有意识地挑币（[[privacy-tools]]）。

另一条路是完全不上链。如果 Alice 和 Bob 都有闪电网络通道，这笔钱可以经过一个中间节点（比如 Dave）几秒到账。路由费按下式计：

$$
\text{fee}_{\text{hop}} = \text{base} + \text{ppm} \times \frac{\text{amount}}{10^{6}}
$$

- $\text{base}$：每次转发的固定费（聪）；$\text{ppm}$：按金额收取的百万分比；
- $\text{amount}$：经过这个节点的金额。

用一组示意参数（base 1 聪、100 ppm）：$1 + 100 \times 100{,}000 / 10^6 = 11$ 聪，而链上是 1,045 聪。代价是：开、关通道本身是链上交易，还要管理流动性和在线状态（[[lightning]]）。截至 2026 年 8 月底，公开通道容量约 3,700–3,800 BTC。

### ⑦ 出错清单，以及从上到下读一页区块浏览器

每一层都有它能拦住的错误：

| 出错点 | 哪一层拦住 | 后果 |
|---|---|---|
| Bob 的地址抄错一个字符 | Bech32 校验和（[[address-types]]） | 钱包拒绝发送，钱不会丢 |
| 忘了写找零输出 | 没有任何规则拦 | 25,000 聪全变成手续费，约 140 聪/vB |
| 费率低于 0.1 聪/vB | 节点政策（[[mempool]]） | 大多数节点不转发，交易卡住 |
| 输出总额大于输入 | 共识规则 | 所有节点拒绝，永远不会上链 |
| 恶意软件替换了收款地址 | 硬件钱包屏幕核对（[[psbt]]） | 签名前看清地址，才能发现 |
| Mallory 在 0 确认时替换 | 等待确认（[[fifty-one]]） | Bob 等 1 个确认即可防住 |

::demo[capstone-whatif]

最后，把一切合起来读一页区块浏览器。从上到下：txid（基础字节的 SHA256d，字节反序显示）、状态和确认数、手续费和费率、大小与重量、输入（地址由见证里的公钥推出）、输出（地址由锁定脚本编码）、特性标记（SegWit、RBF），以及锁定时间。下面这个小演示用引擎把 Alice 的原始十六进制解析成一张浏览器页面，点任意一行，就能看到它来自哪一课。

::demo[capstone-explorer]

> [!WARN] 查浏览器也会泄露隐私
> 在公共浏览器里搜你自己的 txid 或地址，等于告诉网站运营者：“这个 IP 关心这笔交易。”更好的做法是连自己的节点（[[run-node]]），或者通过 Tor 访问。

## @analogy
这门课像一次地质考察，而 Alice 的这笔交易是一根**岩芯**。

地质学家在一个点上垂直钻下去，取出一根圆柱。表层是土壤，往下是砂岩、页岩、石灰岩。每一层由不同的过程在不同的时期沉积，要分别用不同的知识去读。可它们都在同一根岩芯里，上下紧挨着，一起讲述这块土地的历史。

Alice 的付款也是这样一个垂直剖面。最上层是“100 美元买一台相机”，这是经济学；往下是钥匙和签名，这是密码学；再往下是字节与重量，这是工程；接着是交易池和政策，这是网络；然后是区块和哈希，这是物理世界的能量；最底下是激励和概率，这是博弈论。过去十二个阶段，我们一次只研究一层；这一课把整根岩芯放在桌上，从上看到下。

比喻在两处不准确。第一，岩层是按时间一层层叠上去的，下层早于上层；比特币的各层却在同一两秒里同时起作用，而且彼此依赖：签名依赖字节，字节依赖手续费的决定，手续费又取决于交易池里的竞争。第二，岩芯只是被动的记录，而这根“岩芯”的每一层都会主动检查相邻的层：节点检查签名，矿工检查费率，全网检查工作量。任何一层作假，都会在相邻层露出裂缝。

## @misconceptions
- **“比特币交易就是从 Alice 的账户扣钱、给 Bob 的账户加钱。”** —— 没有账户。交易整枚消耗 Alice 的两枚旧币（UTXO），再造出两枚新币：一枚给 Bob，一枚作为找零回到 Alice 自己手里（[[utxo]]）。
- **“手续费付给了 Bob，或者付给了钱包公司。”** —— 手续费是输入减输出的差额，没有收款人字段。它由打包这一块的矿工在币基交易里领取。
- **“交易一广播，付款就完成了。”** —— 广播之后只是进了各个节点自己的交易池。确认之前，一笔付更高手续费的冲突交易可以把它替换掉。按金额决定等几个确认。
- **“矿工决定 Alice 的交易是否有效。”** —— 有效与否由每个全节点按共识规则独立判断。矿工只决定打包哪些有效交易、按什么顺序打包。
- **“两个地址不同，别人就看不出它们属于同一个人。”** —— 两枚币一起作为输入出现，分析者就会把它们归为同一主人。地址不重复只是隐私的起点。
- **“等到 6 个确认，交易就绝对不可逆。”** —— 最终性是概率性的。Mallory 有 10% 算力时，6 个确认后追上的概率约 0.024%；有 30% 时仍有约 13%。6 这个数字只是一个常用的经验标准。

## @takeaways
- Alice 的一次付款同时穿过十层：货币、钥匙、脚本、字节、签名、手续费、网络、区块、确认、隐私与二层，每层对应课程的一个阶段。
- 所有权靠数学（签名承诺了 BIP143 摘要），顺序靠工作量（约 $D \times 2^{32}$ 次哈希），规则靠每个节点的独立检查，激励靠补贴加手续费。
- 手续费 = 输入 − 输出 = 1,045 聪 = 5 聪/vB × 209 vB；vsize 来自重量 $3 \times 154 + 371 = 833$ WU。
- 共识规则决定“有效”，政策决定“转发与打包”；0 确认可以被替换，确认数按金额选择。
- 链上付款会留下隐私足迹（共同输入、找零识别），闪电网络等二层用另一套取舍换来速度和低费用。

## @quiz
1. Carol 打包时把 Bob 的输出从 100,000 聪改成 10,000 聪，想把差额当作手续费收走。会发生什么？
   - [ ] 可以成功，因为矿工有权决定区块内容
   - [x] Alice 的签名覆盖了所有输出，改动后签名失效，全节点拒绝这个区块
   - [ ] 只有 Bob 的钱包会发现，其他节点不会
   - [ ] 要等 6 个确认后才会被发现
   > Alice 用的是 SIGHASH_ALL，BIP143 摘要包含所有输出。输出一改，摘要就变，签名验证失败。每个全节点都会拒绝这个区块，Carol 反而损失了整块奖励。
2. Alice 的交易 371 字节，却只按 209 vB 计费。主要原因是什么？
   - [ ] 钱包给了新用户折扣
   - [x] 217 个见证字节每个只算 1 WU，其余字节每个算 4 WU，再除以 4
   - [ ] 两个输入的签名被合并成了一个
   - [ ] 矿工只统计输出部分
   > 重量 $= 3 \times 154 + 371 = 833$ WU，vsize $= \lceil 833/4 \rceil = 209$ vB。见证折扣是 SegWit 的设计，与签名聚合无关。
3. Alice 的交易刚被 Dave 的节点接受进交易池。这时 Bob 可以确定什么？
   - [ ] 付款已不可逆转
   - [ ] 全网所有节点的交易池里都有同样的这笔交易
   - [x] 这笔交易目前满足 Dave 节点的共识规则和政策，但确认之前仍可能被一笔付更高费用的冲突交易替换
   - [ ] 下一个区块一定会包含它
   > 每个节点有自己的交易池，完全 RBF 下确认前的交易可以被替换。进池只说明“目前有效且符合这个节点的政策”，不说明已经写进历史。
4. Mallory 有全网 10% 的算力。Bob 等了 3 个确认后交出相机。Mallory 最终改写这笔付款的概率大约是多少？
   - [ ] 10%
   - [ ] 0.1%
   - [x] 约 1.3%
   - [ ] 0，因为 3 个确认后不可能被改写
   > 用白皮书公式 $P(0.1, 3) \approx 0.013$。它比 10% 小得多，因为落后的链要连续追赶；但它不是 0，最终性是概率性的。
5. 分析者 Eve 为什么能相当有把握地认为 80,000 聪和 45,000 聪两枚币属于同一个人？
   - [ ] 因为两个地址以同样的 `bc1q` 开头
   - [x] 因为它们作为输入出现在同一笔交易里，花费通常需要同一个钱包签名
   - [ ] 因为区块链上记录了 Alice 的姓名
   - [ ] 因为两枚币的金额相加是整数
   > 这是“共同输入所有权”经验法则。它不是证明（PayJoin 和 CoinJoin 会故意打破它），但对普通付款经常成立。所有 bc1q 地址的开头都一样，这说明不了什么。

## @further
- [比特币白皮书](https://bitcoin.org/bitcoin.pdf) —— 读完整门课后再读一遍，你会认出每一节对应的是哪一层。
- [BIP143：隔离见证的签名摘要](https://github.com/bitcoin/bips/blob/master/bip-0143.mediawiki) —— Alice 两个签名到底承诺了哪些字节的原始规范。
- [learnmeabitcoin：交易结构](https://learnmeabitcoin.com/technical/transaction/) —— 逐字段解释交易，可以和这一课的字节切面对照着读。
- [mempool.space](https://mempool.space/) —— 用真实交易练习“从上到下读一页浏览器”。
- [Mastering Bitcoin（第 3 版，开源）](https://github.com/bitcoinbook/bitcoinbook) —— 按同样的层次系统地讲一遍比特币。
- [Bitcoin Optech：Replace-by-fee](https://bitcoinops.org/en/topics/replace-by-fee/) —— 为什么 0 确认的交易可以被替换，以及规则的演变。

## @next
你已经能把一笔交易从钥匙读到哈希。这些规则写在代码的哪一行？谁在维护这份代码，你又能怎样参与？下一课 [[contribute]] 带你按图索骥，走进 Bitcoin Core 的源码。
