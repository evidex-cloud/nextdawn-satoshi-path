---
id: merkle-trees
prereqs: hashing, signatures, ledger
demo: merkle-trees
---

# 默克尔树：把几千笔交易压成一个指纹

## @hook
一个区块里有几千笔交易，区块头却只有 80 字节，其中只留了 32 字节给“这个区块装了什么”。默克尔树把所有交易两两哈希、层层合并，压成一个 32 字节的根。更妙的是，要证明“Alice 的付款在这个区块里”，只需要十来个哈希、几百个字节，而不是整个区块。

## @bridge
在 [[hashing]] 里，我们有了能给任何数据做指纹的 SHA256d；在 [[signatures]] 里，Alice 的交易有了有效签名；在 [[ledger]] 里，区块头一个接一个地串成链。缺的一环是：**区块头怎样用 32 个字节“锁住”几千笔交易，又让轻钱包能低成本地核对其中一笔？**这一课的答案是默克尔树，它打磨的是第 ② 把钥匙“顺序”：交易一旦被写进某个区块，就再也改不动，也藏不住。下一阶段的 [[block-header]] 会把它放进 80 字节的区块头里。

## @intuition
### 两两配对，一路哈希到顶

想象一场淘汰赛。8 支队伍两两对阵，胜者进入下一轮，再两两对阵，直到剩下一个冠军。默克尔树的做法一模一样，只是“对阵”换成了“把两个哈希拼起来再哈希一次”：

1. 最底层是每笔交易的 txid（叶子）；
2. 相邻两个拼接后做 SHA256d，得到上一层的一个节点；
3. 重复，直到只剩一个哈希，叫作**默克尔根**。

<figure>
<svg viewBox="0 0 680 310" role="img" aria-label="八笔交易的默克尔树与 Alice 交易的证明路径">
<defs><marker id="merkle-trees-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="290" y="20" width="96" height="34" rx="8" class="fx-hl"/><text x="338" y="42" text-anchor="middle" class="fx-t-b">默克尔根</text>
<rect x="136" y="96" width="76" height="30" rx="6" class="fx-ok"/><text x="174" y="116" text-anchor="middle" class="fx-mono">H(0–3)</text>
<rect x="464" y="96" width="76" height="30" rx="6" class="fx-hl"/><text x="502" y="116" text-anchor="middle" class="fx-mono">H(4–7)</text>
<rect x="58" y="168" width="68" height="30" rx="6" class="fx-box2"/><text x="92" y="188" text-anchor="middle" class="fx-mono">H(01)</text>
<rect x="222" y="168" width="68" height="30" rx="6" class="fx-box2"/><text x="256" y="188" text-anchor="middle" class="fx-mono">H(23)</text>
<rect x="386" y="168" width="68" height="30" rx="6" class="fx-hl"/><text x="420" y="188" text-anchor="middle" class="fx-mono">H(45)</text>
<rect x="550" y="168" width="68" height="30" rx="6" class="fx-ok"/><text x="584" y="188" text-anchor="middle" class="fx-mono">H(67)</text>
<rect x="16" y="240" width="70" height="30" rx="6" class="fx-box2"/><text x="51" y="260" text-anchor="middle" class="fx-t-sm">币基</text>
<rect x="98" y="240" width="70" height="30" rx="6" class="fx-box2"/><text x="133" y="260" text-anchor="middle" class="fx-t-sm">tx1</text>
<rect x="180" y="240" width="70" height="30" rx="6" class="fx-box2"/><text x="215" y="260" text-anchor="middle" class="fx-t-sm">tx2</text>
<rect x="262" y="240" width="70" height="30" rx="6" class="fx-box2"/><text x="297" y="260" text-anchor="middle" class="fx-t-sm">tx3</text>
<rect x="344" y="240" width="70" height="30" rx="6" class="fx-ok"/><text x="379" y="260" text-anchor="middle" class="fx-t-sm">tx4</text>
<rect x="426" y="240" width="70" height="30" rx="6" class="fx-hl"/><text x="461" y="260" text-anchor="middle" class="fx-t-b">Alice</text>
<rect x="508" y="240" width="70" height="30" rx="6" class="fx-box2"/><text x="543" y="260" text-anchor="middle" class="fx-t-sm">tx6</text>
<rect x="590" y="240" width="70" height="30" rx="6" class="fx-box2"/><text x="625" y="260" text-anchor="middle" class="fx-t-sm">tx7</text>
<line x1="51" y1="240" x2="86" y2="198" class="fx-line"/><line x1="133" y1="240" x2="98" y2="198" class="fx-line"/>
<line x1="215" y1="240" x2="250" y2="198" class="fx-line"/><line x1="297" y1="240" x2="262" y2="198" class="fx-line"/>
<line x1="379" y1="240" x2="414" y2="198" class="fx-line"/><line x1="461" y1="240" x2="426" y2="198" class="fx-line-hl"/>
<line x1="543" y1="240" x2="578" y2="198" class="fx-line"/><line x1="625" y1="240" x2="590" y2="198" class="fx-line"/>
<line x1="92" y1="168" x2="168" y2="126" class="fx-line"/><line x1="256" y1="168" x2="180" y2="126" class="fx-line"/>
<line x1="420" y1="168" x2="496" y2="126" class="fx-line-hl"/><line x1="584" y1="168" x2="508" y2="126" class="fx-line"/>
<line x1="174" y1="96" x2="332" y2="54" class="fx-line"/><line x1="502" y1="96" x2="344" y2="54" class="fx-line-hl"/>
<text x="400" y="42" class="fx-t-sm">→ 写进 80 字节的区块头</text>
<text x="20" y="298" class="fx-t-sm">橙色：从 Alice 的交易一路算到根的路径　绿色：证明里要附上的 3 个兄弟哈希</text>
</svg>
<figcaption>图 1 · 8 笔交易的默克尔树。要证明 Alice 的交易在里面，只需给出 3 个绿色的兄弟哈希：有了它们，任何人都能从 Alice 的 txid 一路算到根，再和区块头里的根对比。</figcaption>
</figure>

为什么不干脆把所有 txid 首尾相连、做一次哈希？那样也能“锁住”全部交易，可要证明其中一笔在里面，就得把**全部** txid 都交出来，让对方重算。4,000 笔交易就是 128,000 字节。默克尔树只要交出路径上的兄弟哈希：$\log_2 4000 \approx 12$ 个，一共 384 字节。

### 改一笔，整条路径都变

默克尔树最重要的性质是**牵一发而动全身**。改动任何一笔交易，哪怕一个比特，它的 txid 就变了；它的父节点是 txid 的哈希，也跟着变；一直传到根。根变了，区块头的哈希就变了，工作量证明作废（[[difficulty]]）。所以区块头里那 32 个字节，就像给整批交易贴上了一张撕开就留痕的封条。

> [!THINK] Mallory 想悄悄删掉一个老区块里的一笔交易，又不想重新挖矿。Mallory 能保住原来的默克尔根吗？
> 先想一想，再看答案。
> ---
> 保不住。删掉一片叶子，整层节点的配对都会错位，根几乎一定会变。要让根不变，Mallory 得找到另一组交易，恰好哈希出同一个根，这等于攻破 SHA256d 的第二原像性（约 $2^{256}$ 次尝试）。根一变，区块头哈希就变，就得重新挖这个块，以及后面所有的块。

## @mechanics
### ① 比特币怎样建树：规则与一个真实的区块

比特币的默克尔树规则很短：

- 叶子是每笔交易的 txid，**按内部字节序**（不是浏览器里倒序显示的那种，见 [[math-toolkit]]）；
- 第一片叶子永远是币基交易（[[coinbase]]）；
- 父节点是两个子节点拼接后的 SHA256d：

$$
h_{\text{父}} = \HASH\big(h_{\text{左}} \,\|\, h_{\text{右}}\big)
$$

- $h_{\text{左}}, h_{\text{右}}$：两个 32 字节的子节点；
- $\|$：首尾拼接成 64 字节；
- 如果某一层的节点个数是奇数，就把**最后一个复制一份**，和自己配对。

> [!EXAMPLE] 区块 100,000 的默克尔树（真实数据）
> 区块 100,000 只有 4 笔交易，txid（显示形式）分别以 `8c14f0db…`（币基）、`fff2525b…`、`6359f086…`、`e9a66845…` 开头。
> - 第一层：$\HASH(\text{tx}_0 \| \text{tx}_1)$ 以 `ccdafb73…` 开头，$\HASH(\text{tx}_2 \| \text{tx}_3)$ 以 `8e308990…` 开头；
> - 根：$\HASH(\text{ccdafb73…} \| \text{8e308990…})$ = `f3e94742aca4b5ef…2a25a95766`。
>
> 这正是区块 100,000 头部里记录的默克尔根。下面的主演示可以用这 4 个真实 txid 重算一遍。

树高是多少？$n$ 片叶子的树有 $\lceil \log_2 n \rceil$ 层（不含叶子）。每层数量减半，奇数时多补一个，所以总的哈希次数约为 $n$，建树的成本和交易数成正比。

### ② 包含证明：只要 $\lceil \log_2 n \rceil$ 个哈希

要证明某个 txid 在树里，证明者给出从这片叶子到根的路径上，每一层的**兄弟节点**，外加这片叶子的位置（位置的二进制位告诉验证者每一步兄弟在左还是在右）。验证者从 txid 出发，一层层算上去：

$$
\begin{gathered}
h_0 = \text{txid}, \\
h_{i+1} = \begin{cases} \HASH(h_i \,\|\, s_i), & \text{第 } i \text{ 位是 } 0 \ \text{（自己在左）} \\ \HASH(s_i \,\|\, h_i), & \text{第 } i \text{ 位是 } 1 \ \text{（自己在右）} \end{cases}
\end{gathered}
$$

- $s_i$：证明里给出的第 $i$ 个兄弟哈希；
- “第 $i$ 位”：叶子位置编号的二进制第 $i$ 位（从最低位数起）；
- 最后得到的 $h$ 如果等于区块头里的根，证明成立。

证明的大小只和树高有关：

$$
\text{证明大小} = 32 \times \lceil \log_2 n \rceil\ \text{字节}
$$

- $n$：区块里的交易数；
- 32：每个兄弟哈希的字节数。

> [!EXAMPLE] 代几个数
> 2024 年减半那天的区块 840,000 里有 3,050 笔交易：$\lceil \log_2 3050 \rceil = \lceil 11.57 \rceil = 12$，证明只要 $12 \times 32 = 384$ 字节，而把全部 txid 交出来要 $3050 \times 32 = 97{,}600$ 字节。就算一个区块有一百万笔交易，证明也只要 20 个哈希、640 字节。

::demo[merkle-trees-proof]

### ③ 轻钱包怎样用它：SPV

白皮书第 8 节提出了**简化支付验证**（SPV）：轻钱包不下载完整区块，只下载所有区块头（每个 80 字节），再向全节点索要自己关心的交易的默克尔证明。截至 2026 年 9 月，链高约 969,000，全部区块头约 $969{,}000 \times 80 \approx 77.5$ MB，而完整的区块数据约 770 GB。

> [!ALICE] Bob 的手机怎样确认收到了钱
> Bob 的手机钱包是轻钱包。Alice 的交易（txid `b8f86e95…a99b`）被打包后，手机向一个全节点要来那个区块的区块头和一份默克尔证明：假如区块里有 3,000 笔交易，就是 12 个兄弟哈希。手机自己做 12 次 SHA256d，算出的根和区块头里的根一致，再检查这个区块头符合工作量证明、且后面已经叠了几个区块，就能相信这 100,000 聪确实上了链。整个过程下载的数据不到 1 KB（不算区块头）。

SPV 省下了带宽和存储，但它**信任得更多**。默克尔证明只能证明“这笔交易被某个有足够工作量的区块收录了”，证明不了“这个区块遵守了全部规则”。轻钱包假设大多数算力是诚实的，不会把无效交易挖进区块；全节点则亲自检查每一条规则（[[node-types]]）。早期的 BIP37 布隆过滤器还有隐私问题：轻钱包得把自己关心的地址“告诉”全节点。后来的 BIP157/158 紧凑区块过滤器反过来，由全节点给每个区块发一个过滤器，轻钱包在本地匹配，隐私好得多。

### ④ 奇数复制规则的坑：CVE-2012-2459 与 64 字节交易

“奇数时复制最后一个”看似无害，却让两份不同的交易列表可以得到同一个根：

$$
\operatorname{root}\big([a, b, c]\big) = \operatorname{root}\big([a, b, c, c]\big)
$$

- 前一个列表：3 笔交易，第一层时 $c$ 被复制来配对；
- 后一个列表：4 笔交易，其中 $c$ 真的出现了两次（这是一个无效区块，同一笔交易不能被花两次）。

<figure>
<svg viewBox="0 0 680 220" role="img" aria-label="两份不同的交易列表得到同一个默克尔根">
<rect x="20" y="16" width="300" height="190" rx="10" class="fx-box2"/>
<text x="170" y="38" text-anchor="middle" class="fx-t-b">[a, b, c]：有效</text>
<rect x="130" y="54" width="80" height="28" rx="6" class="fx-hl"/><text x="170" y="73" text-anchor="middle" class="fx-mono">根 R</text>
<rect x="60" y="106" width="80" height="28" rx="6" class="fx-box"/><text x="100" y="125" text-anchor="middle" class="fx-mono">H(ab)</text>
<rect x="200" y="106" width="80" height="28" rx="6" class="fx-box"/><text x="240" y="125" text-anchor="middle" class="fx-mono">H(cc)</text>
<rect x="40" y="160" width="50" height="28" rx="6" class="fx-box"/><text x="65" y="179" text-anchor="middle" class="fx-mono">a</text>
<rect x="110" y="160" width="50" height="28" rx="6" class="fx-box"/><text x="135" y="179" text-anchor="middle" class="fx-mono">b</text>
<rect x="180" y="160" width="50" height="28" rx="6" class="fx-box"/><text x="205" y="179" text-anchor="middle" class="fx-mono">c</text>
<rect x="250" y="160" width="50" height="28" rx="6" class="fx-box fx-dash"/><text x="275" y="179" text-anchor="middle" class="fx-t-sm">c 的复制</text>
<rect x="360" y="16" width="300" height="190" rx="10" class="fx-box2"/>
<text x="510" y="38" text-anchor="middle" class="fx-t-b">[a, b, c, c]：无效</text>
<rect x="470" y="54" width="80" height="28" rx="6" class="fx-hl"/><text x="510" y="73" text-anchor="middle" class="fx-mono">根 R</text>
<rect x="400" y="106" width="80" height="28" rx="6" class="fx-box"/><text x="440" y="125" text-anchor="middle" class="fx-mono">H(ab)</text>
<rect x="540" y="106" width="80" height="28" rx="6" class="fx-box"/><text x="580" y="125" text-anchor="middle" class="fx-mono">H(cc)</text>
<rect x="380" y="160" width="50" height="28" rx="6" class="fx-box"/><text x="405" y="179" text-anchor="middle" class="fx-mono">a</text>
<rect x="450" y="160" width="50" height="28" rx="6" class="fx-box"/><text x="475" y="179" text-anchor="middle" class="fx-mono">b</text>
<rect x="520" y="160" width="50" height="28" rx="6" class="fx-box"/><text x="545" y="179" text-anchor="middle" class="fx-mono">c</text>
<rect x="590" y="160" width="50" height="28" rx="6" class="fx-bad"/><text x="615" y="179" text-anchor="middle" class="fx-mono">c</text>
<line x1="100" y1="106" x2="160" y2="82" class="fx-line"/><line x1="240" y1="106" x2="180" y2="82" class="fx-line"/>
<line x1="65" y1="160" x2="92" y2="134" class="fx-line"/><line x1="135" y1="160" x2="108" y2="134" class="fx-line"/><line x1="205" y1="160" x2="232" y2="134" class="fx-line"/><line x1="275" y1="160" x2="248" y2="134" class="fx-line fx-dash"/>
<line x1="440" y1="106" x2="500" y2="82" class="fx-line"/><line x1="580" y1="106" x2="520" y2="82" class="fx-line"/>
<line x1="405" y1="160" x2="432" y2="134" class="fx-line"/><line x1="475" y1="160" x2="448" y2="134" class="fx-line"/><line x1="545" y1="160" x2="572" y2="134" class="fx-line"/><line x1="615" y1="160" x2="588" y2="134" class="fx-line"/>
</svg>
<figcaption>图 2 · 左图是合法的 3 笔交易，右图是含重复交易的非法区块，两者的默克尔根完全相同，因而区块头和区块哈希也相同。</figcaption>
</figure>

> [!HISTORY] CVE-2012-2459
> 2012 年有人发现，攻击者可以拿一个合法区块，构造出图 2 右图那种“变异”版本：区块哈希相同，内容却非法。当时的节点收到变异版，会判定它无效，并把这个**区块哈希**记进“无效区块”的缓存；之后真正合法的区块到来时，因为哈希相同，就被直接拒绝。攻击者借此可以让部分节点卡在错误的链上。修复方法是在检查默克尔树时识别出这种“变异”，只拒绝那份具体的区块数据，而不把区块哈希拉黑。

::demo[merkle-trees-dup]

另一个同类问题来自“64 字节”：树里每个内部节点的原料正好是 64 字节（两个哈希拼接）。如果一笔交易恰好是 64 字节，它的 txid 就可能被当成一个内部节点来解释，攻击者可以借此向轻钱包伪造包含证明。

> [!FACT] 截至 2026 年 9 月
> BIP54（共识清理）提议把 64 字节的交易定为无效，一并修补时间扭曲等几个老问题。它的 BIP 状态是“Complete”，但还没有主网激活参数，也没有激活。在此之前，轻客户端需要自己多做一些检查（例如同时核对币基交易的证明）来防范这类伪造。

### ⑤ 比特币里的其他默克尔树

默克尔树的思路在比特币里用了不止一次：

- **见证承诺**（SegWit，BIP141）：txid 不含签名，于是另建一棵以 wtxid 为叶子的树（币基的 wtxid 记作全 0），把它的根放进币基交易的一个输出里，而不是区块头：

$$
\begin{gathered}
\text{承诺} = \HASH\big(\text{见证根} \,\|\, \text{见证保留值}\big), \\
\text{输出脚本} = \texttt{OP\_RETURN}\ \texttt{aa21a9ed}\ \|\ \text{承诺}
\end{gathered}
$$

- 见证根：以 wtxid 为叶子的默克尔根；
- 见证保留值：币基见证里的一个 32 字节值，目前全为 0；
- `aa21a9ed`：固定的 4 字节标记，方便识别。这样既不改动区块头格式，又让签名数据也被工作量证明锁住（[[coinbase]]、[[segwit]]）。

- **Taproot 脚本树**（BIP341）：把多个花费条件（脚本）做成一棵树，叶子和分支都用带标签的哈希，而且每个分支里的两个孩子先排序再拼接。花费时只需揭示用到的那一个脚本，加上一条默克尔路径，其他条件永远不必公开（[[taproot]]）。

默克尔树本身不是比特币发明的：Ralph Merkle 在 1979 年就提出了这种结构。比特币的贡献是把它和工作量证明、区块头结合起来，让一个 32 字节的数字承载几千笔交易的全部分量。

## @analogy
默克尔树像一套**层层套装、封口盖章的信封**。

8 封信两两装进 4 个信封，每个信封封口处印上“里面两封信的指纹”。4 个信封再两两装进 2 个大信封，印上里面两个信封的指纹；最后装进一个总信封，把它的指纹登在第二天的报纸上，也就是区块头。谁想证明“Alice 的那封信在里面”，不必把所有信都拆开示众，只要拿出 Alice 的信，再拿出沿途每一层“邻居信封”上印的指纹。旁人照着这几枚指纹一层层重新盖印，最后的印章和报纸上的一致，就证明了一切。任何人偷换一封信，从那封信到总信封的每一枚印章都会对不上。

比喻不准的地方是：真实的信封可以被拆开、重新封好，而指纹是数学算出来的，没有“重新封好”这回事，改了就会暴露。另外，比喻里看不出“奇数时复制最后一封”这条规则埋下的坑：两套不同的信件，居然能装出同一个总信封。

## @misconceptions
- **“默克尔根就是把所有交易拼在一起做一次哈希。”** —— 它是两两哈希、层层向上的树。正因为是树，才能用 $\lceil \log_2 n \rceil$ 个哈希证明其中一笔交易，而不必交出全部 txid。
- **“有了默克尔证明，就说明这笔交易是有效的。”** —— 默克尔证明只证明“被收录了”。交易是否合规，靠全节点逐条验证；轻钱包是假设多数算力诚实，才把“收录”当作“有效”。
- **“SPV 轻钱包和全节点一样安全。”** —— 轻钱包核对工作量和包含关系，但不核对所有规则，也看不到别人挖出的无效区块被拒绝。对大额收款，自己运行全节点更稳妥。
- **“交易越多，证明就越大。”** —— 只按对数增长：交易数翻一倍，证明只多一个哈希（32 字节）。从 4,000 笔到一百万笔，证明只从 12 个哈希变成 20 个。
- **“交易数是奇数时，默克尔树就建不起来。”** —— 规则是复制最后一个节点来配对。它能用，但留下了 CVE-2012-2459 那样的坑，节点必须额外检查“变异”的区块。

## @takeaways
- 默克尔树把 txid 两两拼接、做 SHA256d，层层向上，得到写进区块头的 32 字节默克尔根；奇数时复制最后一个节点。
- 改动任何一笔交易都会改变它到根的整条路径，进而改变区块哈希，使工作量证明作废。
- 包含证明只需路径上的兄弟哈希：$32 \lceil \log_2 n \rceil$ 字节，3,050 笔交易的区块只要 384 字节。
- SPV 轻钱包用“区块头 + 默克尔证明”核对收录，但信任多数算力来保证规则，隐私和安全都弱于全节点。
- 复制规则导致了 CVE-2012-2459；64 字节交易的歧义由尚未激活的 BIP54 提议修补；SegWit 的见证承诺和 Taproot 的脚本树是另外两棵默克尔树。

## @quiz
1. 一个区块有 5,000 笔交易。证明其中一笔在里面，默克尔证明需要多少个兄弟哈希？
   - [ ] 12 个
   - [x] 13 个
   - [ ] 约 71 个（$\sqrt{5000}$）
   - [ ] 5,000 个
   > $\log_2 5000 \approx 12.29$，向上取整是 13。12 层只能容纳 $2^{12} = 4096$ 片叶子，不够 5,000。证明大小按对数增长，所以是 13，而不是和交易数同一个量级。
2. Mallory 改动了一个老区块里的一笔交易。下面哪些值会跟着变？
   - [ ] 只有这笔交易的 txid
   - [ ] 这笔交易的 txid 和默克尔根，区块哈希不变
   - [x] 这笔交易的 txid、它到根的整条路径上的节点、默克尔根，以及区块哈希
   - [ ] 整棵树的每一个节点
   > 改动沿着父节点一路向上传到根；根在区块头里，所以区块哈希也变了，原来的工作量证明作废。不在这条路径上的兄弟节点不受影响，所以并不是“每个节点都变”。
3. Bob 的轻钱包拿到了一份有效的默克尔证明，证明 Alice 的交易在某个区块里。它由此能确信什么？
   - [ ] 这笔交易遵守了比特币的全部规则
   - [x] 这笔交易被一个区块收录了，而这个区块头有相应的工作量
   - [ ] Alice 没有在别处把同一笔钱再花一次
   - [ ] 这个区块永远不会被重组掉
   > 默克尔证明只证明“收录”。规则是否被遵守，要靠全节点检查；轻钱包是假设多数算力诚实。重组的风险要看后面叠了多少个区块（[[fifty-one]]）。
4. CVE-2012-2459 之所以可能，根本原因是什么？
   - [ ] SHA256d 出现了碰撞
   - [x] 奇数时复制最后一个节点，使 $[a, b, c]$ 和 $[a, b, c, c]$ 的默克尔根相同
   - [ ] 区块头里没有默克尔根
   - [ ] 币基交易不在默克尔树里
   > 两份不同的交易列表得到同一个根，区块哈希也就相同。节点如果按区块哈希把“变异”的无效版本拉黑，就会连带拒绝真正合法的区块。SHA256d 本身完全没有被攻破。
5. SegWit 的见证数据（签名）是怎样被工作量证明“锁住”的？
   - [ ] 签名被放进 txid 里
   - [ ] 区块头里新增了一个见证默克尔根字段
   - [x] 以 wtxid 为叶子另建一棵树，它的根（经哈希后）写进币基交易里一个以 `aa21a9ed` 标记的输出
   - [ ] 见证数据不受工作量证明保护
   > SegWit 是软分叉，不能改区块头格式。见证根被放进币基交易的输出，而币基交易是默克尔树的第一片叶子，所以它最终也被区块头的根锁住了。
6. 验证一份默克尔证明，验证者最少需要哪些东西？
   - [ ] 整个区块的所有交易
   - [ ] 只要 txid 和默克尔根
   - [x] txid、路径上的兄弟哈希、叶子的位置（决定左右），以及区块头里的默克尔根
   - [ ] 交易的签名和公钥
   > 从 txid 出发，按位置决定每一步兄弟在左还是在右，逐层做 SHA256d，最后和根比较。少了兄弟哈希就算不上去，少了位置就不知道拼接顺序。签名与“是否收录”无关。

## @further
- [比特币白皮书 §7、§8](https://bitcoin.org/bitcoin.pdf) —— “回收磁盘空间”和“简化支付验证”两节，最早描述了默克尔树在比特币中的用法。
- [learnmeabitcoin：Merkle Root](https://learnmeabitcoin.com/technical/block/merkle-root/) —— 用真实区块演示建树与证明。
- [Bitcoin Wiki：Common Vulnerabilities and Exposures](https://en.bitcoin.it/wiki/Common_Vulnerabilities_and_Exposures) —— CVE-2012-2459 等历史漏洞的清单与说明。
- [BIP141：Segregated Witness](https://github.com/bitcoin/bips/blob/master/bip-0141.mediawiki) —— 见证承诺的精确定义。
- [BIP157：Client Side Block Filtering](https://github.com/bitcoin/bips/blob/master/bip-0157.mediawiki) —— 比 BIP37 更注重隐私的轻客户端方案。
- [BIP54：Consensus Cleanup](https://github.com/bitcoin/bips/blob/master/bip-0054.md) —— 包括对 64 字节交易的处理。

## @next
到这里，数学与密码学这一阶段的工具都齐了：大数与模运算、哈希、椭圆曲线、签名、默克尔树。下一阶段我们打开交易本身：比特币里根本没有“账户余额”，只有一枚枚可以整块花掉的“数字钞票”。[[utxo]] 从 Alice 手里那两枚币讲起。
