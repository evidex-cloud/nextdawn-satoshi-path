---
id: sighash
prereqs: signatures, utxo, script, address-types
demo: sighash
---

# 签名到底签了什么：签名哈希与 SIGHASH 标志

## @hook
比特币签名签的不是“整笔交易”这团字节，而是从交易里挑出若干部分、算出的一个 32 字节**摘要**。挑哪些部分，由签名算法和一个单字节标志决定，这也就决定了签名之后，别人还能改动什么而不让签名失效。挑错了，币会被偷；挑对了，就能做出众筹、原子互换和闪电网络。

## @bridge
[[address-types]] 里的每把锁，最后都要求“这把公钥的有效签名”。在 [[signatures]] 里，ECDSA 签的是一个神秘的 32 字节数 $z$；在 [[script]] 里，`OP_CHECKSIG`“根据交易”算出了这个 $z$。这一课打开这一步：在 2009 年的旧算法、SegWit 的 BIP143 和 Taproot 的 BIP341 之下，Alice 交易里究竟有哪些字节被哈希进了 $z$。它打磨第 ① 把钥匙“所有权”（签名的效力取决于它承诺了什么）和第 ③ 把钥匙“规则”（一个设计欠佳的摘要，曾让一笔交易拖住节点几十秒）。交易本身的逐字节布局，在 [[timelocks]] 之后的 [[raw-transaction]] 里讲。

## @intuition
### 合同的每一页都要签上姓名缩写

签纸质合同时，细心的律师会让你在每一页都签上姓名缩写，否则有人可以在你签完最后一页后，把第 3 页换掉。比特币签名面对同样的问题。一笔交易有好几部分：花哪些币、钱去哪里、各多少、什么时候生效。签名必须和要紧的部分绑在一起，否则事后就能被人改掉。

比特币的办法是从不直接签交易。签名者（以及之后每个验证的节点）分三步造出一个**消息摘要**：

<figure>
<svg viewBox="0 0 680 200" role="img" aria-label="从交易到签名哈希摘要再到签名">
<defs><marker id="sighash-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="30" width="130" height="120" rx="10" class="fx-box"/>
<text x="75" y="54" text-anchor="middle" class="fx-t-b">交易</text>
<text x="75" y="76" text-anchor="middle" class="fx-t-sm">版本</text>
<text x="75" y="92" text-anchor="middle" class="fx-t-sm">输入（花哪些币）</text>
<text x="75" y="108" text-anchor="middle" class="fx-t-sm">输出（付给谁）</text>
<text x="75" y="124" text-anchor="middle" class="fx-t-sm">锁定时间</text>
<rect x="175" y="55" width="130" height="70" rx="10" class="fx-hl"/>
<text x="240" y="84" text-anchor="middle" class="fx-t-b">挑选字段</text>
<text x="240" y="104" text-anchor="middle" class="fx-t-sm">算法 + 标志字节</text>
<rect x="340" y="55" width="120" height="70" rx="10" class="fx-blue"/>
<text x="400" y="84" text-anchor="middle" class="fx-t-b">SHA256d</text>
<text x="400" y="104" text-anchor="middle" class="fx-t-sm">→ 摘要 z（32 字节）</text>
<rect x="495" y="55" width="175" height="70" rx="10" class="fx-ok"/>
<text x="582" y="84" text-anchor="middle" class="fx-t-b">用私钥 d 签 z</text>
<text x="582" y="104" text-anchor="middle" class="fx-t-sm">签名 + 标志字节</text>
<line x1="140" y1="90" x2="172" y2="90" class="fx-line" marker-end="url(#sighash-ah1)"/>
<line x1="305" y1="90" x2="337" y2="90" class="fx-line" marker-end="url(#sighash-ah1)"/>
<line x1="460" y1="90" x2="492" y2="90" class="fx-line" marker-end="url(#sighash-ah1)"/>
<text x="340" y="180" text-anchor="middle" class="fx-t-sm">验证的节点自己重做前两步，再用自己算出的 z 检查签名。</text>
</svg>
<figcaption>图 1 · 签名覆盖的是 z，而 z 只覆盖算法和标志挑中的字段。被留在外面的部分，改了也没人察觉。</figcaption>
</figure>

**标志字节**是每个签名的最后一个字节，说明交易里有多少内容被挑中。Alice 的两个真实签名都以 `01` 结尾，也就是 **SIGHASH_ALL**：“全部”。标志一共有三个基本值和一个修饰位：

| 标志 | 字节 | 用大白话说，签名者表示…… |
|---|---|---|
| ALL | `01` | “我认可的就是这些输入、这些输出，一个不多一个不少。” |
| NONE | `02` | “我同意花这些输入；钱去哪里我不管。” |
| SINGLE | `03` | “我认可这些输入，以及和我序号相同的那一个输出。” |
| … \| ANYONECANPAY | `+0x80` | “……而且输入里我只管我自己这一个，别人可以往里加。” |

组合起来有六种：`01`、`02`、`03`、`81`、`82`、`83`。日常交易几乎都用 ALL。另外五种之所以存在，是因为有些合作式交易需要别人能添加或改动其中一部分。

> [!THINK] 一所学校为修屋顶募款：只有一个输出，1 BTC 付给施工方。Alice 用 ALL|ANYONECANPAY 给自己的输入签名，认捐 45,000 聪。在凑够 1 BTC 之前，组织者能把 Alice 的 45,000 聪挪走吗？
> 想想 Alice 的签名固定了哪些字段。
> ---
> 不能。Alice 的签名承诺了**所有输出**：1 BTC 给施工方，别无其他。它不承诺其他输入，所以任何人都可以加入自己的输入。但输入总额小于输出总额的交易是无效的。认捐凑够 1 BTC 加手续费之前，这笔交易无法被打包；而谁想把输出改成付给自己，就会让所有认捐签名一起失效。只靠一个标志字节，就做出了一份不需要信任的众筹合约。

## @mechanics
### ① 原始算法（2009 年至今，用于旧式输入）

对 P2PK、P2PKH 和非 SegWit 的 P2SH 输入，节点至今仍用中本聪的原始方法。给第 $i$ 个输入签名时：

1. 复制这笔交易。
2. 清空每个输入的 scriptSig。
3. 在第 $i$ 个输入的 scriptSig 位置放入 **scriptCode**：被花那枚币的锁定脚本（去掉 `OP_CODESEPARATOR` 相关部分）。
4. 按标志处理：NONE 删掉所有输出，并把其他输入的序列号清零；SINGLE 只保留第 $i$ 个输出（前面的输出被置空），同样把其他序列号清零；ANYONECANPAY 只保留第 $i$ 个输入。
5. 把这个副本序列化，末尾追加 4 字节的标志，做两次哈希。

$$
z_{\text{legacy}} = \HASH\big(\text{tx}_{\text{copy}} \,\|\, \text{flag}_{\text{4 B, LE}}\big)
$$

- $\text{tx}_{\text{copy}}$：第 1–4 步改出来的副本，不含见证数据；
- $\text{flag}_{\text{4 B, LE}}$：写成 4 字节小端整数的标志（ALL 是 `01000000`）；
- $\HASH$：连做两次 SHA-256；$z_{\text{legacy}}$ 就是 ECDSA 要签的 32 字节结果。

> [!EXAMPLE] 重算区块 170
> 对中本聪 2009 年付给 Hal 的那笔交易，副本就是整笔 275 字节的交易，只是输入的 scriptSig 换成了 67 字节的 P2PK 锁 `41 0411db93…b412a3 ac`，末尾再接 `01000000`。它的 SHA256d 是 `7a05c614…220bcb19`。中本聪的签名正是对这个数验证通过的，[[script]] 的演示里可以看到。留意**缺了**什么：被花那枚币的金额（50 BTC）在副本里根本没有出现。旧式签名从不承诺输入金额。

### ② 二次方哈希问题

再看第 5 步：对**每一个**输入，节点都要哈希一份**整笔交易**的副本。有 $n$ 个输入的交易，大小约是单输入交易的 $n$ 倍，而节点要把它哈希 $n$ 次。工作量随输入个数的平方增长：

$$
\begin{aligned}
C_{\text{legacy}} &\approx n \times (41n + 100)\ \text{bytes} \\
\text{vs.}\qquad C_{\text{BIP143}} &\approx 222\,n\ \text{bytes}
\end{aligned}
$$

- $n$：输入个数（假设有两个输出）；
- $41n$：副本里每个输入的骨架（32 字节 txid、4 字节序号、1 字节空脚本长度、4 字节序列号）；
- $100$：副本的其余部分（版本、25 字节的 scriptCode、输出、锁定时间、标志）；
- $222\,n$：BIP143 的成本（见下一节）：共享哈希每个输入 40 字节，再加每个输入一份 182 字节的原像。

> [!EXAMPLE] 一笔和区块一样大的交易
> 一笔 1 MB、全是普通旧式 P2PKH 输入的交易，大约装得下 $n \approx 6{,}756$ 个输入。每个输入的副本约 $41 \times 6{,}756 + 100 \approx 277{,}000$ 字节，所以验证这笔交易要哈希约 $6{,}756 \times 277{,}000 \approx 1.87 \times 10^{9}$ 字节：**1 MB 的数据，要做将近 2 GB 的 SHA-256**。同一笔交易换成 BIP143，只需哈希约 $222 \times 6{,}756 \approx 1.5$ MB。

> [!HISTORY] 当它不再只是理论
> 2015 年 7 月，一个矿池打包了一笔约 1 MB 的交易，用来清理成千上万个小额输出；据广泛报道，普通节点验证它要花几十秒。精心构造的交易（每个输入做很多次签名检查）可能糟糕得多，2013 年的一份漏洞报告（CVE-2013-2292）估计，在当时的硬件上要花好几分钟。此后，政策把这类交易挡在了交易池之外：标准交易上限为 100,000 vB；从 Core 29.1 起，一笔交易最多只能有 2,500 个旧式签名操作，用官方的话说是“为可能部署 BIP54 做准备”。提议中的共识清理 BIP54 会把类似的限制变成共识规则；截至 2026 年 9 月，它尚未激活。

::demo[sighash-quadratic]

### ③ BIP143：SegWit 的摘要（2017 年）

SegWit 为版本 0 的见证输入引入了新的签名算法，写在 BIP143 里。它一次解决两个问题。它不再为每个输入重新序列化整笔交易，而是把共享部分**只哈希一次**，再给每个输入造一份固定大小的原像：

$$
\begin{aligned}
\text{preimage} = {} & \text{nVersion} \,\|\, \text{hashPrevouts} \,\|\, \text{hashSequence} \\
& \|\, \text{outpoint} \,\|\, \text{scriptCode} \,\|\, \text{amount} \\
& \|\, \text{nSequence} \,\|\, \text{hashOutputs} \\
& \|\, \text{nLockTime} \,\|\, \text{flag}
\end{aligned}
$$

- $\text{hashPrevouts}$：所有输入 outpoint 的 SHA256d（ANYONECANPAY 时为全 0）；
- $\text{hashSequence}$：所有输入序列号的 SHA256d（只有纯 ALL 时才有，否则全 0）；
- $\text{outpoint}$、$\text{scriptCode}$、$\text{amount}$、$\text{nSequence}$：本输入自己的币、它的锁、**它的金额**和它的序列号；
- $\text{hashOutputs}$：所有输出的 SHA256d（ALL），或与本输入同序号那个输出的 SHA256d（SINGLE），或全 0（NONE）；
- $\text{nVersion}$、$\text{nLockTime}$、$\text{flag}$：各 4 字节。

摘要是 $z = \HASH(\text{preimage})$。对 P2WPKH 输入，原像永远是 182 字节。

> [!ALICE] Alice 交易的输入 0，一个字段一个字段地看
> | 字段 | 字节数 | Alice 的值 |
> |---|---|---|
> | nVersion | 4 | `02000000` |
> | hashPrevouts | 32 | `ee3f7489…3e79949e`（Alice 的两个 outpoint） |
> | hashSequence | 32 | `957879fd…db69a098`（两个都是 `fffffffd`） |
> | outpoint | 36 | `b3649f35…4b8532c8` + `01000000`（币 `c832…64b3:1`） |
> | scriptCode | 26 | `19 76a914 5d49b61f…9668a6f6 88ac`（隐含的 P2PKH 锁） |
> | amount | 8 | `8038010000000000` = 80,000 聪 |
> | nSequence | 4 | `fdffffff` |
> | hashOutputs | 32 | `8b6ff7e4…8aec12f2`（Bob 的 100,000 + Alice 的 23,955） |
> | nLockTime | 4 | `00000000` |
> | flag | 4 | `01000000`（ALL） |
>
> $4 + 32 + 32 + 36 + 26 + 8 + 4 + 32 + 4 + 4 = 182$ 字节，$\HASH(\text{preimage}) =$ `d83c6861…7a966492`，正是 `_cast.js` 里存的那个摘要，Alice 的真实签名就是对它验证通过的。

第二个修复是 **amount（金额）**字段。旧式签名者光看交易，不知道自己在花多少钱，因为花费交易里并不写输入金额（[[utxo]]）。于是离线的硬件钱包可能被告知一个假的输入金额，算错手续费，照样签名。有了 BIP143，金额就在摘要里：用假金额签出的签名，在网络上直接无效，因为节点用的是真实金额。

不过 BIP143 只承诺**本输入**的金额。2020 年有人演示：可以诱使硬件钱包对同一笔交易签两个版本，每个版本在**不同**输入的金额上撒谎，攻击者再把两个有效签名拼进一笔交易，让它多付手续费。钱包的应对是要求提供每个输入的完整前序交易，PSBT 流程会携带它们（[[psbt]]）。Taproot 从根上修复了这个问题，见第 ⑤ 节。

### ④ 标志的实际用法，以及 SINGLE 漏洞

同样的规则可以画成一张覆盖矩阵。下面的主演示会实时计算它：用真实的 BIP143 算法，把 Alice 交易的每一种改动在每个标志下都哈希一遍。

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="每个签名标志承诺了哪些字段">
<text x="8" y="26" class="fx-t-b">字段 ↓ / 标志 →</text>
<text x="275" y="26" text-anchor="middle" class="fx-t-b">ALL</text><text x="345" y="26" text-anchor="middle" class="fx-t-b">NONE</text><text x="415" y="26" text-anchor="middle" class="fx-t-b">SINGLE</text>
<text x="485" y="20" text-anchor="middle" class="fx-t-sm">ALL</text><text x="485" y="34" text-anchor="middle" class="fx-t-sm">|ACP</text>
<text x="555" y="20" text-anchor="middle" class="fx-t-sm">NONE</text><text x="555" y="34" text-anchor="middle" class="fx-t-sm">|ACP</text>
<text x="625" y="20" text-anchor="middle" class="fx-t-sm">SINGLE</text><text x="625" y="34" text-anchor="middle" class="fx-t-sm">|ACP</text>
<text x="8" y="67" class="fx-t">版本、锁定时间</text>
<text x="8" y="103" class="fx-t">我的币、金额、序列号</text>
<text x="8" y="139" class="fx-t">其他输入的币</text>
<text x="8" y="175" class="fx-t">其他输入的序列号</text>
<text x="8" y="211" class="fx-t">与我同序号的输出</text>
<text x="8" y="247" class="fx-t">其余所有输出</text>
<rect x="245" y="48" width="60" height="28" rx="5" class="fx-ok"/><rect x="315" y="48" width="60" height="28" rx="5" class="fx-ok"/><rect x="385" y="48" width="60" height="28" rx="5" class="fx-ok"/><rect x="455" y="48" width="60" height="28" rx="5" class="fx-ok"/><rect x="525" y="48" width="60" height="28" rx="5" class="fx-ok"/><rect x="595" y="48" width="60" height="28" rx="5" class="fx-ok"/>
<rect x="245" y="84" width="60" height="28" rx="5" class="fx-ok"/><rect x="315" y="84" width="60" height="28" rx="5" class="fx-ok"/><rect x="385" y="84" width="60" height="28" rx="5" class="fx-ok"/><rect x="455" y="84" width="60" height="28" rx="5" class="fx-ok"/><rect x="525" y="84" width="60" height="28" rx="5" class="fx-ok"/><rect x="595" y="84" width="60" height="28" rx="5" class="fx-ok"/>
<rect x="245" y="120" width="60" height="28" rx="5" class="fx-ok"/><rect x="315" y="120" width="60" height="28" rx="5" class="fx-ok"/><rect x="385" y="120" width="60" height="28" rx="5" class="fx-ok"/><rect x="455" y="120" width="60" height="28" rx="5" class="fx-box2"/><rect x="525" y="120" width="60" height="28" rx="5" class="fx-box2"/><rect x="595" y="120" width="60" height="28" rx="5" class="fx-box2"/>
<rect x="245" y="156" width="60" height="28" rx="5" class="fx-ok"/><rect x="315" y="156" width="60" height="28" rx="5" class="fx-box2"/><rect x="385" y="156" width="60" height="28" rx="5" class="fx-box2"/><rect x="455" y="156" width="60" height="28" rx="5" class="fx-box2"/><rect x="525" y="156" width="60" height="28" rx="5" class="fx-box2"/><rect x="595" y="156" width="60" height="28" rx="5" class="fx-box2"/>
<rect x="245" y="192" width="60" height="28" rx="5" class="fx-ok"/><rect x="315" y="192" width="60" height="28" rx="5" class="fx-box2"/><rect x="385" y="192" width="60" height="28" rx="5" class="fx-ok"/><rect x="455" y="192" width="60" height="28" rx="5" class="fx-ok"/><rect x="525" y="192" width="60" height="28" rx="5" class="fx-box2"/><rect x="595" y="192" width="60" height="28" rx="5" class="fx-ok"/>
<rect x="245" y="228" width="60" height="18" rx="5" class="fx-ok"/><rect x="315" y="228" width="60" height="18" rx="5" class="fx-box2"/><rect x="385" y="228" width="60" height="18" rx="5" class="fx-box2"/><rect x="455" y="228" width="60" height="18" rx="5" class="fx-ok"/><rect x="525" y="228" width="60" height="18" rx="5" class="fx-box2"/><rect x="595" y="228" width="60" height="18" rx="5" class="fx-box2"/>
<text x="275" y="67" text-anchor="middle" class="fx-t-ok">✓</text><text x="345" y="67" text-anchor="middle" class="fx-t-ok">✓</text><text x="415" y="67" text-anchor="middle" class="fx-t-ok">✓</text><text x="485" y="67" text-anchor="middle" class="fx-t-ok">✓</text><text x="555" y="67" text-anchor="middle" class="fx-t-ok">✓</text><text x="625" y="67" text-anchor="middle" class="fx-t-ok">✓</text>
<text x="275" y="103" text-anchor="middle" class="fx-t-ok">✓</text><text x="345" y="103" text-anchor="middle" class="fx-t-ok">✓</text><text x="415" y="103" text-anchor="middle" class="fx-t-ok">✓</text><text x="485" y="103" text-anchor="middle" class="fx-t-ok">✓</text><text x="555" y="103" text-anchor="middle" class="fx-t-ok">✓</text><text x="625" y="103" text-anchor="middle" class="fx-t-ok">✓</text>
<text x="275" y="139" text-anchor="middle" class="fx-t-ok">✓</text><text x="345" y="139" text-anchor="middle" class="fx-t-ok">✓</text><text x="415" y="139" text-anchor="middle" class="fx-t-ok">✓</text><text x="485" y="139" text-anchor="middle" class="fx-t-sm">—</text><text x="555" y="139" text-anchor="middle" class="fx-t-sm">—</text><text x="625" y="139" text-anchor="middle" class="fx-t-sm">—</text>
<text x="275" y="175" text-anchor="middle" class="fx-t-ok">✓</text><text x="345" y="175" text-anchor="middle" class="fx-t-sm">—</text><text x="415" y="175" text-anchor="middle" class="fx-t-sm">—</text><text x="485" y="175" text-anchor="middle" class="fx-t-sm">—</text><text x="555" y="175" text-anchor="middle" class="fx-t-sm">—</text><text x="625" y="175" text-anchor="middle" class="fx-t-sm">—</text>
<text x="275" y="211" text-anchor="middle" class="fx-t-ok">✓</text><text x="345" y="211" text-anchor="middle" class="fx-t-sm">—</text><text x="415" y="211" text-anchor="middle" class="fx-t-ok">✓</text><text x="485" y="211" text-anchor="middle" class="fx-t-ok">✓</text><text x="555" y="211" text-anchor="middle" class="fx-t-sm">—</text><text x="625" y="211" text-anchor="middle" class="fx-t-ok">✓</text>
<text x="275" y="242" text-anchor="middle" class="fx-t-ok">✓</text><text x="345" y="242" text-anchor="middle" class="fx-t-sm">—</text><text x="415" y="242" text-anchor="middle" class="fx-t-sm">—</text><text x="485" y="242" text-anchor="middle" class="fx-t-ok">✓</text><text x="555" y="242" text-anchor="middle" class="fx-t-sm">—</text><text x="625" y="242" text-anchor="middle" class="fx-t-sm">—</text>
</svg>
<figcaption>图 2 · BIP143 的覆盖范围。✓ = 被承诺（改了签名就失效）；— = 可以随便改。“我的币、金额、序列号”和“版本、锁定时间”永远被承诺；标志只决定其他输入和输出。</figcaption>
</figure>

几种少见标志的真实用法：

- **ALL|ANYONECANPAY：众筹。**每个人都对同一组固定的输出签名，各自贡献一个输入；钱凑够时交易才生效（见前面的“想一想”）。
- **SINGLE|ANYONECANPAY：挂单与互换。**卖家签下“我这枚币进来，输出 #0 付给我 500,000 聪”，其余全部留空。买家加入付款的输入和接收这枚币的输出，然后广播。基于 PSBT 的铭文交易市场和原子互换就是这样工作的。
- **NONE：空白支票。**签名者同意花这笔钱，却不认可去向，所以谁拿着这笔签好的交易，就能把钱发到任何地方。它很少被使用，而且除非另一个输入的 ALL 签名把输出固定住，否则很危险。

> [!WARN] SIGHASH_SINGLE 漏洞
> 在旧式算法里，第 $i$ 个输入用 SINGLE 时，会保留第 $i$ 个输出。可如果根本**没有**第 $i$ 个输出（交易的输入比输出多）呢？中本聪的代码没有报错，而是把数字 1 当作摘要返回（$z = \texttt{0x00…01}$），让签名者去签它。对常数 1 的签名，在**任何**满足同样条件的交易里都有效，所以任何看到它的人都能重复使用它来花掉那枚币。由于这是共识行为，对旧式输入它永远无法删除，钱包只能保证绝不产生这种签名。BIP143 在这种情况下对输出哈希全 0，签名仍承诺其余一切；BIP341 则直接判它无效。

### ⑤ BIP341：Taproot 的摘要（2021 年）

Taproot（2021-11-14 在区块 709,632 激活）带来了第三种算法。主要变化：

- **所有金额和所有锁。**除非设置了 ANYONECANPAY，摘要会承诺**每一个**被花输入的金额**和** scriptPubKey（即 `sha_amounts` 和 `sha_scriptpubkeys`）。拿到这两份列表的签名者就能算出准确的手续费，2020 年那种“两个签名拼一起”的把戏也就失效了。
- **带标签的哈希。**摘要是 $z = \Hash_{\text{TapSighash}}(\text{0x00} \,\|\, \text{fields})$，即带有领域专用前缀的 SHA-256（BIP340 的 tagged hash），所以 Taproot 的摘要永远不会和其他场景的摘要撞车。
- **SIGHASH_DEFAULT（`0x00`）。**它的含义等于 ALL，签名时直接省掉标志字节，得到 64 字节而不是 65 字节的 Schnorr 签名。未定义的标志值一律无效，而不是被默默接受。
- **脚本路径的细节。**通过脚本花费时，摘要还会承诺用的是脚本树里哪一片叶子，以及附录（annex，如果有的话）（[[taproot]]）。

### ⑥ 六个标志之外：可以“换绑”的签名

上面所有标志都承诺签名者自己的 **outpoint**，所以一个签名永远只能花那一枚币。有些二层设计希望签名能重新挂到另一枚锁相同的币上，这样更新后的通道状态就能花掉任何一个被发布的旧状态。这就是 **SIGHASH_ANYPREVOUT**。

> [!FACT] 截至 2026 年 9 月的 ANYPREVOUT 及相关提议
> SIGHASH_ANYPREVOUT（BIP118）是**草案**，未激活。它能实现 LN-Symmetry（原名“eltoo”），一种不需要惩罚交易的、更简单的闪电通道设计。OP_CHECKTEMPLATEVERIFY（BIP119）和 OP_CHECKSIGFROMSTACK（BIP348）等相关提议也都是草案。Taproot 之后没有任何软分叉激活；[[covenants]] 会权衡正反两方的论证，[[payment-channels]] 则展示今天实际存在的通道设计。

## @analogy
把签名想象成一张**带撕角的支票**。普通支票（ALL）把一切都固定住：从哪个账户出、付给谁、多少钱、哪天生效，全在一个签名之下。改了任何一处，银行都会拒付。

现在假设你可以在签字**之前**撕掉某些部分。撕掉收款人一栏，就成了空白支票（NONE）：谁拿到都能写上自己的名字。只签你自己出的那一份，外加固定的收款人和金额，在同一张单子上给别人的份子留出空位（ALL|ANYONECANPAY）：这是一份凑不够总额就兑不了现的集体礼物。只签“我这枚币，换那笔付给我的钱”（SINGLE|ANYONECANPAY）：这是一份任何人都能接单成交的报价。

故事里的银行柜员就是每一个比特币节点。它不去猜你的本意，而是按支票角上印的撕角代码（标志字节），把你签过的那些部分原样重建出来，再用它们核对你的签名。

这个比喻有两处不准。撕过的支票一眼就能看出缺了什么，而比特币的摘要是一个 32 字节哈希，看不出哪些字段被放进去了；你只能从标志和算法推断。而且“伪造支票”的危险不在于笔迹，而在于摘要承诺得太少，比如旧式的 SINGLE 漏洞，或者没人签过的旧式输入金额。

## @misconceptions
- **“签名签的是整笔交易。”** —— 它签的是挑选出的字段的 32 字节摘要。ALL 几乎覆盖一切，但永远不包括其他输入的 scriptSig 或见证（它们不可能签自己）；其他标志覆盖得更少。
- **“输入金额总在签名范围之内。”** —— 旧式输入不是：花费交易里没写金额，2009 年的摘要也不含它。BIP143 加进了本输入的金额，BIP341 加进了每个输入的金额和锁。
- **“旧式和 SegWit 的区别只是签名放在哪里。”** —— 它们用的是不同的摘要算法。SegWit 的算法避免了二次方哈希，并承诺金额；Taproot 的承诺得更多。
- **“SIGHASH_NONE 没用，所以也无害。”** —— 它确实很少有用，但也确实危险：NONE 签名让持有这笔交易的人自己挑选输出。
- **“任何标志都能配任意数量的输出。”** —— 旧式 SINGLE 在没有对应输出时签的是常数 1，会让那枚币暴露在盗窃风险之下；Taproot 直接拒绝这种情况。
- **“闪电网络已经在用 ANYPREVOUT 了。”** —— 截至 2026 年 9 月它还是草案。今天的闪电通道用的是 ALL 签名和惩罚交易。

## @takeaways
- ECDSA 和 Schnorr 签的是**摘要** $z$，不是原始交易；算法（旧式、BIP143、BIP341）和**标志字节**决定 $z$ 承诺了哪些字段。
- 六种标志（ALL、NONE、SINGLE，各自可加 ANYONECANPAY）让合作式交易留出指定部分：众筹用 ALL|ACP，挂单与互换用 SINGLE|ACP。
- 旧式哈希对 $n$ 个输入约耗费 $n(41n + 100)$ 字节，是二次方的；BIP143 缓存共享哈希，约为 $222n$。
- BIP143 的 182 字节原像承诺了本输入的**金额**；Alice 输入 0 的原像哈希为 `d83c6861…7a966492`。BIP341 承诺所有输入的金额和脚本。
- 边界情况很要紧：旧式 SIGHASH_SINGLE 漏洞签的是常数 1；ANYPREVOUT（草案）等提议会加入新的、可换绑的签名。

## @quiz
1. Alice 用 SIGHASH_ALL 给输入 0 签了名。签完之后，Mallory 把 Bob 的输出从 100,000 聪改成 90,000 聪。会怎样？
   - [ ] 没影响：签名只覆盖输入
   - [x] 摘要变了，Alice 的签名验证不过，交易无效
   - [ ] 交易有效，多出的 10,000 聪归 Alice
   - [ ] 节点接受它，但标记为可疑
   > ALL 之下，hashOutputs 覆盖每一个输出。任何改动都会产生不同的 $z$，对旧 $z$ 做的签名自然验证失败。
2. 为什么旧式签名哈希会让验证成本随输入个数的平方增长？
   - [ ] 每个签名都要和其他所有签名比对
   - [x] 对 $n$ 个输入中的每一个，节点都要哈希一份整笔交易的副本，而副本本身也随 $n$ 增大
   - [ ] 旧式签名长度是 $n$ 倍
   - [ ] 每多一个输入，输出数量就翻倍
   > $n$ 个输入 × 约 $41n$ 字节的副本 ≈ $41n^2$。BIP143 只把共享部分哈希一次，再为每个输入各哈希一份小原像，是线性的。
3. 承诺输入**金额**（BIP143）为硬件钱包解决了什么问题？
   - [ ] 让签名更短
   - [ ] 让钱包可以不检查输出
   - [x] 被骗用了假金额的签名者，签出的签名在网络上无效，所以没法用这种方式骗它多付隐藏的手续费
   - [ ] 对链上观察者隐藏金额
   > 旧式摘要不含输入金额，签名者只能相信别人告诉它的金额。金额进了摘要之后，金额一错，$z$ 就错，签名也就作废。
4. Carol 想把一枚币以恰好 500,000 聪卖给第一个付款的人，事先不知道买家是谁。Carol 的签名该用哪个标志？
   - [ ] ALL
   - [ ] NONE
   - [ ] ALL|ANYONECANPAY
   - [x] SINGLE|ANYONECANPAY
   > Carol 只承诺自己的输入和付给自己 500,000 聪的那个对应输出，其他输入和输出留给买家去加。ALL 会提前固定买家的部分；NONE 会让任何人都能把这枚币改走。
5. 在旧式算法下，如果一笔交易只有 2 个输出（序号 0 和 1），输入 2 却用 SIGHASH_SINGLE 签名，会出什么问题？
   - [ ] 节点改用输出 1
   - [ ] 交易被共识拒绝
   - [x] 摘要变成常数 1，任何人都能把这个签名挪到另一笔同类交易里重复使用
   - [ ] 签名改为承诺所有输出
   > 没有输出 2，中本聪的代码就把 1 当作“哈希”返回。对常数的签名不和任何交易绑定。BIP143 改为哈希全 0，BIP341 则直接判定无效。

## @further
- [BIP143：版本 0 见证程序的交易签名验证](https://github.com/bitcoin/bips/blob/master/bip-0143.mediawiki) —— 原像格式、二次方哈希的动机和测试向量。
- [BIP341：Taproot（签名消息一节）](https://github.com/bitcoin/bips/blob/master/bip-0341.mediawiki) —— Taproot 怎样承诺所有金额和 scriptPubKey。
- [Bitcoin Wiki：已知漏洞与风险列表](https://en.bitcoin.it/wiki/Common_Vulnerabilities_and_Exposures) —— CVE-2013-2292（验证极慢的交易）以及本课提到的其他共识漏洞。
- [Bitcoin Optech：SIGHASH_ANYPREVOUT](https://bitcoinops.org/en/topics/sighash_anyprevout/) —— 可换绑签名的提议与 LN-Symmetry。
- [BIP118：Taproot 脚本的 SIGHASH_ANYPREVOUT](https://github.com/bitcoin/bips/blob/master/bip-0118.mediawiki) —— 草案规范。
- [Bitcoin Wiki：OP_CHECKSIG](https://en.bitcoin.it/wiki/OP_CHECKSIG) —— 一步步讲解旧式算法，包括 SINGLE 的怪癖。

## @next
这一课的所有规则都默认交易**现在**就能被打包。可 nLockTime 和 nSequence 也出现在每一个摘要里：它们是干什么用的？下一课 [[timelocks]] 展示这两个字段加上两个操作码，怎样造出只能在某个日期、某个区块高度或一段延迟之后才能动的币，那是遗产规划和支付通道的基石。
