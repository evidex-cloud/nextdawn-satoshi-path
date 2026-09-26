---
id: data-on-chain
prereqs: segwit, taproot, policy-vs-consensus
demo: data-on-chain
---

# 链上数据之争：铭文、Runes 与 OP_RETURN

## @hook
从 2023 年起，区块里除了付款，还装进了图片、代币和文字。没有人改过任何一条规则：这些数据靠的是 SegWit 的见证折扣和 Taproot 放开的脚本空间。区块空间该用来做什么？一个节点的过滤器，能不能挡住共识规则允许的交易？这一课把数据的价钱按字节算清楚，再把争论双方最强的论据摆在一起。

## @bridge
[[privacy-tools]] 讨论的是别人能从链上读出什么；这一课讨论的是人们可以往链上写什么。[[segwit]] 让见证字节只按四分之一计重，[[taproot]] 取消了脚本的大小上限，[[policy-vs-consensus]] 区分了“节点愿意转发什么”和“区块里允许有什么”。这三件事在这里撞到了一起：序数理论和铭文、Runes 代币，以及 2025–2026 年围绕 OP_RETURN 的 Core、Knots 与 BIP-110 之争。这一课打磨的是第 ③ 把钥匙“规则”：谁决定什么有效，节点的本地政策能管到哪里；也牵涉第 ④ 把钥匙“激励”：区块空间稀缺，出价高的交易进块，矿工照单全收。

## @intuition
### 一个没人批准过的新用途

2023 年 1 月，开发者 Casey Rodarmor 发布了 `ord` 软件，人们开始把图片、文字直接写进 Taproot 交易的见证数据里，叫作**铭文**（inscription）。同年，有人用铭文里的一小段 JSON 文本来记“代币”，这就是 BRC-20。2024 年 4 月 20 日，第四次减半的区块 840,000 上，另一个代币协议 **Runes** 同时上线。

那一天的手续费创了纪录：区块 840,000 一块就付了 37.7 BTC 手续费，当天手续费约占矿工收入的 75%。这是一次尖峰，不是常态：截至 2026 年 9 月，手续费只占矿工收入的约 0.7%。

这一切都**不需要任何人批准**。所有这些交易都遵守共识规则，付了手续费，矿工就打包。争论由此而来：一方觉得这是滥用一个为货币设计的系统，另一方觉得这正是“无需许可”的含义。

### 给每一聪编号：序数理论

铭文要“附着”在某一聪上，前提是每一聪都有编号。**序数理论**（ordinal theory）规定：按挖出的先后给所有聪编号。创世区块的补贴产生第 0 到第 4,999,999,999 聪，区块 1 接着从 5,000,000,000 往后排，依此类推。手续费不产生新聪，所以只有补贴计入编号。

聪在交易里怎样流动？规则是**先进先出**：把所有输入的聪按顺序排成一列，再按顺序切给各个输出，剩下的就是手续费，这部分聪会跑到矿工的币基交易里，排在新补贴的后面。

<figure>
<svg viewBox="0 0 680 200" role="img" aria-label="Alice 交易里聪的先进先出">
<text x="20" y="30" class="fx-t-b">输入</text>
<rect x="40" y="40" width="384" height="34" rx="4" class="fx-hl"/><text x="232" y="62" text-anchor="middle" class="fx-t">输入 0：80,000 聪（第 0–79,999 个）</text>
<rect x="424" y="40" width="216" height="34" rx="4" class="fx-purple"/><text x="532" y="62" text-anchor="middle" class="fx-t">输入 1：45,000 聪</text>
<text x="20" y="120" class="fx-t-b">输出</text>
<rect x="40" y="130" width="480" height="34" rx="4" class="fx-blue"/><text x="280" y="152" text-anchor="middle" class="fx-t">Bob：100,000 聪 = 输入 0 全部 + 输入 1 前 20,000</text>
<rect x="520" y="130" width="115" height="34" rx="4" class="fx-ok"/><text x="577" y="152" text-anchor="middle" class="fx-t">找零 23,955</text>
<rect x="635" y="130" width="5" height="34" class="fx-fill-red"/>
<line x1="424" y1="74" x2="424" y2="128" class="fx-line fx-dash"/><line x1="520" y1="74" x2="520" y2="128" class="fx-line fx-dash"/><line x1="635" y1="74" x2="635" y2="128" class="fx-line fx-dash"/>
<text x="637" y="186" text-anchor="end" class="fx-t-bad">最后 1,045 聪 = 手续费 → 矿工的币基交易</text>
</svg>
<figcaption>图 1 · 按先进先出，Alice 那 80,000 聪的每一聪都到了 Bob 手里。如果输入 0 的第一聪上有一个铭文，它现在就属于 Bob。共识规则完全不知道这回事，这只是 ord 这类软件读链的方式。</figcaption>
</figure>

::demo[data-on-chain-sats]

### 把数据装进信封：铭文

铭文的数据放在 Taproot 脚本路径花费的**见证**里，外面套一个永远不会执行的“信封”：

```text
<公钥> OP_CHECKSIG
OP_FALSE OP_IF
  "ord"  01 "text/plain;charset=utf-8"  OP_0  <数据，每段 ≤ 520 字节>
OP_ENDIF
```

`OP_FALSE` 先往栈上放一个“假”，而 `OP_IF` 只在栈顶为真时才执行后面的内容，所以 `OP_IF` 和 `OP_ENDIF` 之间的推送永远被跳过，脚本真正起作用的只有前面那句“验证签名”。数据就这样搭着一次普通的签名验证上了链。

写一个铭文要两笔交易。**提交交易**先付款到一个 Taproot 地址，这个地址承诺的脚本树里就藏着上面这段脚本（[[taproot]] 的脚本树只有花费时才揭示）。**揭示交易**花掉它，走脚本路径，把整段脚本和控制块放进见证。数据到这一步才真正出现在区块里。

<figure>
<svg viewBox="0 0 680 270" role="img" aria-label="铭文的提交、揭示与信封结构">
<defs><marker id="data-on-chain-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="30" width="150" height="54" rx="8" class="fx-box2"/><text x="95" y="54" text-anchor="middle" class="fx-t-b">提交交易</text><text x="95" y="72" text-anchor="middle" class="fx-t-sm">付到 bc1p…</text>
<rect x="20" y="130" width="150" height="54" rx="8" class="fx-box2"/><text x="95" y="154" text-anchor="middle" class="fx-t-b">揭示交易</text><text x="95" y="172" text-anchor="middle" class="fx-t-sm">走脚本路径花掉它</text>
<line x1="95" y1="84" x2="95" y2="128" class="fx-line" marker-end="url(#data-on-chain-ah1)"/>
<text x="105" y="110" class="fx-t-sm">地址只承诺脚本的哈希</text>
<line x1="170" y1="157" x2="228" y2="157" class="fx-line-hl" marker-end="url(#data-on-chain-ah1)"/>
<text x="400" y="22" text-anchor="middle" class="fx-t-b">揭示交易的见证</text>
<rect x="230" y="30" width="340" height="24" rx="4" class="fx-box"/><text x="400" y="47" text-anchor="middle" class="fx-t">签名 · 64 字节</text>
<rect x="230" y="58" width="340" height="24" rx="4" class="fx-blue"/><text x="400" y="75" text-anchor="middle" class="fx-mono">&lt;公钥&gt; OP_CHECKSIG</text>
<rect x="230" y="86" width="340" height="24" rx="4" class="fx-purple"/><text x="400" y="103" text-anchor="middle" class="fx-mono">OP_FALSE OP_IF</text>
<rect x="230" y="114" width="340" height="24" rx="4" class="fx-teal"/><text x="400" y="131" text-anchor="middle" class="fx-mono">"ord" 01 "text/plain;…" OP_0</text>
<rect x="230" y="142" width="340" height="44" rx="4" class="fx-hl"/><text x="400" y="162" text-anchor="middle" class="fx-t-b">数据推送 × n</text><text x="400" y="178" text-anchor="middle" class="fx-t-sm">每段 ≤ 520 字节</text>
<rect x="230" y="190" width="340" height="24" rx="4" class="fx-purple"/><text x="400" y="207" text-anchor="middle" class="fx-mono">OP_ENDIF</text>
<rect x="230" y="218" width="340" height="24" rx="4" class="fx-box"/><text x="400" y="235" text-anchor="middle" class="fx-t">控制块 · 33 字节</text>
<path d="M580,88 L592,88 L592,212 L580,212" class="fx-line-hl"/>
<text x="600" y="146" class="fx-t-hl">永不执行</text>
<text x="600" y="164" class="fx-t-sm">每字节 1 WU</text>
</svg>
<figcaption>图 2 · 铭文的“信封”。蓝色那一行才是真正的锁：验证一个签名。紫色括起来的部分被跳过，节点只把它当作见证字节存下来。</figcaption>
</figure>

::demo[data-on-chain-envelope]

### 三条路：见证、OP_RETURN、假输出

想往链上放 $N$ 个字节，大致有三条路，价钱和后果都不同：

- **见证**（铭文）：每字节 1 个重量单位（WU），最便宜；数据是区块数据，剪枝节点可以删掉旧区块。
- **OP_RETURN**：一个以 `OP_RETURN` 开头的输出，数据在非见证部分，每字节 4 WU；这个输出**可证明不可花费**，节点不会把它放进 UTXO 集。
- **假输出**：把数据伪装成公钥或脚本哈希，每 32 字节做成一个看起来正常的输出。每字节约 5 WU 以上，还得给每个输出放一点粉尘金额；最糟的是这些输出永远没人花得掉，**永久留在每个节点的 UTXO 集里**。

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="三种放数据方式的比较">
<text x="150" y="24" text-anchor="middle" class="fx-t-sm">比较项</text>
<text x="300" y="24" text-anchor="middle" class="fx-t-b">见证（铭文）</text>
<text x="450" y="24" text-anchor="middle" class="fx-t-b">OP_RETURN</text>
<text x="600" y="24" text-anchor="middle" class="fx-t-b">假输出</text>
<text x="150" y="58" text-anchor="middle" class="fx-t">每字节重量</text>
<rect x="232" y="38" width="136" height="32" rx="6" class="fx-ok"/><text x="300" y="59" text-anchor="middle" class="fx-t">1 WU</text>
<rect x="382" y="38" width="136" height="32" rx="6" class="fx-hl"/><text x="450" y="59" text-anchor="middle" class="fx-t">4 WU</text>
<rect x="532" y="38" width="136" height="32" rx="6" class="fx-bad"/><text x="600" y="59" text-anchor="middle" class="fx-t">≈ 5.4 WU + 粉尘</text>
<text x="150" y="102" text-anchor="middle" class="fx-t">进入 UTXO 集？</text>
<rect x="232" y="82" width="136" height="32" rx="6" class="fx-ok"/><text x="300" y="103" text-anchor="middle" class="fx-t">不进</text>
<rect x="382" y="82" width="136" height="32" rx="6" class="fx-ok"/><text x="450" y="103" text-anchor="middle" class="fx-t">不进</text>
<rect x="532" y="82" width="136" height="32" rx="6" class="fx-bad"/><text x="600" y="103" text-anchor="middle" class="fx-t">永久进入</text>
<text x="150" y="146" text-anchor="middle" class="fx-t">剪枝节点能删？</text>
<rect x="232" y="126" width="136" height="32" rx="6" class="fx-ok"/><text x="300" y="147" text-anchor="middle" class="fx-t">能</text>
<rect x="382" y="126" width="136" height="32" rx="6" class="fx-ok"/><text x="450" y="147" text-anchor="middle" class="fx-t">能</text>
<rect x="532" y="126" width="136" height="32" rx="6" class="fx-bad"/><text x="600" y="147" text-anchor="middle" class="fx-t">不能</text>
<text x="150" y="190" text-anchor="middle" class="fx-t">过滤器认得出？</text>
<rect x="232" y="170" width="136" height="32" rx="6" class="fx-hl"/><text x="300" y="191" text-anchor="middle" class="fx-t">信封可识别</text>
<rect x="382" y="170" width="136" height="32" rx="6" class="fx-ok"/><text x="450" y="191" text-anchor="middle" class="fx-t">一眼认出</text>
<rect x="532" y="170" width="136" height="32" rx="6" class="fx-bad"/><text x="600" y="191" text-anchor="middle" class="fx-t">认不出</text>
<text x="340" y="222" text-anchor="middle" class="fx-t-sm">绿 = 对节点运营者友好　红 = 代价最高</text>
</svg>
<figcaption>图 3 · 最便宜的路不一定最糟，最难过滤的路恰恰对节点最有害。整场争论的关键都在这张表里。</figcaption>
</figure>

> [!THINK] 如果节点把 OP_RETURN 和铭文都过滤掉，一个非要上链 100 字节数据的协议会怎么做？
> 看看图 3 的最后一列，再作答。
> ---
> 它多半会改用假输出：把数据切成 32 字节一段，伪装成普通输出。过滤器认不出，交易照常转发、照常进块；代价由所有节点承担，因为这些输出会永远占着 UTXO 集。它也可以绕开公共交易池，直接把交易交给愿意打包的矿池。这正是 Core 30 放宽 OP_RETURN 默认值时给出的主要理由。

## @mechanics
### ① 序数理论：编号公式和转移规则

区块 $h$ 的补贴产生的第一个聪，编号等于它之前所有区块补贴之和：

$$
\begin{gathered}
s_0(h) = \sum_{i=0}^{h-1} \text{subsidy}(i), \\
\text{subsidy}(i) = \left\lfloor \frac{50 \times 10^8}{2^{\lfloor i / 210{,}000 \rfloor}} \right\rfloor
\end{gathered}
$$

- $h$：区块高度；
- $\text{subsidy}(i)$：第 $i$ 个区块的补贴，单位是聪，每 210,000 个区块减半（[[supply]]）；
- $s_0(h)$：区块 $h$ 新产生的第一聪的编号，这一块的聪是 $s_0(h)$ 到 $s_0(h) + \text{subsidy}(h) - 1$。

> [!EXAMPLE] 第四次减半那一块的第一聪
> 区块 840,000 之前有 4 个完整的减半纪元：
> $$\begin{aligned} s_0(840{,}000) &= 210{,}000 \times (50 + 25 + 12.5 + 6.25) \times 10^8 \\ &= 1{,}968{,}750{,}000{,}000{,}000 \end{aligned}$$
> 也就是 19,687,500 BTC 对应的聪数。这一块的补贴是 3.125 BTC，所以它产生的聪编号到 1,968,750,312,499,999 为止。按 ord 的约定，这一聪是“史诗级”：每个减半纪元的第一聪。

**转移规则**是先进先出：把输入的聪按输入顺序首尾相接，第 $j$ 个输出拿走从 $\sum_{m<j} v_m$ 开始的 $v_j$ 个聪（$v_m$ 是第 $m$ 个输出的金额）。手续费那部分聪归矿工，排在币基交易新补贴的后面。

ord 还定义了**稀有度**：每个区块的第一聪“不常见”，每个难度周期（2016 块）的第一聪“稀有”，每个减半纪元的第一聪“史诗”，每个周期的第一聪“传奇”（减半和难度调整同时发生，每 $\mathrm{lcm}(210{,}000,\ 2016) = 1{,}260{,}000$ 块、也就是 6 次减半一次），创世区块的第一聪是“神话”。这些都是收藏圈的约定，**比特币的共识规则里没有“第几聪”这个概念**：节点只记每个 UTXO 有多少聪，不记是哪些聪。

> [!WARN] 钱包不认识铭文，就可能把它当手续费花掉
> 普通钱包的选币算法把所有聪一视同仁。如果你的某个 UTXO 上带着铭文或“稀有聪”，一个不支持序数的钱包可能把它拿去付款，甚至按先进先出把它送给矿工当手续费。持有这类资产的人需要支持序数的钱包，或者把这些 UTXO 冻结起来。

### ② 铭文的字节与重量

见证折扣来自 [[segwit]] 的重量公式：

$$
\begin{aligned}
w &= 4 \times b_{\text{非见证}} + b_{\text{见证}}, \\
\text{vsize} &= \left\lceil \frac{w}{4} \right\rceil
\end{aligned}
$$

- $b_{\text{非见证}}$：交易里不属于见证的字节数（版本、输入、输出、锁定时间），每字节算 4 WU；
- $b_{\text{见证}}$：见证字节数，每字节只算 1 WU；
- 一个区块的上限是 4,000,000 WU；手续费按 vsize 计价。

信封里单次推送不能超过 520 字节（脚本栈元素的上限），所以大文件被切成很多段。Tapscript（BIP342）取消了旧脚本 10,000 字节的大小上限，一段铭文脚本实际上只受交易重量限制：Bitcoin Core 默认只转发 **400,000 WU** 以内的交易，所以标准铭文最大约 390 KB；更大的只能直接交给愿意打包的矿池。

> [!EXAMPLE] 一张 50 KB 的图片要多少钱？
> 本课的演示逐字节构造信封：50,000 字节的正文切成 97 段推送，揭示交易重 50,840 WU，约占一个区块的 1.3%。加上提交交易，一共约 12,863 vB。按 Alice 付款时的 5 聪/vB，手续费约 64,300 聪，按课程示意价（1 BTC = 100,000 美元）约 64 美元。同样 50,000 字节放进 OP_RETURN 约要 250,600 聪；做成假输出则要 1,563 个输出、约 336,600 聪手续费，外加 515,790 聪永远锁死的粉尘。

**BRC-20** 是建在铭文上的“代币”：每一次部署、铸造、转账，都是一段形如 `{"p":"brc-20","op":"mint","tick":"ordi","amt":"1000"}` 的 JSON 铭文。比特币节点只把它当作一段文字；“谁有多少代币”由链下的**索引器**按约定规则读遍所有相关铭文自己算。规则是社区约定，不同索引器理论上可能算出不同结果。

### ③ Runes 与 OP_RETURN

**Runes** 是 Rodarmor 设计的另一种代币协议，2024-04-20 在区块 840,000 上线。它不用铭文，而是把指令放在一个 OP_RETURN 输出里（脚本以 `OP_RETURN OP_13` 开头，这个输出叫 runestone），代币余额附着在 UTXO 上，随 UTXO 转移。

OP_RETURN 输出从 2014 年起就是 Bitcoin Core 的标准输出，但一直有大小限制，后来长期定为：一个交易最多一个，数据最多 80 字节（整个脚本 83 字节）。Core 30.0（2025-10-10）把默认的 `-datacarriersize` 提到 100,000，允许多个 OP_RETURN 输出、按总和计算上限；实际上交易的重量上限会先起作用。想恢复旧行为的运营者可以设 `-datacarriersize=83`。

三条路的手续费，可以用字节数 $N$ 和费率 $r$ 粗略比较：

$$
\begin{aligned}
F_{\text{见证}} &\approx r\left(\frac{N}{4} + 290\right), \\
F_{\text{OP\_RETURN}} &\approx r\,(N + 120), \\
F_{\text{假输出}} &\approx r\left(110 + 43\left\lceil \frac{N}{32} \right\rceil\right) + 330\left\lceil \frac{N}{32} \right\rceil
\end{aligned}
$$

- $N$：要上链的字节数；$r$：费率（聪/vB）；
- 290：铭文的固定开销（vB），包括约 153 vB 的提交交易，以及揭示交易的骨架、签名、控制块和信封；
- 120：一笔带找零的普通交易加上 OP_RETURN 输出骨架的 vB；110：装假输出的那笔交易本身的骨架；
- 43：一个 Taproot 形状输出的 vB（8 字节金额 + 1 字节长度 + 34 字节脚本），每个装 32 字节数据；
- 330：每个假输出至少要放的粉尘金额（聪），永远取不回来。

用 $r = 5$、$N = 80$ 算：OP_RETURN 约 $5 \times 200 = 1{,}000$ 聪，最便宜；铭文约 $5 \times 310 = 1{,}550$ 聪，因为固定开销太大。令两者相等：

$$
\frac{N}{4} + 290 = N + 120 \quad\Rightarrow\quad N = \frac{170}{0.75} \approx 227\ \text{字节}
$$

本课演示按字节精确计算，打平点是 226 字节。超过之后，见证的 4 倍折扣占上风，比值逼近 4。这解释了一个常被忽视的事实：**小数据最自然的位置就是 OP_RETURN**。比如 Citrea 的 Clementine 桥需要大约 144 字节的 OP_RETURN 数据，它超过了旧的 80 字节限制，却远不值得做成铭文。

### ④ 2025–2026 年的争论：双方最强的论据

| 时间 | 事件 |
|---|---|
| 2023-01 | ord 0.4.0 在主网启用铭文 |
| 2024-04-20 | Runes 在区块 840,000 上线，单块手续费 37.7 BTC |
| 2024-12 | UTXO 集在铭文和 Runes 热潮中涨到约 1.89 亿个的峰值 |
| 2025-04 | Peter Todd 的 PR #32359 提议取消 OP_RETURN 限制，后被保留选项、只改默认值的 #32406 取代 |
| 2025-09 | Knots 在可达节点中的份额升到约 19%，一度约 25% |
| 2025-10-10 | Bitcoin Core 30.0 发布，默认 `-datacarriersize` 改为 100,000 |
| 2026-08-08 | BIP-110 强制信号期开始，其链出了两个块后停滞 |

**主张过滤的一方**（Knots 的维护者和用户、许多节点运营者、BIP-110 的支持者）最强的论据：

1. **比特币是货币。**区块空间稀缺，非货币数据和付款争抢同一份空间，推高了普通用户的手续费。见证折扣本来是为签名设计的，不是为图片。
2. **节点不该被迫当仓库。**运行全节点的人要下载、保存、转发任意数据，其中可能有违法内容。政策是每个运营者说“我不帮忙转发”的权利。
3. **默认值塑造规范。**大多数人用默认设置。过滤器不必完美，只要提高成本、增加摩擦就有用，就像垃圾邮件过滤器。十年来 80 字节的限制把数据压得很小，这就是证明。
4. **UTXO 集是公共负担。**BRC-20 热潮留下了大量粉尘 UTXO，每个节点都得在内存和磁盘里扛着它们。

**主张放宽的一方**（Core 30 改动的支持者）最强的论据：

1. **过滤挡不住会被打包的交易。**只要交易有效、付了手续费，总有矿工愿意打包。过滤器只会把交易赶到私下渠道，比如 MARA 的 Slipstream（2026-08-03 起向公众开放），这让能收私单的大矿池占便宜，加剧挖矿集中。
2. **过滤会把数据挤到更坏的地方。**不让用 OP_RETURN，数据就会变成假公钥输出，永久撑大所有节点的 UTXO 集，比可剪枝的 OP_RETURN 糟糕得多。
3. **交易池要能预测区块。**节点的交易池和实际区块差得越远，手续费估计越不准，紧凑区块转发也越慢（节点缺交易就得临时去要），这同样有利于大矿池。
4. **评判“正当用途”是滑坡。**今天过滤图片，明天可能过滤某些付款。手续费市场是中立的分配方式；而且确实有正当协议需要超过 80 字节的数据。

两方都同意一件事：**共识规则决定什么有效，政策只决定你的节点转发什么。**分歧在于，政策这把工具值不值得用、用了有没有效果。

### ⑤ 政策过滤的极限与现状（截至 2026 年 9 月）

为什么过滤很难奏效？一笔交易只要找到**一条**由愿意转发的节点连成的路径，就能到达矿工。设全网有比例 $f$ 的节点转发某类交易，每个节点有 $k$ 个对外连接（Bitcoin Core 默认 8 个全转发连接，见 [[p2p]]）：

$$
P(\text{某个节点至少有一个邻居会转发}) = 1 - (1 - f)^{k}
$$

- $f$：转发这类交易的节点比例；
- $k$：一个节点的对外连接数；
- 这个概率只看一跳；多跳之后，只要愿意转发的节点连成一片，交易就会扩散开。

即使只有 20% 的节点转发，$1 - 0.8^{8} \approx 83\%$ 的节点都至少有一个会转发的邻居；只有 5% 时也有 $1 - 0.95^{8} \approx 34\%$。愿意转发的节点还可以专门互相连接。想让政策真正挡住一类交易，需要几乎所有节点加上几乎所有矿工一起过滤，或者干脆把它写进共识规则。

**BIP-110** 就是后一种尝试。这个被称为“临时减少数据软分叉”的提案规定：输出脚本不超过 34 字节（OP_RETURN 不超过 83 字节），推送和见证元素不超过 256 字节，tapscript 里禁用 `OP_SUCCESS` 和 `OP_IF`，为期约一年。它用版本位 4、55% 的门槛，并规定区块 961,632 到 963,647 必须发信号。它没有重放保护，也只有很少的算力支持。

> [!FACT] 截至 2026 年 9 月
> **BIP-110 失败了。**2026-08-08 约 19:35 UTC，AntPool 在高度 961,632 挖出一个不发信号的区块，BIP-110 节点拒绝了它；经 OCEAN 挖矿的 Roughnecks 挖出了发信号的 961,632。BIP-110 的链只出了 961,632 和 961,633 两个块就停滞了。信号的峰值是 2.53%，远低于 55%，约 99.85% 的算力留在比特币主链上。BIP-110 于 2026-08-09 被标记为“关闭”。**Knots** 约占可达节点的六分之一（约 17%，不同来源在 15–25% 之间波动）。据一家分析机构的统计，铭文占区块空间的比例从约 23% 的峰值降到 2026 年 8 月的约 1.8%（单一来源，未独立核实）；UTXO 集从约 1.89 亿个的峰值回落到约 1.66 亿个。

> [!DEEP] 就算 BIP-110 成功了
> 注意 BIP-110 的规则本身：一个 Taproot 输出的脚本正好 34 字节，完全合规。把数据切成 32 字节伪装成 Taproot 公钥，在 BIP-110 下依然有效。连共识规则都很难在不误伤正常交易的前提下挡住所有数据，因为**任意 32 字节在形式上都可能是一把公钥**。本课的演示里切到“BIP-110 规则”就能看到这一点。

这场争论没有“裁判”。手续费市场分配区块空间，节点执行共识规则，政策各自决定；想改规则就得说服经济多数，BIP-110 的结局说明了这一点（[[governance]]）。

## @analogy
区块像一趟每 10 分钟发一班、座位有限的列车，车票按出价高低分配（[[fees]]）。列车公司的章程（共识规则）只规定：买了票、行李不超重，就能上车。章程没说乘客必须是去上班的人。

于是有人开始买票运货：有的把货塞进行李架（见证，便宜，因为行李架按 1/4 计重），有的把货堆在一张写明“只放货”的座位上（OP_RETURN，贵一些，但到站后可以清走），还有人把货装扮成乘客坐进座位（假输出，最贵，而且这些“乘客”永远不下车，每一站都得给它们留座）。

检票员（节点的政策）可以拒绝放明显的货物进站台。可是站台不止一个入口，只要有一个入口放行，货还是会被送上车；列车长（矿工）也可以在车库里直接装货（私下提交）。检票越严，越多的货会扮成乘客，站台里真乘客的位置反而更少。

这个比喻的局限在于：比特币的“车厢”一旦开出就永远保留，每个节点都存着整列车的档案；而且这里没有列车公司，只有一群各自运营站台的人，要改章程得让他们几乎全体同意。

## @misconceptions
- **“铭文修改了比特币的协议或者总量。”** —— 没有。铭文用的是 Taproot 已有的能力，序数编号只是一种读链方式，共识规则和 2100 万上限都没动。
- **“BRC-20 和 Runes 是比特币官方的代币标准。”** —— 比特币没有官方代币标准。节点根本看不见这些“余额”，它们由链下索引器按社区约定计算。
- **“Core 30 让比特币接受了以前不接受的交易。”** —— 大 OP_RETURN 交易一直是共识有效的，Core 30 改的是节点默认转发什么，不是区块里允许有什么。
- **“节点过滤一下，垃圾数据就上不了链。”** —— 只要少数节点转发、有矿工愿意打包，交易就能进块；过滤得太狠还会把数据逼成永久占用 UTXO 集的假输出。
- **“BIP-110 让比特币分叉成了两条链。”** —— 它的链只出了两个块就停了，约 99.85% 的算力和经济活动都留在原链上。这是一次失败的用户激活软分叉，没有形成一条存活的新链。

## @takeaways
- 序数理论按挖出顺序给聪编号、按先进先出追踪，这只是约定，共识规则里没有“第几聪”；$s_0(840{,}000) = 1{,}968{,}750{,}000{,}000{,}000$。
- 铭文把数据放进 Taproot 见证里一个永不执行的信封，每字节 1 WU；OP_RETURN 每字节 4 WU 但不进 UTXO 集；假输出最贵，还永久撑大 UTXO 集。
- 小数据（两百多字节以下）放 OP_RETURN 最便宜，大数据放见证最便宜，比值逼近 4。
- 政策只管转发，不管有效：只要一小部分节点转发、矿工愿意打包，过滤就挡不住；想挡住就得改共识，而 BIP-110 在 2026 年 8 月失败了。
- 两方各有有力论据：货币用途、节点负担和默认值的规范作用，对上过滤无效、数据被挤向更糟的形式和挖矿集中化风险。

## @quiz
1. 同样 10,000 字节的数据，放进见证比放进 OP_RETURN 输出便宜约 4 倍，原因是什么？
   - [ ] 矿工对见证数据收费更低
   - [x] 重量规则里见证字节每字节算 1 WU，非见证字节算 4 WU
   - [ ] 见证数据会被压缩
   - [ ] OP_RETURN 输出要额外付粉尘金额
   > 这是 SegWit 的重量公式 $w = 4b_{\text{非见证}} + b_{\text{见证}}$。手续费按 vsize 计，所以见证字节只有四分之一的价钱。粉尘金额是假输出的代价，与 OP_RETURN 无关。
2. 一个节点完全不理会序数理论，它会怎样对待一笔转移了“稀有聪”的交易？
   - [ ] 拒绝它，因为稀有聪只能由支持序数的钱包转移
   - [x] 和其他交易一模一样，它只核对金额、签名和脚本，不追踪哪一聪去了哪里
   - [ ] 要求更高的手续费
   - [ ] 把它当作 OP_RETURN 数据处理
   > 共识规则只知道每个 UTXO 有多少聪。编号和稀有度完全是 ord 这类软件的约定，节点看不到，也不关心。
3. 一个协议需要把 80 字节放上链，按费率 5 聪/vB 计，哪条路最便宜？
   - [ ] 铭文，因为见证有 4 倍折扣
   - [x] OP_RETURN，因为铭文要两笔交易，固定开销比省下的钱还多
   - [ ] 假输出，因为不需要特殊格式
   - [ ] 三者一样
   > 80 字节时 OP_RETURN 约 202 vB，铭文约 311 vB。见证折扣要到两百二十多字节以上，才能抵消铭文两笔交易的固定开销。
4. 哪一种放数据的方式会**永久**增加每个全节点必须保存的 UTXO 集？
   - [ ] 铭文
   - [ ] OP_RETURN
   - [x] 伪装成公钥的假输出
   - [ ] 以上都不会
   > 假输出看起来可以花，节点只能把它们留在 UTXO 集里，而没有人真的花得掉。OP_RETURN 可证明不可花费，从不进入 UTXO 集；铭文数据在见证里，剪枝节点可以删掉。
5. 假设只有 20% 的节点转发某类有效但“不受欢迎”的交易，每个节点有 8 个对外连接。其余 80% 的节点过滤它，能挡住它到达矿工吗？
   - [ ] 能，80% 是压倒性多数
   - [x] 基本挡不住：约 $1 - 0.8^8 \approx 83\%$ 的节点至少有一个会转发的邻居，交易能沿着这些节点扩散到矿工
   - [ ] 能，因为矿工只接受大多数节点转发的交易
   - [ ] 只能挡住一半
   > 传播只需要一条由愿意转发的节点连成的路径，不需要多数同意。这就是“政策不是共识”的量化版本；要真正挡住，得改共识规则。

## @further
- [Ordinal Theory Handbook](https://docs.ordinals.com/) —— 序数编号、稀有度、铭文信封和 Runes 的原始文档。
- [Bitcoin Core 30.0 发布说明](https://bitcoincore.org/en/releases/30.0/) —— `-datacarriersize` 默认值改动的官方描述。
- [Bitcoin Core PR #32359](https://github.com/bitcoin/bitcoin/pull/32359) —— OP_RETURN 之争的原始讨论，双方论据都在评论里。
- [bitcoindev 邮件列表：放宽 OP_RETURN 的理由](https://groups.google.com/g/bitcoindev/c/d6ZO7gXGYbQ/m/mJyek28lDAAJ) —— 支持改动的一方对“过滤把数据挤向更坏形式”的论证。
- [BIP-110](https://github.com/bitcoin/bips/blob/master/bip-0110.mediawiki) —— 失败的数据限制软分叉的全文，含规则和激活参数。
- [CoinDesk：BIP-110 挖出两个区块后停止](https://www.coindesk.com/tech/2026/08/09/controversial-bitcoin-fork-bip-110-mines-two-blocks-then-stops) —— 2026 年 8 月 8 日那次链分裂的报道。

## @next
铭文之争说明，一条共识规则允许什么，比它的设计者设想的要多。下一课 [[covenants]] 走向另一个方向：有人主张**有意**扩展 Script，让一枚币能规定“它下一步只能被花到哪里”。这会带来保险库、通道工厂和更好的桥，也会带来新的风险，而且这一次需要真正的软分叉。
