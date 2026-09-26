---
id: covenants
prereqs: script, sighash, timelocks, taproot, forks, l2-spectrum
demo: covenants
---

# 契约与下一次软分叉：CTV、OP_CAT 与 BitVM

## @hook
今天比特币的每一把锁只问一个问题：**谁**能花这笔币？契约（covenant）想让锁再多管一件事：**怎么**花——币下一步只能去哪里、路上必须等多久。多这一步，就能造出防盗的“金库”；它也是 Taproot 之后争论最多的软分叉话题。截至 2026 年 9 月，没有任何一个契约提案被激活。

## @bridge
[[data-on-chain]] 展示了今天的规则允许的比设计者设想的更多；这一课反过来看怎样有意扩展规则。在 [[script]] 里，每个输出都有了一把可编程的锁；[[timelocks]] 加上了“不到时间不能花”；[[sighash]] 讲清了签名到底覆盖哪些字节；[[taproot]] 把许多把锁藏在一把钥匙背后。可它们回答的始终是“**谁**能花”。这一课问：如果锁还能约束**下一笔交易**，会发生什么？它能做什么（金库、拥堵控制、更好的二层），有哪些提案，BitVM 怎样只用今天的操作码走到半路，以及为什么至今一个都没激活。这一课打磨的是第 ① 把钥匙“所有权”（可编程的所有权，包括防盗），也演练第 ③ 把钥匙“规则”（比特币怎样决定要不要改，见 [[forks]]）。

## @intuition
### 今天的锁只验钥匙，不管去向

> [!ALICE] Alice 的储蓄
> Alice 攒了 0.5 BTC（50,000,000 聪，按课程的示意价格约合 5 万美元）。为了方便，钥匙放在手机钱包里。Alice 真正怕的不是手机丢了，而是恶意软件悄悄复制走钥匙。拿到副本的 Mallory 能做出完全有效的签名，全世界的节点都会照常转发一笔把 0.5 BTC 全部发给 Mallory 的交易。

回头看看 Script 能检查什么（[[script]]）：签名、哈希原像、区块高度、币的“年龄”。这些全都是在问**花钱的人**。没有一条会去看**花钱那笔交易的输出**。锁一旦打开，币想去哪儿就去哪儿。它像一个只在门口验证件、从不问你要去哪儿的保安。

**契约**就是一条面向未来的条件：“这笔币只能被花进某种特定形状的交易里”。比如：

- “只能发往这几个地址。”
- “只能先进入一个 144 个区块的等候室。”
- “只能发进一个仍然带着同样规则的输出。”

这个词来自物权法：房产上的契约可以约束以后的每一任业主（比如“不得加盖到三层以上”）。在比特币里，它指一条能管到当前花费者之后的花费规则。

### 金库：带紧急出口的等候室

契约最有代表性的用途是**金库**（vault）。Alice 的币放在一个输出里，这个输出唯一允许的花法，是一笔“解锁”（unvault）交易。解锁是公开的，谁都能触发；但触发之后，币会在第二个输出里停留一段固定的延时 $\Delta$（比如 144 个区块，约一天）。延时期间只有另一条出路：一笔**恢复交易**，把全部币发到 Alice 的冷钥匙——一把抄在纸上、锁在保险柜里的钥匙。

<figure>
<svg viewBox="0 0 700 260" role="img" aria-label="金库流程：金库输出、解锁输出，然后要么延时后用热钥匙取出，要么随时恢复到冷钥匙">
<defs><marker id="covenants-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="98" width="160" height="64" rx="10" class="fx-hl"/>
<text x="90" y="124" text-anchor="middle" class="fx-t-b">① 金库输出</text>
<text x="90" y="144" text-anchor="middle" class="fx-t-sm">0.5 BTC · 只能 → U</text>
<line x1="170" y1="130" x2="232" y2="130" class="fx-line" marker-end="url(#covenants-ah1)"/>
<text x="201" y="120" text-anchor="middle" class="fx-t-sm">交易 U</text>
<rect x="236" y="98" width="190" height="64" rx="10" class="fx-blue"/>
<text x="331" y="124" text-anchor="middle" class="fx-t-b">② 解锁输出</text>
<text x="331" y="144" text-anchor="middle" class="fx-t-sm">公开上链：警报响起</text>
<path d="M426,112 C455,80 460,60 486,58" class="fx-line fx-dash" marker-end="url(#covenants-ah1)"/>
<path d="M426,148 C455,180 460,200 486,202" class="fx-line-ok" marker-end="url(#covenants-ah1)"/>
<rect x="490" y="28" width="200" height="60" rx="10" class="fx-box"/>
<text x="590" y="52" text-anchor="middle" class="fx-t-b">③a 等满 Δ 个区块</text>
<text x="590" y="72" text-anchor="middle" class="fx-t-sm">热钥匙 → 任意地址</text>
<rect x="490" y="172" width="200" height="60" rx="10" class="fx-ok"/>
<text x="590" y="196" text-anchor="middle" class="fx-t-b">③b 随时：交易 R</text>
<text x="590" y="216" text-anchor="middle" class="fx-t-sm">全部 → 冷钥匙</text>
<text x="436" y="44" text-anchor="middle" class="fx-t-bad">Mallory 只能在这里等</text>
<text x="420" y="234" text-anchor="middle" class="fx-t-ok">不需要任何签名</text>
<text x="90" y="200" text-anchor="middle" class="fx-t-sm">直接发给 Mallory：</text>
<text x="90" y="218" text-anchor="middle" class="fx-t-bad">被契约拒绝</text>
</svg>
<figcaption>图 1 · 金库把“一把钥匙被偷 = 全部币没了”变成了一场 Alice 占尽先机的赛跑。注意两点：延时从 U 确认的那一刻开始计算，而不是从存入时算起；U 本身就是一声公开的警报。</figcaption>
</figure>

把盗窃重演一遍。Mallory 拿到了热钥匙，可金库输出除了 U 之外拒绝一切花法。于是 Mallory 只能广播 U，U 被确认。现在币停在解锁输出里，热钥匙要等 $\Delta$ 个区块后才能用。Alice 的钱包，或者一个付费的监控服务（叫作“瞭望塔”，watchtower），看到了一笔 Alice 从没发起过的取款，于是广播 R。币落到冷钥匙名下，Mallory 等了一天，一无所获。

Alice 也要付出代价：每一次正常取款同样要等一天，还要多付一笔交易的手续费。**金库是用速度换来第二次机会。**你可以在下面“动手玩一玩”里的金库模拟器中，用真实的脚本执行把整个故事跑一遍。

> [!THINK] Alice 想不靠任何契约、今天就把它搭出来：“热钥匙要等币满 144 个区块才能用；冷钥匙随时可用”（`OP_IF 144 OP_CHECKSEQUENCEVERIFY OP_DROP <hot> OP_CHECKSIG OP_ELSE <cold> OP_CHECKSIG OP_ENDIF`）。币已经存了一个月，这时 Mallory 偷到了热钥匙。Alice 受保护吗？
> 先预测，再看答案。
> ---
> 不受保护，原因有两个。第一，相对时间锁是从**这笔币**被确认时开始计时的（[[timelocks]]）。一个月后币的年龄约 4,320 个区块，早就超过 144，Mallory 当场就能花。第二，没有警报：时间锁不满足的交易会被节点直接拒绝，根本不会上链，Mallory 可以一声不响地等。真正的金库需要延时从**取款那一刻**开始，而且这一刻必须公开。这两点都要求币能规定它的**下一笔**交易长什么样——这就是契约。

### 为什么这是一个软分叉问题

今天的 Script 读不到花费交易的输出，所以任何真正的契约都需要新的共识规则，也就是一次**软分叉**：收紧有效性的范围，让老节点仍然跟得上（[[forks]]）。自 2021-11-14 Taproot 激活以来，比特币没有再做过软分叉。所以问题不只是“金库好不好”，还包括“几个互相竞争的设计里选哪一个？各有什么风险？谁同意？”下面一个一个拆开讲。

## @mechanics
### ① 契约必须“看得见”下一笔交易：交易自省

要约束下一笔交易，脚本就得能**看见**它，这叫“自省”（introspection）。给 Script 这种能力有三大类办法，另外还有一种绕开它的办法：

<figure>
<svg viewBox="0 0 700 240" role="img" aria-label="按机制分类的契约提案地图">
<defs><marker id="covenants-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="20" width="160" height="180" rx="10" class="fx-hl"/>
<text x="90" y="44" text-anchor="middle" class="fx-t-b">模板型</text>
<text x="90" y="62" text-anchor="middle" class="fx-t-sm">承诺下一笔交易</text>
<text x="90" y="78" text-anchor="middle" class="fx-t-sm">的哈希</text>
<text x="90" y="112" text-anchor="middle" class="fx-t">CTV（BIP119）</text>
<text x="90" y="134" text-anchor="middle" class="fx-t">TEMPLATEHASH</text>
<text x="90" y="150" text-anchor="middle" class="fx-t-sm">（BIP446）</text>
<rect x="185" y="20" width="160" height="180" rx="10" class="fx-blue"/>
<text x="265" y="44" text-anchor="middle" class="fx-t-b">签名工具型</text>
<text x="265" y="62" text-anchor="middle" class="fx-t-sm">改变签名</text>
<text x="265" y="78" text-anchor="middle" class="fx-t-sm">覆盖的内容</text>
<text x="265" y="112" text-anchor="middle" class="fx-t">APO（BIP118）</text>
<text x="265" y="134" text-anchor="middle" class="fx-t">CSFS（BIP348）</text>
<rect x="360" y="20" width="160" height="180" rx="10" class="fx-purple"/>
<text x="440" y="44" text-anchor="middle" class="fx-t-b">通用型</text>
<text x="440" y="62" text-anchor="middle" class="fx-t-sm">在脚本里重建</text>
<text x="440" y="78" text-anchor="middle" class="fx-t-sm">或检查交易</text>
<text x="440" y="112" text-anchor="middle" class="fx-t">OP_CAT（BIP347）</text>
<text x="440" y="134" text-anchor="middle" class="fx-t">OP_CCV（BIP443）</text>
<rect x="535" y="20" width="155" height="180" rx="10" class="fx-box2"/>
<text x="612" y="44" text-anchor="middle" class="fx-t-b">不分叉</text>
<text x="612" y="62" text-anchor="middle" class="fx-t-sm">用今天的规则</text>
<text x="612" y="78" text-anchor="middle" class="fx-t-sm">绕过去</text>
<text x="612" y="112" text-anchor="middle" class="fx-t">预签名交易</text>
<text x="612" y="134" text-anchor="middle" class="fx-t">BitVM</text>
<line x1="20" y1="222" x2="520" y2="222" class="fx-line-hl" marker-end="url(#covenants-ah2)"/>
<text x="270" y="216" text-anchor="middle" class="fx-t-sm">表达力越强 → 用途越多，要审查的也越多</text>
</svg>
<figcaption>图 2 · 按“脚本怎样看见自己的未来”给契约提案分类。截至 2026 年 9 月，没有一个在主网激活；OP_CAT 的 BIP 状态是“Complete”（规范已完成），其余都是 Draft（草案）。</figcaption>
</figure>

1. **模板型。**输出里存着“唯一允许花它的那笔交易”的哈希。容易分析，但一切都必须提前定死。CTV 是代表。
2. **签名工具型。**签名总要承诺一部分交易数据（[[sighash]]）。改变它承诺**哪些**数据（ANYPREVOUT，简称 APO），或者让脚本检查一个对任意数据的签名（CHECKSIGFROMSTACK，简称 CSFS），签名就成了锁定交易形状的工具。
3. **通用自省型。**给 Script 足够底层的工具，让它把交易拆开、检查任意字段。比如重新启用 OP_CAT，或者新增专门的操作码 OP_CHECKCONTRACTVERIFY（OP_CCV）。
4. **不分叉。**提前签好未来的交易、然后删掉私钥；或者用欺诈证明事后核查计算（BitVM，见第 ⑤ 节）。

和机制同样重要的，是另一条轴：**递归**。**非递归**契约在币被创建时就定死一棵有限的未来交易树。**递归**契约可以要求下一个输出再次携带同样的规则，于是规则能一直传下去。递归能实现更丰富的合约（找零自动回到金库、链上状态机），也正是反对者最担心的地方（第 ⑥ 节）。

### ② CTV：承诺下一笔交易的“形状”

**OP_CHECKTEMPLATEVERIFY**（CTV，BIP119，作者 Jeremy Rubin）把闲置的操作码 OP_NOP4（字节 `0xb3`）重新定义。脚本 `<32 字节哈希> OP_CHECKTEMPLATEVERIFY` 只有在花费交易的哈希恰好等于这个值时才通过。这个哈希叫**默认模板哈希**：

$$
h_{\text{CTV}} = \SHA\big(\text{ver} \,\|\, \text{lock} \,\|\, n_{\text{in}} \,\|\, \SHA(\text{seqs}) \,\|\, n_{\text{out}} \,\|\, \SHA(\text{outs}) \,\|\, i\big)
$$

- $\text{ver}$、$\text{lock}$：交易的 nVersion 和 nLockTime，各 4 字节；
- $n_{\text{in}}$、$n_{\text{out}}$：输入个数和输出个数，各 4 字节；
- $\SHA(\text{seqs})$：对所有输入的 nSequence 做一次 SHA-256（模板正是靠它来要求相对时间锁）；
- $\SHA(\text{outs})$：对所有输出（金额**和**锁定脚本）做一次 SHA-256；
- $i$：正在被检查的输入的序号，4 字节；
- $\|$：拼接。如果有输入的 scriptSig 不为空，还要插入所有 scriptSig 的哈希；隔离见证的花费永远用不到它。

> [!EXAMPLE] 逐字节拆开 Alice 的解锁模板
> Alice 的解锁交易 U 有 1 个输入、1 个输出。原像长度是 $4 + 4 + 4 + 32 + 4 + 32 + 4 = 84$ 字节，一次 SHA-256 把它变成金库输出里存的 32 字节哈希。所以金库的锁定脚本一共 $1 + 32 + 1 = 34$ 字节：一个推送指令、哈希本身、操作码。现在把 U 的输出减少 1 聪：$\text{outs}$ 里那 8 字节的金额变了，$\SHA(\text{outs})$ 跟着变，于是 $h_{\text{CTV}}$ 的 32 个字节全部改变，契约拒绝放行。下面的小工具可以亲手试。

<figure>
<svg viewBox="0 0 700 200" role="img" aria-label="84 字节的 CTV 原像，以及它刻意不包含的字段">
<rect x="40" y="40" width="28" height="36" class="fx-hl"/><rect x="68" y="40" width="28" height="36" class="fx-hl"/><rect x="96" y="40" width="28" height="36" class="fx-blue"/>
<rect x="124" y="40" width="224" height="36" class="fx-teal"/><rect x="348" y="40" width="28" height="36" class="fx-blue"/><rect x="376" y="40" width="224" height="36" class="fx-purple"/><rect x="600" y="40" width="28" height="36" class="fx-hl"/>
<text x="54" y="30" text-anchor="middle" class="fx-t-sm">版本</text><text x="82" y="30" text-anchor="middle" class="fx-t-sm">锁时</text><text x="110" y="30" text-anchor="middle" class="fx-t-sm">输入数</text>
<text x="236" y="63" text-anchor="middle" class="fx-t">SHA256（全部 nSequence）</text><text x="362" y="30" text-anchor="middle" class="fx-t-sm">输出数</text>
<text x="488" y="63" text-anchor="middle" class="fx-t">SHA256（全部输出）</text><text x="614" y="30" text-anchor="middle" class="fx-t-sm">序号</text>
<text x="334" y="98" text-anchor="middle" class="fx-t-sm">84 字节 → SHA-256 → 写进脚本的 32 字节模板哈希</text>
<rect x="40" y="124" width="190" height="40" rx="8" class="fx-box2 fx-dash"/><text x="135" y="149" text-anchor="middle" class="fx-t">输入的 outpoint</text>
<rect x="250" y="124" width="190" height="40" rx="8" class="fx-box2 fx-dash"/><text x="345" y="149" text-anchor="middle" class="fx-t">输入的金额</text>
<rect x="460" y="124" width="190" height="40" rx="8" class="fx-box2 fx-dash"/><text x="555" y="149" text-anchor="middle" class="fx-t">见证数据</text>
<text x="345" y="186" text-anchor="middle" class="fx-t-bad">不被承诺</text>
</svg>
<figcaption>图 3 · CTV 锁死的部分（上）和它刻意留空的部分（下）。不承诺 outpoint，模板就能在资金还没到账、甚至那笔注资交易还不存在的时候提前写好。</figcaption>
</figure>

::demo[covenants-ctv]

CTV **不包含**什么，和它包含什么一样重要：

- **输入的 outpoint（txid:vout）。**如果模板承诺了自己的输入，注资输出里就得存一笔交易的哈希，而那笔交易又包含注资输出所在交易的 txid——这是一个任何哈希都闭合不了的圆。不承诺 outpoint，就打破了这个圆。同一个事实也让 CTV 成为**非递归**的：一个输出无法要求花费者重新造出**它自己**，因为那样的输出就得包含它自己的哈希。
- **输入的金额。**模板定死了输出，手续费就是剩下的差额。这带来了有名的**金库陷阱**：往一个模板要付出 0.49999 BTC 的金库地址存入 0.3 BTC，U 永远不可能有效，币就永远卡住了；存入 0.6 BTC，多出的 0.1 BTC 全给矿工。演示里的“存错金额”情景把两种结局都展示了。

CTV 的另一个经典用途是**拥堵控制**。一家交易所在手续费高峰期欠着 100 笔提现。直接付款，现在就要占用全部输出的空间；用 CTV 承诺，现在只占一个输出，其余以后再说：

$$
v_{\text{now}} = 43\ \text{vB} \qquad \text{而不是} \qquad v_{\text{direct}} = n \times 31\ \text{vB}
$$

- $43\ \text{vB}$：一个装着裸 CTV 脚本的输出（8 字节金额、1 字节长度、34 字节脚本）；
- $n$：付款笔数；$31\ \text{vB}$ 是一个 P2WPKH 输出的大小。

取 $n = 100$、费率 50 sat/vB：直接付款的输出占 3,100 vB（155,000 聪），而承诺只占 43 vB（2,150 聪）。这个输出一经确认，100 笔付款就已经不可撤销地锁定了；展开它们的那棵交易树可以等手续费降下来再广播。但要诚实地说清代价：展开时**总共**要用的区块空间反而略多一些（多了树的中间节点）。拥堵控制只是把需求挪到了别的时间，并没有让需求变小。

### ③ 金库细节：三种设计与各自的软肋

金库需要两样东西：延时从取款那一刻开始算；延时期间有一条不需要钥匙（或只需冷钥匙）的逃生路线。有三种造法：

| 设计 | 怎样强制下一笔交易 | 软肋 |
|---|---|---|
| **预签名**（今天就能做） | 提前签好 U 和 R，然后删掉存款用的私钥 | 必须真的删干净；金额在签名时就定死；丢了预签名文件就丢了币 |
| **CTV 模板**（需要 CTV） | 金库输出里存 U 的哈希，U 的输出里存 R 的哈希 | 金额必须提前定死（上面的陷阱）；不加锚点输出的话手续费也是死的 |
| **专用操作码**（OP_VAULT，现在是 OP_CCV） | 新操作码把目的地和金额一路带下去 | 共识改动最大；OP_VAULT（BIP345）已于 2025 年 5 月撤回，让位于 OP_CCV（BIP443，草案） |

安全条件就是一场简单的赛跑。设延时为 $\Delta$，Alice 的反应时间为 $t_{\text{react}}$（都以区块计）：

$$
\text{Mallory 得手} \iff t_{\text{react}} \ge \Delta
$$

- $\Delta$：写进解锁输出的延时，例如 144 个区块 ≈ 24 小时；
- $t_{\text{react}}$：从 U 被确认到 R 被确认所经过的区块数，包括发现、广播和等待打包。

Alice 不该只靠一个监控者。如果 Alice 雇了 $m$ 个相互独立的瞭望塔，每个在某个时间窗里漏看的概率是 $p$，那么

$$
P(\text{被盗}) = p^{\,m}
$$

取 $p = 5\%$、$m = 3$：$0.05^3 = 0.000125$，约 8,000 分之一。但要记住前提：故障很少真正独立。三个瞭望塔都跑在同一家云服务商上，或者一次手续费暴涨让 R 迟迟进不了块，它们就会一起失灵。因为 CTV 模板把 R 的手续费也定死了，实际的设计会加一个小小的锚点输出，好让 R 能用 CPFP 加速；Pay-to-Anchor（P2A）输出自 Bitcoin Core 28.0 起就是标准输出类型（[[mempool]]）。

R 还有一个很漂亮的性质：它**不需要任何签名**。它唯一的去处是 Alice 的冷钥匙，所以谁广播它都只是在帮 Alice。瞭望塔可以保管 R，却不掌握任何秘密。（反过来，Mallory 也能触发 R，逼 Alice 重新存一次金库。这是骚扰，不是盗窃。）

### ④ 其余提案，逐个看

**APO：SIGHASH_ANYPREVOUT（BIP118）。**一个新的签名哈希标志，在 tapscript 里配合一种新的公钥类型使用；用它签的名不承诺自己花的是哪个 outpoint，于是可以“重新绑定”到任何脚本和金额相同的输出上。这正是 **LN-Symmetry**（也叫 eltoo）需要的：通道的每次更新都能直接取代上一次，不再需要惩罚交易（[[payment-channels]]）。借助一个小技巧（用一把私钥公开的密钥签名），APO 也能模拟 CTV 式的模板。

**CSFS：OP_CHECKSIGFROMSTACK（BIP348）。**检查一个对栈上任意消息的签名，而不是对交易的签名。单独使用，它能实现委托（“Alice 签过名的任何钥匙都能花这笔币”）和预言机合约。和 CTV 组合，它能模拟出 LN-Symmetry 所需的那部分 APO 功能，所以“CTV + CSFS”成了一个热门组合。

**OP_CAT（BIP347）。**把栈顶两个元素拼接起来。它本来就在中本聪最初的 Script 里，2010 年在一连串漏洞之后和其他几个操作码一起被禁用。现在的提案只在 tapscript 里重新启用它，由已有的“栈元素最多 520 字节”限制把大小框住。单看 OP_CAT 人畜无害；但和 Schnorr 签名结合后，脚本可以重建交易自己的签名消息，从而“读到”这笔交易：通用的、甚至递归的契约。它还能做在脚本里验证默克尔证明之类的事；也有研究者指出，它能让脚本检查 Lamport 式的哈希签名（对照 [[quantum]]）。

> [!DEEP] OP_CAT 契约背后的 Schnorr 小技巧
> 取公钥 $P = G$（私钥为 1），随机数点也取 $R = G$。这时一个 BIP340 签名（[[schnorr]]）就是 $(R, s)$，其中 $s = 1 + e$，$e$ 是 $R \,\|\, P \,\|\, m$ 的带标签哈希，$m$ 是这笔交易的签名消息。花费者把 $m$ 的各个零件（版本、输出等）推上栈，脚本用 OP_CAT 把它们拼起来、用 OP_SHA256 算出 $e$，自己组装出 $(R, s)$，再交给以 $G$ 为公钥的 OP_CHECKSIG。只要零件和真实交易对不上，签名就验证失败。于是脚本等于读到了自己所在的交易。剩下的小麻烦是脚本做不了 256 位加法、算不出 $1 + e$，办法是反复微调交易，直到 $e$ 的最后一个字节恰好合适。Andrew Poelstra 在 2021 年描述过这一类技巧。

**LNHANCE** 是 Brandon Black 提出的组合包，据报道包含 CTV、CSFS、OP_INTERNALKEY（BIP349）和 OP_PAIRCOMMIT（BIP442）。**OP_TEMPLATEHASH**（BIP446）和 BIP448（Taproot 原生的可重绑定交易）是更新的模板型草案。

| 提案 | BIP | 状态（截至 2026 年 9 月） |
|---|---|---|
| CTV | 119 | 草案。已有一个只含 CTV 的激活客户端；矿工信号一直是 0.00% |
| CSFS | 348 | 草案 |
| OP_CAT | 347 | **Complete**（2026 年 3 月）；没有激活客户端；只在 signet 上通过 Bitcoin Inquisition 可用 |
| APO | 118 | 草案 |
| OP_INTERNALKEY、OP_PAIRCOMMIT | 349、442 | 草案 |
| OP_TEMPLATEHASH / 可重绑定交易 | 446 / 448 | 草案 |
| OP_VAULT → OP_CCV | 345 → 443 | 345 已撤回（2025 年 5 月），现为 Closed；443 为草案 |
| 共识清理 | 54 | **Complete**（2026 年 5 月）；没有主网激活参数 |

几个词别搞混：BIP 状态“Complete”指规范写完了，不代表有人在执行这条规则；“激活客户端”是一个**如果**足够多矿工发信号**就会**执行新规则的软件，不等于激活；signet 是测试网络。

### ⑤ BitVM：不执行，只核查——用今天的 Script

**BitVM**（Robin Linus，2023）换了个问法：如果 Script 没法**运行**一个大计算，它能不能至少**惩罚关于这个计算的谎言**？它采用“乐观”模式：**证明者**声称“程序 $f$ 在输入 $x$ 上的结果是 $y$”，并押上一笔保证金。如果在期限内没人反对，结论成立。如果有**挑战者**反对，双方就进行一轮轮的挑战—应答，把分歧一路缩小到一个极小的步骤，小到 Script 能直接检查。说谎的一方输掉保证金。

最基本的积木是 **Lamport 比特承诺**。对每一位 $i$，证明者选两个随机的 32 字节秘密，并公布它们的哈希：

$$
h_{i,0} = \SHA(x_{i,0}), \qquad h_{i,1} = \SHA(x_{i,1})
$$

- $x_{i,0}$、$x_{i,1}$：只有证明者知道的秘密；公开 $x_{i,b}$ 就等于宣布“第 $i$ 位是 $b$”；
- $h_{i,0}$、$h_{i,1}$：公开的承诺，写进类似 `OP_IF OP_SHA256 <h1> OP_EQUALVERIFY 1 OP_ELSE OP_SHA256 <h0> OP_EQUALVERIFY 0 OP_ENDIF` 的脚本里。

如果证明者对同一位把**两个**秘密都公开了（在一处说 0、在另一处说 1），任何拿到这两个原像的人都能满足惩罚脚本、拿走保证金。同样的思路可以签整条消息：对一条 $n$ 比特的消息，**Lamport 一次性签名**的大小是

$$
|\text{pk}| = 2n \times 32\ \text{字节}, \qquad |\text{sig}| = n \times 32\ \text{字节}
$$

对一个 256 比特的消息哈希，公钥是 16,384 字节，签名是 8,192 字节；而 Schnorr 分别只要 32 和 64 字节——签名大了 128 倍。用同一把钥匙签两条不同的消息，凡是两者不同的位，两个秘密都会公开，伪造就成为可能，所以它只能用**一次**。因为它只依赖哈希函数，它也是最早的**抗量子**签名思路之一，这条线索会在 [[quantum]] 里接上。

::demo[covenants-lamport]

**BitVM2**（2024）让**任何人**都能当挑战者，于是跨链桥可以只依赖“N 个里有 1 个诚实”的假设：只要 N 个监督者里至少有一个诚实且在线，桥就安全。截至 2026 年 9 月，Citrea 的 **Clementine** 是一座已投入生产的 BitVM2 桥；Citrea 在 2026 年 8 月称它已运行约六个月，累计跨桥 150 BTC（[[l2-spectrum]]）。代价也实实在在：由 n-of-n 委员会准备的一大张预签名交易图、一旦发生争议就要上链的沉重交易，以及必须始终在线的监督者。支持者认为，契约（CTV、CSFS 或 CAT）可以去掉预签名委员会、大幅降低这些成本。**BitVM 不是共识改动**：它证明了今天已经能做到多少，也成了“到底还需不需要更多”这场争论的头号证据。

### ⑥ 争论与现状

**支持契约的最强理由：**

- **自托管有了第二次机会。**金库把“钥匙被偷”变成一声警报而不是一次损失，中间不需要任何受信任的公司。
- **更好的二层。**LN-Symmetry 通道、通道工厂、无需交互的 Ark 式设计、信任最小化的跨链桥，都会更简单或更安全。
- **CTV 小而老。**它从 2019 年起就公开讨论，不可递归，哈希结构容易分析。无限期地等也是一种选择，而且有代价：用户会慢慢流向托管机构。

**主张谨慎的最强理由：**

- **需求不明。**怀疑者要求先看到能用的产品和真实用户；BitVM 和预签名金库说明，一部分价值今天就能拿到。
- **选哪一个？**设计空间还没有定型。现在选定 CTV，可能锁定一个日后被 APO、CCV 或 TEMPLATEHASH 取代的工具，而每个操作码都是永久的。
- **递归契约。**通用自省可能让币永远带着规则，比如“这笔币只能发往白名单地址”。被这样绑定的币就不那么“可互换”（fungible）了。更丰富的链上合约还可能带来矿工可提取价值（MEV），这是一种推动挖矿中心化的压力（[[mining-attacks]]）。（反驳：契约只约束主人自愿锁进去的币；而监管者今天就已经可以要求 2-of-2 联合签名。）
- **每次软分叉都有风险。**新的共识代码可能藏着漏洞，激活之争可能撕裂社区。

> [!FACT] 截至 2026 年 9 月
> 自 Taproot（2021-11-14，区块 709,632）以来没有任何新规则激活。2025 年 6 月，James O'Beirne 组织了一封公开信（到 2025 年 7 月初有 66 人签名），请 Bitcoin Core 贡献者优先审查 CTV + CSFS。2026-02-09，一位化名开发者（“1440000bytes”）发布了一个**只含 CTV**（不含 CSFS）的激活客户端：版本位 5，BIP9 窗口 2026-03-30 至 2027-03-30，门槛 90%（2,016 块中 1,815 块），最早激活高度 1,001,952（约 2027 年 5 月）。对它的矿工信号**在每一个统计周期都是 0.00%**。OP_CAT 的 BIP 已是 Complete，但没有激活客户端。BIP54 共识清理（时间扭曲、验证极慢的区块、64 字节交易、重复币基）也是 Complete，没有主网参数；Core 里实现它的拉取请求只在 regtest 上启用。

2026 年 8 月 BIP-110 分叉尝试的失败——只挖出两个区块就停摆，信号率只有 2.53%（[[governance]]）——再次提醒人们：没有广泛共识的激活通常会怎样收场。眼下，Alice 能用的都是不需要分叉的办法：2-of-3 多签（[[multisig]]）能防住单把钥匙被盗；带时间锁恢复钥匙的 Miniscript 策略（[[descriptors]]）能防住**丢失**。契约金库能多给的，是前两者给不了的东西：只用**一把**日常钥匙，再加一声公开的警报，就能防盗。

## @analogy
今天的比特币输出像**银行里一个凭钥匙开的保管箱**。银行只核对钥匙对不对得上，然后你就可以把里面的东西带走，想带到哪儿都行。谁手里有一把复制的钥匙，谁也能同样自如地带走。

契约把保管箱变成**必须经过出库柜台的保管箱**。箱子上写着：“里面的东西只能经由 U 号柜台出库。”U 号柜台会把每一次出库显示在大厅的公开屏幕上，并把东西扣留 24 小时。这 24 小时里，箱主或箱主雇的任何保安，都可以按一个按钮，把东西全部转到城另一头的第二个保管库；按这个按钮不需要钥匙。拿着复制钥匙的小偷仍然可以发起出库，但只能在众目睽睽之下，而箱主有整整一天去按按钮。

模板型契约（CTV）是最严格的版本：箱子的标签上写明了唯一允许的出库单上的全部内容，精确到分。所以存进去的金额一旦不对，它就出不来了。通用型契约（OP_CAT、CCV）则像让每个箱子都带一本小规则手册，并要求以后的每个箱子都照抄一份。更灵活，也正因如此，有人担心出现谁也撕不掉的规则手册。

这个比喻在一处不成立：真实的银行可以改规矩、可以绕过保管箱。比特币里谁都不能。契约规则一旦写进共识代码，每个节点都会对每一笔自愿加入的币永远执行它。正是这种“永久”，让这场争论走得这么慢。

## @misconceptions
- **“CTV 在 2026 年激活了。”** —— 没有。2026 年 2 月发布了一个激活客户端，但矿工信号一直是 0.00%，自 2021 年 Taproot 以来没有任何规则激活。激活客户端不等于激活。
- **“时间锁本身就能做金库。”** —— 相对时间锁从币被确认时开始计时，老币早已没有延时可言；过早的花费也不会以警报的形式出现在链上。金库需要延时从取款那一刻开始，这就必须控制下一笔交易。
- **“有了契约，政府就能冻结或拉黑任何人的币。”** —— 契约只约束主人自己选了那种脚本的输出。真正的担忧更窄：递归契约可能让自愿接受的限制变得永久、更容易执行，从而损害可互换性。
- **“BitVM 说明比特币已经有智能合约了，以后永远不需要分叉。”** —— BitVM 只在有人提出争议时才核查计算，依赖沉重的预签名交易图、n-of-n 的准备过程，以及至少一个诚实且在线的监督者。它展示的是今天能做到什么、要付出什么代价。
- **“OP_CAT 是一个新奇的新操作码。”** —— 它本来就是中本聪最初 Script 的一部分，2010 年被禁用。现在的提案只在 tapscript 里重新启用它，并沿用已有的 520 字节栈元素上限。

## @takeaways
- 契约约束的是币下一步**怎么**花，而不只是**谁**能花；今天的 Script 读不到花费交易的输出，所以真正的契约需要软分叉。
- 金库需要一个从取款时刻开始、并且公开可见的延时，外加一条无需钥匙的恢复路线；只要 $t_{\text{react}} < \Delta$，盗窃就会失败。
- CTV 对版本、锁定时间、输入输出个数、nSequence、输出和输入序号做一次 SHA-256；它不包含 outpoint 和输入金额，因此不可递归，存错金额也很危险。
- BitVM 用 Lamport 比特承诺（$h = \SHA(x)$）加挑战—应答，用今天的 Script 核查计算；Clementine 这样的 BitVM2 桥已经上线，代价是复杂度。
- 截至 2026 年 9 月：CTV、CSFS、APO、LNHANCE 都是草案，OP_CAT 和 BIP54 是“Complete”但未激活，OP_VAULT 已撤回，CTV 的信号率为 0.00%。

## @quiz
1. Alice 的币锁在 `OP_IF 144 OP_CHECKSEQUENCEVERIFY OP_DROP <hot> OP_CHECKSIG OP_ELSE <cold> OP_CHECKSIG OP_ENDIF` 里，已经存了一个月。Mallory 偷到了热钥匙，会发生什么？
   - [ ] Mallory 必须等 144 个区块，Alice 有一天时间反应
   - [x] Mallory 可以立即花掉，因为这笔币的年龄早已远超 144 个区块
   - [ ] Mallory 需要两把钥匙，所以币是安全的
   - [ ] 热钥匙一被使用，节点就会广播警报
   > 相对时间锁量的是被花的那笔币的年龄。一个月（约 4,320 个区块）后，条件早就满足了。所以金库必须从取款时刻开始计时，这就需要契约。
2. CTV 模板哈希刻意**不**承诺下面哪一项？
   - [ ] 各输出的金额和脚本
   - [ ] 各输入的 nSequence
   - [x] 被花费输入的 outpoint（txid:vout）
   - [ ] 输出的个数
   > 承诺自己的输入会形成哈希循环。不承诺 outpoint，模板就能在注资交易出现之前定死；代价是输入金额也不被检查，于是有了存错金额的陷阱。
3. 为什么 CTV 金库里的恢复交易 R 不需要任何签名就能广播？
   - [ ] 因为 CTV 会关闭整笔交易的签名检查
   - [x] 因为它的模板把唯一去处定死为 Alice 的冷钥匙，谁广播它都只会帮到 Alice
   - [ ] 因为矿工会代 Alice 签名
   - [ ] 因为 R 从不广播，只存在于链下
   > 模板哈希把 R 的输出完全锁死。广播 R 只能把币送回冷钥匙，所以瞭望塔不掌握任何秘密也能保管 R；就算 Mallory 触发它，也只是逼 Alice 重新存一次金库。
4. 在一次 BitVM 争议中，证明者对第 3 位同时公开了 $x_{3,0}$ 和 $x_{3,1}$。接下来会怎样？
   - [ ] 什么也不会发生，两个原像互相抵消
   - [ ] 验证者必须在链上把整个程序重跑一遍
   - [x] 任何人都能用这两个原像满足惩罚脚本，拿走证明者的保证金
   - [ ] 第 3 位默认按 0 处理
   > 同时公开 Lamport 承诺的两半，就是可证明的“两头说话”：`OP_SHA256 <h0> OP_EQUALVERIFY OP_SHA256 <h1> OP_EQUAL` 只有拿到两个秘密才能通过，作弊者因此受罚。
5. 为什么说 CTV 是非递归的？
   - [ ] 因为它每个区块只能用一次
   - [x] 因为一个输出无法要求花费者重新造出同一个输出：那个输出就得包含它自己的哈希
   - [ ] 因为它只能用于非隔离见证的旧脚本
   - [ ] 因为 Bitcoin Core 的政策禁止递归
   > 模板承诺的是确切的输出。要让规则重复下去，输出脚本里就得包含一笔“包含这个脚本”的交易的哈希——这是任何哈希都闭合不了的圆。递归需要更通用的自省，比如 OP_CAT 加 Schnorr 技巧。
6. 截至 2026 年 9 月，关于契约提案，下面哪种说法准确？
   - [ ] CTV 和 CSFS 通过一个联合激活客户端一起激活了
   - [ ] OP_VAULT 已在主网上线，只是很少有人用
   - [x] OP_CAT 的 BIP 已标为 Complete，但没有激活客户端，也没有在主网激活
   - [ ] BIP54 已于 2026 年 5 月激活，修好了时间扭曲攻击
   > “Complete”说的是规范写完了，不是规则在执行。2026 年 2 月的激活客户端只含 CTV，信号率 0.00%；OP_VAULT 已撤回；BIP54 没有主网激活参数。

## @further
- [BIP119：OP_CHECKTEMPLATEVERIFY](https://github.com/bitcoin/bips/blob/master/bip-0119.mediawiki) —— 规范原文，包括演示里用到的模板哈希算法。
- [BIP347：Tapscript 中的 OP_CAT](https://github.com/bitcoin/bips/blob/master/bip-0347.mediawiki) —— 简短的提案及其理由。
- [Bitcoin Optech：Covenants 专题](https://bitcoinops.org/en/topics/covenants/) —— 历年所有契约提案与讨论的整理。
- [Bitcoin Optech：Vaults 专题](https://bitcoinops.org/en/topics/vaults/) —— 预签名、CTV、OP_VAULT 等金库设计的历次比较。
- [Delving Bitcoin：BIP-119（CTV）激活客户端](https://delvingbitcoin.org/t/bip-119-ctv-activation-client/2242) —— 2026 年 2 月的客户端、参数和各方反应。
- [BitVM](https://bitvm.org/) —— BitVM 与 BitVM2 的论文和资料。
- [Citrea：Clementine 运行六个月](https://www.blog.citrea.xyz/6-months-of-clementine-first-trust-minimized-bitcoin-bridge/) —— 一座已上线的 BitVM2 桥的自述（2026 年 8 月）。

## @next
契约之争讨论的是怎样给比特币的锁**加**能力。下一课 [[quantum]] 问的是反方向的问题：如果锁背后的数学本身被攻破了呢？Mallory 的量子计算机会先够到哪些币？比特币又怎样及时把 2,000 万枚 BTC 搬进新锁？
