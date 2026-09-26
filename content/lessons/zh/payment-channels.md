---
id: payment-channels
prereqs: multisig, timelocks, segwit, sighash
demo: payment-channels
---

# 支付通道：两个人的私人账本

## @hook
链上每付一次钱，都要等区块、交手续费。如果 Alice 每周都在 Bob 的店里消费，两人能不能只上链两次，中间付一千次？能：先把钱锁进一个两人共管的输出，然后私下不断改写“这笔钱怎么分”。真正的难点只有一个：**怎样让谁都不敢拿一张旧账单去骗区块链？**

## @bridge
[[taproot]] 刚刚展示了一个输出怎样同时装下“合作”和“不合作”两种结局。更早，在 [[multisig]] 里我们学会了“两把钥匙才能打开的锁”，在 [[timelocks]] 里学会了“到点才能花”，在 [[segwit]] 里看到交易延展性被修掉之后，还没广播的交易也能安全地互相引用。这一课把这三样东西拼在一起，造出比特币第一种真正的二层结构：**支付通道**。它打磨的是第 ① 把钥匙“所有权”（2-of-2 加撤销密钥，决定每一刻谁能花哪部分钱）和第 ④ 把钥匙“激励”（作弊会被罚光），区块链只在开头和结尾出场，当最后的法官（第 ② 把钥匙“顺序”）。下一课 [[lightning]] 再把一条条通道连成一张网。

## @intuition
### 一笔押金，一本只有两个人的账

Bob 在城里开了一家二手相机店，Alice 是常客。每买一次东西就在链上付一次钱，既要等确认，又要交手续费：像 Alice 那笔 209 vB 的付款，按 5 sat/vB 就是 1,045 聪。

于是两人换个做法。Alice 先在链上发一笔交易，把 **500,000 聪**（按课程约定的示例价 1 BTC = 100,000 美元，约合 500 美元）锁进一个 **2-of-2 多签输出**：只有 Alice 和 Bob 都签名，这笔钱才能动。这笔交易叫**注资交易**（funding transaction），这个输出就是通道的“押金”，它的金额叫通道**容量**。

之后每次付款，两人都不上链，只在私下签一张新的“分账单”，写明押金现在怎么分：

| 状态 | 发生了什么 | Alice | Bob |
|---|---|---|---|
| 0 | 刚开通道 | 500,000 | 0 |
| 1 | Alice 买下相机 | 400,000 | 100,000 |
| 2 | Bob 退回 5,000 聪镜头盖差价 | 405,000 | 95,000 |

每一张分账单都是一笔**完整的、双方签好名的比特币交易**，花的正是那个 2-of-2 押金输出，随时可以广播上链。它叫**承诺交易**（commitment transaction）。平时它只躺在两人各自的电脑里。付款就是交换一组新签名，几十毫秒就完成，没有矿工参与，也没有链上手续费。

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="支付通道的一生：两笔链上交易夹着任意多次链下更新">
<defs><marker id="payment-channels-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="20" y="34" class="fx-t-sm">链上（全世界可见）</text>
<line x1="20" y1="60" x2="660" y2="60" class="fx-axis"/>
<rect x="30" y="40" width="140" height="42" rx="8" class="fx-hl"/><text x="100" y="60" text-anchor="middle" class="fx-t-b">注资交易</text><text x="100" y="76" text-anchor="middle" class="fx-t-sm">2-of-2，500,000 聪</text>
<rect x="510" y="40" width="140" height="42" rx="8" class="fx-hl"/><text x="580" y="60" text-anchor="middle" class="fx-t-b">关闭交易</text><text x="580" y="76" text-anchor="middle" class="fx-t-sm">按最新状态分钱</text>
<text x="20" y="130" class="fx-t-sm">链下（只有 Alice 和 Bob 知道）</text>
<rect x="60" y="150" width="84" height="44" rx="8" class="fx-box2"/><text x="102" y="170" text-anchor="middle" class="fx-t">状态 0</text><text x="102" y="186" text-anchor="middle" class="fx-t-bad">已作废</text>
<rect x="170" y="150" width="84" height="44" rx="8" class="fx-box2"/><text x="212" y="170" text-anchor="middle" class="fx-t">状态 1</text><text x="212" y="186" text-anchor="middle" class="fx-t-bad">已作废</text>
<rect x="280" y="150" width="84" height="44" rx="8" class="fx-box2"/><text x="322" y="170" text-anchor="middle" class="fx-t">状态 2</text><text x="322" y="186" text-anchor="middle" class="fx-t-bad">已作废</text>
<text x="400" y="177" text-anchor="middle" class="fx-t-b">…</text>
<rect x="430" y="150" width="96" height="44" rx="8" class="fx-ok"/><text x="478" y="170" text-anchor="middle" class="fx-t">状态 n</text><text x="478" y="186" text-anchor="middle" class="fx-t-ok">唯一有效</text>
<line x1="144" y1="172" x2="168" y2="172" class="fx-line" marker-end="url(#payment-channels-ah1)"/>
<line x1="254" y1="172" x2="278" y2="172" class="fx-line" marker-end="url(#payment-channels-ah1)"/>
<line x1="100" y1="84" x2="100" y2="148" class="fx-line fx-dash" marker-end="url(#payment-channels-ah1)"/>
<line x1="500" y1="148" x2="560" y2="86" class="fx-line fx-dash" marker-end="url(#payment-channels-ah1)"/>
<text x="340" y="110" text-anchor="middle" class="fx-t-sm">每次付款 = 双方签一张新承诺交易 + 作废上一张</text>
</svg>
<figcaption>图 1 · 通道的一生。链上只出现两笔交易：开和关。中间无论付多少次，区块链都看不见；每一个旧状态都要“作废”，下面会讲怎么作废。</figcaption>
</figure>

两人任何时候都可以“结账”：把最新的分账单变成链上交易，各拿各的钱。**链上只看到开和关两笔交易，中间的一千次付款，链根本不知道。**

无论付多少次，钱只在两人之间挪动，总额不变：

$$
a_k + b_k = C
$$

- $C$：通道容量，也就是注资输出里锁着的金额，这里是 500,000 聪；
- $a_k$、$b_k$：第 $k$ 个状态里 Alice 和 Bob 各自的份额。

Alice 付给 Bob $x$ 聪，就从状态 $k$ 走到状态 $k+1$：$a_{k+1} = a_k - x$，$b_{k+1} = b_k + x$。

> [!EXAMPLE] 核对一下表格
> 状态 1：$400{,}000 + 100{,}000 = 500{,}000$。状态 2：Bob 退回 5,000 聪，$405{,}000 + 95{,}000 = 500{,}000$。钱可以双向流动，但一聪也不会多出来或少掉。严格说，承诺交易本身的链上手续费和两个各 330 聪的“锚点”输出也要从 $C$ 里扣，由开通道的一方（这里是 Alice）承担，机制一节再细讲。

> [!ALICE] 这一次，相机钱走通道
> 课程里 Alice 为那台相机付了一笔 209 vB 的链上交易，手续费 1,045 聪，还要等确认。如果两人之间有这条通道，同样 100,000 聪只是状态 0 → 状态 1 的一次签名交换，零链上手续费、眨眼之间完成。代价是先要有一笔注资交易，而且只能付给 Bob 一个人。

### 难点：旧账单也是有效交易

问题来了。状态 0 那张分账单双方也签过名，它**至今仍是一笔有效的比特币交易**。Alice 拿到相机后，完全可以把状态 0 广播上链，拿回全部 500,000 聪，等于白拿了相机。区块链不知道哪一张才是“最新”的，它只检查签名对不对。

比特币交易一旦签好，就没法“收回签名”。所以通道换了个思路：**不去阻止旧账单上链，而是让广播旧账单的人被罚光。**靠的是两件工具：

1. **延迟**：在你自己手里那张承诺交易里，**你那份钱**要等一段时间（比如 144 个区块，约一天）才能取走；对方那份几乎立即到账。
2. **撤销密钥**：每换一张新账单，你就把旧账单的“自毁开关”交给对方。有了它，对方可以在延迟期内把你那份钱整个拿走。

所以，要是 Alice 真把状态 0 广播出去：Alice 的 500,000 聪被延迟锁住 144 个区块；Bob 看到链上出现了一张已作废的账单，就拿出 Alice 在进入状态 1 时交出的撤销秘密，把这 500,000 聪全部扫走。Alice 本来可以诚实地拿回 405,000 聪，作弊之后一聪不剩。Bob 发的这笔交易叫**惩罚交易**（penalty transaction，也叫 justice transaction）。

> [!THINK] Bob 没有作弊，只是出门旅行，一整周没上线。Alice 在 Bob 离开的第一天广播了状态 0。结果如何？
> 先想一想延迟有多长。
> ---
> 延迟只有 144 个区块，约一天。Bob 错过了这个窗口，Alice 就能合法地取走状态 0 里的 500,000 聪，惩罚机制来不及生效。**通道的安全前提是：你（或替你值班的人）在每个延迟期内至少看一次链。**这正是“瞭望塔”存在的理由，机制一节会讲。

## @mechanics
### ① 开通道：先拿到退款单，再广播押金

注资输出是一个 P2WSH 2-of-2 多签（见 [[multisig]]），见证脚本是 `OP_2 <pubkey1> <pubkey2> OP_2 OP_CHECKMULTISIG`，两把公钥按字典序排列。开通道的消息顺序（BOLT 2）很讲究：

1. Alice 发 `open_channel`，Bob 回 `accept_channel`，双方交换公钥、参数；
2. Alice 构造注资交易，**先不广播**，只把它的 txid 和输出序号告诉 Bob，并附上自己对 Bob 版“状态 0”承诺交易的签名（`funding_created`）；
3. Bob 回 `funding_signed`：Bob 对 Alice 版“状态 0”的签名；
4. **Alice 手里有了一张签好的退款单之后**，才广播注资交易；等几个确认，双方发 `channel_ready`。

为什么不能先广播？如果 Alice 先把钱锁进 2-of-2，而 Bob 从此消失，这笔钱就永远被困住了。状态 0 的承诺交易就是 Alice 的退款单。

这一步离不开 [[segwit]]。退款单花的是注资交易的输出，签名里写死了注资交易的 txid。SegWit 之前，任何人都能在不破坏签名的前提下改动交易的字节（延展性），txid 一变，预先签好的退款单就失效了，押金也就成了人质。SegWit 把签名移出 txid 的计算范围，“先签子交易、再广播父交易”才变得安全。

还有一个细节叫**通道储备金**（channel reserve）：每一方都必须在通道里留下一小部分余额，通常是容量的 1%，也就是这里的 5,000 聪。于是 Alice 在状态 $k$ 最多能付

$$
x \le a_k - r_A
$$

- $x$：这一次付款金额；
- $a_k$：Alice 当前的份额；
- $r_A$：对方要求 Alice 保留的储备金。

储备金的意义在第 ④ 节会看清楚：它保证作弊的人手里永远有东西可以被罚。

### ② 承诺交易的解剖：镜像的两份账单

每个状态其实有**两张**承诺交易。Alice 手里那张由 Bob 签名，Bob 手里那张由 Alice 签名，两张互为镜像：**在你自己持有的那张里，你的钱被延迟、可以被撤销；对方的钱立即可用。**这样设计是为了让惩罚只落在“广播的人”身上。你只能广播自己手里那张，而那张里被锁住的正是你自己的钱。

<figure>
<svg viewBox="0 0 680 260" role="img" aria-label="Alice 持有的状态 2 承诺交易的结构">
<defs><marker id="payment-channels-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="16" y="96" width="150" height="66" rx="10" class="fx-hl"/><text x="91" y="120" text-anchor="middle" class="fx-t-b">注资输出</text><text x="91" y="138" text-anchor="middle" class="fx-t-sm">2-of-2 · 500,000 聪</text><text x="91" y="153" text-anchor="middle" class="fx-t-sm">链上已确认</text>
<line x1="166" y1="129" x2="222" y2="129" class="fx-line" marker-end="url(#payment-channels-ah2)"/>
<rect x="224" y="70" width="170" height="118" rx="10" class="fx-box"/><text x="309" y="98" text-anchor="middle" class="fx-t-b">Alice 的承诺交易</text><text x="309" y="118" text-anchor="middle" class="fx-t">状态 2</text><text x="309" y="140" text-anchor="middle" class="fx-t-sm">Bob 已签名</text><text x="309" y="156" text-anchor="middle" class="fx-t-sm">Alice 随时可补签广播</text><text x="309" y="174" text-anchor="middle" class="fx-t-sm">平时不广播</text>
<line x1="394" y1="100" x2="440" y2="46" class="fx-line" marker-end="url(#payment-channels-ah2)"/>
<line x1="394" y1="129" x2="440" y2="129" class="fx-line" marker-end="url(#payment-channels-ah2)"/>
<line x1="394" y1="160" x2="440" y2="214" class="fx-line" marker-end="url(#payment-channels-ah2)"/>
<rect x="442" y="12" width="226" height="70" rx="10" class="fx-blue"/><text x="555" y="34" text-anchor="middle" class="fx-t-b">to_local · 约 405,000</text><text x="555" y="52" text-anchor="middle" class="fx-t-sm">Alice：等 144 块后才能取</text><text x="555" y="70" text-anchor="middle" class="fx-t-bad">或：撤销密钥（Bob）立即取</text>
<rect x="442" y="98" width="226" height="62" rx="10" class="fx-ok"/><text x="555" y="122" text-anchor="middle" class="fx-t-b">to_remote · 95,000</text><text x="555" y="142" text-anchor="middle" class="fx-t-sm">Bob：1 个区块后即可取</text>
<rect x="442" y="182" width="226" height="62" rx="10" class="fx-box2"/><text x="555" y="206" text-anchor="middle" class="fx-t-b">2 个锚点 · 各 330</text><text x="555" y="226" text-anchor="middle" class="fx-t-sm">谁都能用 CPFP 给它加手续费</text>
</svg>
<figcaption>图 2 · Alice 手里那张状态 2 承诺交易。蓝色是 Alice 自己的钱，被延迟并且可以被撤销；绿色是 Bob 的钱，几乎立即可用。Bob 手里那张正好反过来。“约 405,000”是因为承诺交易的手续费和锚点由开通道的 Alice 承担。</figcaption>
</figure>

to_local 输出的见证脚本（BOLT 3）只有几行：

```
OP_IF
    <revocationpubkey>
OP_ELSE
    <to_self_delay> OP_CHECKSEQUENCEVERIFY OP_DROP
    <local_delayedpubkey>
OP_ENDIF
OP_CHECKSIG
```

读法：要么**撤销公钥**签名，走 IF 分支，这只有在 Alice 交出本状态的秘密之后 Bob 才做得到；要么 Alice 的延迟公钥签名，走 ELSE 分支，但 `OP_CHECKSEQUENCEVERIFY` 要求这个输出已经“满 `to_self_delay` 个区块”（BIP112 相对时间锁，见 [[timelocks]]）。下面这个小演示用真实的 secp256k1 签名和脚本解释器，把几种花法都跑一遍：

::demo[payment-channels-script]

还有几个专家级细节：

- **锚点输出**：承诺交易的手续费在签名时就定死了，可几个月后真要广播时，链上费率可能已经翻了十倍。所以现代通道（`option_anchors`）加了两个各 330 聪的锚点输出，双方都可以用 CPFP（子交易为父交易付费）临时加价；对方的 to_remote 因此也多了 1 个区块的 CSV 延迟，防止它被拿去加价捣乱。
- **签名覆盖范围**：承诺交易上的签名用 SIGHASH_ALL；带锚点的通道里，HTLC 二阶段交易上对方的签名用 SIGHASH_SINGLE|ANYONECANPAY，方便以后拼进别的输入来付手续费（见 [[sighash]]）。
- **藏起来的状态编号**：48 位的承诺编号先和双方基点的哈希做异或，再拆成两半，分别塞进 nLockTime（最高字节固定为 `0x20`）和输入的 nSequence（最高字节固定为 `0x80`）。`0x20……` 作为 nLockTime 大于 500,000,000，被解释成 1987 年的某个时间戳，永远已经满足；`0x80……` 的 nSequence 设置了“禁用相对时间锁”位。它们不锁任何东西，只是让受害方一眼认出链上出现的是第几号状态，好找到对应的撤销秘密。

### ③ 撤销：把“自毁开关”交出去

撤销公钥的构造很巧妙：在交出秘密之前，**谁也不知道它的私钥**。对 Alice 的第 $k$ 个状态，Alice 生成一个“每状态秘密” $s_k$，对应点 $S_k = s_k G$；Bob 事先有一个撤销基点 $R = rG$，$r$ 只有 Bob 知道。BOLT 3 规定：

$$
\text{revocationpubkey}_k = R \cdot \SHA(R \,\|\, S_k) + S_k \cdot \SHA(S_k \,\|\, R)
$$

- $R$：Bob 的撤销基点，私钥 $r$ 只在 Bob 手里；
- $S_k$：Alice 第 $k$ 个状态的每状态点，秘密 $s_k$ 只在 Alice 手里；
- $\SHA(\cdot \,\|\, \cdot)$：把两个压缩公钥拼接后做 SHA-256，结果当作一个标量；
- 两项相加是椭圆曲线上的点加法（见 [[elliptic-curves]]）。

Bob 只知道 $r$，Alice 只知道 $s_k$，所以此刻这把钥匙没人能用。进入状态 $k+1$ 时，Alice 在 `revoke_and_ack` 消息里把 $s_k$ 交给 Bob。现在 Bob 两样都有了，能算出私钥：

$$
\text{revocationprivkey}_k = r \cdot \SHA(R \,\|\, S_k) + s_k \cdot \SHA(S_k \,\|\, R) \pmod n
$$

> [!DEEP] 为什么不直接用 $R + S_k$？
> 如果撤销公钥只是两点相加，Alice 可以不按规矩出牌：挑一个自己知道私钥的点 $X = xG$，然后把 $S_k = X - R$ 报给 Bob。这样 $R + S_k = X$，整把撤销钥匙都在 Alice 手里，惩罚就失效了。乘上依赖双方公钥的哈希之后，Alice 没法再这样凑数。这和 [[schnorr]] 里 MuSig 防“恶意密钥”的思路是同一类防御。

一次付款的完整握手是四条消息：Alice 发 `commitment_signed`（对 Bob 的新承诺签名）→ Bob 回 `revoke_and_ack`（交出 Bob 旧状态的秘密）→ Bob 发 `commitment_signed` → Alice 回 `revoke_and_ack`。**只有双方的旧状态都被撤销之后，这笔付款才算不可逆。**

一条跑了几百万次更新的通道，Bob 要存几百万个秘密吗？不用。每状态秘密由一个种子按“shachain”规则派生，后面的秘密可以推出前面的秘密。BOLT 3 证明接收方最多只要存 **49 个**秘密，就能应付 $2^{48}$ 个状态。

### ④ 三种结局：合作关闭、强制关闭、惩罚

| 结局 | 谁发起 | 上链的交易 | 要等多久 | 费用 |
|---|---|---|---|---|
| 合作关闭 | 双方在线协商 | 1 笔关闭交易，直接付给双方 | 确认即可，没有时间锁 | 最低，约 169 vB |
| 强制关闭 | 一方单独广播**最新**承诺交易 | 承诺交易，再加各自的取款交易 | 广播方要等 `to_self_delay` | 较高，还可能撞上高费率 |
| 惩罚 | 受害方针对**已作废**的状态 | 旧承诺交易，再加惩罚交易 | 必须在延迟期内完成 | 作弊方失去这张账单里的全部余额 |

**强制关闭不是惩罚。**强制关闭是完全正当的单方面退出：对方掉线或不配合，你广播最新状态，等延迟期满拿走自己的钱。惩罚只针对广播**已撤销**状态的人。

<figure>
<svg viewBox="0 0 680 200" role="img" aria-label="作弊与惩罚的时间线">
<defs><marker id="payment-channels-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="30" y1="110" x2="660" y2="110" class="fx-axis" marker-end="url(#payment-channels-ah3)"/>
<rect x="90" y="92" width="480" height="36" rx="4" class="fx-hl"/>
<text x="330" y="115" text-anchor="middle" class="fx-t-hl">延迟窗口：144 个区块（约 1 天）</text>
<circle cx="90" cy="110" r="7" class="fx-fill-red"/>
<text x="90" y="72" text-anchor="middle" class="fx-t-bad">区块 h：Alice 广播作废的状态 0</text>
<circle cx="150" cy="110" r="7" class="fx-fill-green"/>
<text x="170" y="160" text-anchor="middle" class="fx-t-ok">h+3：Bob 的惩罚交易</text>
<text x="170" y="178" text-anchor="middle" class="fx-t-sm">用撤销私钥取走 500,000</text>
<line x1="150" y1="118" x2="160" y2="146" class="fx-line-ok"/>
<circle cx="570" cy="110" r="7" class="fx-fill-muted"/>
<text x="570" y="160" text-anchor="middle" class="fx-t-sm">h+144：Alice 最早能取的时刻</text>
<text x="570" y="178" text-anchor="middle" class="fx-t-bad">钱已经没了</text>
<text x="620" y="135" text-anchor="middle" class="fx-t-sm">区块高度</text>
</svg>
<figcaption>图 3 · 惩罚的赛跑。广播旧状态的人自己的钱被延迟锁住，而受害方只要在窗口内任何时候出手就赢。窗口越长，受害方越从容；但诚实的强制关闭也要等得越久。</figcaption>
</figure>

作弊划不划算，可以算一笔期望账。设作弊方在旧状态里的余额比最新状态多 $\Delta$，被抓到的概率是 $p$：

$$
\mathbb{E}[\text{作弊收益}] = (1-p)\,\Delta - p\,a_{\text{new}}
$$

- $\Delta = a_{\text{old}} - a_{\text{new}}$：侥幸成功时多拿的钱；
- $a_{\text{new}}$：诚实关闭本来能拿到的钱，被抓就全部没收；
- $p$：对方（或瞭望塔）在延迟期内发现并出手的概率。

令它小于 0，得到作弊不划算的条件：$p > \dfrac{\Delta}{\Delta + a_{\text{new}}}$。

> [!EXAMPLE] Alice 值得冒险吗？
> 最新是状态 2（Alice 405,000），Alice 最有利的旧状态是状态 0（500,000）。$\Delta = 95{,}000$，$a_{\text{new}} = 405{,}000$，门槛
> $$p^* = \frac{95{,}000}{95{,}000 + 405{,}000} = 19\%$$
> 只要 Bob 有超过 19% 的把握能在一天内看一眼链，作弊就是亏本买卖。可如果 Alice 后来把钱几乎花光，只剩储备金 5,000 聪，那么 $\Delta = 495{,}000$，门槛升到 $495{,}000 / 500{,}000 = 99\%$：**一方余额越少，另一方越需要可靠的监控。**储备金把这个门槛钉在 100% 以下，否则余额为零的一方作弊就毫无风险。

::demo[payment-channels-penalty]

### ⑤ 瞭望塔、延迟的取舍，以及通道的边界

**瞭望塔**（watchtower）替你值班。每次状态更新后，你把“如果看到第 $k$ 号旧状态上链，就广播这笔惩罚交易”打包加密交给它，用来检索的只是那笔旧承诺交易 txid 的前缀，解密钥匙是完整的 txid。瞭望塔平时什么都看不懂，不知道你的余额，也不知道你和谁开了通道；只有旧状态真的上链时，它才能解开对应的包，替你出手。塔可以是你自己的服务器、朋友的节点，或者钱包服务商提供的服务。

**延迟怎么选。**`to_self_delay` 是个取舍：越长，受害方越从容，离线几天也不怕；可诚实的强制关闭也要等得越久，钱被锁得越久。常见取值从 144 块（约一天）到 2,016 块（约两周）。有个反直觉的细节：这个数是**对方替你定的**。你在 `open_channel` 里填的 `to_self_delay`，约束的是对方广播时自己那份钱要等多久。

**手续费风险。**关闭时的链上费率无法预知。Bitcoin Core 28 让 TRUC（v3）交易、“一父一子”包中继和无需密钥的 P2A 锚点成为标准；Core 31 引入簇交易池时移除了旧式锚点通道依赖的 CPFP carve-out 规则。这些变化（见 [[mempool]]）让承诺交易的加价工具换了一套，也说明二层的安全一直依赖一层的交易池政策。

**链上成本。**不论付多少次，链上只有开和关两笔。把这两笔的费用摊到 $n$ 次付款上：

$$
\text{每笔付款摊到的链上费} = \frac{(v_{\text{open}} + v_{\text{close}}) \times r}{n}
$$

- $v_{\text{open}}$：注资交易大小，一个 P2WPKH 输入、一个 P2WSH 输出加找零，约 153 vB；
- $v_{\text{close}}$：合作关闭交易，花 2-of-2 输入、付给两个 P2WPKH，约 169 vB；
- $r$：费率（sat/vB）；$n$：通道里一共发生的付款次数。

> [!EXAMPLE] 100 次付款摊下来是多少？
> 按 5 sat/vB：$(153 + 169) \times 5 / 100 \approx 16$ 聪一次。而一笔最普通的链上付款（1 进 2 出 P2WPKH，约 141 vB）同样费率是 705 聪。付 1,000 次，每次只摊 1.6 聪。

**通道的边界**同样清楚：

- 只有两个人，Alice 只能付给 Bob；
- 容量在开通道时定死（下一课的“拼接”可以不关通道就增减容量）；
- 每次更新双方都要在线，收款方必须在线签名；
- 惩罚机制要求有人看链。

> [!DEEP] 不用惩罚的通道：LN-Symmetry（eltoo）
> 如果比特币支持 SIGHASH_ANYPREVOUT（BIP118），新状态就可以直接“覆盖”任何旧状态：谁广播了旧状态，对方只要再补上最新的那张，不需要罚钱，也不需要为每个旧状态存撤销秘密，多人通道也会容易得多。截至 2026 年 9 月，BIP118 仍是草案，没有激活。更进一步的“通道工厂”（多人共享一个链上输出、在里面开很多通道）也需要某种契约能力，见 [[covenants]]。

## @analogy
支付通道像两位合伙人共用的一只**双锁保险箱**。

开张那天，Alice 把 500,000 聪放进箱子，箱子要两把钥匙同时转动才能打开（2-of-2 注资输出）。两人桌上压着一张“开箱分配书”，双方签字：打开后 Alice 拿多少、Bob 拿多少。每成交一笔生意，就写一张新的分配书，双方签字。

麻烦在于旧分配书撕不掉，它上面的签名永远有效。于是两人立了一个规矩：每写一张新分配书，你就把旧那张的“认罪书”交给对方。并且约好，凭分配书开箱时，**拿出分配书的那个人自己那份钱，要在公证处放一天**才能领走；这一天里，对方只要拿出那张旧分配书对应的认罪书，就能把这份钱全部领走。于是谁也不敢拿旧分配书去开箱。两人和和气气地结束合作，就一起开箱按最后一张分钱（合作关闭）；一方失联，另一方拿最后一张去开箱，等一天就好（强制关闭）。

这个比喻也有不准的地方。现实里的公证处会查档案、会主动通知你；区块链这个“公证处”什么都不问，它只机械地执行脚本：认罪书必须**你自己**在一天之内送到，过期不候。所以现实通道需要瞭望塔这样的“代班”。另外，现实的保险箱只能装两个人的钱，这一点比喻倒很准确：想和第三个人做生意，就得把保险箱连起来，这正是下一课的内容。

## @misconceptions
- **“通道里的钱在链下，所以不是真正的比特币。”** —— 押金就是链上一个真实的 UTXO；每一张承诺交易都是双方签好名、随时能广播的真实交易。链下的只是“这笔钱现在怎么分”的记录。
- **“强制关闭就是惩罚。”** —— 不是。强制关闭是单方面广播**最新**状态、等延迟期满取回自己的钱，完全正当。惩罚只针对广播**已撤销**状态的一方。
- **“对方不合作，我的钱就被困在多签里了。”** —— 你手里一直有一张对方签过名的最新承诺交易，随时可以单方面广播，代价只是等待 `to_self_delay` 和支付链上手续费。
- **“开了通道就可以一直不管。”** —— 惩罚只在延迟期内有效。你或你的瞭望塔必须定期看链，否则对方可以在你离线时广播对自己有利的旧状态。
- **“付款次数越多，链上手续费越高。”** —— 链上只有开和关两笔交易，付一次还是付一万次，链上成本一样；次数越多，每笔摊到的越少。
- **“通道余额在链上公开可查。”** —— 链上最多只能看到注资金额，也就是容量，前提是通道被公告出去。余额怎么分，只有两个人知道。

## @takeaways
- 支付通道 = 一个链上的 2-of-2 注资输出 + 不断更新、互相签名、平时不广播的承诺交易；链上只看到开和关。
- 每个状态都满足 $a_k + b_k = C$，钱只在两人之间挪动；储备金让每一方始终有东西可以被罚。
- 旧状态没法删除，只能靠“延迟 + 撤销密钥”让它作废：谁广播已撤销的状态，谁就可能被对方在延迟期内拿走全部余额。
- 强制关闭是正当的单方面退出，惩罚只针对作弊；两者都需要等 `to_self_delay` 个区块。
- 安全前提是有人在延迟期内看链（你自己或瞭望塔）；通道只能付给一个人，所以需要下一课的路由。

## @quiz
1. 通道最新状态是 Alice 405,000 / Bob 95,000。Bob 广播了自己手里的状态 1 承诺交易（那时 Bob 有 100,000），Alice 在延迟期内发现了。最终结果是？
   - [ ] Bob 拿 100,000，Alice 拿 400,000，因为状态 1 的签名有效
   - [ ] 交易被节点拒绝，因为有更新的状态存在
   - [x] Alice 拿走全部 500,000，Bob 一聪不剩
   - [ ] 双方各退回注资时的金额
   > 状态 1 的签名确实有效，节点也会接受它，区块链并不知道它已经作废。但在 Bob 自己那张承诺交易里，Bob 的 100,000 被延迟锁住，而 Alice 手里有状态 1 的撤销秘密，可以在延迟期内把这部分拿走；Alice 自己的 400,000 本来就立即到账。
2. 开通道时，Alice 为什么必须先拿到 Bob 对“状态 0”承诺交易的签名，才能广播注资交易？
   - [ ] 因为节点不接受没有子交易的注资交易
   - [x] 否则 Bob 一旦消失，钱就被永远锁在 2-of-2 里，没有任何退款途径
   - [ ] 因为状态 0 要先上链
   - [ ] 为了让 Bob 先付储备金
   > 2-of-2 需要双方签名才能动。先拿到签好的状态 0，等于先拿到退款单；有了它，Alice 才敢把钱锁进去。
3. 在 Alice 自己持有的承诺交易里，哪部分钱带有 CSV 延迟、并且可以被撤销密钥拿走？
   - [ ] Bob 的那部分
   - [x] Alice 自己的那部分
   - [ ] 两部分都有
   - [ ] 两部分都没有，延迟只在惩罚交易里
   > 只有持有者自己能广播自己那张承诺交易。把惩罚装在持有者自己的输出上，才能保证“谁广播旧状态，谁受罚”。Bob 手里那张正好相反。
4. 某条通道里，作弊方的旧状态比最新状态多 50,000 聪，最新状态下作弊方有 200,000 聪。对方至少要有多大的把握能及时发现，作弊才不划算？
   - [ ] 5%
   - [x] 20%
   - [ ] 25%
   - [ ] 80%
   > $p^* = \Delta / (\Delta + a_{\text{new}}) = 50{,}000 / 250{,}000 = 20\%$。超过这个概率，期望收益为负。25% 是把分母错写成 $a_{\text{new}}$ 的结果。
5. 为什么说支付通道在 SegWit 之前难以安全实现？
   - [ ] 因为 SegWit 之前没有多签
   - [ ] 因为 SegWit 之前没有时间锁
   - [x] 因为交易延展性会改变注资交易的 txid，让预先签好的承诺交易失效
   - [ ] 因为 SegWit 提高了区块容量
   > 承诺交易签名时就写死了注资交易的 txid。延展性允许第三方改动签名编码、从而改变 txid，预签的退款单会作废。SegWit 把见证数据移出 txid 计算，问题才根治。

## @further
- [Lightning Network 白皮书（Poon & Dryja, 2016）](https://lightning.network/lightning-network-paper.pdf) —— 撤销与惩罚机制的原始设计。
- [BOLT 3：交易与脚本格式](https://github.com/lightning/bolts/blob/master/03-transactions.md) —— to_local 脚本、撤销密钥推导、承诺编号隐藏、shachain，都在这里。
- [BOLT 2：节点间协议](https://github.com/lightning/bolts/blob/master/02-peer-protocol.md) —— 开通道、更新、关闭的每一条消息。
- [《精通闪电网络》（开源书）](https://github.com/lnbook/lnbook) —— 讲支付通道的章节图示清楚，适合配合本课阅读。
- [Bitcoin Optech：瞭望塔](https://bitcoinops.org/en/topics/watchtowers/) —— 瞭望塔的设计与历次讨论。
- [Bitcoin Optech：锚点输出](https://bitcoinops.org/en/topics/anchor-outputs/) —— 为什么承诺交易需要事后加价，以及锚点的演变。

## @next
通道只能付给一个人，可 Alice 不可能和每家店都开通道。能不能让钱沿着 Alice → Carol → Bob 的两条通道“接力”过去，而中间的 Carol 既偷不走、也卡不住？[[lightning]] 用一个哈希原像和一串逐跳递减的时间锁做到了这一点。
