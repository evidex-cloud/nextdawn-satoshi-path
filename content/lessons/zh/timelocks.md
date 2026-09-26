---
id: timelocks
prereqs: utxo, script, sighash
demo: timelocks
---

# 时间锁：让币“到点才能花”

## @hook
签名决定**谁**能花一枚币，时间锁决定**什么时候**能花。每笔交易里都有两个字段（nLockTime 和 nSequence），Script 里还有两个操作码（CLTV 和 CSV），它们能让一枚币等到某个区块高度、某个日期，或者等它“放满”一段时间。闪电通道、继承方案和保险库都建在这四件小工具上。

## @bridge
在 [[script]] 里，每个输出都带着一把锁，锁只问一个问题：你能不能拿出正确的签名？[[sighash]] 讲清了签名到底覆盖哪些字节，其中有两个字段我们一直没细说：**nLockTime** 和 **nSequence**。这一课补上缺失的那个维度：时间。它继续打磨第 ① 把钥匙“所有权”（主人**什么时候**能花），也依赖第 ② 把钥匙“顺序”，因为比特币唯一可信的时钟就是链本身：区块高度和区块时间戳。

## @intuition
### 一把带日历的锁

Alice 担心一件很实际的事：万一自己出了意外，这些积蓄是不是就永远锁死了？Alice 希望哥哥到时能把币取走，但**只有在自己整整一年没有动静之后**才行。

普通的钥匙做不到这一点。今天把钥匙交给哥哥，哥哥今天就能花。Alice 需要的是一把还会看时钟的锁。

比特币没有一面大家都信得过的墙上挂钟，它的钟就是链：大约每 10 分钟出一个新区块，每个区块有高度和时间戳。所以“一年”写成区块数，大约是 $365 \times 144 = 52{,}560$ 块。

“以后才能花”有两种自然的说法：

- **绝对**：“第 1,021,560 块之前不行”。这是日历上的一个日子，对谁都一样，跟这枚币什么时候产生无关，像一张远期支票。
- **相对**：“这枚币要原地放满 52,560 块才行”。这是一个“年龄”。币被确认时开始计时，币一挪动就重新计时。

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="区块高度时间线上的绝对时间锁与相对时间锁">
<text x="40" y="26" class="fx-t-b">绝对（nLockTime / CLTV）：一个固定日子</text>
<rect x="100" y="44" width="360" height="24" rx="4" class="fx-bad"/>
<rect x="460" y="44" width="180" height="24" rx="4" class="fx-ok"/>
<line x1="40" y1="56" x2="640" y2="56" class="fx-axis"/>
<text x="280" y="61" text-anchor="middle" class="fx-t-sm">锁住</text>
<text x="550" y="61" text-anchor="middle" class="fx-t-sm">可以花</text>
<line x1="100" y1="36" x2="100" y2="76" class="fx-line-blue"/>
<text x="100" y="92" text-anchor="middle" class="fx-t-sm">币被确认 · 969,000</text>
<line x1="460" y1="36" x2="460" y2="76" class="fx-line-ok"/>
<text x="460" y="92" text-anchor="middle" class="fx-t-ok">第 1,021,561 块</text>
<text x="40" y="136" class="fx-t-b">相对（nSequence / CSV）：从币产生那一刻算起的“年龄”</text>
<rect x="100" y="154" width="150" height="24" rx="4" class="fx-bad"/>
<rect x="100" y="150" width="300" height="32" rx="4" class="fx-line fx-dash" fill="none"/>
<rect x="250" y="154" width="300" height="24" rx="4" class="fx-bad"/>
<rect x="550" y="154" width="90" height="24" rx="4" class="fx-ok"/>
<line x1="40" y1="166" x2="640" y2="166" class="fx-axis"/>
<line x1="100" y1="146" x2="100" y2="186" class="fx-line-blue"/>
<text x="100" y="202" text-anchor="middle" class="fx-t-sm">币被确认</text>
<line x1="250" y1="146" x2="250" y2="186" class="fx-line-hl"/>
<text x="250" y="218" text-anchor="middle" class="fx-t-hl">Alice 挪动了它：重新计时</text>
<text x="400" y="202" text-anchor="middle" class="fx-t-sm">原本的解锁点</text>
<line x1="550" y1="146" x2="550" y2="186" class="fx-line-ok"/>
<text x="560" y="202" text-anchor="middle" class="fx-t-ok">新币 + 52,560</text>
<text x="340" y="244" text-anchor="middle" class="fx-t-sm">两者都用区块（或中位时间）来量，从不看任何人的墙上挂钟</text>
</svg>
<figcaption>图 1 · 绝对锁指定链上时间线的一个点；相对锁指定“离确认这枚币的区块有多远”，所以币每挪动一次，距离就重新量一次。这正是相对锁适合做“失联开关”的原因。</figcaption>
</figure>

### 时钟可以放在两个地方

时间规则可以写在两个完全不同的地方。

1. **写在花费交易里。**每笔交易都有一个 4 字节的 **nLockTime** 字段，每个输入都有一个 4 字节的 **nSequence**。**花币的人**用它们声明“X 之前别把我打包”。节点会执行这条规则，但它只约束**这一笔交易**。币的主人随时可以另签一笔不带限制的交易。
2. **写在币的锁定脚本里。**两个操作码 **OP_CHECKLOCKTIMEVERIFY**（CLTV）和 **OP_CHECKSEQUENCEVERIFY**（CSV）能让**币自己**提出要求：“谁想花我，就必须把那两个字段设得足够大”。这样一来，谁都绕不过等待，连握着钥匙的人也不行。

| | 绝对（“……之前不行”） | 相对（“放满……才行”） |
|---|---|---|
| 交易里的字段 | nLockTime（比特币诞生时就有） | nSequence，BIP68（2016） |
| 锁定脚本里的操作码 | CLTV，BIP65（2015） | CSV，BIP112（2016） |

> [!KEY] 字段负责“许诺”，操作码负责“强制”
> 操作码从来不看时钟。CLTV 只检查“nLockTime 是否不小于我给的数”，CSV 只检查“nSequence 是否不小于我给的数”。字段再由区块规则拿去和链的高度、时间比较。两段接起来，脚本就能拒绝被提前花掉。

> [!THINK] Alice 签好一笔把所有币转给哥哥的交易，把 nLockTime 设成第 1,021,560 块，然后把这份签好的文件交给哥哥。这算一个好的继承方案吗？
> 先从两个方向想想会出什么问题，再看答案。
> ---
> 只成功了一半。第 1,021,561 块之前，所有节点都会把它当作“未最终”交易拒掉，哥哥没法提前用。Alice 平安无事的话，只要先把币花到别处，就等于双花了哥哥手里那份，方案自动作废。弱点有三个：手续费在一年前就定死了（到时费率上涨就可能永远进不了块）；Alice 每收到一枚新币都要再预签一份；那份文件本身也得妥善保管。把 CSV 条款写进币自己的脚本，这三个问题都没有了，下面的演示搭的就是这种方案。

## @mechanics
### ① nLockTime：交易的“最早日期”

nLockTime 是每笔交易最后的 4 个字节（在 [[raw-transaction]] 里能找到它）。一个数字承担两种含义，以 500,000,000 为分界。Bitcoin Core 的 `IsFinalTx` 检查可以归结为：

$$
\begin{aligned}
\text{final}(tx) \iff {} & L = 0 \\
\lor {} & \big(L < 5 \times 10^{8} \,\land\, L < h\big) \\
\lor {} & \big(L \ge 5 \times 10^{8} \,\land\, L < m\big) \\
\lor {} & \forall i:\ s_i = \texttt{0xffffffff}
\end{aligned}
$$

- $L$：交易的 nLockTime；
- $h$：将要包含这笔交易的区块的高度；
- $m$：它之前那些区块的中位时间（见第 ④ 节）；
- $s_i$：第 $i$ 个输入的 nSequence。如果所有输入都是 `0xffffffff`（“最终”），nLockTime 整个被忽略。

用这条规则读几个具体的值：

- $L = 0$：没有锁。Alice 付给 Bob 的那笔交易 nLockTime 就是 0，可以立刻被打包。
- $L = 1{,}021{,}560$：小于 $5 \times 10^8$，所以是高度。比较是严格小于（$L < h$），能包含它的第一个区块是**第 1,021,561 块**。
- $L = 1{,}790{,}812{,}800$：超过分界，是 Unix 时间，对应 2026-10-01 00:00 UTC。
- 为什么是 5 亿？当作高度，它离现在约 $5 \times 10^8 / 52{,}560 \approx 9{,}500$ 年；当作 Unix 时间，它落在 1985 年 11 月。两段范围在实践中永远不会混淆。

节点不会转发、也不会保存一笔尚未“最终”的交易，所以没法把带时间锁的交易先“停”在全网的交易池里。持有它的人必须等锁到期后自己广播。

nLockTime 还有一份日常工作。Bitcoin Core 钱包在普通付款里会把它设成当前区块高度（为了隐私，偶尔会稍微往前设一点）。这样的交易只能进入**下一个**区块，不可能被塞进一个重新挖出来的旧区块。矿工为了抢最新区块里的手续费而改写它的动机，叫**费用狙击**（[[mining-attacks]]），这一招削弱了这种动机。Alice 的教学交易为简单起见用了 0。

> [!HISTORY] 一个等了好几年才找到工作的字段
> 中本聪最初的设计把 nLockTime 和 nSequence 搭配使用，nSequence 当“版本号”：双方可以用更大的序号不断替换一笔尚未确认、带时间锁的交易，直到它变成最终版本。可是没有任何机制强迫矿工选最新版本，这个替换功能很早就被关掉了。nSequence 字段从此基本闲置，直到 2016 年 BIP68 给了它新的含义。

### ② nSequence 与 BIP68：每个输入上的相对锁

每个输入都有自己的 4 字节 nSequence。自 CSV 软分叉在第 419,328 块（2016 年 7 月）激活以来，只要交易的 version 不小于 2、且 nSequence 的第 31 位是 0，BIP68 就把它读成一把**相对锁**。

<figure>
<svg viewBox="0 0 680 190" role="img" aria-label="BIP68 下 nSequence 的比特布局">
<rect x="40" y="40" width="19" height="40" rx="3" class="fx-bad"/>
<rect x="59" y="40" width="150" height="40" rx="3" class="fx-box2"/>
<rect x="209" y="40" width="19" height="40" rx="3" class="fx-blue"/>
<rect x="228" y="40" width="112" height="40" rx="3" class="fx-box2"/>
<rect x="340" y="40" width="300" height="40" rx="3" class="fx-hl"/>
<text x="49" y="30" text-anchor="middle" class="fx-t-sm">31</text>
<text x="218" y="30" text-anchor="middle" class="fx-t-sm">22</text>
<text x="340" y="30" text-anchor="middle" class="fx-t-sm">15</text>
<text x="636" y="30" text-anchor="end" class="fx-t-sm">0</text>
<text x="134" y="65" text-anchor="middle" class="fx-t-sm">忽略</text>
<text x="284" y="65" text-anchor="middle" class="fx-t-sm">忽略</text>
<text x="490" y="65" text-anchor="middle" class="fx-t-b">数值 v（16 位）</text>
<text x="40" y="104" class="fx-t-bad">第 31 位 = 1 → 没有相对锁</text>
<text x="210" y="124" class="fx-t-blue">第 22 位：0 = 按区块，1 = 按 512 秒</text>
<text x="370" y="104" class="fx-t-hl">v ≤ 65,535</text>
<text x="40" y="154" class="fx-mono">0xfffffffd  Alice 的输入：第 31 位为 1，没有相对锁</text>
<text x="40" y="176" class="fx-mono">0x0000cd50  继承人的输入：52,560 块，约一年</text>
</svg>
<figcaption>图 2 · 在 BIP68 之下，nSequence 只有三部分有意义：禁用位、类型位和低 16 位。其余比特留给将来的规则。</figcaption>
</figure>

$$
\begin{gathered}
\text{相对锁} = \begin{cases} v \ \text{个区块} & \text{第 22 位} = 0 \\ v \times 512\ \text{秒} & \text{第 22 位} = 1 \end{cases} \\
v = s \mathbin{\&} \texttt{0xffff}
\end{gathered}
$$

- $s$：这个输入的 nSequence；$\mathbin{\&}$ 是按位与，只保留低 16 位；
- $v$：锁的大小，最多 $2^{16} - 1 = 65{,}535$。

按区块计的锁：在高度 $h_{\text{coin}}$ 被确认的币，可以在高度 $h \ge h_{\text{coin}} + v$ 的区块里被花掉。按时间计的锁：中位时间必须比这枚币所在区块时前进至少 $v \times 512$ 秒。

相对锁最长能有多长？

- 按区块：$65{,}535$ 块 $\times$ 10 分钟 $\approx 455$ 天。
- 按时间：$65{,}535 \times 512\ \text{秒} = 33{,}553{,}920\ \text{秒} \approx 388$ 天。

为什么是 512？它等于 $2^9$，节点只需移位、不用做除法，而 16 位的 512 秒台阶正好够到大约一年。Alice 一年期的继承条款 $v = 52{,}560$ 放得下。

nSequence 还身兼数职，所以真实交易里的值看起来有点怪。`0xffffffff` 表示“最终”。小于 `0xfffffffe` 的值是老的 BIP125“费用替换”（RBF）信号（Bitcoin Core 从 28.0 起默认启用全额 RBF，这个信号已经不再决定能否替换，见 [[mempool]]）。所以 Alice 的 `0xfffffffd` 的意思是：发出了 RBF 信号，nLockTime 生效，第 31 位为 1，没有相对锁。

::demo[timelocks-bits]

### ③ CLTV 与 CSV：把等待写进锁里

这两个操作码都是软分叉，占用的是原本“什么都不做”的备用操作码：`OP_NOP2` 变成 `OP_CHECKLOCKTIMEVERIFY`（`0xb1`），`OP_NOP3` 变成 `OP_CHECKSEQUENCEVERIFY`（`0xb2`）。旧节点看到的仍然是一个不碰栈的空操作，所以新操作码也必须把参数留在栈上。这就是为什么脚本里总写成 `<n> OP_CHECKLOCKTIMEVERIFY OP_DROP`。

**CLTV**（BIP65，自 2015 年 12 月第 388,381 块起生效）在下面任何一条不成立时让脚本失败：

1. 栈不为空，且栈顶的数 $x$ 不是负数；
2. $x$ 与交易的 nLockTime 属于同一类（都是高度，或都是时间）；
3. $x \le$ nLockTime；
4. 本输入的 nSequence 不是 `0xffffffff`（否则 nLockTime 被整体关掉，这个检查就没有意义了）。

**CSV**（BIP112，与 BIP68、BIP113 一起自 2016 年 7 月第 419,328 块起生效）对相对锁做同样的事：如果参数自己的禁用位是 1，它就当作空操作；否则交易 version 必须不小于 2，本输入 nSequence 的第 31 位必须是 0、类型位要一致，且参数的数值不能大于输入 nSequence 的数值。

把几段拼起来，每个操作码都变成一串不等式：

$$
\begin{gathered}
\underbrace{x}_{\text{CLTV 参数}} \;\le\; \underbrace{L}_{\text{nLockTime}} \;<\; \underbrace{h}_{\text{区块高度}}
\\[4pt]
\underbrace{y}_{\text{CSV 参数}} \;\le\; \underbrace{v}_{\text{nSequence 数值}} \;\le\; h - h_{\text{coin}}
\end{gathered}
$$

- 每串里前一个不等式由**脚本**检查，它不随时间变化；
- 后一个不等式由**区块规则**（nLockTime 最终性、BIP68）拿去和链比较。

> [!ALICE] Alice 的继承保险箱
> Alice 把一枚币锁进一个双分支脚本（P2WSH 输出）：
> ```
> OP_IF
>     <Alice 的公钥> OP_CHECKSIG
> OP_ELSE
>     <52560> OP_CHECKSEQUENCEVERIFY OP_DROP
>     <哥哥的公钥> OP_CHECKSIG
> OP_ENDIF
> ```
> Alice 随时可以走第一个分支花掉它。哥哥只能走第二个分支，而且要用 version 2 的交易，并把这个输入的 nSequence 设为至少 52,560。如果这枚币在第 969,000 块确认，哥哥的花费从**第 1,021,560 块**起有效（大约 2027 年 9 月）。Alice 每年“报一次平安”：把币转进一个同样脚本的新输出，计时就重新开始。把第 4 行换成 `<1021560> OP_CHECKLOCKTIMEVERIFY OP_DROP` 就是绝对版本：读起来更直白，但 Alice 每次续期都得挑一个新日期、换一个新地址。

<figure>
<svg viewBox="0 0 680 200" role="img" aria-label="节点对带时间锁的花费做的三道检查">
<defs><marker id="timelocks-zh-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="70" width="120" height="60" rx="10" class="fx-box"/>
<text x="70" y="95" text-anchor="middle" class="fx-t-b">花费交易</text>
<text x="70" y="115" text-anchor="middle" class="fx-t-sm">version · L · s</text>
<rect x="170" y="20" width="150" height="50" rx="10" class="fx-blue"/>
<text x="245" y="41" text-anchor="middle" class="fx-t-b">① 脚本</text>
<text x="245" y="59" text-anchor="middle" class="fx-t-sm">x ≤ L，y ≤ v</text>
<rect x="170" y="75" width="150" height="50" rx="10" class="fx-hl"/>
<text x="245" y="96" text-anchor="middle" class="fx-t-b">② nLockTime</text>
<text x="245" y="114" text-anchor="middle" class="fx-t-sm">L &lt; h（或 &lt; MTP）</text>
<rect x="170" y="130" width="150" height="50" rx="10" class="fx-purple"/>
<text x="245" y="151" text-anchor="middle" class="fx-t-b">③ BIP68</text>
<text x="245" y="169" text-anchor="middle" class="fx-t-sm">h − h_coin ≥ v</text>
<rect x="400" y="75" width="120" height="50" rx="10" class="fx-ok"/>
<text x="460" y="105" text-anchor="middle" class="fx-t-b">可进入第 h 块</text>
<rect x="550" y="75" width="120" height="50" rx="10" class="fx-box2"/>
<text x="610" y="96" text-anchor="middle" class="fx-t-sm">链本身</text>
<text x="610" y="114" text-anchor="middle" class="fx-t-sm">h、MTP、h_coin</text>
<line x1="130" y1="90" x2="168" y2="50" class="fx-line" marker-end="url(#timelocks-zh-ah)"/>
<line x1="130" y1="100" x2="168" y2="100" class="fx-line" marker-end="url(#timelocks-zh-ah)"/>
<line x1="130" y1="110" x2="168" y2="150" class="fx-line" marker-end="url(#timelocks-zh-ah)"/>
<line x1="320" y1="45" x2="398" y2="92" class="fx-line-ok" marker-end="url(#timelocks-zh-ah)"/>
<line x1="320" y1="100" x2="398" y2="100" class="fx-line-ok" marker-end="url(#timelocks-zh-ah)"/>
<line x1="320" y1="155" x2="398" y2="108" class="fx-line-ok" marker-end="url(#timelocks-zh-ah)"/>
<line x1="550" y1="100" x2="522" y2="100" class="fx-line fx-dash" marker-end="url(#timelocks-zh-ah)"/>
</svg>
<figcaption>图 3 · 带时间锁的花费要通过三道互相独立的关卡。第 ① 关只看交易本身；第 ② ③ 关把交易字段和链作比较。下面的主演示会对保险箱脚本把三关都跑一遍。</figcaption>
</figure>

这样分工有一个实际的好处：脚本能不能通过只取决于交易，与当前时间无关。节点检查一次脚本就可以把结果缓存起来。随着链不断增长，时间锁只会从“锁住”变成“解开”；唯一的例外是重组让链变短、低于锁定高度，这时节点会把这类交易从交易池里清出去。

### ④ 中位时间（MTP）：到底用哪个钟

区块时间戳很宽松。一个区块的时间戳只需要晚于前 11 块的中位数，并且不超过节点本地时间 2 小时（[[difficulty]] 里的 WARN 框讲过这一点）。如果按时间计的锁直接用最新区块的时间戳，矿工就可以把自己区块的时间戳往未来拨 2 小时，提前解开带时间锁的交易，顺手收走它们的手续费。

BIP113（同一次 2016 年软分叉的一部分）堵住了这个口子。按时间计的 nLockTime、CLTV 和 BIP68 都改为和**中位时间**（median-time-past，MTP）比较：

$$
\text{MTP}(h) = \operatorname{median}\{\,t_{h-1},\ t_{h-2},\ \dots,\ t_{h-11}\,\}
$$

- $t_{h-k}$：比高度为 $h$ 的新区块低 $k$ 块的那个区块的时间戳；
- 11 个数的中位数，就是排序后的第 6 个。

> [!EXAMPLE] 一个说谎者几乎推不动中位数
> 假设最近 11 个时间戳（相对“现在”的分钟数）是 $-98, -90, -77, -71, -60, -52, -41, -30, -22, -9, -2$。排序后第 6 个，即中位数，是 $-52$。现在 Mallory 挖出最新的那一块，把时间戳写成 $+118$，而不是 $-2$。排序后变成 $\dots, -52, \dots, -9, +118$，第 6 个仍然是 $-52$。想把中位数往前拖，Mallory 得挖出**最近 11 块里的 6 块**。

还有一个值得知道的副作用：MTP 比真实时间晚大约一小时（中位数大约落在 5 到 6 块之前）。一个设为“2026-10-01 00:00 UTC”的时间锁，通常要到那一刻之后一小时左右才真正能花。

::demo[timelocks-mtp]

### ⑤ 时间锁今天用在哪里

- **支付通道**给双方各设一个用 CSV 执行的 `to_self_delay`：单方面关闭通道的人必须等待，另一方借这段时间惩罚作弊的关闭（[[payment-channels]]）。
- **闪电网络的 HTLC** 把哈希锁和 CLTV 退款配在一起。超时时间沿路由一跳一跳缩短，任何一个转发节点都不会被坑（[[lightning]]）。
- **继承与恢复型钱包**（Liana 是一个知名的例子）用的正是上面的保险箱模式，通常用 Miniscript 写成 `or(pk(A), and(pk(B), older(52560)))`，其中 `after(n)` 编译成 CLTV，`older(n)` 编译成 CSV（[[descriptors]]）。多签方案还常加一个“逐渐放宽”的条款，比如今天 2-of-3，两年后变成 1-of-3（[[multisig]]）。
- **保险库**把币放在 CSV 延迟之后，钥匙一旦被盗，取款过程会公开可见，而且可以撤销（[[covenants]]）。
- **币基交易的 100 块成熟期**是一把写进共识规则、而不是写进 Script 的相对锁（[[coinbase]]）。

> [!WARN] 时间锁是双刃剑
> 能挡住小偷的锁，也挡得住你自己。用 CLTV 锁到 2030 年的币，2030 年之前在任何情况下都动不了，紧急情况也不例外。相对锁最长约 455 天，更长的计划要用 CLTV，或者定期续期。手工构造的交易常常因为一些很无聊的原因失败：version 写成了 1 而不是 2，或者 nSequence 留成了 `0xffffffff`。在演示里把这两种错误都试一遍；真实方案先用小额测试。

## @analogy
想象银行里的三样东西。

**nLockTime 是一张远期支票。**支票上写着“10 月 1 日前不得兑付”，每个柜员（节点）都会拒收，直到那天为止。但支票只管它自己，Alice 明天照样可以开另一张支票把账户取空。

**CLTV 是一个带日历锁的保险箱。**日期做进了箱门里，不是写在纸条上。谁拿着钥匙都得等日历走到那一天；日期一过，单凭钥匙就能打开。

**CSV 是一把从“最后一次关门”开始计时的延时锁。**门一关，计时器就归零。Alice 每年“报一次平安”，把币重新存进一个新的保险箱，就是关门、重新开始计时。如果 Alice 不再出现，计时器走完，哥哥的钥匙就开始生效。

这个比喻不准的地方在于：“日历”不是墙上的钟，而是链自己的高度或中位时间。它比真实时间慢一小时左右，还是按不均匀的 10 分钟台阶跳动的。而且根本没有银行，成千上万个独立节点各自做同一道算术，谁也没法开个例外。

## @misconceptions
- **“设了 nLockTime，我的币就锁到那天了。”** —— 它只限制那一笔交易。主人随时可以另签一笔不带限制的交易。要锁住币本身，它的脚本里必须有 CLTV（或 CSV）。
- **“CLTV 和 CSV 会读取当前时间。”** —— 它们只把参数和花费交易里的字段作比较。字段再由区块规则去和区块高度或中位时间比较。
- **“时间锁用的是现实世界的时间。”** —— 用的是区块高度，或最近 11 个区块时间戳的中位数，后者比真实时间晚一小时左右。
- **“相对锁想设多长就设多长。”** —— nSequence 只有 16 位留给数值：最多 65,535 块（约 455 天），或 65,535 × 512 秒（约 388 天）。
- **“锁一到期，谁都能把币拿走。”** —— 到期只是去掉时间条件。花币的人仍然要提供脚本要求的签名，比如 Alice 保险箱里哥哥的签名。

## @takeaways
- nLockTime（绝对）和 nSequence（相对，BIP68）是花费交易里的字段；CLTV 和 CSV 是强制这些字段“足够大”的操作码。
- nLockTime 小于 500,000,000 时是区块高度，否则是 Unix 时间。值为 $L$ 的交易最早进入第 $L + 1$ 块。
- 在 BIP68 下，nSequence 的第 31 位关闭相对锁，第 22 位选择按区块还是按 512 秒计，低 16 位是锁的大小：最长约 455 天。
- 按时间计的锁使用中位时间（BIP113），单个说谎的矿工没法提前打开它们。
- 相对锁在币每次挪动时重新计时，天然适合做继承、通道和保险库里的“失联开关”。

## @quiz
1. 一笔交易的 nLockTime = 1,000,000，且至少有一个输入的 nSequence 小于 `0xffffffff`。它最早能进入哪个高度的区块？
   - [ ] 999,999
   - [ ] 1,000,000
   - [x] 1,000,001
   - [ ] 任何高度，广播出去就行
   > 小于 500,000,000 的高度按严格小于比较：规则是 $L < h$，所以第 1,000,000 块还太早，第 1,000,001 块才是第一个允许的区块。在那之前节点连转发都不会转发。
2. Alice 的输入在一笔 version 2 交易里使用 nSequence `0xfffffffd`。这个值起什么作用？
   - [ ] 设了一把 65,533 块的相对锁
   - [x] 发出 RBF 信号，保持 nLockTime 生效，不设相对锁（第 31 位为 1）
   - [ ] 让整笔交易的 nLockTime 失效
   - [ ] 让交易无效，因为 version 2 必须带相对锁
   > 第 31 位是 1，BIP68 忽略这个输入。它小于 `0xffffffff`，所以 nLockTime 生效；又小于 `0xfffffffe`，这是老的 BIP125 费用替换信号。
3. 一枚币被 `<52560> OP_CHECKSEQUENCEVERIFY OP_DROP <哥哥> OP_CHECKSIG` 锁住，在高度 969,000 被确认。哥哥签了一笔 version 2 交易，这个输入的 nSequence 为 52,560。它最早能进入哪一块？
   - [ ] 1,021,561
   - [x] 1,021,560
   - [ ] 任何区块，因为哥哥的签名有效
   - [ ] 1,034,535，也就是 65,535 块的上限
   > 脚本检查 $52{,}560 \le 52{,}560$。接着 BIP68 要求 $h \ge h_{\text{coin}} + v = 969{,}000 + 52{,}560 = 1{,}021{,}560$。（“再加 1”属于绝对 nLockTime，它的比较是严格小于。）
4. 为什么按时间计的锁要和中位时间比较，而不是和最新区块的时间戳比较？
   - [ ] 因为区块时间戳是加密的
   - [ ] 因为中位数算得更快
   - [x] 因为一个矿工能把自己区块的时间戳往前拨最多 2 小时，但要推动 11 个数的中位数，得控制其中的大多数
   - [ ] 因为 MTP 总是恰好等于真实时间
   > 如果用最新的时间戳，单个矿工就能提前解开带时间锁的交易并拿走手续费。最近 11 块的中位数只有在攻击者控制其中 6 块时才会移动。代价是 MTP 比真实时间慢一小时左右。
5. 哥哥的 CLTV 花费失败了，尽管 nLockTime 已经足够大。所用的钱包把 nSequence 留成了 `0xffffffff`。这为什么要紧？
   - [ ] `0xffffffff` 不是合法的 nSequence 值
   - [x] 如果所有输入都是 `0xffffffff`，nLockTime 会被忽略，所以 BIP65 让 CLTV 直接失败，而不去接受一把不被执行的锁
   - [ ] CLTV 要求 version 2 的交易
   - [ ] 签名不覆盖 nSequence
   > CLTV 只把参数和 nLockTime 比较。所有输入都是 `0xffffffff` 时 nLockTime 被关掉，这个比较就证明不了任何事。所以 BIP65 要求本输入的 nSequence 必须小于 `0xffffffff`。要求 version 2 的是 CSV，不是 CLTV。

## @further
- [BIP65：OP_CHECKLOCKTIMEVERIFY](https://github.com/bitcoin/bips/blob/master/bip-0065.mediawiki) —— 精确的失败条件，以及托管、支付通道等最初的用例。
- [BIP68：用 nSequence 实现相对锁定时间](https://github.com/bitcoin/bips/blob/master/bip-0068.mediawiki) —— 比特布局，以及时间单位为什么是 512 秒。
- [BIP112：CHECKSEQUENCEVERIFY](https://github.com/bitcoin/bips/blob/master/bip-0112.mediawiki) —— 相对锁的操作码部分，附示例脚本。
- [BIP113：以中位时间作为锁定时间的判断基准](https://github.com/bitcoin/bips/blob/master/bip-0113.mediawiki) —— 很短，讲清了为什么不信任最新的时间戳。
- [Bitcoin Optech：时间锁专题](https://bitcoinops.org/en/topics/timelocks/) —— 汇总了历期周报里关于时间锁的所有条目。
- [learnmeabitcoin：locktime](https://learnmeabitcoin.com/technical/transaction/locktime/) —— 带十六进制实例的 nLockTime 讲解。

## @next
到这里，我们已经分别见过交易的每一个字段：version、带 outpoint 和 nSequence 的输入、输出、见证和 nLockTime。下一课 [[raw-transaction]] 把它们重新拼起来：逐个字段读 Alice 那笔真实的 371 字节交易。
