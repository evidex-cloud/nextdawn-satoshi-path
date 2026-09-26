---
id: raw-transaction
prereqs: math-toolkit, utxo, script, timelocks
demo: raw-transaction
---

# 逐字节读懂一笔交易

## @hook
每一笔比特币交易，从 2009 年中本聪付给 Hal Finney 的那笔，到 Alice 买相机的这笔，都只是一串没有任何标签的字节。记住六个字段和两种数字写法，你就能用肉眼读懂任何一笔交易，看清签名具体放在哪里，也能明白为什么 txid 根本不理会签名。

## @bridge
到目前为止，我们都是把交易当作概念来看：币进币出（[[utxo]]），锁与钥匙（[[script]]），对摘要的签名（[[sighash]]），还有时间字段（[[timelocks]]）。现在我们拆开信封，读 Alice 那笔真实的 371 字节。这一课打磨第 ③ 把钥匙“规则”：成千上万个节点必须在完全相同的位置切开同一串字节，否则它们连“这笔交易说了什么”都会有分歧。它也让第 ① 把钥匙“所有权”有了实体：证明 Alice 有权花这些币的，正是其中的某几段字节。

## @intuition
### 一张没有栏目名的表格

想象一张纸质表格：每个格子都在固定位置，但格子旁边一个字都没印。你只能靠**位置**知道一个格子是什么意思。如果某个格子里的内容长短不定，表格就在它前面先写一个小数字，说明它有多长。

原始交易正是这样。下面是 Alice 付给 Bob 的那笔交易，按字段切开：

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="Alice 那笔 371 字节交易的字节布局">
<rect x="20" y="30" width="60" height="50" rx="5" class="fx-hl"/>
<text x="50" y="52" text-anchor="middle" class="fx-t-b">version</text>
<text x="50" y="70" text-anchor="middle" class="fx-t-sm">4</text>
<rect x="82" y="30" width="58" height="50" rx="5" class="fx-bad"/>
<text x="111" y="52" text-anchor="middle" class="fx-t-b">00 01</text>
<text x="111" y="70" text-anchor="middle" class="fx-t-sm">2</text>
<rect x="142" y="30" width="30" height="50" rx="5" class="fx-teal"/>
<text x="157" y="60" text-anchor="middle" class="fx-t-sm">1</text>
<rect x="174" y="30" width="130" height="50" rx="5" class="fx-blue"/>
<text x="239" y="52" text-anchor="middle" class="fx-t-b">输入 0</text>
<text x="239" y="70" text-anchor="middle" class="fx-t-sm">41</text>
<rect x="306" y="30" width="130" height="50" rx="5" class="fx-blue"/>
<text x="371" y="52" text-anchor="middle" class="fx-t-b">输入 1</text>
<text x="371" y="70" text-anchor="middle" class="fx-t-sm">41</text>
<rect x="438" y="30" width="30" height="50" rx="5" class="fx-teal"/>
<text x="453" y="60" text-anchor="middle" class="fx-t-sm">1</text>
<rect x="470" y="30" width="94" height="50" rx="5" class="fx-ok"/>
<text x="517" y="52" text-anchor="middle" class="fx-t-b">输出 0</text>
<text x="517" y="70" text-anchor="middle" class="fx-t-sm">31</text>
<rect x="566" y="30" width="94" height="50" rx="5" class="fx-ok"/>
<text x="613" y="52" text-anchor="middle" class="fx-t-b">输出 1</text>
<text x="613" y="70" text-anchor="middle" class="fx-t-sm">31</text>
<rect x="20" y="110" width="280" height="50" rx="5" class="fx-purple"/>
<text x="160" y="132" text-anchor="middle" class="fx-t-b">输入 0 的见证</text>
<text x="160" y="150" text-anchor="middle" class="fx-t-sm">108（签名 72 + 公钥 33 + 3 个长度字节）</text>
<rect x="302" y="110" width="280" height="50" rx="5" class="fx-purple"/>
<text x="442" y="132" text-anchor="middle" class="fx-t-b">输入 1 的见证</text>
<text x="442" y="150" text-anchor="middle" class="fx-t-sm">107（签名 71 + 公钥 33 + 3）</text>
<rect x="584" y="110" width="76" height="50" rx="5" class="fx-hl"/>
<text x="622" y="132" text-anchor="middle" class="fx-t-b">locktime</text>
<text x="622" y="150" text-anchor="middle" class="fx-t-sm">4</text>
<text x="20" y="20" class="fx-t-sm">数字 = 字节数</text>
<text x="20" y="190" class="fx-t-blue">基础部分（除 00 01 和见证以外）：4 + 1 + 41 + 41 + 1 + 31 + 31 + 4 = 154 字节，每字节 4 WU</text>
<text x="20" y="214" class="fx-t">见证区：2 + 108 + 107 = 217 字节，每字节 1 WU · 合计 371 字节</text>
</svg>
<figcaption>图 1 · 把 Alice 的交易画成一排格子。第一行几乎就是一整笔“传统”交易，第二行是 SegWit 加进来的部分。格子宽度不按比例，字节数是准确的。</figcaption>
</figure>

从左往右读，这些字节讲了一个很短的故事：

| 字节（十六进制） | 字段 | 含义 |
|---|---|---|
| `02000000` | version | 2（小端序） |
| `0001` | marker、flag | “后面有见证数据” |
| `02` | 输入个数 | 要花掉两枚币 |
| `b3649f35…4b8532c8` `01000000` | outpoint | 交易 `c832854b…359f64b3` 的第 1 号输出：Alice 那枚 80,000 聪的币 |
| `00` · `fdffffff` | scriptSig 长度 · nSequence | scriptSig 为空；`0xfffffffd` |
| `4f93b1f5…22d741bf` `00000000` `00` `fdffffff` | 输入 1 | `bf41d722…f5b1934f` 的第 0 号输出：那枚 45,000 聪的币 |
| `02` | 输出个数 | 两枚新币 |
| `a086010000000000` | 金额 | 100,000 聪 |
| `16` `0014f186e130…9a83fe` | 脚本长度 · scriptPubKey | 22 字节：锁给 Bob 的 `bc1q7xrw…` 的 P2WPKH 锁 |
| `935d000000000000` `16` `001498d1…1028a5` | 输出 1 | 23,955 聪找零，回到 Alice 的找零地址 |
| `02` `48 3045…01` `21 0294…5e` | 见证 0 | 两项：72 字节的签名、33 字节的公钥 |
| `02` `47 3044…01` `21 0201…30` | 见证 1 | 71 字节的签名和一个公钥 |
| `00000000` | nLockTime | 0：没有绝对时间锁 |

注意这里**没有**什么：没有“付款人地址”，没有输入金额，也没有手续费。每个输入只是指向更早的一个输出（叫 **outpoint**：txid + 序号）。节点要在自己的 UTXO 集合里查到这两个输出，才知道它们分别装着 80,000 和 45,000 聪，然后才能算出手续费 $125{,}000 - 123{,}955 = 1{,}045$ 聪。

> [!THINK] 在这 371 个字节里，Alice 的地址在哪儿？
> 先看一遍上面的表格，再打开答案。
> ---
> 哪儿都没有，至少没有以文字形式出现。输入按 outpoint 指代币，而不是按地址。Alice 的公钥出现在见证里，节点对每个公钥做 HASH160，核对它是否等于被花费那枚币的 20 字节程序，而地址 `bc1qt4ym…` 编码的正是这 20 个字节。Bob 的地址也只以 `0014…` 里的 20 字节程序出现。地址是给人看的编码（[[address-types]]），链上存的是脚本。

## @mechanics
### ① 语法：逐个字段

整个格式四行就能写完。`cs` 表示 compactSize 数字（见第 ② 节），方括号表示“只在 SegWit 序列化里出现”。

```text
tx      = version(4) [marker 00, flag 01] n_in(cs) input × n_in  n_out(cs) output × n_out  [witness × n_in] locktime(4)
input   = prev_txid(32) prev_vout(4) scriptSig_len(cs) scriptSig  sequence(4)
output  = value(8) scriptPubKey_len(cs) scriptPubKey
witness = n_items(cs) ( item_len(cs) item ) × n_items
```

- **version**（4 字节）：适用哪套规则。BIP68 相对时间锁要求 version 2（[[timelocks]]）。version 3 表示 TRUC 交易，这是 Bitcoin Core 在 28.0 里列为标准的一条中继政策，用来限制手续费追加上的博弈（[[mempool]]）。
- **outpoint**（32 + 4 字节）：要花的那枚币所在交易的 txid 和输出序号，两者合起来唯一指向一枚 UTXO。
- **scriptSig**：传统输入的解锁数据；原生 SegWit 输入里为空（`00`）。
- **sequence**（4 字节）：上一课讲过的每个输入自己的 nSequence。
- **value**（8 字节）：以聪为单位的金额。不论这个输出装 1 聪还是 2000 万 BTC，它永远是 8 个字节。
- **scriptPubKey**：新币的锁（[[script]]）。
- **witness**：每个输入一叠数据项。P2WPKH 固定是两项：签名和公钥。
- **locktime**（4 字节）：nLockTime。

所以一个 scriptSig 为空的 P2WPKH 输入永远是 $32 + 4 + 1 + 4 = 41$ 字节，一个 P2WPKH 输出是 $8 + 1 + 22 = 31$ 字节。这两个数在 [[fees]] 里还会出现。

### ② 两种数字写法：小端序与 compactSize

**定长整数用小端序**：最低位的字节写在最前面。读的时候把字节倒过来，或者等价地，给每个字节乘上 256 的幂：

$$
v = \sum_{i=0}^{k-1} b_i \cdot 256^{\,i}
$$

- $k$：宽度（字节数）。version、vout、sequence、locktime 是 4，value 是 8；
- $b_i$：按存储顺序的第 $i$ 个字节，从 $i = 0$ 开始数。

> [!EXAMPLE] Bob 的 100,000 聪
> 输出 0 的金额字段是 `a0 86 01 00 00 00 00 00`，只有前三个字节不为 0：
> $$\begin{aligned} v &= \text{0xa0} + \text{0x86} \times 256 + \text{0x01} \times 256^2 \\ &= 160 + 34{,}304 + 65{,}536 = 100{,}000 \end{aligned}$$
> 倒过来读是 `0x00000000000186a0`，同一个数。version 的 `02000000` 是 2，找零的 `93 5d 00 …` 是 $\text{0x5d93} = 23{,}955$ 聪。

**个数和长度用 compactSize**，这是一种变长整数，能让小数字只占 1 个字节：

| 数值 | 编码 | 例子 |
|---|---|---|
| 0 – 252 | 1 个字节 | `02` = 2 个输入；`16` = 22 字节的脚本 |
| 253 – 65,535 | `fd` + 2 字节（小端） | 253 → `fd fd 00` |
| 不超过 $2^{32} - 1$ | `fe` + 4 字节（小端） | 70,000 → `fe 70 11 01 00` |
| 更大 | `ff` + 8 字节（小端） | （实践中用不到） |

节点要求用**最短**的写法。像 `fd 02 00` 这样表示数字 2 的“非规范”写法，Bitcoin Core 会直接拒绝，否则同一笔交易就能有两种字节串，也就有两个不同的 txid。

**txid 是倒过来显示的。**在交易内部，输入 0 指向 `b3649f35…4b8532c8`；浏览器显示同一枚币所在的交易时，写的却是 `c832854b…359f64b3`。原始字节就是 SHA256d 算出来的样子；显示时把这 32 个字节当成一个小端序的 256 位整数，从最高位开始打印，和区块哈希的惯例一样（[[math-toolkit]]）。

::demo[raw-transaction-encode]

### ③ SegWit 的 marker、flag 与见证

在传统交易里，version 后面的那个字节是输入个数。有效的交易至少有一个输入，所以那里永远不会出现输入个数 `00`。SegWit（BIP144）征用了这个“不可能出现的值”：**version 后面紧跟 `00 01`，表示“这种序列化带有见证数据”**。对于还不认识新格式的老软件，节点直接发给它去掉见证的版本。

在见证里，P2WPKH 的签名用 DER 编码（[[signatures]]）：

```text
30 45 | 02 21 00b805c2…70c0 | 02 20 3d616e7b…7acd | 01
 DER    r：33 字节（补 00）    s：32 字节          SIGHASH_ALL
```

为什么 Alice 的第一个签名 72 字节，第二个只有 71 字节？DER 里的整数是有符号的，$r$ 的最高位是 1 时，前面要补一个 `00` 字节。输入 0 的 $r$ 以 `b8` 开头（最高位为 1），输入 1 的以 `7e` 开头（最高位为 0）。低 S 签名规则让 $s$ 总小于 $n/2$，所以 $s$ 永远不需要补位。

见证被单独放开是有原因的：它**不参与 txid 的哈希**。这一个决定修好了交易延展性，让一串尚未确认的交易（比如闪电网络用到的那种）可以安全地搭起来（[[segwit]]）。它也让重量折扣成为可能：

$$
\text{weight} = 4 \times \text{base} + \text{witness} = 3 \times \text{base} + \text{total}
$$

- $\text{base}$：去掉 marker、flag 和见证之后序列化得到的字节数（也就是传统视角下的大小）；
- $\text{witness}$：剩下的字节，包括 marker 和 flag；
- $\text{total} = \text{base} + \text{witness}$：完整序列化的大小。

> [!EXAMPLE] 用字节数算出 Alice 的重量
> $\text{base} = 154$，$\text{total} = 371$，所以 $\text{witness} = 217$：
> $$\begin{gathered} \text{weight} = 3 \times 154 + 371 = 462 + 371 = 833\ \text{WU}, \\ \text{vsize} = \left\lceil 833 / 4 \right\rceil = 209\ \text{vB} \end{gathered}$$
> Alice 按 5 sat/vB 付费时，付的就是这 209 vB。下一课 [[fees]] 正是从这个数字讲起。

<figure>
<svg viewBox="0 0 680 210" role="img" aria-label="传统与 SegWit 序列化的对比，以及 txid 覆盖的范围">
<text x="20" y="22" class="fx-t-b">传统格式（区块 170，2009 年）</text>
<rect x="20" y="32" width="50" height="36" rx="4" class="fx-hl"/><text x="45" y="55" text-anchor="middle" class="fx-t-sm">ver</text>
<rect x="72" y="32" width="200" height="36" rx="4" class="fx-blue"/><text x="172" y="55" text-anchor="middle" class="fx-t-sm">输入 + scriptSig 里的签名</text>
<rect x="274" y="32" width="180" height="36" rx="4" class="fx-ok"/><text x="364" y="55" text-anchor="middle" class="fx-t-sm">输出</text>
<rect x="456" y="32" width="50" height="36" rx="4" class="fx-hl"/><text x="481" y="55" text-anchor="middle" class="fx-t-sm">lock</text>
<line x1="20" y1="78" x2="506" y2="78" class="fx-line-bad"/>
<text x="263" y="94" text-anchor="middle" class="fx-t-bad">txid 哈希全部内容，签名也在其中</text>
<text x="20" y="122" class="fx-t-b">SegWit（Alice，2 个输入）</text>
<rect x="20" y="132" width="50" height="36" rx="4" class="fx-hl"/><text x="45" y="155" text-anchor="middle" class="fx-t-sm">ver</text>
<rect x="72" y="132" width="40" height="36" rx="4" class="fx-bad"/><text x="92" y="155" text-anchor="middle" class="fx-t-sm">0001</text>
<rect x="114" y="132" width="150" height="36" rx="4" class="fx-blue"/><text x="189" y="155" text-anchor="middle" class="fx-t-sm">输入（scriptSig 为空）</text>
<rect x="266" y="132" width="130" height="36" rx="4" class="fx-ok"/><text x="331" y="155" text-anchor="middle" class="fx-t-sm">输出</text>
<rect x="398" y="132" width="200" height="36" rx="4" class="fx-purple"/><text x="498" y="155" text-anchor="middle" class="fx-t-sm">见证：签名 + 公钥</text>
<rect x="600" y="132" width="60" height="36" rx="4" class="fx-hl"/><text x="630" y="155" text-anchor="middle" class="fx-t-sm">lock</text>
<line x1="20" y1="178" x2="70" y2="178" class="fx-line-ok"/><line x1="114" y1="178" x2="396" y2="178" class="fx-line-ok"/><line x1="600" y1="178" x2="660" y2="178" class="fx-line-ok"/>
<text x="250" y="196" text-anchor="middle" class="fx-t-ok">txid：只哈希绿线下的部分</text>
<line x1="20" y1="204" x2="660" y2="204" class="fx-line fx-dash"/>
</svg>
<figcaption>图 2 · 传统交易里签名住在输入内部，所以也在 txid 的哈希范围里。SegWit 把它搬进单独的见证区，txid 跳过这一段；只有 wtxid（虚线，覆盖全部）才包含它。</figcaption>
</figure>

### ④ txid 与 wtxid

$$
\begin{aligned}
\text{txid} &= \operatorname{rev}\big(\HASH(\text{version} \,\|\, \text{inputs} \,\|\, \text{outputs} \,\|\, \text{locktime})\big) \\
\text{wtxid} &= \operatorname{rev}\big(\HASH(\text{全部字节})\big)
\end{aligned}
$$

- $\HASH$：连做两次 SHA-256（SHA256d）；
- $\|$：拼接，所以 txid 的输入恰好是那 154 个基础字节；
- $\operatorname{rev}$：把 32 个字节倒过来用于显示。

对 Alice 来说：154 个基础字节做 SHA256d 再倒序，得到 `b8f86e95…5dfea99b`；全部 371 字节做 SHA256d 再倒序，得到 `a5464cd0…ca6ab366`。传统交易的这两个值完全相同。

两个 ID 各有分工。**txid** 会被后来的交易写进 outpoint，所以交易一旦签好，它就绝不能再变。**wtxid** 把见证也承诺进去：区块通过第二棵默克尔树承诺所有 wtxid，树根放在币基交易里（[[merkle-trees]]、[[coinbase]]）；节点之间也用 wtxid 通告交易（BIP339）。

::demo[raw-transaction-txid]

> [!KEY] 签名可以换个样子，txid 不能变
> 一个 ECDSA 签名 $(r, s)$ 有一个“双胞胎” $(r, n - s)$，验证起来同样有效。SegWit 之前，任何转发你交易的人都可以换上双胞胎，改掉 txid，让引用旧 txid 的子交易全部作废。上面的演示对 Alice 的输入 0 做的正是这件事：签名照样通过验证，wtxid 变了，txid 纹丝不动。

### ⑤ 从前与现在：区块 170 与 Alice 并排

第一笔人与人之间的转账是一把很好的尺子。把它的字节和 Alice 的放在一起：

| | 区块 170（2009-01-12） | Alice 的付款 |
|---|---|---|
| version、格式 | 1，传统 | 2，SegWit |
| 输入 | 1 个：付给公钥（P2PK）的币；scriptSig 里是 71 字节的签名（加上推送字节共 72） | 2 个：P2WPKH；scriptSig 为空，签名在见证里 |
| 输出 | 2 个 P2PK，67 字节的脚本（65 字节未压缩公钥 + `OP_CHECKSIG`） | 2 个 P2WPKH，22 字节的脚本 |
| nSequence | `0xffffffff`（最终） | `0xfffffffd` |
| 大小 | 275 字节，重量 1,100，vsize 275 | 371 字节，重量 833，vsize 209 |
| 手续费 | 0 聪（一枚 50 BTC 的币拆成 10 + 40） | 1,045 聪 |

Alice 花了**两**枚币，占用的虚拟字节却比中本聪那笔单输入的交易还少。原因有三处升级：压缩公钥（33 字节，而不是 65）、输出里只存 20 字节的哈希而不是整个公钥，以及见证折扣。

> [!HISTORY] 给 Hal Finney 的 10 BTC
> 2009 年 1 月 12 日，区块 170 里装着第一笔人与人之间的交易：中本聪转给 Hal Finney 10 BTC。它两个输出的金额字段分别是 `00ca9a3b00000000`（0x3b9aca00 = 1,000,000,000 聪）和 `00286bee00000000`（4,000,000,000 聪的找零）。在下面的演示里载入它，逐个字段和 Alice 的交易对比。

想自己读真实交易，可以用 `bitcoin-cli getrawtransaction <txid> 2` 和 `decoderawtransaction <hex>`，它们以 JSON 打印出同样的字段（[[rpc]]）；mempool.space 之类的浏览器也能显示任何交易的原始十六进制。以后你亲手构造交易时（[[build-tx]]），拼装的就是这些字节。

> [!DEEP] 为什么字节布局是共识层面的事
> 默克尔树对成对的 32 字节值做哈希，所以一个内部节点是对 64 个字节的哈希。如果一笔交易的基础序列化也恰好是 64 字节，它就可能被当成这样一对哈希，从而对轻客户端的包含证明玩花样。Bitcoin Core 的中继政策已经拒绝这类极小的交易，而 BIP54“共识清理”提案（状态为“Complete”，截至 2026 年 9 月尚未激活）会直接让 64 字节的交易无效。

## @analogy
原始交易像一张按固定顺序填写、却没印任何栏目名的**报关单**。第一格永远是表格版本号。接着是要清关的包裹清单，每个包裹只用“之前哪张报关单的第几行”来指认（outpoint）。然后是要寄出的新包裹清单，每个写着以聪计的重量和一把挂锁（scriptPubKey）。最后一格是“不早于某天”的日期。

凡是内容长短不定的格子，前面都先写一个小小的长度标签。每个数字都是个位写在最前，就像报价时先说“几分”，再说“几元”。

SegWit 在单子背面订了一个密封信封：签名都在里面。报关单的编号（txid）只根据正面算出来，所以换一个同样有效的封条重新封好信封，别的单子引用的那个编号不会变。另有第二个编号（wtxid），把正面和信封一起算进去。

这个比喻不准的地方在于：根本没有海关。每个节点独立读同一张单子，并且必须逐字节得出完全相同的结论。而且和纸质单据不同，单子上根本没写包裹值多少钱，每个节点都要到自己那份 UTXO 集合里去查。

## @misconceptions
- **“交易里写着付款人地址和手续费。”** —— 两样都不在字节里。输入用 txid 和序号指向更早的输出；手续费是输入金额（从 UTXO 集合里查）减去输出金额的差。
- **“txid 就是整笔交易的哈希。”** —— 对 SegWit 交易，它只哈希非见证部分（Alice 371 字节里的 154 字节）。对全部字节的哈希是 wtxid。
- **“浏览器显示的 txid，就是下一笔交易里存的那串字节。”** —— 存储顺序是反的。把 `c832854b…` 填进输入时，必须倒成 `…4b8532c8`。
- **“个数和长度永远只占一个字节。”** —— 它们是 compactSize 数字：252 以内一个字节，再大就是 `fd`、`fe` 或 `ff` 加上 2、4 或 8 个字节。
- **“转的币越多，交易就越大。”** —— 金额字段永远是 8 字节。让交易变大的是输入输出的个数，以及它们的脚本类型。

## @takeaways
- 一笔交易依次是 version、可选的 `00 01`、输入、输出、可选的见证、nLockTime，全靠位置和长度前缀来分界。
- 定长整数是小端序，个数和长度是 compactSize，txid 以倒序显示。
- txid 只哈希非见证字节，所以签名改不动它；wtxid 覆盖全部字节。
- 重量 $= 3 \times \text{base} + \text{total}$：Alice 的是 $3 \times 154 + 371 = 833$ WU，即 209 vB。
- 输入金额、地址和手续费都没写在交易里，节点靠 UTXO 集合把它们还原出来。

## @quiz
1. 某个输出的金额字段是 `a086010000000000`。这是多少聪？
   - [ ] 0xa086010000000000 聪，约 $1.16 \times 10^{19}$
   - [x] 100,000 聪
   - [ ] 10,000,000,000 聪
   - [ ] 0.00a086 BTC
   > 金额是 8 字节的小端序整数。倒过来读是 `0x00000000000186a0`，即 100,000。按打印顺序直接读字节，是新手最常犯的错误，得到的就是第一个荒谬的选项。
2. 解析时遇到一个长度前缀，它的第一个字节是 `fd`。接下来是什么？
   - [ ] 长度就是 253 字节
   - [x] 真正的长度在接下来的 2 个字节里，小端序
   - [ ] 见证区开始了
   - [ ] 交易格式错误，因为长度不会超过一个字节
   > `fd` 是 compactSize 表示“后面跟 2 字节”的前缀。也正因为如此，253 本身必须写成 `fd fd 00`：一字节的 253–255 被留作了前缀。
3. 有人在转发 Alice 的交易时，把签名中的 $s$ 换成了 $n - s$，签名依然有效。什么会变？
   - [ ] txid 和 wtxid 都变
   - [ ] 都不变
   - [x] 只有 wtxid 变；txid 不包含见证数据
   - [ ] 只有 txid 变
   > txid 是对基础字节做 SHA256d，见证不在其中；wtxid 覆盖每一个字节，所以会变。SegWit 就是这样终结了第三方对 txid 的延展性攻击。
4. 一笔 SegWit 交易有 154 个基础字节，总共 371 字节。它的重量是多少？
   - [ ] 371 WU
   - [ ] 616 WU
   - [x] 833 WU
   - [ ] 1,484 WU
   > $3 \times 154 + 371 = 833$，等价于 $4 \times 154 + 217$。616 只算了基础部分；1,484 相当于把每个字节都按 4 倍计，等于没有见证折扣。
5. Alice 那笔交易的 1,045 聪手续费写在原始字节的哪里？
   - [ ] 在 nLockTime 前面的 8 个字节里
   - [ ] 在见证里，紧挨着每个签名
   - [x] 哪里都没写；节点用输入金额（查 UTXO 集合）减去输出金额算出来
   - [ ] 在 nSequence 字段里
   > 输入只指向更早的输出，所以输入金额不在字节里。节点查到 80,000 + 45,000，减去 100,000 + 23,955，得到 1,045。

## @further
- [learnmeabitcoin：Transaction](https://learnmeabitcoin.com/technical/transaction/) —— 可交互的逐字段拆解，每个字段都链接到单独的讲解页。
- [BIP144：SegWit 的节点服务与序列化](https://github.com/bitcoin/bips/blob/master/bip-0144.mediawiki) —— marker、flag 与见证格式的原始定义。
- [BIP141：隔离见证（共识层）](https://github.com/bitcoin/bips/blob/master/bip-0141.mediawiki) —— 定义了 wtxid、重量和见证承诺。
- [《精通比特币》第 6 章：交易](https://github.com/bitcoinbook/bitcoinbook/blob/develop/ch06_transactions.adoc) —— 更长篇幅地走读一笔真实交易的各个字段。
- [mempool.space 上的区块 170 交易](https://mempool.space/tx/f4184fc596403b9d638783cf57adfe4c75c605f6356fbc91338530e9831e9e16) —— 本课提到的 2009 年那笔交易，原始十六进制一点就能看到。

## @next
重量 833，vsize 209。为什么矿工在意的是这两个数字，而对 Alice 转出去的 100,000 聪毫不关心？下一课 [[fees]] 讲区块空间怎样定价、签名为什么打折，以及钱包怎样挑选要花的币。
