---
id: build-tx
prereqs: raw-transaction, sighash, signatures, hd-wallets, fees, rpc
demo: build-tx
---

# 用代码构造并签名一笔交易

## @hook
前面学过的东西（私钥、UTXO、脚本、签名哈希、ECDSA、SegWit 序列化）会在大约 30 行代码里汇合。这一课从 Alice 的 12 个助记词出发，用代码重建那笔真实的 371 字节交易。每一个中间值都必须和已发布的交易逐字节相同，差一个字节，签名就作废。

## @bridge
[[raw-transaction]] 教我们**读**一笔交易，[[sighash]] 讲清签名到底签了什么，[[signatures]] 推导了 ECDSA，[[hd-wallets]] 说明钥匙从哪来，[[fees]] 算出了 209 vB 和 1,045 聪，上一课 [[rpc]] 又给了我们一个可以试运行交易的节点。现在把方向反过来：自己**写**一笔交易。这一课打磨第 ① 把钥匙“所有权”（签名就是所有权的证明），同时要满足第 ③ 把钥匙“规则”（节点会逐条检查我们写出的每个字节）。

## @intuition
### 从“读”到“写”

Alice 在钱包里点“发送”的那一瞬间，钱包在几毫秒内做完了一整条流水线。我们把它拆成九步，一步一步手工重做：

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="构造并签名一笔交易的九个步骤">
<defs><marker id="build-tx-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="20" width="120" height="58" rx="9" class="fx-purple"/><text x="70" y="45" text-anchor="middle" class="fx-t-b">① 种子</text><text x="70" y="64" text-anchor="middle" class="fx-t-sm">12 词 → 64 字节</text>
<rect x="145" y="20" width="120" height="58" rx="9" class="fx-purple"/><text x="205" y="45" text-anchor="middle" class="fx-t-b">② 私钥</text><text x="205" y="64" text-anchor="middle" class="fx-t-sm">BIP84 路径</text>
<rect x="280" y="20" width="120" height="58" rx="9" class="fx-blue"/><text x="340" y="45" text-anchor="middle" class="fx-t-b">③ 输出</text><text x="340" y="64" text-anchor="middle" class="fx-t-sm">地址 → 脚本</text>
<rect x="415" y="20" width="120" height="58" rx="9" class="fx-blue"/><text x="475" y="45" text-anchor="middle" class="fx-t-b">④ 骨架</text><text x="475" y="64" text-anchor="middle" class="fx-t-sm">154 字节，txid 定了</text>
<rect x="550" y="20" width="120" height="58" rx="9" class="fx-hl"/><text x="610" y="45" text-anchor="middle" class="fx-t-b">⑤ 原像</text><text x="610" y="64" text-anchor="middle" class="fx-t-sm">BIP143，182 字节</text>
<rect x="550" y="150" width="120" height="58" rx="9" class="fx-hl"/><text x="610" y="175" text-anchor="middle" class="fx-t-b">⑥ 签名哈希</text><text x="610" y="194" text-anchor="middle" class="fx-t-sm">z = SHA256d</text>
<rect x="415" y="150" width="120" height="58" rx="9" class="fx-hl"/><text x="475" y="175" text-anchor="middle" class="fx-t-b">⑦ 签名</text><text x="475" y="194" text-anchor="middle" class="fx-t-sm">RFC 6979 + low-S</text>
<rect x="280" y="150" width="120" height="58" rx="9" class="fx-hl"/><text x="340" y="175" text-anchor="middle" class="fx-t-b">⑧ DER</text><text x="340" y="194" text-anchor="middle" class="fx-t-sm">+ 01 → 72/71 字节</text>
<rect x="10" y="150" width="255" height="58" rx="9" class="fx-ok"/><text x="137" y="175" text-anchor="middle" class="fx-t-b">⑨ 见证 → 371 字节成品</text><text x="137" y="194" text-anchor="middle" class="fx-t-sm">weight 833 · vsize 209 · 和原件逐字节相同</text>
<line x1="130" y1="49" x2="142" y2="49" class="fx-line" marker-end="url(#build-tx-ah1)"/>
<line x1="265" y1="49" x2="277" y2="49" class="fx-line" marker-end="url(#build-tx-ah1)"/>
<line x1="400" y1="49" x2="412" y2="49" class="fx-line" marker-end="url(#build-tx-ah1)"/>
<line x1="535" y1="49" x2="547" y2="49" class="fx-line" marker-end="url(#build-tx-ah1)"/>
<line x1="610" y1="78" x2="610" y2="147" class="fx-line" marker-end="url(#build-tx-ah1)"/>
<line x1="550" y1="179" x2="538" y2="179" class="fx-line" marker-end="url(#build-tx-ah1)"/>
<line x1="415" y1="179" x2="403" y2="179" class="fx-line" marker-end="url(#build-tx-ah1)"/>
<line x1="280" y1="179" x2="268" y2="179" class="fx-line" marker-end="url(#build-tx-ah1)"/>
<path d="M205,78 C205,120 400,110 470,148" class="fx-line-hl fx-dash" marker-end="url(#build-tx-ah1)"/>
<text x="300" y="120" class="fx-t-sm">私钥只在第 ⑦ 步用到</text>
<text x="340" y="238" text-anchor="middle" class="fx-t-sm">紫：钥匙　蓝：交易本体　橙：签名　绿：成品</text>
</svg>
<figcaption>图 1 · 九步流水线。注意私钥只在第 ⑦ 步出场：其余步骤都是公开数据的搬运和哈希。这也是硬件钱包能把私钥关在设备里的原因。</figcaption>
</figure>

整条流水线里只有两种操作：**按固定格式摆放字节**，以及**对某些字节做哈希或签名**。没有任何一步需要“理解”交易的含义。这正是比特币严格的地方：节点只认字节，不认意图。

> [!ALICE] 要重建的就是这一笔
> 输入：Alice 的两枚币，80,000 聪（路径 m/84'/0'/0'/0/0）和 45,000 聪（m/84'/0'/0'/0/1）。输出：100,000 聪给 Bob（`bc1q7xrw…wa7`），23,955 聪找零给自己（`bc1qnrg5…qhc`）。手续费 1,045 聪 = 5 sat/vB × 209 vB。目标：txid `b8f86e95…a99b`，371 字节，和 `_cast.js` 里的 `ALICE_TX.hex` 一字不差。

### 一个先有鸡还是先有蛋的问题

签名要覆盖全部输出，其中包括找零金额；找零金额取决于手续费；手续费等于费率乘以交易大小；而交易大小又取决于签名有多长。签名要等手续费定了才能做，手续费却要等签名做完才知道？

> [!THINK] 钱包怎样打破这个循环？
> 提示：签名的长度能差多少？
> ---
> 签名长度只会在很小的范围里变动：DER 签名加上 1 字节的 SIGHASH 标志，最长 72 字节。钱包先**按最坏情况估算**大小：每个签名都当作 72 字节，得到 vsize；据此定下手续费和找零；然后才签名。Alice 的实际签名是 72 和 71 字节，估算时两个都按 72 算，总字节 372、权重 834，vsize 是 $\lceil 834/4 \rceil = 209$，和实际的 209 一样。最多多付 1 vB 左右的手续费，却永远不会少付。

## @mechanics
### ① 钥匙：从 12 个词到两把私钥

第一步和 [[bip39]]、[[hd-wallets]] 完全一样：12 个词经 PBKDF2-HMAC-SHA512 拉伸 2,048 轮，得到 64 字节种子；HMAC-SHA512(“Bitcoin seed”, 种子) 给出主私钥和链码；再沿 BIP84 路径逐级派生。

| 路径 | 压缩公钥（33 字节） | HASH160（地址里的 20 字节） |
|---|---|---|
| m/84'/0'/0'/0/0 | `02945066…15665e` | `5d49b61f4cdc78909ab6575dcc873d629668a6f6` |
| m/84'/0'/0'/0/1 | `0201cbf1…616e30` | `576f804639513c2186118cc534baba02ff337b73` |

把 HASH160 用 bech32 编码，就得到 Alice 两枚币所在的地址 `bc1qt4ym…awv7` 和 `bc1q2ahc…4huy`。这是第一个核对点：派生出的地址必须和币所在的地址一致，否则就是路径或脚本类型选错了（[[derivation-paths]] 里“恢复钱包余额为零”的经典原因）。

> [!WARN] 教学助记词是公开的
> Alice 的助记词写在课程源码里，任何人都能算出这两把私钥。它只用来学习。绝不要往这些地址转真币，也不要把你自己的助记词粘进任何网页或脚本。

### ② 输出与未签名骨架

先把地址“翻译”回锁定脚本。P2WPKH 地址解码后是见证版本 0 和 20 字节程序，对应的脚本是 `00 14 <20 字节>`：

- Bob：`0014f186e130671fdf5038f7bea102d4503ce19a83fe`
- 找零：`001498d148d8229c442bf84766afb888b29c2a1028a5`

金额写成 8 字节小端整数：100,000 = 0x0186a0 → `a086010000000000`；23,955 = 0x5d93 → `935d000000000000`。交易里没有“手续费”字段，它是隐含的差额：

$$
\text{fee} = \sum \text{inputs} - \sum \text{outputs}
$$

- $\sum \text{inputs}$：被花掉的币的金额之和，交易里并不写，节点从 UTXO 集合查；
- $\sum \text{outputs}$：新输出的金额之和。

代入 Alice 的数字：

$$
\text{fee} = (80{,}000 + 45{,}000) - (100{,}000 + 23{,}955) = 1{,}045\ \text{sat}
$$

这就是为什么漏写找零输出是最贵的错误：少写的那部分会全部变成手续费。

输入部分：前一笔交易的 txid **字节倒序**（显示用的十六进制是大端序，序列化时要反过来，见 [[math-toolkit]]），加 4 字节小端的输出序号、一个空的 scriptSig（长度 `00`），以及 sequence `fdffffff`（0xfffffffd：按 BIP125 的约定表示“可被替换”；最高位是 1，所以不启用相对时间锁，见 [[timelocks]]）。最后是 4 字节 locktime `00000000`。拼起来正好 154 字节。

这 154 字节有一个惊人的性质：**txid 现在就已经确定了。**

$$
\text{txid} = \operatorname{reverse}\big(\HASH(\text{154 个非见证字节})\big)
$$

- $\HASH$：SHA-256 连做两次；
- $\operatorname{reverse}$：把 32 字节倒过来，才是浏览器里显示的样子。

SegWit 把签名挪到了见证区，txid 只看非见证字节，所以还没签名，txid 就已经是 `b8f86e95…a99b`（[[segwit]]）。用 Python 标准库就能验证：

```python
import hashlib
raw = bytes.fromhex(
    "0200000002b3649f35d329e71ab67ec5f87bbf1bd19ccb547255ac40f183c3b9ae4b8532c8"
    "0100000000fdffffff4f93b1f54f58955788d267a5105b4032690367083f6e6a22d98c207f"
    "22d741bf0000000000fdffffff02a086010000000000160014f186e130671fdf5038f7bea1"
    "02d4503ce19a83fe935d00000000000016001498d148d8229c442bf84766afb888b29c2a10"
    "28a500000000")
print(len(raw), hashlib.sha256(hashlib.sha256(raw).digest()).digest()[::-1].hex())
# 154 b8f86e95fafa9057327eefce504d9beadc17f7d2894a0acf236c7dc45dfea99b
```

### ③ 签名哈希：拼出 BIP143 原像

签名不是签“整笔交易”，而是签一个 32 字节的摘要 $z$。BIP143 规定了怎样为每个输入拼出这个摘要的原像（[[sighash]]）：

$$
\begin{aligned}
z_i = \HASH\big( & \text{ver} \,\|\, H_{\text{prevouts}} \,\|\, H_{\text{seq}} \\
& \,\|\, \text{outpoint}_i \,\|\, \text{scriptCode}_i \,\|\, \text{amount}_i \\
& \,\|\, \text{nSeq}_i \,\|\, H_{\text{outputs}} \,\|\, \text{locktime} \,\|\, \text{type}\big)
\end{aligned}
$$

- $\|$：字节拼接；
- $H_{\text{prevouts}}$：所有输入的 outpoint（txid + 序号）拼起来做 SHA256d；
- $H_{\text{seq}}$：所有输入的 sequence 拼起来做 SHA256d；
- $H_{\text{outputs}}$：所有输出（金额 + 脚本）拼起来做 SHA256d；
- $\text{outpoint}_i$、$\text{nSeq}_i$：正在签的这个输入自己的数据；
- $\text{scriptCode}_i$：对 P2WPKH 来说就是等价的 P2PKH 脚本 `76a914<HASH160>88ac`；
- $\text{amount}_i$：被花的这枚币的金额，8 字节；
- $\text{type}$：签名类型，这里是 SIGHASH_ALL，写成 4 字节 `01000000`。

<figure>
<svg viewBox="0 0 680 300" role="img" aria-label="BIP143 原像的十个字段">
<text x="20" y="22" class="fx-t-b">输入 0 的原像（182 字节）</text>
<text x="660" y="22" text-anchor="end" class="fx-t-sm">条长 ∝ 字节数</text>
<rect x="150" y="34" width="18" height="18" class="fx-box2"/><text x="140" y="48" text-anchor="end" class="fx-t">nVersion</text><text x="176" y="48" class="fx-t-sm">4 · 02000000</text>
<rect x="150" y="58" width="140" height="18" class="fx-blue"/><text x="140" y="72" text-anchor="end" class="fx-t">hashPrevouts</text><text x="298" y="72" class="fx-t-sm">32 · 两个 outpoint 的 SHA256d</text>
<rect x="150" y="82" width="140" height="18" class="fx-blue"/><text x="140" y="96" text-anchor="end" class="fx-t">hashSequence</text><text x="298" y="96" class="fx-t-sm">32 · 两个 sequence 的 SHA256d</text>
<rect x="150" y="106" width="158" height="18" class="fx-hl"/><text x="140" y="120" text-anchor="end" class="fx-t">outpoint</text><text x="316" y="120" class="fx-t-sm">36 · 本输入花的是哪枚币</text>
<rect x="150" y="130" width="114" height="18" class="fx-hl"/><text x="140" y="144" text-anchor="end" class="fx-t">scriptCode</text><text x="272" y="144" class="fx-t-sm">26 · 1976a914…88ac</text>
<rect x="150" y="154" width="35" height="18" class="fx-bad"/><text x="140" y="168" text-anchor="end" class="fx-t">amount</text><text x="193" y="168" class="fx-t-bad">8 · 80,000 聪：硬件钱包靠它防骗</text>
<rect x="150" y="178" width="18" height="18" class="fx-hl"/><text x="140" y="192" text-anchor="end" class="fx-t">nSequence</text><text x="176" y="192" class="fx-t-sm">4 · fdffffff</text>
<rect x="150" y="202" width="140" height="18" class="fx-blue"/><text x="140" y="216" text-anchor="end" class="fx-t">hashOutputs</text><text x="298" y="216" class="fx-t-sm">32 · 两个输出的 SHA256d：换收款人就失效</text>
<rect x="150" y="226" width="18" height="18" class="fx-box2"/><text x="140" y="240" text-anchor="end" class="fx-t">nLocktime</text><text x="176" y="240" class="fx-t-sm">4 · 00000000</text>
<rect x="150" y="250" width="18" height="18" class="fx-box2"/><text x="140" y="264" text-anchor="end" class="fx-t">sighash type</text><text x="176" y="264" class="fx-t-sm">4 · 01000000（ALL）</text>
<text x="20" y="292" class="fx-t-sm">蓝：所有输入共用，只算一次　橙：本输入专属　红：被花的币的金额</text>
</svg>
<figcaption>图 2 · 十个字段一共 182 字节。三个蓝色哈希对两个输入完全相同，这让签名大交易的工作量只随输入数线性增长，而不是平方增长。红色的金额字段让签名设备不会被“谎报金额”骗去多付手续费。</figcaption>
</figure>

> [!EXAMPLE] 两个签名哈希
> 三个共用哈希：$H_{\text{prevouts}}$ = `ee3f7489…3e79949e`，$H_{\text{seq}}$ = `957879fd…db69a098`，$H_{\text{outputs}}$ = `8b6ff7e4…8aec12f2`。输入 0 的 amount 是 `8038010000000000`（80,000），输入 1 的是 `c8af000000000000`（45,000）。拼好后分别做 SHA256d：
> $$\begin{aligned} z_0 &= \texttt{d83c6861...7a966492}, \\ z_1 &= \texttt{9bac87d4...0793eea9} \end{aligned}$$
> 两个值都与 `_cast.js` 里公布的签名哈希一致。

### ④ 签名：RFC 6979、low-S 与 DER

有了 $z$，就按 [[signatures]] 的 ECDSA 公式签名：

$$
\begin{aligned}
k &= \text{RFC6979}(d, z), \\
r &= (kG)_x \bmod n, \\
s &= k^{-1}(z + r\,d) \bmod n
\end{aligned}
$$

- $d$：这个输入对应的私钥；
- $k$：一次性随机数，由 RFC 6979 用 HMAC-SHA256 从 $d$ 和 $z$ **确定性地**推出；
- $G$、$n$：secp256k1 的生成元和群的阶；
- $(r, s)$：签名。

为什么要确定性随机数？因为 $k$ 一旦重复或可预测，私钥就能被算出来（2013 年部分安卓钱包就因随机数发生器缺陷而被盗）。RFC 6979 让 $k$ 只取决于私钥和消息：同一笔交易签多少次，结果都一样，也不再依赖设备的随机数质量。

**low-S 规则。**若 $(r, s)$ 有效，$(r, n - s)$ 也有效。为了让每个签名只有一种写法，节点的政策要求 $s \le n/2$，否则拒绝转发（共识层面仍然有效）。

Alice 的两个原始签名都“偏高”。输入 0：$k$ = `99c05133…6ae86cdc`，$r$ = `b805c2bf…425370c0`。直接算出的 $s$ 大于 $n/2$，于是换成 $n - s$ = `3d616e7b…624a7acd`。输入 1：$r$ = `7ee46909…de7121df`，原始 $s$ 同样大于 $n/2$，翻转后是 `4b73a45f…4c4d0fb4`。每个签名都有约一半的概率需要翻转，两次都翻只是巧合。

**DER 编码**把 $(r, s)$ 写成 `30 总长 02 r长 r 02 s长 s`。整数按有符号数解释，所以若 $r$ 的最高位是 1，要在前面补一个 `00`。输入 0 的 $r$ 以 `b8` 开头（二进制 1011…），补位后占 33 字节，DER 共 71 字节；输入 1 的 $r$ 以 `7e` 开头，不用补，DER 共 70 字节。再各追加 1 字节 SIGHASH_ALL（`01`），见证里的签名项就是 72 和 71 字节。严格的 DER 格式自 2015 年的 BIP66 起是共识规则；low-S 是政策规则。

::demo[build-tx-lowr]

> [!DEEP] Bitcoin Core 为什么“磨”签名
> Core 的钱包（2018 年的 0.17 版起）在签名时会“磨” $R$：如果 $r$ 的最高位是 1，就给 RFC 6979 加一个递增的计数器作额外输入，重新推一个 $k$，直到 $r < 2^{255}$。这样 DER 永远不用补位，每个签名固定省 1 字节。上面的演示对 Alice 的输入 0 做了同样的事：试第二次就成功，交易权重从 833 降到 832。因为签名不进 txid，txid 不变；wtxid 变了。所以同一把私钥、同一笔交易，不同钱包软件签出来的字节可能不同，却都有效。

### ⑤ 见证、最终字节与两个 ID

每个 P2WPKH 输入的见证是两项：`[签名, 公钥]`。序列化时，在版本号后插入 marker 和 flag（`00 01`），在所有输出之后、locktime 之前写入见证：

- 输入 0 的见证：`02`（2 项）+ `48`（72）+ 72 字节签名 + `21`（33）+ 33 字节公钥 = 108 字节；
- 输入 1 的见证：`02` + `47`（71）+ 71 字节 + `21` + 33 字节 = 107 字节。

总长 $154 + 2 + 108 + 107 = 371$ 字节。见证字节按 1 WU 计，非见证字节按 4 WU 计：

$$
\begin{aligned}
w &= 3 \times \text{base} + \text{total}, \\
\text{vsize} &= \left\lceil \frac{w}{4} \right\rceil
\end{aligned}
$$

- $\text{base}$：非见证字节数（154）；
- $\text{total}$：全部字节数（371）；
- $w$：权重（WU），区块上限 4,000,000 WU。

> [!EXAMPLE] 数字全部对上
> $$\begin{aligned} w &= 3 \times 154 + 371 = 833\ \text{WU}, \\ \text{vsize} &= \lceil 833/4 \rceil = 209\ \text{vB}, \\ \frac{1{,}045}{209} &= 5\ \text{sat/vB} \end{aligned}$$
> 最终的 742 个十六进制字符与 `ALICE_TX.hex` 完全相同：txid `b8f86e95…a99b`，wtxid `a5464cd0…ca6ab366`。txid 用 154 个非见证字节算；wtxid 用全部 371 字节算，所以签名一变它就变。

### ⑥ 像节点一样检验

在把交易交给网络之前，先用节点的眼光检查一遍：

1. **重新解析**：成品能被解析回同样的结构，没有多余字节；
2. **逐个验签**：从见证里取出签名和公钥，确认 HASH160(公钥) 等于被花输出里的 20 字节程序，用**真实金额**重算签名哈希，再做 ECDSA 验证；
3. **low-S**：$s \le n/2$；
4. **金额**：输入 ≥ 输出，手续费率不低于节点的最低转发费率（Core 默认 0.1 sat/vB）。

下面的演示把这四步做成了一个“篡改实验台”：改一个字段，看哪一步先报错。

::demo[build-tx-tamper]

把整条流水线写成代码，用本课程的引擎 `demos/_btc.js` 大约 30 行。把它存成课程目录里的 `rebuild.mjs`，运行 `node rebuild.mjs`：

```js
import * as B from "./demos/_btc.js";
import { ALICE, BOB, ALICE_UTXOS, ALICE_TX } from "./demos/_cast.js";

// 1) 钥匙：12 个词 → 种子 → BIP32 主密钥 → 每枚币一把钥匙（BIP84 路径）
const master = B.masterFromSeed(B.mnemonicToSeed(ALICE.mnemonic));
const keys = ALICE_UTXOS.map((u) => B.derivePath(master, u.path));

// 2) 未签名骨架：两个输入，Bob 的输出，Alice 的找零
const tx = {
  version: 2,
  locktime: 0,
  inputs: ALICE_UTXOS.map((u) => ({ txid: u.txid, vout: u.vout, sequence: 0xfffffffd, witness: [] })),
  outputs: [
    { value: 100000, script: B.addressInfo(BOB.receive[0]).script },
    { value: 23955, script: B.addressInfo(ALICE.change[0]).script },
  ],
};

// 3) 逐个签名：BIP143 签名哈希 → RFC 6979 ECDSA（low-S）→ DER + SIGHASH_ALL
tx.inputs.forEach((inp, i) => {
  const scriptCode = B.p2wpkhScriptCode(B.hash160(keys[i].pub));
  const { hash } = B.sighashSegwitV0(tx, i, scriptCode, ALICE_UTXOS[i].value, B.SIGHASH.ALL);
  const sig = B.ecdsaSign(hash, keys[i].priv);
  inp.witness = [B.concat(B.derEncode(sig), Uint8Array.of(B.SIGHASH.ALL)), keys[i].pub];
});

// 4) 序列化并比对
const hex = B.hex(B.serializeTx(tx));
console.log(hex === ALICE_TX.hex);   // true
console.log(B.txid(tx));             // b8f86e95…a99b
console.log(B.txWeight(tx));         // { base: 154, total: 371, weight: 833, vsize: 209 }
```

Alice 的交易花的是虚构的资金交易，所以不能在任何真实网络上广播（上一课的 regtest 节点会回答 `missing-inputs`）。要端到端练习，就在 regtest 或 signet 上给自己的代码生成的地址先转一笔钱，用 `listunspent` 或 `gettransaction` 查到它的 txid、输出序号和金额，把这三个值换进上面的代码，然后：

```bash
bitcoin-cli -regtest testmempoolaccept '["<你的 hex>"]'   # 先试运行："allowed": true 才继续
bitcoin-cli -regtest sendrawtransaction "<你的 hex>"
bitcoin-cli -regtest generatetoaddress 1 "$ADDR"        # 挖一个块确认它
```

### ⑦ 真实项目用什么库（2026）

本课的引擎为了教学而写：代码直白，每一步都能打印出来，但它**没有做常数时间实现，也没有经过审计**，不能用来管理真钱。真实项目用下面这些经过长期使用的库，它们底层大多调用 Bitcoin Core 同款的 libsecp256k1：

| 语言 | 库 | 对应本课的哪一步 |
|---|---|---|
| C | libsecp256k1 | 第 ⑦ 步：签名、验签、密钥运算，Core 自己就用它 |
| Rust | rust-bitcoin | 交易结构与序列化；`SighashCache` 类型负责 BIP143 和 BIP341 签名哈希 |
| Rust | BDK（bdk_wallet） | 描述符钱包、选币、`TxBuilder` 造出 PSBT，覆盖第 ② 到 ⑨ 步 |
| JavaScript | bitcoinjs-lib | `Psbt` 类负责组装和签名；密钥来自配套的 ecpair、bip32 等包 |
| Python | embit、python-bitcoinlib | embit 支持 PSBT 和描述符；python-bitcoinlib 历史悠久 |
| Go | btcd / btcutil | 全节点实现附带的交易与脚本库 |

它们的共同点是：**用 PSBT 作为交换格式**，用**描述符**说明哪些钥匙、哪些路径、哪种脚本（[[psbt]]、[[descriptors]]）。换成 Taproot 时流程不变，只是第 ⑤ 到 ⑧ 步换成 BIP341 签名哈希和 64 字节的 Schnorr 签名（[[taproot]]）。

[[signatures]] 讲过：随机数泄露一点点信息，私钥就可能被恢复。常数时间实现、侧信道防护、边界情况测试，都是成熟库花了多年才做好的。学习时自己写一遍，生产时用经过审计的库。

## @analogy
构造一笔交易，就像在一家规矩极严的银行填一张**转账单**，再在单子上盖一个**火漆封印**。

转账单是预先印好的格子：版本号、每一张要兑付的旧票据编号、收款人、金额、生效日期，每一格写多少位、用什么格式都有规定（序列化）。单子上没有“手续费”这一格，银行会用“你交来的旧票据总额减去单子上写的付款总额”算出来，所以漏写找零，差额就全归了银行。

封印不是盖在整张单子上，而是盖在一张**复印件**上：银行规定把某些格子按固定顺序抄下来（BIP143 原像），抄的内容里还包括单子上没有写、却必须由你亲自确认的一项：每张旧票据的面额。封印压在这份复印件的“指纹”（签名哈希）上。之后单子上哪怕改动一位数字，指纹就对不上，封印当场失效。有意思的是，封印本身不参与单号（txid）的编制，所以单号在盖章之前就已经确定。

这个比喻有两处不准。第一，真正的火漆可以被小心地揭下再盖，数字签名没有这种可能：没有私钥，就造不出一个对得上指纹的新封印。第二，银行柜员核对封印时要看你本人；比特币节点谁也不看，它只检查数学。

## @misconceptions
- **“签名就是把交易加密。”** —— 交易从头到尾都是公开的明文。签名是对一个 32 字节摘要的证明：证明持有私钥的人认可了这些字节，它不隐藏任何东西。
- **“签名在交易里，所以签名一变 txid 就变。”** —— 对 SegWit 交易不成立。txid 只用非见证字节计算，签名在见证里；签名变了，变的是 wtxid。这正是 SegWit 修复交易延展性的方式。
- **“同一笔交易每次签名都会得到不同的结果。”** —— 使用 RFC 6979 时，同样的私钥和同样的签名哈希总是得到同样的签名。不同软件的结果可能不同（比如 Core 会磨低 R），但每一个都有效。
- **“手续费是交易里的一个字段。”** —— 交易里只有输入引用和输出金额。手续费是“输入金额之和减输出金额之和”，节点要从 UTXO 集合里查出输入金额才能算出来。
- **“先签名，再根据实际大小调整手续费。”** —— 调整手续费就要改找零金额，而输出被 hashOutputs 签了进去，改动会让所有签名失效。钱包要先按最坏情况估算大小、定下手续费，最后才签名。
- **“教学引擎能跑通，就能拿来管理真钱。”** —— 本课的引擎没有常数时间实现、没有侧信道防护、没有经过审计。生产环境要用 libsecp256k1 及建立在它之上的成熟库。

## @takeaways
- 构造交易就是两种操作：按固定格式摆放字节，以及对选定的字节做哈希和签名；私钥只在签名那一步出场。
- 手续费是隐含的（输入 − 输出），而输出被签名覆盖，所以必须先按最坏情况估算大小、定好手续费，再签名。
- BIP143 原像共 182 字节，包含被花币的金额；签名哈希 $z$ 是它的 SHA256d，Alice 的两个值是 `d83c6861…` 和 `9bac87d4…`。
- 签名用 RFC 6979 的确定性 $k$，$s$ 必须是 low-S，DER 编码后追加 SIGHASH 字节；SegWit 的 txid 在签名之前就已确定，签名只影响 wtxid。
- 广播前用 `testmempoolaccept` 试运行，在 regtest 或 signet 上练习；生产环境使用 libsecp256k1、rust-bitcoin、BDK、bitcoinjs-lib 这类成熟库，而不是自己写的密码学代码。

## @quiz
1. Alice 已经签好名，又想把手续费从 1,045 聪改成 1,100 聪（找零改为 23,900 聪）。必须重做什么？
   - [ ] 什么都不用做，手续费不在签名范围内
   - [ ] 只重签输入 1，因为找零来自它
   - [x] 两个输入都要重新计算签名哈希并重新签名，txid 也会改变
   - [ ] 只需要重新计算 wtxid
   > 找零金额在 hashOutputs 里，而每个输入的签名哈希都包含 hashOutputs，所以两个签名都要重做。输出变了，非见证字节也变了，txid 随之改变。
2. 恶意软件对硬件钱包谎称输入 0 价值 90,000 聪（实际 80,000）。按 BIP143 签名后，会发生什么？
   - [ ] 交易有效，Alice 多付了 10,000 聪手续费
   - [ ] 交易有效，Bob 多收了 10,000 聪
   - [x] 签名覆盖了 90,000 这个金额，节点用真实的 80,000 验证时对不上，交易被拒
   - [ ] 硬件钱包会自动从链上查到真实金额
   > BIP143 把被花币的金额写进了原像。签名设备按谎报的金额签名，节点按真实金额重算签名哈希，两者不同，签名无效。所以谎报金额最多让交易作废，骗不走钱。
3. 用 Bitcoin Core 那样的“低 R”方式重签 Alice 的交易（输入 0 的 DER 从 71 字节变成 70 字节）。下面哪一项会改变？
   - [ ] txid 变了，wtxid 不变
   - [ ] 什么都不变，因为签名算法相同
   - [x] wtxid 和交易权重变了（833 → 832 WU），txid 不变
   - [ ] 签名失效，因为 $k$ 不是 RFC 6979 给出的
   > 签名在见证里，只影响 wtxid 和总字节数，权重少 1 WU。txid 只看非见证字节，保持 `b8f86e95…`。加了额外数据的 RFC 6979 仍然是合法的确定性签名。
4. 为什么钱包必须在签名之前就定好手续费？
   - [ ] 因为签名之后交易大小会变成 0
   - [x] 因为找零金额取决于手续费，而所有输出都被签名覆盖
   - [ ] 因为节点要求手续费写在签名里
   - [ ] 因为手续费决定了 RFC 6979 的随机数
   > 手续费是隐含的差额，要通过找零输出来“留出”。输出由 hashOutputs 签入，签完再改就会让签名失效。钱包先按每个签名 72 字节估算大小，定下手续费，再签名。
5. 你的代码签出的签名满足 $s > n/2$，其余一切正确。一个默认设置的 Bitcoin Core 节点会怎样处理这笔交易？
   - [ ] 当作共识无效，永远不可能被打包
   - [x] 签名在共识上有效，但违反 low-S 政策，节点不接受也不转发
   - [ ] 自动把 $s$ 改成 $n - s$ 再转发
   - [ ] 正常接受，因为 low-S 只是建议
   > low-S 是政策规则而非共识规则：$(r, s)$ 和 $(r, n - s)$ 都能通过数学验证，但默认节点拒绝高 S，以消除一种签名的多种写法。节点不会替你改签名，改签名必须由签名方来做。

## @further
- [BIP143：SegWit v0 的签名哈希](https://github.com/bitcoin/bips/blob/master/bip-0143.mediawiki) —— 原像的十个字段，以及可以用来核对实现的测试向量。
- [RFC 6979：确定性 DSA/ECDSA](https://www.rfc-editor.org/rfc/rfc6979) —— 用 HMAC 推导随机数 $k$ 的完整规范。
- [BIP146：处理签名编码的延展性](https://github.com/bitcoin/bips/blob/master/bip-0146.mediawiki) —— low-S 规则的由来。
- [rust-bitcoin](https://github.com/rust-bitcoin/rust-bitcoin) —— Rust 生态的基础库，交易、脚本和签名哈希都在其中。
- [BDK：Bitcoin Dev Kit](https://github.com/bitcoindevkit/bdk) —— 基于描述符的钱包库，从选币到 PSBT。
- [bitcoinjs-lib](https://github.com/bitcoinjs/bitcoinjs-lib) —— JavaScript 生态最常用的交易库。
- [Programming Bitcoin（Jimmy Song）](https://github.com/jimmysong/programmingbitcoin) —— 用 Python 从有限域一路写到交易签名的练习书。

## @next
你已经亲手造出了一笔字节级正确的交易，也检查过它的每个签名。下一课 [[capstone]] 退后一步，跟着 Alice 这笔付款穿过所有层次：从货币、密码学、字节与手续费、网络、挖矿，到确认与激励、隐私与闪电网络，把整门课连成一个整体。
