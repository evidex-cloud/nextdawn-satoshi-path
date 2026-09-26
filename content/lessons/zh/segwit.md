---
id: segwit
prereqs: raw-transaction, signatures, fees, block-size-war
demo: segwit
---

# 隔离见证：把签名搬出去

## @hook
2017 年以前，任何一个转发你交易的节点，都能在不碰金额和收款人的前提下，改掉这笔交易的编号 txid。同一笔付款，换了个编号，所有“指着旧编号”的后续交易都会作废。隔离见证（SegWit）把签名搬进一个 txid 不计算的“见证”区，一举修掉这个漏洞，顺带扩了容，还给 Taproot 铺好了轨道。

## @bridge
[[block-size-war]] 的结局是 SegWit 以软分叉激活；在 [[raw-transaction]] 里，我们已经在 Alice 的交易字节里见过 marker、flag 和 witness 这几个字段，在 [[signatures]] 里学过 ECDSA 的 $(r, s)$。这一课把这些线索接起来：签名为什么会让 txid 变来变去，SegWit 怎样用一次软分叉解决它。它打磨第 ① 把钥匙“所有权”（签名放在哪、脚本怎样升级），也是第 ③ 把钥匙“规则”的一次示范：怎样在不分裂网络的前提下改规则。

## @intuition
### 同一笔付款，两个编号

先看一笔真实的交易：区块 170 里，中本聪付给 Hal Finney 10 个比特币。它的 txid 是

`f4184fc596403b9d638783cf57adfe4c75c605f6356fbc91338530e9831e9e16`

txid 是整笔交易字节的 SHA256d 哈希（[[raw-transaction]]）。在 2017 年以前的传统交易里，**签名就写在交易字节里**（输入的 scriptSig 字段），所以签名也参与计算 txid。

麻烦在于，ECDSA 签名 $(r, s)$ 有一个数学上的“双胞胎”：把 $s$ 换成 $n - s$（$n$ 是曲线的阶），得到的 $(r, n-s)$ 同样能通过验证。Mallory 不知道任何私钥，只要在转发时把中本聪签名里的 $s$ 换掉，这笔交易就变成了：

- 付款人、收款人、金额：**完全不变**；
- 签名：**依然有效**；
- txid：变成 `25f6aa8849d1e2e328ace99d24011a3f4c877051300219ff2ab5b51dc189356f`。

这就叫**交易延展性**（transaction malleability）：交易的内容改不了，编号却能被第三方改掉。本课后面“动手玩一玩”里的实验室会用真实的 secp256k1 运算把这件事做一遍。

### 编号变了，为什么是个大问题

如果交易最终都会被确认，编号变一下似乎无所谓，钱照样到了 Hal 手里。问题出在**还没确认、就已经被别的交易引用**的情形。

一笔交易花掉一个币时，要写明“我花的是哪笔交易的第几个输出”，用的正是 txid（[[utxo]]）。设想 Alice 和 Bob 要开一个支付通道（[[payment-channels]]）：

1. Alice 先构造一笔**注资交易** F，把钱锁进一个需要两人共同签名的 2-of-2 地址，但先不广播；
2. Bob 签好一笔**退款交易** R，花 F 的输出，把钱退给 Alice。有了 R 的保障，Alice 才敢广播 F；
3. Alice 广播 F。Mallory 在网络上把 F 改成 F′，F′ 先被矿工确认。

R 里写的是 F 的 txid，而链上只有 F′。**R 作废了**，Alice 的钱被锁在一个必须由 Bob 配合才能动的地址里。

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="延展性让预签的子交易失效">
<defs><marker id="segwit-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="30" width="200" height="60" rx="10" class="fx-box"/><text x="120" y="55" text-anchor="middle" class="fx-t-b">注资交易 F</text><text x="120" y="75" text-anchor="middle" class="fx-mono">txid 3a7f…</text>
<rect x="460" y="30" width="200" height="60" rx="10" class="fx-ok"/><text x="560" y="55" text-anchor="middle" class="fx-t-b">退款交易 R（已预签）</text><text x="560" y="75" text-anchor="middle" class="fx-mono">花费 3a7f…:0</text>
<line x1="457" y1="60" x2="223" y2="60" class="fx-line-ok" marker-end="url(#segwit-ah1)"/>
<text x="340" y="50" text-anchor="middle" class="fx-t-sm">按 txid 引用</text>
<rect x="20" y="140" width="200" height="60" rx="10" class="fx-bad"/><text x="120" y="165" text-anchor="middle" class="fx-t-b">被改过的 F′（上链）</text><text x="120" y="185" text-anchor="middle" class="fx-mono">txid 9c2e…</text>
<line x1="120" y1="90" x2="120" y2="137" class="fx-line-bad fx-dash" marker-end="url(#segwit-ah1)"/>
<text x="130" y="118" class="fx-t-sm">Mallory 把 s 换成 n − s</text>
<rect x="460" y="140" width="200" height="60" rx="10" class="fx-bad"/><text x="560" y="165" text-anchor="middle" class="fx-t-b">R 指向一笔不存在的交易</text><text x="560" y="185" text-anchor="middle" class="fx-t-sm">作废，钱卡在 2-of-2 里</text>
<line x1="457" y1="170" x2="223" y2="170" class="fx-line-bad fx-dash"/>
<text x="340" y="162" text-anchor="middle" class="fx-t-bad">✗ 3a7f… 不在链上</text>
</svg>
<figcaption>图 1 · 延展性真正伤害的是“预先签好的子交易”。闪电网络、各种合约和交易所的提币追踪都依赖一个稳定的 txid。</figcaption>
</figure>

### SegWit 的办法：签名单独装订

SegWit（Segregated Witness，隔离见证）的想法一句话就能说清：**把签名从交易主体里挪出去，装进一个单独的“见证”（witness）区；txid 只对主体部分做哈希。**

签名仍然在区块里，仍然被每个全节点验证，只是不再参与计算 txid。Mallory 再怎么把 $s$ 换成 $n - s$，txid 都纹丝不动。Alice 付给 Bob 的那笔交易就是 SegWit 交易，它的 txid `b8f86e95…a99b` 不会被任何第三方改掉。

<figure>
<svg viewBox="0 0 700 250" role="img" aria-label="传统交易与 SegWit 交易的布局">
<text x="20" y="28" class="fx-t-b">传统交易</text>
<rect x="20" y="40" width="80" height="40" rx="5" class="fx-box2"/><text x="60" y="65" text-anchor="middle" class="fx-t-sm">版本</text>
<rect x="100" y="40" width="250" height="40" rx="5" class="fx-box2"/><text x="170" y="65" text-anchor="middle" class="fx-t-sm">输入</text>
<rect x="240" y="46" width="100" height="28" rx="4" class="fx-bad"/><text x="290" y="65" text-anchor="middle" class="fx-t-sm">scriptSig：签名</text>
<rect x="350" y="40" width="200" height="40" rx="5" class="fx-box2"/><text x="450" y="65" text-anchor="middle" class="fx-t-sm">输出</text>
<rect x="550" y="40" width="90" height="40" rx="5" class="fx-box2"/><text x="595" y="65" text-anchor="middle" class="fx-t-sm">锁定时间</text>
<line x1="20" y1="92" x2="640" y2="92" class="fx-line-bad"/><text x="330" y="108" text-anchor="middle" class="fx-t-bad">txid 覆盖全部字节，包括签名</text>
<text x="20" y="148" class="fx-t-b">SegWit 交易</text>
<rect x="20" y="160" width="60" height="40" rx="5" class="fx-box2"/><text x="50" y="185" text-anchor="middle" class="fx-t-sm">版本</text>
<rect x="80" y="160" width="50" height="40" rx="5" class="fx-hl"/><text x="105" y="185" text-anchor="middle" class="fx-t-sm">00 01</text>
<rect x="130" y="160" width="160" height="40" rx="5" class="fx-box2"/><text x="210" y="185" text-anchor="middle" class="fx-t-sm">输入（scriptSig 为空）</text>
<rect x="290" y="160" width="170" height="40" rx="5" class="fx-box2"/><text x="375" y="185" text-anchor="middle" class="fx-t-sm">输出</text>
<rect x="460" y="160" width="130" height="40" rx="5" class="fx-ok"/><text x="525" y="185" text-anchor="middle" class="fx-t-sm">见证：签名、公钥</text>
<rect x="590" y="160" width="80" height="40" rx="5" class="fx-box2"/><text x="630" y="185" text-anchor="middle" class="fx-t-sm">锁定时间</text>
<line x1="20" y1="212" x2="80" y2="212" class="fx-line-ok"/><line x1="130" y1="212" x2="460" y2="212" class="fx-line-ok"/><line x1="590" y1="212" x2="670" y2="212" class="fx-line-ok"/>
<text x="345" y="232" text-anchor="middle" class="fx-t-ok">txid 只覆盖绿线下的部分；wtxid 覆盖全部</text>
</svg>
<figcaption>图 2 · 同样四块内容，SegWit 多了 marker 和 flag 两个字节（00 01），签名挪进了末尾的见证区。txid 跳过 marker、flag 和见证。</figcaption>
</figure>

> [!THINK] 签名不再参与 txid，那别人能不能把 Alice 的签名换成一个假的，而 txid 不变？
> 先想想节点在确认一笔交易时检查什么。
> ---
> 可以换，但换上去的东西必须仍然能通过脚本验证，否则整笔交易无效、根本进不了区块。签名本身承诺了交易的金额和去向，所以任何能通过验证的见证，花钱的方式都和原来一样。最坏的结果只是 wtxid 变了，而没有任何交易按 wtxid 引用父交易。

## @mechanics
### ① 延展性从哪里来

**第三方延展：$s \to n - s$。**回忆 ECDSA 的验证（[[signatures]]）：验证者计算一个点，检查它的 $x$ 坐标是否等于 $r$：

$$
X = s^{-1}\,(z\,G + r\,Q), \qquad \text{有效} \iff x(X) \bmod n = r
$$

- $z$：签名哈希（sighash），代表“签的是什么”；
- $Q$：签名者的公钥；$G$：生成点；$n$：群的阶。

把 $s$ 换成 $s' = n - s \equiv -s \pmod n$，得到 $X' = (-s)^{-1}(zG + rQ) = -X$。点 $-X$ 是 $X$ 关于 $x$ 轴的镜像，**$x$ 坐标完全相同**，所以 $(r, n-s)$ 照样有效。

> [!EXAMPLE] 在区块 170 上真做一次
> 中本聪的签名：$r$ = `4e45e169…b8cd41`，$s$ = `181522ec…8d1d09`。换成 $n - s$ = `e7eadd13…a92438`，用真实的签名哈希 `7a05c614…0bcb19` 和中本聪的公钥重新验证，结果仍为真。新的 $s$ 最高位是 1，DER 编码要补一个 `00`，签名从 71 字节变成 72 字节（含 1 字节 sighash 类型），整笔交易从 275 字节变成 276 字节，txid 从 `f4184fc5…9e16` 变成 `25f6aa88…356f`。

**其他第三方延展：**早年的 DER 编码允许多种写法（2015 年的 BIP66 软分叉强制严格 DER）；scriptSig 里可以多塞一个没用的数据（后面的实验室会演示在区块 170 上前面加一个 `OP_1`，照样有效）；`OP_CHECKMULTISIG` 会多弹出一个“哑元”，它的值可以随便改。

**签名者延展：**私钥持有者自己可以用另一个 nonce 重新签一次，得到另一个有效签名、另一个 txid。这一类没法用“规定唯一写法”来堵。

2015 年前后，开发者一处处打补丁：BIP66 进了共识；低 S 值（low-S）成了中继政策，节点拒绝转发高 S 的交易。但政策只约束转发，矿工仍然可以打包被改过的交易（[[policy-vs-consensus]]）；试图系统列举所有延展来源的 BIP62 最终被撤回。**打补丁永远补不完，SegWit 换了一个思路：让 txid 根本不看签名。**

> [!HISTORY] Mt. Gox 与延展性
> 2014 年 2 月，Mt. Gox 以“交易延展性”为由暂停提币，随后宣布损失约 85 万枚比特币。苏黎世联邦理工学院的研究者分析了当时网络上的延展交易，发现利用延展性的攻击量远不足以解释这笔损失。延展性真实存在，但它不是 Mt. Gox 倒闭的主要原因。

### ② txid 与 wtxid：新的序列化

SegWit 交易在版本号后面加两个字节：marker `00` 和 flag `01`，再在输出之后、锁定时间之前放入每个输入的见证栈（BIP141、BIP144）。两个编号分别是：

$$
\begin{aligned}
\text{txid} &= \text{reverse}\big(\HASH(\text{version} \,\|\, \text{inputs} \\
&\qquad \,\|\, \text{outputs} \,\|\, \text{locktime})\big) \\
\text{wtxid} &= \text{reverse}\big(\HASH(\text{version} \,\|\, \texttt{00 01} \,\|\, \text{inputs} \\
&\qquad \,\|\, \text{outputs} \,\|\, \text{witness} \,\|\, \text{locktime})\big)
\end{aligned}
$$

- $\HASH$：SHA256d；reverse：显示时字节倒序（[[math-toolkit]]）；
- inputs 里原生 SegWit 输入的 scriptSig 必须为空；
- witness：每个输入一组数据，比如 P2WPKH 输入是“签名、公钥”两项。

> [!ALICE] Alice 的两个编号
> Alice 的交易有 154 字节主体、371 字节总长，txid 为 `b8f86e95…a99b`，wtxid 为 `a5464cd0…b366`。在实验室里把第一个签名的 $s$ 换成 $n - s$：签名仍然有效，txid 一个字符都不变，wtxid 变成 `ca11da0f…7523`，总长多 1 字节。Bob 手里任何引用 `b8f86e95…:0` 的交易都安然无恙。

原生 SegWit 输入的 scriptSig 必须为空，否则整笔交易无效，这一条共识规则顺手堵住了“往 scriptSig 里塞数据”的延展方式。注意：**只要交易里还有一个传统输入，那个输入的签名仍然参与 txid，整笔交易依然可被延展。**这就是闪电通道要求注资交易只使用 SegWit 输入的原因。

SegWit 输出长这样：`OP_0 <20 字节>` 是 P2WPKH（公钥哈希），`OP_0 <32 字节>` 是 P2WSH（脚本哈希）。开头那个 `OP_0` 是**见证版本号**，可以取 0 到 16。版本 1 后来留给了 [[taproot]]。

### ③ 软分叉的戏法

放宽规则就是硬分叉，而 SegWit 是软分叉，它是怎么做到的？

**旧节点眼里的 SegWit 输出。**旧节点看到锁定脚本 `OP_0 <20 字节>`，而花费它的 scriptSig 是空的。按旧规则执行：先压入一个空值，再压入 20 字节的数据，栈顶非零，脚本成功。**在旧节点眼里，这是一个“任何人都能花”的输出。**新节点则额外执行见证规则：必须提供与哈希匹配的公钥和有效签名。新规则只是在旧规则的基础上**再加限制**，所以是软分叉（[[forks]]）。

只要多数算力执行新规则，偷花 SegWit 输出的区块就会被新节点拒绝、被多数算力孤立，旧节点也会跟着更长的有效链走。旧节点对这类输出的安全性，从“自己验证”退化成了“相信多数矿工”，这也是软分叉的代价。

**旧节点看到的区块。**新节点把区块转发给旧节点时去掉见证数据。旧节点只看到主体部分，它必须满足老的 1,000,000 字节上限。SegWit 的新上限按“重量”计算（下一节），而它恰好保证了这一点：

$$
\begin{aligned}
& 3 \times \text{base} + \text{total} \le 4{,}000{,}000 \ \text{且}\ \text{total} \ge \text{base} \\
\;\Rightarrow\; & 4 \times \text{base} \le 4{,}000{,}000 \\
\;\Rightarrow\; & \text{base} \le 1{,}000{,}000
\end{aligned}
$$

- base：去掉见证后的字节数（旧节点看到的部分）；
- total：含见证的全部字节数。

**见证也要上锁：见证承诺。**见证不在 txid 里，那区块头怎样承诺见证数据不被调包？SegWit 用所有交易的 wtxid 另建一棵默克尔树（币基交易的 wtxid 记作全 0），把它的根放进币基交易的一个输出里（[[coinbase]]、[[merkle-trees]]）：

$$
\text{commitment} = \HASH(\text{witness root} \,\|\, \text{reserved value})
$$

- witness root：所有 wtxid 组成的默克尔树的根；
- reserved value：币基交易见证里的 32 字节保留值（通常为全 0，留作将来扩展）；
- 这个承诺写在币基交易的一个输出里，脚本为 `OP_RETURN` 加上 `aa21a9ed` 开头的 36 字节数据。

币基交易的 txid 进入普通默克尔根，普通默克尔根进入区块头，于是区块头间接锁住了每一个见证字节。

### ④ 重量：见证为什么打折

SegWit 把区块上限从“1,000,000 字节”换成了“4,000,000 重量单位（WU）”：

$$
\begin{aligned}
\text{weight} &= 3 \times \text{base} + \text{total} = 4 \times \text{base} + \text{witness}, \\
\text{vsize} &= \left\lceil \frac{\text{weight}}{4} \right\rceil
\end{aligned}
$$

- 主体字节每个算 4 WU，见证字节每个算 1 WU；
- vsize（虚拟字节，vB）是手续费的计价单位（[[fees]]）。

> [!EXAMPLE] Alice 的交易：833 WU、209 vB
> $\text{weight} = 3 \times 154 + 371 = 833$ WU，$\text{vsize} = \lceil 833/4 \rceil = 209$ vB，按 5 聪/vB 付 1,045 聪。如果同一笔 2 进 2 出的付款用传统的 `1…` 地址，签名和公钥全在 scriptSig 里，约 374 字节、374 vB，要付 1,870 聪，贵了约 79%。

见证比例越高，同样 400 万 WU 能装下的原始字节越多。若一个区块里见证字节占比为 $w$，则

$$
\text{区块最大字节数} = \frac{4\ \text{MB}}{4 - 3w}
$$

$w = 0$ 时是 1 MB，和 SegWit 之前一样；Alice 的交易 $w = 217/371 \approx 58.5\%$，这样的交易填满一个区块约 $4/(4 - 1.755) \approx 1.78$ MB；$w$ 趋近 1 时逼近 4 MB。

::demo[segwit-weight]

**为什么偏偏给见证打折？**官方理由是**成本不对称**：交易输出会进入 UTXO 集合，每个全节点都要长期保存它、随时查询，截至 2026 年 9 月约有 1.66 亿个；而见证数据验证完就不再需要，可以剪枝。打折让“花掉 UTXO”（见证多）相对“制造 UTXO”（输出多）更便宜，鼓励大家整理零钱、控制 UTXO 集合的增长。另一个现实理由是，只有这样才能在不碰旧的 1 MB 规则的前提下增加容量。

折扣也有批评者。2023 年起的铭文（inscriptions）把图片等数据塞进 Taproot 见证，正是利用了见证便宜这一点；有人因此主张重新审视折扣，有人认为数据只要付了费就是合法的区块空间使用。[[data-on-chain]] 会把两边的论证摆开。

### ⑤ 顺带解决的问题，与留下的遗产

- **签名哈希修好了。**SegWit 输入用 BIP143 的新签名哈希：中间结果可以缓存，验证工作量随输入数线性增长，不再是平方级；签名还直接承诺了被花费的金额，硬件钱包不用下载父交易就能确认手续费（[[sighash]]）。
- **脚本可以升级了。**见证版本号给了未来 16 个“新脚本系统”的插槽，未定义的版本在今天的规则下任何人可花，将来可以用软分叉赋予含义。2021 年的 [[taproot]] 就是版本 1。
- **更好的地址。**BIP173 的 Bech32 地址（`bc1q…`）全小写、带有强大的纠错校验码；版本 1 以后改用修正过的 Bech32m（`bc1p…`，见 [[address-types]]）。
- **更安全的多签。**P2WSH 用 32 字节 SHA-256 代替 P2SH 的 20 字节哈希，抗碰撞强度从约 $2^{80}$ 提高到约 $2^{128}$，堵住了多方合作场景下的碰撞攻击隐患。
- **闪电网络可以动工了。**稳定的 txid 让“先签子交易、再广播父交易”变得安全，这是支付通道的地基。

**激活。**SegWit 从 2016 年 11 月起开放 BIP9 信号，经过 [[block-size-war]] 里那一系列波折，2017 年 8 月 9 日在区块 479,808 锁定，8 月 24 日在区块 481,824 激活。

> [!FACT] 截至 2026 年 9 月
> 原生 SegWit v0（`bc1q…`）占链上输入的绝大多数，Taproot 输入仍是少数。原始区块数据每月约增长 7 GB，折合每块平均约 1.6 MB，高于旧的 1 MB，这部分增量主要来自见证折扣。

## @analogy
把一笔交易想成一个**挂号信封**，邮局按信封的样子给它编一个追踪号。

在传统做法里，追踪号是对整个信封拍照算出来的，包括封口上的签名。签名有好几种“等价的写法”，一个多事的邮递员可以把封口的签名描成另一种写法：信的内容一字未改，收件人也没变，追踪号却变了。如果你早就寄出了第二封信，写着“请参照追踪号 3a7f 的包裹”，这封信就对不上号了。

SegWit 的做法是：追踪号只根据**信封里的内容**计算，签名改放在信封外的一个透明夹层里（见证）。邮局照样检查夹层里的签名是否有效，但追踪号不再看它。邮递员再怎么描签名，追踪号都不会变；你后续所有“参照某号包裹”的信都安全了。夹层还按更便宜的邮资计价，因为它只需在收件时检查一次，之后可以不再存放。

这个比喻有两处不准。第一，见证并没有被“拿走”：全节点依然下载、验证并保存它，它只是不参与 txid。第二，真正的邮资折扣背后是 UTXO 集合的成本不对称，邮局没有对应的东西。

## @misconceptions
- **“SegWit 把签名从区块链上删掉了。”** —— 没有。签名仍然在区块里，每个全节点都下载、验证、保存它们。SegWit 只是让签名不参与 txid 的计算，并在重量上打折。
- **“延展性能让攻击者偷钱或改收款人。”** —— 不能。金额和去向都被签名承诺，改了签名就会失效。延展性只能改编号，伤害的是依赖未确认 txid 的后续交易。
- **“SegWit 交易完全不可延展。”** —— 只有全部输入都是 SegWit 时，第三方才改不了 txid。交易里只要有一个传统输入，那个输入的 scriptSig 仍在 txid 里，照样可被延展。wtxid 也仍然可以变。
- **“没升级的旧节点从此没法验证区块了。”** —— 旧节点照常验证它懂的所有规则，对 SegWit 输出则把它们当作任何人可花、相信多数算力执行新规则。这是软分叉兼容性的代价，但旧节点不会被踢出网络。
- **“见证折扣是为铭文设计的。”** —— 折扣在 2017 年就已存在，理由是 UTXO 成本不对称和兼容旧上限；铭文是 2023 年才出现的用法。折扣是否该调整，是今天仍在进行的辩论。

## @takeaways
- 交易延展性：第三方可以在不改内容的情况下改变传统交易的 txid，例如把 ECDSA 的 $s$ 换成 $n - s$。
- 它伤害的是预先签好、按 txid 引用父交易的子交易，比如支付通道的退款交易。
- SegWit 把签名移入见证，txid 只哈希非见证部分；wtxid 覆盖全部，并通过币基交易里的见证承诺锁进区块。
- 软分叉的关键：旧节点把 SegWit 输出看作任何人可花，只看到不超过 1 MB 的去见证区块。
- 重量 $= 3 \times \text{base} + \text{total}$，上限 4,000,000 WU；Alice 的交易 833 WU、209 vB。见证版本号为 Taproot 铺好了路。

## @quiz
1. Mallory 把区块 170 那笔传统交易签名里的 $s$ 换成 $n - s$。结果是什么？
   - [ ] 签名失效，交易被拒绝
   - [x] 签名仍然有效，金额与收款人不变，但 txid 变了
   - [ ] 钱被转到了 Mallory 的地址
   - [ ] txid 不变，只有 wtxid 变了
   > $(r, n-s)$ 对应的点是原来那个点的镜像，$x$ 坐标相同，所以仍然有效。签名写在 scriptSig 里、参与 txid 计算，所以 txid 变了。“只有 wtxid 变”是 SegWit 交易的情形，而且传统交易根本没有单独的见证区。
2. 对 Alice 的 SegWit 交易做同样的操作，会怎样？
   - [ ] txid 和 wtxid 都变
   - [ ] 交易失效，因为 SegWit 要求低 S 值
   - [x] txid 不变，wtxid 改变
   - [ ] 两个编号都不变
   > 签名在见证里，txid 不看见证，所以不变；wtxid 覆盖全部字节，所以变了。低 S 值是中继政策，不是共识规则，高 S 的签名在共识上仍然有效。
3. 一笔交易主体（去掉见证）154 字节，总长 371 字节。它的重量和虚拟大小是多少？
   - [ ] 371 WU，93 vB
   - [x] 833 WU，209 vB
   - [ ] 1,484 WU，371 vB
   - [ ] 616 WU，154 vB
   > $\text{weight} = 3 \times 154 + 371 = 833$，$\text{vsize} = \lceil 833/4 \rceil = 209$。1,484 WU 是把全部字节都按 4 倍计算的结果，也就是没有见证折扣时的情形。
4. 为什么支付通道要求注资交易的 txid 在广播前后都不能被改变？
   - [ ] 因为 txid 决定了通道的容量
   - [ ] 因为矿工按 txid 排序打包
   - [x] 因为退款交易在注资交易上链前就已签好，它按 txid 引用注资交易的输出
   - [ ] 因为 txid 里包含双方的私钥
   > 退款（或承诺）交易预先签名并引用注资交易的 txid。一旦上链的是被延展过的版本，这些预签交易全部失效，资金可能被卡在 2-of-2 里。
5. 一个没有升级的旧节点看到锁定脚本 `OP_0 <20 字节>`，而花费它的 scriptSig 为空。它怎样判断？
   - [ ] 拒绝，因为它不认识这种脚本
   - [x] 接受，在旧规则下栈顶非零，这是“任何人可花”的输出
   - [ ] 要求提供 DER 签名
   - [ ] 把它当作 P2SH 处理
   > 旧规则只看到两个压栈操作，栈顶是非零的 20 字节数据，脚本成功。新节点额外要求见证里有匹配的公钥和签名。新规则只加限制，所以 SegWit 是软分叉。
6. 见证字节只按 1 WU 计、主体字节按 4 WU 计，主要理由是什么？
   - [ ] 见证数据不需要验证
   - [x] 见证在验证后可以剪枝，不进入每个节点都要长期保存的 UTXO 集合
   - [ ] 见证数据是压缩过的
   - [ ] 为了让矿工收更少的手续费
   > 输出会变成 UTXO，全节点要长期保存、随时查询；见证验证完就不再需要。打折让花费 UTXO 相对便宜，抑制 UTXO 集合膨胀。见证当然需要验证，每个签名都要检查。

## @further
- [BIP141：隔离见证（共识层）](https://github.com/bitcoin/bips/blob/master/bip-0141.mediawiki) —— 见证程序、重量、见证承诺的正式定义。
- [BIP143：SegWit v0 的签名哈希](https://github.com/bitcoin/bips/blob/master/bip-0143.mediawiki) —— 线性哈希与金额承诺，附完整测试向量。
- [BIP144：SegWit 的序列化与 P2P 传输](https://github.com/bitcoin/bips/blob/master/bip-0144.mediawiki) —— marker、flag 与 wtxid 的来源。
- [BIP62：延展性来源清单（已撤回）](https://github.com/bitcoin/bips/blob/master/bip-0062.mediawiki) —— 列举了多种延展方式，读完就明白为什么“逐个打补丁”走不通。
- [Decker 与 Wattenhofer：交易延展性与 MtGox（2014）](https://arxiv.org/abs/1403.6676) —— 用真实网络数据检验 Mt. Gox 的说法。
- [BIP173：Bech32 地址格式](https://github.com/bitcoin/bips/blob/master/bip-0173.mediawiki) —— `bc1q…` 地址与它的纠错校验码。

## @next
SegWit 让签名搬了家，也留下了一个空着的插槽：见证版本 1。要填进去的新脚本系统，需要一种比 ECDSA 更好的签名：体积固定、证明更简洁，还能把多个签名“加”成一个。下一课 [[schnorr]] 就来拆这种可以相加的签名。
