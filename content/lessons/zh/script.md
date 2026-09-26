---
id: script
prereqs: hashing, signatures, utxo
demo: script
---

# Script：每个输出都是一把可编程的锁

## @hook
每枚币上的锁，都是用一种叫 Script 的语言写成的小程序。想花这枚币，你要交出一些数据；每个节点先运行你的数据，再运行这把锁。运行结束时结果为“真”，这次花费就有效。签名、多签、时间锁、哈希锁，都只是不同的程序而已。

## @bridge
[[utxo]] 讲到：每枚币是一个金额加一把锁，每个输入都带着一把钥匙。这一课把锁拆开。[[signatures]] 里的 ECDSA 验证和 [[hashing]] 里的 HASH160，都在这里派上用场。这一课打磨第 ① 把钥匙“所有权”（“只有你能花”变成一段谁都能检查的程序）和第 ③ 把钥匙“规则”（同一段程序，每个节点永远都要算出完全相同的结果）。[[address-types]] 里的各种地址格式、[[timelocks]] 以及 [[taproot]] 里隐藏的脚本树，都建立在这台机器之上。

## @intuition
### 一份以“是”或“否”结尾的菜谱

Script 故意做得很简单。它没有变量、没有循环、没有文件，只有一个**栈**：一摞东西，只能往最上面放，也只能从最上面拿，就像一摞盘子。一段脚本是从左往右读的一串“词”，词只有两种：

- **数据**：一个数字、一个签名、一个公钥、一个哈希。读到它，就把它放到栈顶（**压栈**）。
- **操作码**：名字以 `OP_` 开头的命令。每个操作码从栈顶拿走几项，做点事情，可能再放回一个结果。

来看最小的一把锁：`OP_ADD 5 OP_EQUAL`。意思是“把你给我的两个数加起来，结果必须是 5”。能打开它的钥匙是 `2 3`。先跑钥匙，再跑锁：

| 词 | 发生了什么 | 之后的栈（最后一项是栈顶） |
|---|---|---|
| `2` | 压栈 | 2 |
| `3` | 压栈 | 2, 3 |
| `OP_ADD` | 弹出 3 和 2，压入 5 | 5 |
| `5` | 压栈 | 5, 5 |
| `OP_EQUAL` | 弹出两项，相等则压入 1 | 1 |

最后栈顶是 1，算作**真**：这枚币可以花。换成钥匙 `2 2`，最后剩下一个空项，算作**假**，花费被拒绝。整个思路就是这些，其余只是锁里用了哪些操作码的问题。

### 最古老的真实锁：中本聪付给 Hal Finney

2009 年 1 月 12 日，区块 170 里，中本聪给 Hal Finney 转了 10 BTC，这是人与人之间的第一笔付款。被花掉的那枚币用的是比特币里最简单的锁，叫**付款到公钥（P2PK）**：

- **锁**（scriptPubKey）：`<中本聪的 65 字节公钥> OP_CHECKSIG`
- **钥匙**（scriptSig）：`<一个 71 字节的签名>`

<figure>
<svg viewBox="0 0 680 200" role="img" aria-label="钥匙和锁交给栈机器运行，得出真或假">
<defs><marker id="script-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="30" width="200" height="56" rx="10" class="fx-purple"/>
<text x="120" y="54" text-anchor="middle" class="fx-t-b">钥匙（scriptSig）</text>
<text x="120" y="74" text-anchor="middle" class="fx-mono">&lt;签名&gt;</text>
<rect x="20" y="112" width="200" height="56" rx="10" class="fx-hl"/>
<text x="120" y="136" text-anchor="middle" class="fx-t-b">锁（scriptPubKey）</text>
<text x="120" y="156" text-anchor="middle" class="fx-mono">&lt;公钥&gt; OP_CHECKSIG</text>
<rect x="275" y="62" width="170" height="74" rx="12" class="fx-box"/>
<text x="360" y="92" text-anchor="middle" class="fx-t-b">栈机器</text>
<text x="360" y="114" text-anchor="middle" class="fx-t-sm">每个节点都运行</text>
<line x1="220" y1="58" x2="272" y2="88" class="fx-line" marker-end="url(#script-ah1)"/>
<line x1="220" y1="140" x2="272" y2="112" class="fx-line" marker-end="url(#script-ah1)"/>
<rect x="500" y="30" width="160" height="50" rx="10" class="fx-ok"/>
<text x="580" y="60" text-anchor="middle" class="fx-t-b">真 → 有效</text>
<rect x="500" y="118" width="160" height="50" rx="10" class="fx-bad"/>
<text x="580" y="148" text-anchor="middle" class="fx-t-b">假 / 出错 → 拒绝</text>
<line x1="445" y1="88" x2="497" y2="58" class="fx-line-ok" marker-end="url(#script-ah1)"/>
<line x1="445" y1="112" x2="497" y2="140" class="fx-line-bad" marker-end="url(#script-ah1)"/>
</svg>
<figcaption>图 1 · 一张图看懂区块 170 的花费。钥匙来自花费它的输入，锁来自被花的那枚币；每个节点运行它们，得出同样的“是”或“否”。</figcaption>
</figure>

运行只有三步：压入签名，压入公钥，然后 `OP_CHECKSIG` 把两者都弹出，检查这个签名是否是这把公钥对**这笔交易**所做的有效 ECDSA 签名。下面的主演示运行的就是这些 2009 年的原始字节，签名检查也是真的：引擎重新算出这笔交易的摘要 `7a05c614…220bcb19`，再用它验证中本聪的签名。

> [!THINK] 后来的锁只存公钥的哈希，由花费者自己交出公钥，写成：`OP_DUP OP_HASH160 <哈希> OP_EQUALVERIFY OP_CHECKSIG`。为什么需要 `OP_EQUALVERIFY` 这一步？只留一个 `OP_CHECKSIG` 会出什么问题？
> 想清楚再打开。
> ---
> 没有哈希检查，这把锁会接受花费者带来的**任何**公钥。Mallory 只要带上自己的公钥，再附上用它做的有效签名，这枚币就归 Mallory 了。`OP_HASH160 <哈希> OP_EQUALVERIFY` 把锁钉死在某一把特定的公钥上：只有指纹等于存储哈希的公钥才能通过，之后 `OP_CHECKSIG` 才会要求这把公钥的签名。

## @mechanics
### ① 执行模型的精确版本

节点验证一个输入时，并不是简单地把钥匙和锁拼在一起。从 2010 年起，它分两个阶段运行：

<figure>
<svg viewBox="0 0 680 170" role="img" aria-label="两阶段执行：先运行 scriptSig，再在得到的栈上运行 scriptPubKey">
<defs><marker id="script-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="50" width="120" height="56" rx="10" class="fx-box2"/><text x="70" y="75" text-anchor="middle" class="fx-t-b">空栈</text><text x="70" y="94" text-anchor="middle" class="fx-t-sm">∅</text>
<rect x="165" y="50" width="140" height="56" rx="10" class="fx-purple"/><text x="235" y="75" text-anchor="middle" class="fx-t-b">运行 scriptSig</text><text x="235" y="94" text-anchor="middle" class="fx-t-sm">（或见证数据）</text>
<rect x="340" y="50" width="150" height="56" rx="10" class="fx-hl"/><text x="415" y="75" text-anchor="middle" class="fx-t-b">运行 scriptPubKey</text><text x="415" y="94" text-anchor="middle" class="fx-t-sm">在上一步的栈上</text>
<rect x="525" y="50" width="145" height="56" rx="10" class="fx-ok"/><text x="597" y="75" text-anchor="middle" class="fx-t-b">栈顶 ≠ 假？</text><text x="597" y="94" text-anchor="middle" class="fx-t-sm">且中途没出错</text>
<line x1="130" y1="78" x2="162" y2="78" class="fx-line" marker-end="url(#script-ah2)"/>
<line x1="305" y1="78" x2="337" y2="78" class="fx-line" marker-end="url(#script-ah2)"/>
<line x1="490" y1="78" x2="522" y2="78" class="fx-line" marker-end="url(#script-ah2)"/>
<text x="340" y="140" text-anchor="middle" class="fx-t-sm">P2SH 多一个第三阶段：scriptSig 里亮出的赎回脚本也要运行（BIP16，2012 年）。</text>
<text x="340" y="158" text-anchor="middle" class="fx-t-sm">SegWit 输出按模式识别，用各自的规则运行见证数据。</text>
</svg>
<figcaption>图 2 · 钥匙先运行，它只能往栈上留数据；锁再在这个栈上运行。把两段分开执行，钥匙就没法提前结束整个程序。</figcaption>
</figure>

$$
\text{valid} \iff \operatorname{top}\Big(\operatorname{Eval}\big(\text{scriptPubKey},\ \operatorname{Eval}(\text{scriptSig}, \varnothing)\big)\Big) \ne \text{false}
$$

- $\operatorname{Eval}(s, S)$：从栈 $S$ 出发运行脚本 $s$；任何一个操作码失败，整个输入就无效；
- $\varnothing$：钥匙开始运行时的空栈；
- $\operatorname{top}(\cdot)$：锁运行结束时的栈顶项；
- $\text{false}$：空项，或全部由零字节组成的项（最后一个字节是 `0x80` 的“负零”也算假）。其他一切都算真。

> [!EXAMPLE] 用公式跑一遍区块 170
> $\operatorname{Eval}(\text{scriptSig}, \varnothing)$ 压入一个 71 字节的项（70 字节的 DER 签名加上签名类型字节 `01`），栈变成 [sig]。锁压入 65 字节的公钥，栈变成 [sig, pubkey]，然后 `OP_CHECKSIG` 把两者换成 `01`。$\operatorname{top} = \texttt{01} \ne \text{false}$，所以这个输入有效。

> [!HISTORY] 2010 年的“1 RETURN”漏洞
> 比特币最初几个月里，两段脚本**确实**被拼成一个程序运行。2010 年夏天有人报告：钥匙只写 `OP_1 OP_RETURN`，就能花掉**任何**一枚币。按当时的规则，`OP_RETURN` 会立刻结束程序，栈顶留下的 1 就算通过，锁根本没机会运行。中本聪很快修复了它（CVE-2010-5141），让 `OP_RETURN` 一律失败，节点也改成了上面的两阶段模型。没有证据表明它被人利用过。同一轮修复还禁用了一批有风险的操作码，第 ④ 节会讲到。

**数据怎么写。**操作码 `0x01`–`0x4b` 表示“压入接下来的 1–75 个字节”；更长的数据用 `OP_PUSHDATA1/2/4`（单项永远不超过 520 字节）。小数字有单字节操作码：`OP_0` 压入一个空项，`OP_1NEGATE` 压入 −1，`OP_1`…`OP_16` 压入 1–16。更大的数按字节压入，格式是小端序加“符号 + 绝对值”：

$$
n = (-1)^{s} \sum_{i=0}^{k-1} b_i' \cdot 256^{\,i}
$$

- $k$：字节数（算术操作码最多接受 4 字节）；
- $b_i'$：第 $i$ 个字节，低位在前，最后一个字节的最高位被清零；
- $s$：被清零的那个最高位，也就是符号位（1 表示负数）。

所以 1000 $= 3 \times 256 + 232$ 写成 `e8 03`，−1000 写成 `e8 83`（字节相同，只是最后一个字节的符号位置 1）。128 需要两个字节 `80 00`，因为单独一个 `80` 表示“负零”。

### ② 付款到公钥哈希：一个操作码一个操作码地看

从 2009 年起，大多数币锁的不是裸公钥，而是它的 20 字节**指纹** $h = \HASHONE(K) = \text{RIPEMD160}(\SHA(K))$。这就是 **P2PKH**，所有以 `1` 开头的地址背后都是这把锁。花费条件是两项检查用“且”连起来：

$$
\text{valid} \iff \HASHONE(K) = h \ \wedge\ \operatorname{Verify}(K, z, \sigma)
$$

- $K$：花费者在 scriptSig 里亮出的公钥；
- $h$：锁里存的 20 字节哈希；
- $z$：花费交易的 32 字节摘要（签名哈希，sighash）；
- $\sigma$：签名，也在 scriptSig 里；
- $\operatorname{Verify}$：secp256k1 上的 ECDSA 验证（[[signatures]]）。

第一项检查证明公钥没拿错，第二项证明这把公钥的主人批准了**这笔**交易。下面是每一步之后的栈：

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="P2PKH 花费过程中栈的变化">
<line x1="194" y1="20" x2="194" y2="225" class="fx-line fx-dash"/>
<text x="98" y="30" text-anchor="middle" class="fx-t-b">钥匙（scriptSig）</text>
<text x="434" y="30" text-anchor="middle" class="fx-t-b">锁（scriptPubKey）</text>
<rect x="8" y="170" width="84" height="26" rx="5" class="fx-purple"/><text x="50" y="188" text-anchor="middle" class="fx-t-sm">签名</text>
<rect x="104" y="170" width="84" height="26" rx="5" class="fx-purple"/><text x="146" y="188" text-anchor="middle" class="fx-t-sm">签名</text>
<rect x="104" y="140" width="84" height="26" rx="5" class="fx-blue"/><text x="146" y="158" text-anchor="middle" class="fx-t-sm">公钥</text>
<rect x="200" y="170" width="84" height="26" rx="5" class="fx-purple"/><text x="242" y="188" text-anchor="middle" class="fx-t-sm">签名</text>
<rect x="200" y="140" width="84" height="26" rx="5" class="fx-blue"/><text x="242" y="158" text-anchor="middle" class="fx-t-sm">公钥</text>
<rect x="200" y="110" width="84" height="26" rx="5" class="fx-blue"/><text x="242" y="128" text-anchor="middle" class="fx-t-sm">公钥</text>
<rect x="296" y="170" width="84" height="26" rx="5" class="fx-purple"/><text x="338" y="188" text-anchor="middle" class="fx-t-sm">签名</text>
<rect x="296" y="140" width="84" height="26" rx="5" class="fx-blue"/><text x="338" y="158" text-anchor="middle" class="fx-t-sm">公钥</text>
<rect x="296" y="110" width="84" height="26" rx="5" class="fx-hl"/><text x="338" y="128" text-anchor="middle" class="fx-t-sm">HASH160(K)</text>
<rect x="392" y="170" width="84" height="26" rx="5" class="fx-purple"/><text x="434" y="188" text-anchor="middle" class="fx-t-sm">签名</text>
<rect x="392" y="140" width="84" height="26" rx="5" class="fx-blue"/><text x="434" y="158" text-anchor="middle" class="fx-t-sm">公钥</text>
<rect x="392" y="110" width="84" height="26" rx="5" class="fx-hl"/><text x="434" y="128" text-anchor="middle" class="fx-t-sm">HASH160(K)</text>
<rect x="392" y="80" width="84" height="26" rx="5" class="fx-teal"/><text x="434" y="98" text-anchor="middle" class="fx-t-sm">h（锁里的）</text>
<rect x="488" y="170" width="84" height="26" rx="5" class="fx-purple"/><text x="530" y="188" text-anchor="middle" class="fx-t-sm">签名</text>
<rect x="488" y="140" width="84" height="26" rx="5" class="fx-blue"/><text x="530" y="158" text-anchor="middle" class="fx-t-sm">公钥</text>
<rect x="584" y="170" width="84" height="26" rx="5" class="fx-ok"/><text x="626" y="188" text-anchor="middle" class="fx-t-sm">1（真）</text>
<text x="50" y="216" text-anchor="middle" class="fx-t-sm">&lt;签名&gt;</text>
<text x="146" y="216" text-anchor="middle" class="fx-t-sm">&lt;公钥&gt;</text>
<text x="242" y="216" text-anchor="middle" class="fx-t-sm">DUP</text>
<text x="338" y="216" text-anchor="middle" class="fx-t-sm">HASH160</text>
<text x="434" y="216" text-anchor="middle" class="fx-t-sm">&lt;h&gt;</text>
<text x="530" y="216" text-anchor="middle" class="fx-t-sm">EQUALVERIFY</text>
<text x="626" y="216" text-anchor="middle" class="fx-t-sm">CHECKSIG</text>
<text x="530" y="240" text-anchor="middle" class="fx-t-hl">检查 1：公钥</text>
<text x="626" y="240" text-anchor="middle" class="fx-t-ok">检查 2：签名</text>
</svg>
<figcaption>图 3 · P2PKH 花费中每个词执行后的栈（栈底在下；操作码省略了“OP_”前缀）。两个哈希不同，OP_EQUALVERIFY 立即中止；只有签名覆盖了这笔交易，OP_CHECKSIG 才留下 1。</figcaption>
</figure>

留意链上在什么时候知道什么。币还没花的时候，公开的只有 $h$；公钥 $K$ 要到花费时才出现。这是哈希锁成为主流的原因之一，在 [[quantum]] 里它还会再次变得重要。

### ③ `OP_CHECKSIG` 到底检查了什么

`OP_CHECKSIG` 弹出一个公钥和一个签名。签名的最后一个字节是**签名类型标志**（几乎总是 `01`，即 SIGHASH_ALL），其余部分是 DER 编码的 ECDSA 数对 $(r, s)$。然后节点：

1. 按这类输入的规则算出花费交易的摘要 $z$：P2PK/P2PKH 用旧式算法，SegWit v0 用 BIP143 算法，Taproot 用 BIP341 的算法；
2. 用 $z$ 和公钥对 $(r, s)$ 做 ECDSA 验证；
3. 成功压入 1，失败压入空项。

因为 $z$ 是由交易算出来的，签名就和这笔交易焊死在一起。把 Alice 的签名复制到另一笔交易里，$z$ 就变了，验证失败。Alice 签名之后，改动交易的任何一个输出，结果也一样。$z$ 里到底装了**哪些**字节、标志怎样故意留出一部分不签，是 [[sighash]] 的全部主题。

> [!ALICE] Alice 的真实输入跑的是同一个模板
> Alice 的币是原生 SegWit（P2WPKH）。链上的锁只有 `OP_0 <5d49b61f…9668a6f6>`：一个版本号加一个 20 字节哈希。认识 SegWit 的节点识别出这个模式，就用两项**见证**数据代替 scriptSig，运行 P2PKH 模板。以输入 0 为例：见证里的公钥 `02945066…5415665e` 哈希后正是 `5d49…a6f6` ✓，Alice 那个 72 字节的签名对 BIP143 摘要 `d83c6861…7a966492` 验证通过 ✓。下面的主演示会逐步运行这个输入。勾上“Mallory 改了输出”，就能看到同一个签名失败。

::demo[script-sandbox]

### ④ 操作码工具箱，以及被拿走的那些

Script 大约有一百个操作码，可以分成几个家族：

| 家族 | 例子 | 用途 |
|---|---|---|
| 压栈与常数 | `OP_0`、`OP_1`…`OP_16`、`OP_PUSHDATA1` | 把数据和数字放上栈 |
| 流程控制 | `OP_IF` `OP_ELSE` `OP_ENDIF`、`OP_VERIFY`、`OP_RETURN` | 多条花费路径、提前失败 |
| 栈操作 | `OP_DUP`、`OP_DROP`、`OP_SWAP`、`OP_PICK` | 为后面的操作码整理数据 |
| 算术（输入 ≤ 4 字节） | `OP_ADD`、`OP_SUB`、`OP_WITHIN`、`OP_NUMEQUAL` | 金额、高度、计数 |
| 密码学 | `OP_SHA256`、`OP_HASH160`、`OP_CHECKSIG`、`OP_CHECKMULTISIG` | 哈希锁、签名、多签 |
| 时间 | `OP_CHECKLOCKTIMEVERIFY`、`OP_CHECKSEQUENCEVERIFY` | 到时间才能动的币（[[timelocks]]） |

同样重要的是 Script **做不到**的事。没有任何操作码能往回跳，所以没有循环：每个操作码最多执行一次，运行一段脚本的成本以它的长度为上限。这是有意的设计。每个节点都要运行每笔交易的每段脚本，如果脚本能无限循环，一笔交易就能冻住整个网络。其余由共识限制兜底：每个栈项最多 520 字节，每段脚本最多 201 个非压栈操作码、最多 10,000 字节（旧式和 SegWit v0 脚本），两个栈合计最多 1,000 项。

2010 年，中本聪还**禁用**了 15 个操作码，包括 `OP_CAT`（拼接两项）、`OP_MUL`、`OP_DIV`、`OP_LSHIFT` 以及按位运算的 `OP_AND`/`OP_OR`/`OP_XOR`，起因是一些 bug 暴露出它们可能让节点崩溃或耗尽内存。一段脚本只要**包含**其中任何一个就会失败，哪怕它在一个永远不会执行的分支里。内存风险很容易量化：每对 `OP_DUP OP_CAT` 会让栈顶项翻倍：

$$
s_k = s_0 \times 2^{k}
$$

- $s_0$：起始项的大小，单位字节；
- $k$：`OP_DUP OP_CAT` 的对数；
- $s_k$：翻倍 $k$ 次后的大小。

从 1 个字节出发，40 对（80 个操作码，脚本只有几十个字节）就会要求 $2^{40} \approx 1.1 \times 10^{12}$ 字节，约 1 TB。今天 520 字节的单项上限会在第 10 次翻倍时拦住它（$2^{10} = 1{,}024 > 520$），这也是重新启用 `OP_CAT` 如今被认真讨论的原因之一。

### ⑤ 标准模板与谜题

共识几乎允许任何脚本，但节点默认只**转发**输出符合少数几种**标准**模板的交易。这是政策，是节点各自的规则，不是共识（[[policy-vs-consensus]]）。

| 模板 | 锁（scriptPubKey） | 典型用途 |
|---|---|---|
| P2PK | `<pubkey> OP_CHECKSIG` | 2009–2010 年的币、早期币基 |
| P2PKH | `OP_DUP OP_HASH160 <20B> OP_EQUALVERIFY OP_CHECKSIG` | `1…` 地址 |
| 裸多签 | `OP_2 <K1> <K2> <K3> OP_3 OP_CHECKMULTISIG` | 今天很少见 |
| P2SH | `OP_HASH160 <20B> OP_EQUAL` | `3…` 地址：任意脚本，花费时才亮出 |
| P2WPKH / P2WSH | `OP_0 <20B>` / `OP_0 <32B>` | `bc1q…` 地址 |
| P2TR | `OP_1 <32B>` | `bc1p…` 地址（[[taproot]]） |
| 空数据 | `OP_RETURN <data>` | 可证明无法花费的数据载体 |

P2SH（BIP16，2012 年）值得多说一句。它的锁只存一段脚本的哈希；花费者在 scriptSig 里亮出完整脚本（**赎回脚本**），节点核对哈希后，再把它作为第三阶段运行。这样，付钱的人不需要知道收款人的锁有多复杂。SegWit 的 P2WSH 和 Taproot 的脚本路径用的是同一个思路。[[address-types]] 会顺着这些模板，走到人们实际复制粘贴的地址。

锁也可以完全不涉及密钥。`OP_SHA256 <H> OP_EQUAL` 是一把**哈希锁**：谁能亮出一个原像 $x$，使 $\SHA(x) = H$，谁就能花。下面的主演示用的是 $H = \SHA(\text{“camera receipt \#42”})$。2013 年，开发者 Peter Todd 设置了一批输出，任何人只要给出 SHA-1 等几种哈希函数的**碰撞**就能领走；研究者发布首个 SHA-1 碰撞后不久，SHA-1 的那一份就在 2017 年 2 月被领走了。

> [!WARN] 单独一把哈希锁是一场赛跑
> 你一广播揭示原像的交易，所有看到它的人（包括矿工）都能把原像抄进一笔付给**自己**的交易，再出更高的手续费。真实的合约总是把哈希锁和签名检查绑在一起：“原像**并且** Bob 的签名”。这个组合再加上超时，就是让 [[lightning]] 运转的 HTLC。

### ⑥ 2026 年的 Script：Tapscript 与升级之争

Taproot（2021-11-14 在区块 709,632 激活）为 Taproot 输出里的脚本引入了 **Tapscript**（BIP342）。它用 `OP_CHECKSIGADD` 取代 `OP_CHECKMULTISIG`，使用 Schnorr 签名，取消了 201 个操作码和 10,000 字节的上限，改为一个与见证大小挂钩的预算，还把许多没用到的操作码变成 `OP_SUCCESSx`：今天遇到它脚本就直接成功，好让未来的软分叉赋予它新含义。

> [!FACT] 截至 2026 年 9 月，提议中的新操作码
> Taproot 之后没有任何软分叉激活。`OP_CAT`（BIP347）的 BIP 状态是“Complete”，但这不等于激活：它只在 signet 等测试网络上通过 Bitcoin Inquisition 运行，也没有激活客户端。`OP_CHECKTEMPLATEVERIFY`（BIP119）和 `OP_CHECKSIGFROMSTACK`（BIP348）都还是草案；2026 年 2 月发布的一个只含 CTV 的激活客户端，矿工信号一直是 0%。这些提议能做什么、反对意见是什么，见 [[covenants]]。

## @analogy
把每枚币想象成一个**自助储物柜**，柜门上贴着一张小小的说明卡，用一种极简又极严格的语言写成。卡上可能写着：“放进一张纸条。复印一份。把复印件粉碎，和这个图案比对。如果一致，再检查纸条上的签名是不是同一个人签的，而且签名覆盖了今天这张订单。都没问题，柜门打开。”

想取走里面的东西，你把自己的材料从投递口塞进去（钥匙）。一个机器人店员（成千上万个一模一样的机器人之一）只用一摞托盘，一个词一个词地照卡执行。它不能即兴发挥，不能跳着读，也不能往回翻。要么走到最后、托盘最上面是一枚绿色令牌，要么柜门一直关着。每个机器人读同一张卡的方式都完全一样，所以它们不用互相商量，就会对“你开没开这把锁”得出一致结论。

这个比喻有两处不准。说明卡不是秘密：链上每把锁都公开可读。而机器人最关键的那一步“检查签名”，并不是比对笔迹，而是一道只有某把私钥的持有者才能通过的数学检验，并且和正在进行的这笔交易绑在一起。

## @misconceptions
- **“比特币不能编程。”** —— 它有一门真正的编程语言，只是很小。多签、时间锁、哈希锁、闪电网络的通道，全都是 Script。它是被刻意限制了，而不是不存在。
- **“花一枚币就是把它解密。”** —— 没有任何东西被加密。花费者提供数据，让一段公开的程序以“真”结束；节点做的是**执行并检查**，不是解密。
- **“P2PKH 只检查签名。”** —— 它检查两件事：亮出的公钥哈希后等于锁里的值，并且这把公钥的签名覆盖了这笔交易。少了第一项，任何人的公钥都能用。
- **“锁和钥匙被拼成一个程序运行。”** —— 那是 2010 年的设计，它导致了“1 RETURN”盗币漏洞。从那以后，钥匙先运行，锁在它留下的栈上运行。
- **“Script 不是图灵完备的，只是因为没人抽空加上循环。”** —— 不加循环是一项安全性质：每个节点都要验证每段脚本，所以脚本的运行成本必须以它的大小为上限。
- **“`OP_CAT` 是今天就能用的比特币操作码。”** —— 它自 2010 年起就被禁用了。BIP347 提议在 Tapscript 里重新启用它，但截至 2026 年 9 月，它在主网上并未激活。

## @takeaways
- 每枚币的锁（scriptPubKey）是一段小小的**栈程序**；花费者的钥匙（scriptSig 或见证）先运行，再运行锁，只有锁结束时栈顶为真，花费才有效。
- P2PK（区块 170）只检查一个签名；P2PKH 多了一步指纹检查 $\HASHONE(K) = h$，所以只有某一把特定公钥的签名才能打开它。
- `OP_CHECKSIG` 验证的是针对交易自身摘要的签名，所以签名不能挪到别的交易里用，交易被改动后也会失效。
- Script 没有循环，有严格的大小限制，15 个有风险的操作码在 2010 年被禁用：每个节点都必须能廉价地运行每段脚本，并得出同样的答案。
- 标准模板（P2PKH、P2SH、P2WPKH、P2WSH、P2TR、OP_RETURN）属于政策；Tapscript 以及 OP_CAT、CTV 等提议，是 Script 未来走向的争论焦点。

## @quiz
1. 一次 P2PKH 花费中，花费者给出了有效的签名，但公钥的 HASH160 与锁里的不符。执行会在哪里停下？
   - [ ] 在 `OP_CHECKSIG`，因为签名先被检查
   - [x] 在 `OP_EQUALVERIFY`，两个哈希一不相等它就立即中止
   - [ ] 在 `OP_DUP`，因为公钥长度不对
   - [ ] 不会停：签名有效就够了
   > `OP_HASH160` 给亮出的公钥算指纹，`OP_EQUALVERIFY` 把它和锁里的哈希比较，不一致立即失败，根本走不到 `OP_CHECKSIG`。正是这个顺序，把这枚币绑定在一把特定的公钥上。
2. Mallory 从交易池里的一笔交易中复制了 Alice 的有效签名，放进自己构造的、把同一枚币付给 Mallory 的交易里。`OP_CHECKSIG` 为什么会失败？
   - [ ] 签名只能用一次，节点会记住它们
   - [ ] Mallory 的节点没有 Alice 的私钥
   - [x] 这个签名是针对 Alice 那笔交易的摘要做的；Mallory 的交易摘要不同
   - [ ] Mallory 的交易太大了
   > `OP_CHECKSIG` 用花费交易算出的摘要来验证签名。输出一变，摘要就变，复制来的签名自然验证不过。
3. 为什么比特币脚本不可能无限运行下去？
   - [ ] 矿工会在 10 秒后强行停止脚本
   - [x] 没有往回跳的操作码，每个操作码最多执行一次，脚本长度就是工作量的上限
   - [ ] 脚本最多只能有 16 个操作码
   - [ ] 节点给脚本计时，太慢就放弃
   > 没有循环，也没有往回跳，所以运行时间以脚本大小为上限。这让每个节点的验证既便宜又可预测。
4. Bob 用 `OP_SHA256 <H> OP_EQUAL` 锁了 1 BTC，后来广播了一笔揭示原像的交易来花它。危险在哪里？
   - [ ] 没有危险：只有 Bob 知道原像
   - [ ] 原像可以用来推算 Bob 的私钥
   - [x] 任何看到原像的人（包括矿工）都能以更高的手续费把这枚币付给自己
   - [ ] SHA-256 已被攻破，任何人随时都能花它
   > 原像一旦公开，对所有人都有效。所以真实的哈希锁（比如 HTLC）还要求指定收款人的签名。
5. 一个输出的锁只有 `OP_1`。谁能花它？
   - [ ] 谁都不能：锁里必须有公钥
   - [ ] 只有下一个区块的矿工
   - [x] 任何人，钥匙可以是空的，因为锁自己就在栈上留下了真
   - [ ] 只有创建它的人
   > 什么都不检查，所以任何花费者都能成功（实际上往往被第一个打包这种花费的矿工拿走）。这种“任何人都能花”的样子，正是老节点眼中 SegWit 和 Taproot 输出的样子，也正因如此，这两次升级才是软分叉。

## @further
- [learnmeabitcoin：Script](https://learnmeabitcoin.com/technical/script/) —— 逐个讲解操作码，附可视化的逐步栈变化。
- [Bitcoin Wiki：Script](https://en.bitcoin.it/wiki/Script) —— 操作码参考手册，包括被禁用的那些及其历史。
- [mempool.space 上区块 170 的交易](https://mempool.space/tx/f4184fc596403b9d638783cf57adfe4c75c605f6356fbc91338530e9831e9e16) —— 演示里运行的那笔真实 P2PK 花费。
- [BIP16：付款到脚本哈希](https://github.com/bitcoin/bips/blob/master/bip-0016.mediawiki) —— 锁怎样只存一段脚本的哈希。
- [BIP342：Tapscript](https://github.com/bitcoin/bips/blob/master/bip-0342.mediawiki) —— Taproot 内部的脚本规则，包括 OP_CHECKSIGADD 和 OP_SUCCESSx。
- [Bitcoin Core 的 interpreter.cpp](https://github.com/bitcoin/bitcoin/blob/master/src/script/interpreter.cpp) —— 每个节点都在运行的 `EvalScript` 函数，可读性出乎意料地好。

## @next
没人会把 `OP_DUP OP_HASH160 5d49… OP_EQUALVERIFY OP_CHECKSIG` 粘贴到聊天框里收款，大家分享的是地址。下一课 [[address-types]] 讲地址怎样把一把锁编码成一串能防打错的短字符串，以及为什么会有从 `1…` 到 `bc1p…` 的四种地址。
