---
id: lightning
prereqs: payment-channels, timelocks, hashing, mempool
demo: lightning
---

# 闪电网络：多跳路由、HTLC 与流动性

## @hook
Alice 和 Bob 之间没有通道，但 Alice 和 Carol 有一条，Carol 和 Bob 也有一条。钱能不能经 Carol 接力过去，而 Carol 既偷不走、也卡不住？答案是一个 32 字节的秘密，加上一串逐跳递减的时间锁：**要么整条路一起成交，要么整条路一起退回。**

## @bridge
[[payment-channels]] 给了两个人一本私人账本，可它只能付给通道对面那一个人。这一课把通道连成网络：用 [[hashing]] 的单向性造出“凭原像取款”的条件支付，用 [[timelocks]] 里的绝对时间锁给每一跳设退款期限。它继续打磨第 ① 把钥匙“所有权”（HTLC 规定钱在什么条件下归谁）和第 ④ 把钥匙“激励”（路由费让 Carol 愿意帮忙，惩罚机制让 Carol 不敢作恶），并为下一课 [[l2-spectrum]] 的横向比较打好基础。

## @intuition
### 为什么要“接力”

假设 1,000 个人都想互相付款。如果每两人之间都开一条通道，需要的通道数是

$$
N_{\text{两两相连}} = \frac{n(n-1)}{2}
$$

- $n$：参与的人数；
- $N$：需要的通道数，每条通道至少要上链两次（开和关）。

> [!EXAMPLE] 1,000 个人要多少条通道？
> $1{,}000 \times 999 / 2 = 499{,}500$ 条，也就是近百万笔链上交易。如果每人只和一两个连接良好的节点开通道，总共只要一两千条。代价是：付款要经过别人的通道“接力”。

所以闪电网络的形状更像航线图：大部分人只连着几个枢纽，付款沿着通道一跳一跳地走过去。

### 接力的难题：中间人为什么不会拿了钱就跑

这一次，Alice 用闪电为那台相机付给 Bob 的店 100,000 聪（示例价 1 BTC = 100,000 美元，约合 100 美元）。Alice 和 Bob 之间没有通道，但 Alice 和 Carol 之间有一条，Carol 是一个路由节点，和 Bob 之间也有一条。

最天真的办法是：Alice 在自己和 Carol 的通道里付 Carol 100,011 聪，然后**相信** Carol 会在另一条通道里付给 Bob 100,000 聪。可 Carol 完全可以收了钱什么也不做。我们需要一种付款，让 Carol **只有在 Bob 收到钱之后**才能拿到 Alice 的钱。

### 一个秘密，一路解锁

闪电网络的办法分五步：

1. **Bob 出题。**Bob 的钱包随机生成一个 32 字节的秘密 $R$，叫**原像**（preimage），算出它的哈希 $H = \SHA(R)$，把 $H$ 写进发票（invoice）发给 Alice。$R$ 只有 Bob 知道。
2. **Alice 对 Carol 说：**“这 100,011 聪归你，**前提是**你能在区块 969,120 之前拿出一个哈希等于 $H$ 的数；过了期限，钱退回给我。”
3. **Carol 对 Bob 说同样的话，**只是金额少了 11 聪手续费，期限提前到区块 969,040。
4. **Bob 交出 $R$，**从 Carol 那里拿到 100,000 聪。这一刻 Carol 也知道了 $R$。
5. **Carol 拿 $R$ 找 Alice，**拿到 100,011 聪。Carol 净赚 11 聪。

这种“凭原像取款、过期自动退款”的条件支付叫 **HTLC**（Hashed Time-Locked Contract，哈希时间锁合约）。

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Alice 经 Carol 付款给 Bob 的 HTLC 链">
<defs><marker id="lightning-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="92" width="110" height="56" rx="12" class="fx-blue"/><text x="75" y="118" text-anchor="middle" class="fx-t-b">Alice</text><text x="75" y="136" text-anchor="middle" class="fx-t-sm">付款方</text>
<rect x="285" y="92" width="110" height="56" rx="12" class="fx-purple"/><text x="340" y="118" text-anchor="middle" class="fx-t-b">Carol</text><text x="340" y="136" text-anchor="middle" class="fx-t-sm">路由节点</text>
<rect x="550" y="92" width="110" height="56" rx="12" class="fx-ok"/><text x="605" y="118" text-anchor="middle" class="fx-t-b">Bob</text><text x="605" y="136" text-anchor="middle" class="fx-t-sm">收款方，知道 R</text>
<line x1="132" y1="104" x2="282" y2="104" class="fx-line-hl" marker-end="url(#lightning-ah1)"/>
<line x1="397" y1="104" x2="547" y2="104" class="fx-line-hl" marker-end="url(#lightning-ah1)"/>
<text x="207" y="60" text-anchor="middle" class="fx-t-hl">② HTLC 100,011 聪</text><text x="207" y="78" text-anchor="middle" class="fx-t-sm">凭 H 的原像 · 期限 969,120</text>
<text x="472" y="60" text-anchor="middle" class="fx-t-hl">③ HTLC 100,000 聪</text><text x="472" y="78" text-anchor="middle" class="fx-t-sm">凭 H 的原像 · 期限 969,040</text>
<line x1="547" y1="138" x2="397" y2="138" class="fx-line-ok" marker-end="url(#lightning-ah1)"/>
<line x1="282" y1="138" x2="132" y2="138" class="fx-line-ok" marker-end="url(#lightning-ah1)"/>
<text x="472" y="170" text-anchor="middle" class="fx-t-ok">④ 交出 R，取走 100,000</text>
<text x="207" y="170" text-anchor="middle" class="fx-t-ok">⑤ 交出 R，取走 100,011</text>
<rect x="470" y="200" width="200" height="38" rx="8" class="fx-hl"/><text x="570" y="224" text-anchor="middle" class="fx-t">① 发票：H = SHA256(R)</text>
<line x1="470" y1="219" x2="80" y2="219" class="fx-line fx-dash" marker-end="url(#lightning-ah1)"/>
</svg>
<figcaption>图 1 · 一个秘密 R 把两条通道绑成一笔原子交易。橙色箭头是“上锁”（从付款方往收款方），绿色箭头是“开锁”（原像从收款方往回传）。注意期限：离 Bob 越远的一跳，期限越晚。</figcaption>
</figure>

为什么 Carol 偷不走？Carol 拿不到 $R$，就领不到 Alice 的钱；要拿到 $R$，就只能从 Bob 那里拿，而 Bob 交出 $R$ 的同时就领走了 Carol 的钱。为什么 Carol 卡不住？就算 Carol 或 Bob 从此不理人，每个 HTLC 到期都会自动退款。**付款要么整条路一起成功，要么整条路一起退回，中间人没有第三种选择。**

还有一个很妙的副产品：$R$ 就是 Alice 的**收据**。世界上只有 Bob 知道 $R$，Alice 手里有了 $R$，就证明 Bob 已经收到了钱。

> [!THINK] 为什么 Alice 给 Carol 的期限（969,120）必须比 Carol 给 Bob 的期限（969,040）晚？如果两个期限一样，会出什么事？
> 站在 Carol 的角度想一想。
> ---
> 假设两个期限都是 969,040。Bob 可以拖到最后一刻，在区块 969,039 把 $R$ 写上链领走 Carol 的钱。等 Carol 从链上读到 $R$，再去找 Alice 时，Alice 那边的 HTLC 也到期了，Alice 可以拿回退款。结果 Carol 付了 Bob，却收不到 Alice 的钱。**上游的期限必须比下游多出一段缓冲，让中间人有时间“接住”原像再往回传。**这段缓冲就是每个节点公布的 `cltv_expiry_delta`。

## @mechanics
### ① HTLC：哈希锁加时间锁

教科书版的 HTLC 脚本（Carol 提供给 Bob 的那一个）是这样的：

```
OP_IF
    OP_SHA256 <H> OP_EQUALVERIFY
    <Bob 的公钥>
OP_ELSE
    <969040> OP_CHECKLOCKTIMEVERIFY OP_DROP
    <Carol 的公钥>
OP_ENDIF
OP_CHECKSIG
```

两条路：Bob 拿出原像并签名，随时可以取走；或者到了区块 969,040 之后，Carol 签名取回（`OP_CHECKLOCKTIMEVERIFY`，BIP65 绝对时间锁，见 [[timelocks]]）。下面用真实的 SHA-256 和签名把这个脚本跑一遍：

::demo[lightning-htlc]

> [!EXAMPLE] 一个真实的原像和它的哈希
> 假设 Bob 的钱包抽到的原像是
> `e67638e6166b5d3b0e0afff53c506861ffc0b46d039a6614ce652034263fa45d`
> 那么写进发票的支付哈希就是 $H = \SHA(R) =$
> `9e8f1a3f7332a582c32cbbe2451d0251b10f0b73d116e8115fbb03db5d95ec36`
> 从 $H$ 反推 $R$ 需要约 $2^{256}$ 次尝试（见 [[hashing]]），所以 Carol 只能等 Bob 交出来。

真实通道里的 HTLC 比这复杂一些：

- **它是承诺交易的一个额外输出。**每个“在途”的 HTLC 都在双方的承诺交易里多占一个输出，和 to_local、to_remote 并列，所以也同样带着撤销分支：谁广播已撤销的状态，谁那一侧的 HTLC 也会被罚走。每个 HTLC 让承诺交易的重量增加 172 WU；为了让承诺交易始终符合标准大小，每个方向最多挂 483 个在途 HTLC。
- **省字节的写法。**BOLT 3 的脚本检查 `OP_HASH160 <RIPEMD160(H)>`，不直接比 32 字节的 $H$。因为 $\HASHONE(R) = \text{RIPEMD160}(\SHA(R))$，结果等价，只是少放 12 个字节。
- **二阶段交易。**广播方自己领取 HTLC 时，要先经过一笔预先签好的 HTLC-success 或 HTLC-timeout 交易，它的输出再带上 `to_self_delay` 延迟。这样撤销机制在 HTLC 上也照样生效。
- **平时根本不上链。**一切顺利时，HTLC 只是通道内的一次状态更新：`update_add_htlc` 加进去，`update_fulfill_htlc`（附上 $R$）或 `update_fail_htlc` 拿掉，再各做一轮 `commitment_signed` / `revoke_and_ack`。只有一方失联或耍赖时，才需要把 HTLC 放到链上去执行。

### ② 递减的时间锁：给中间人留出逃生时间

设路径上的节点从付款方数起为 $0, 1, \dots, n$（Alice 是 0，Bob 是 $n$），节点 $i$ 收到的那个 HTLC 的到期高度为 $T_i$。从收款方往回算：

$$
T_n = h + \Delta_{\text{final}}, \qquad T_i = T_{i+1} + \Delta_i
$$

- $h$：付款时的区块高度；
- $\Delta_{\text{final}}$：收款方在发票里要求的最小期限（`min_final_cltv_expiry_delta`）；
- $\Delta_i$：路由节点 $i$ 公布的 `cltv_expiry_delta`，也就是它要求的缓冲；
- $T_i$：节点 $i$ 收到的 HTLC 在哪个区块高度之后可以退款。

> [!EXAMPLE] Alice → Carol → Bob 的期限
> 截至 2026 年 9 月下旬，区块高度约 969,000，取 $h = 969{,}000$。Bob 的发票要求 $\Delta_{\text{final}} = 40$，Carol 公布 $\Delta_{\text{Carol}} = 80$：
> $$T_{\text{Bob}} = 969{,}000 + 40 = 969{,}040, \qquad T_{\text{Carol}} = 969{,}040 + 80 = 969{,}120$$
> 最坏情况下，Bob 在 969,039 才把 $R$ 写上链，Carol 仍有约 81 个区块（约 13 小时）把 $R$ 带到自己和 Alice 的通道里执行。反过来，Alice 的 100,011 聪最长可能被锁 120 个区块（约 20 小时）才退回。

<figure>
<svg viewBox="0 0 680 190" role="img" aria-label="逐跳递减的 HTLC 期限">
<defs><marker id="lightning-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="40" y1="130" x2="650" y2="130" class="fx-axis" marker-end="url(#lightning-ah2)"/>
<text x="60" y="152" text-anchor="middle" class="fx-t-sm">969,000</text><text x="60" y="168" text-anchor="middle" class="fx-t-sm">付款开始</text>
<line x1="60" y1="122" x2="60" y2="138" class="fx-axis"/>
<rect x="60" y="86" width="240" height="24" rx="4" class="fx-ok"/><text x="180" y="103" text-anchor="middle" class="fx-t">Carol → Bob 的 HTLC 有效</text>
<rect x="60" y="50" width="480" height="24" rx="4" class="fx-blue"/><text x="300" y="67" text-anchor="middle" class="fx-t">Alice → Carol 的 HTLC 有效</text>
<line x1="300" y1="40" x2="300" y2="138" class="fx-line-bad fx-dash"/><text x="300" y="152" text-anchor="middle" class="fx-t-bad">969,040</text>
<line x1="540" y1="40" x2="540" y2="138" class="fx-line-bad fx-dash"/><text x="540" y="152" text-anchor="middle" class="fx-t-bad">969,120</text>
<rect x="300" y="86" width="240" height="24" rx="4" class="fx-hl"/><text x="420" y="103" text-anchor="middle" class="fx-t-hl">Carol 的缓冲：80 块</text>
<text x="620" y="152" text-anchor="middle" class="fx-t-sm">区块高度</text>
</svg>
<figcaption>图 2 · 期限从收款方往回逐跳加长。橙色那一段就是 Carol 的 `cltv_expiry_delta`：下游最晚在 969,040 之前揭晓原像，上游要到 969,120 才会退款，Carol 夹在中间永远有时间。</figcaption>
</figure>

路径越长，付款方的钱可能被锁得越久，所以钱包会拒绝总期限太长的路线（常见上限在两周量级，约 2,016 块）。为了不让中间节点靠期限猜出自己离终点多远，付款方还会在最后一跳额外加一段随机的“影子”期限。

### ③ 路由费与发票

路由节点按自己公布的费率收费（BOLT 7 的 `channel_update` 消息）：

$$
\text{fee} = \text{base} + \frac{\text{ppm} \times \text{amount}}{10^6}
$$

- $\text{base}$：每笔固定收的基础费；
- $\text{ppm}$：按金额收的比例，单位是“百万分之一”（parts per million）；
- $\text{amount}$：这个节点要**转发出去**的金额。

闪电里的金额以**毫聪**（msat，1 聪 = 1,000 毫聪）计价，所以手续费可以是零点几聪。

> [!EXAMPLE] Carol 收多少？
> Carol 的费率：base 1 聪（1,000 毫聪），100 ppm。Carol 要转给 Bob 100,000 聪：
> $$\text{fee} = 1 + \frac{100 \times 100{,}000}{10^6} = 1 + 10 = 11\ \text{聪}$$
> 所以 Alice 发出 100,011 聪。对比：同一笔钱走链上，按 5 sat/vB 要付 1,045 聪手续费，还要等确认。

多跳时，手续费也像期限一样**从收款方往回算**：每个节点按它要转出去的金额收费，$A_i = A_{i+1} + \text{fee}_{i}(A_{i+1})$，其中 $A_i$ 是节点 $i$ 收到的金额。付款方最后付出的是 $A_0$，差额就是全程的路由费。

有一个与“毫聪”相关的专家细节：链上只能处理整聪，还有粉尘下限。金额太小的 HTLC 不值得单独放一个输出，就被“修剪”（trimmed），直接并入承诺交易的手续费。这些极小额的在途付款，靠的是对方不想为几聪钱毁掉整条通道，而不是链上可执行的脚本。

**发票（BOLT11）**是 Bob 发给 Alice 的一串 bech32 文本，二维码里扫的就是它。开头写明网络和金额：100,000 聪 = 0.001 BTC = 1 milli-BTC，所以 Bob 的发票以 `lnbc1m1p…` 开头（`lnbc` 表示比特币主网，`1m` 是金额，后一个 `1` 是分隔符）。里面带着支付哈希 $H$、一个“支付秘密”（防止中间节点冒充终点来刺探）、描述、有效期（默认 3,600 秒）、最终一跳要求的期限、可选的路由提示，最后是 Bob 节点的签名。

**发票只能用一次。**付款之后，路径上每个节点都见过 $R$；如果 Alice 再对同一张发票付一次，任何见过 $R$ 的中间节点都能直接把这笔钱领走。

::demo[lightning-fees]

### ④ 洋葱路由与寻路：路线由付款方定，余额却看不见

闪电是**源路由**：Alice 的节点自己选好整条路线。它依据的是全网“八卦”（gossip）广播的通道图：每条公开通道的两端、容量、费率和期限要求（BOLT 7）。

路线定下后，Alice 把每一跳的指令层层加密，做成一个**洋葱包**（BOLT 4，Sphinx 格式）。每个节点只能剥开属于自己的那一层，读到“转发多少、从哪条通道转出、期限是多少”，然后把剩下的部分继续传下去。洋葱包的大小固定为 1,366 字节（1 字节版本 + 33 字节临时公钥 + 1,300 字节载荷 + 32 字节 HMAC），每剥一层都重新填充到同样大小。所以 Carol 不知道自己是第几跳，也不知道 Alice 是不是真正的付款方、Bob 是不是真正的收款方。出错时，错误信息也沿原路加密传回。

难的是**流动性**。一条通道的**容量**是公开的，但容量在两端怎么分只有通道双方知道。付款要成功，路径上每一跳在发送方向上都要有足够的余额：

- Alice → Carol 这条通道里，Alice 一侧至少要有 100,011 聪，这是 Alice 的**出站流动性**；
- Carol → Bob 这条通道里，Carol 一侧至少要有 100,000 聪，这对 Bob 来说是**入站流动性**。

Alice 看不见 Carol 在另一条通道里的余额，只能估计。一个常用的模型（Pickhardt 等人的研究）假设余额在 $0$ 到容量之间均匀分布，那么一条路线能成功的概率是：

$$
P(\text{成功}) = \prod_{i} \frac{c_i + 1 - a_i}{c_i + 1}
$$

- $c_i$：路径上第 $i$ 条通道的容量；
- $a_i$：需要穿过这条通道的金额；
- $\prod$：把每一跳的成功概率连乘，因为每一跳都得成功。

> [!EXAMPLE] 金额越大，越难送达
> 设 Alice–Carol 容量 1,000,000 聪，Carol–Bob 容量 500,000 聪。付 100,000 聪：$0.9 \times 0.8 \approx 0.72$。付 400,000 聪：$0.6 \times 0.2 = 0.12$。所以钱包会把大额付款拆成几份，走不同的路线（**多路径付款**，MPP）：所有分片共用同一个支付哈希，Bob 收齐全部分片后才交出 $R$，于是整笔付款依然是原子的。

失败在闪电里很正常：某一跳余额不够，就回一个 `temporary_channel_failure`，HTLC 原路撤销，钱包换一条路线再试。用户看到的通常只是一两秒的等待。

### ⑤ 2026 年的闪电：LSP、拼接、BOLT12 与已知弱点

**入站流动性与 LSP。**一个新用户自己出钱开通道，钱全在自己一侧，只能付款不能收款。**闪电服务商**（LSP）专门解决这件事：你第一次收款时，它“即时”（JIT）为你开一条通道，并常常允许这条通道在注资交易确认前就使用（**零确认通道**，代价是你要相信 LSP 不会双花那笔注资交易）。Phoenix（ACINQ）是这种模式的代表性自托管钱包；它在 2024 年 5 月退出美国应用商店，截至 2026 年 9 月已重新在美国 App Store 上架。

**拼接**（splicing）让一条通道不关闭就能增减容量：新的注资交易花掉旧的注资输出，期间通道照常使用。拼接在 2026-03-23 并入 BOLT 规范；Core Lightning v26.04（2026-04-20）让它脱离实验状态；Eclair/Phoenix 和 LDK 也支持，据报道 LND 尚未发布。

**BOLT12 offers** 于 2024-09-24 并入规范。和一次性的 BOLT11 发票不同，offer 是一串可以反复使用的静态代码（以 `lno1…` 开头），付款方通过洋葱消息向收款方现要一张新发票；配合**盲化路径**，收款方可以不暴露自己的节点。Core Lightning、LDK、Eclair 原生支持，LND 需要外挂的 LNDK。

> [!FACT] 截至 2026 年 9 月的网络规模
> mempool.space 最新的快照（2026-08-30）：公开容量约 **3,754 BTC**，约 16,200 个节点、32,500 条通道。容量在 2025-12-28 达到约 5,852 BTC 的高点，2026 年夏天两个月内下降了约 21%。不同统计口径差别很大（1ML 只数到约 2,680 BTC），不要混用来源。公开容量只是**下限**，因为未公告的私有通道不计入；它也**不是吞吐量**，同一笔流动性一天可以被反复使用很多次。

**已知弱点**同样值得记住：

- **收款要在线。**收款方必须在线签名、交出 $R$；手机钱包依赖 LSP 代为协调。
- **通道阻塞**（channel jamming）：攻击者发出永远不结算的付款，占满对方 483 个 HTLC 槽位或锁住流动性，几乎不用成本。缓解方案仍在研究中。
- **替换循环攻击**（replacement cycling，2023 年公开）：利用交易池的替换规则，让路由节点的 HTLC 超时交易反复被挤出交易池，从而偷走 HTLC。各实现已部署缓解措施，这也再次说明二层安全依赖一层的交易池政策（见 [[mempool]]）。
- **隐私并不完美。**同一笔付款在每一跳用的是同一个 $H$，同时控制路径上两个节点的人可以把它们关联起来；余额也可以被反复试探出来。未来用 Schnorr 适配器签名实现的 **PTLC**（点时间锁合约）会让每一跳的锁都不同（见 [[schnorr]]）。更多隐私话题见 [[privacy-tools]]。
- **高费率时小通道不划算。**链上费率暴涨时，强制关闭一条小通道的费用可能超过通道里的钱。

## @analogy
闪电付款像一串**带取件码的快递柜**。

Bob 想出一个取件码 $R$，只告诉 Alice 这个码的“指纹” $H$。Alice 在 Carol 家门口的柜子里放了 100,011 聪，贴一张纸条：“能输入指纹为 $H$ 的取件码的人可以打开；周四之后，钱退回 Alice。”Carol 转身在 Bob 家门口的柜子里放 100,000 聪，纸条上写的是同一个指纹，但退款日期是**周三**。

Bob 用 $R$ 打开自己门口的柜子，取走钱。柜子的记录上从此留下了这个码，Carol 看到后，赶在周四之前用它打开 Alice 放在自己门口的柜子。Carol 多拿的 11 聪就是跑腿费。Bob 不开柜子也没关系，周三、周四一过，钱各自退回。期限从 Bob 往 Alice 一天天推后，保证 Carol 永远来得及“接力”。

比喻不准的地方有三处。第一，真实快递柜是“先放货再取”，闪电里 Carol 必须**事先**在自己和 Bob 之间的通道里有足够的钱，这就是流动性问题，比喻里看不出来。第二，现实中的快递员知道包裹从哪来、到哪去，而洋葱路由让 Carol 只知道上一站和下一站。第三，快递柜是有人管理的，而闪电的“柜子”是比特币脚本，没有管理员，也没有人能把柜子撬开。

## @misconceptions
- **“路由节点可以截留我的付款。”** —— 不行。中间节点拿不到原像就领不到上游的钱，而它拿到原像的同时已经付给了下游；卡着不动的话，所有 HTLC 到期都会自动退款。
- **“闪电网络是另一种币。”** —— 通道里锁的就是链上的比特币，每一个状态都能在链上强制执行。闪电只是把“谁拥有多少”的更新挪到了链下。
- **“公开容量就是闪电里的全部资金，也是它的吞吐量。”** —— 公开容量只是下限（私有通道不计入），也不是吞吐：同一笔流动性一天可以被反复使用。截至 2026 年 8 月底约 3,700–3,800 BTC。
- **“开了通道就能收款。”** —— 自己出资开的通道，钱全在自己一侧，只有出站流动性。收款需要对方一侧有钱，也就是入站流动性，常由 LSP 提供。
- **“闪电付款是完全匿名的。”** —— 洋葱路由隐藏了大部分路径信息，但同一个支付哈希贯穿全程、余额可被试探、LSP 能看到很多东西。它比链上付款私密，但不是匿名。
- **“闪电手续费永远接近零。”** —— 路由费通常很低，但开关通道、LSP 服务、以及高费率时的强制关闭，都要花真实的链上费用。

## @takeaways
- 闪电网络把支付通道连成网络：付款沿着通道一跳一跳地转发，中间节点不需要被信任。
- HTLC = 哈希锁 + 时间锁：出示 $H$ 的原像就能取款，过期自动退款；原像从收款方往回传，逐跳解锁，同时充当付款收据。
- 期限从收款方往回逐跳加长（$T_i = T_{i+1} + \Delta_i$），让每个中间节点都有时间接住原像，这是整条路“要么全成、要么全退”的关键。
- 路由费 $= \text{base} + \text{ppm} \times \text{amount} / 10^6$，同样从收款方往回算；闪电金额以毫聪计价。
- 余额不公开，寻路本质上是概率性的；入站流动性、在线要求、通道阻塞和隐私泄露是 2026 年仍在处理的现实问题，LSP、拼接和 BOLT12 是主要的改进方向。

## @quiz
1. 当前高度 969,000。Bob 的发票要求最终期限 40 块，Carol 的 `cltv_expiry_delta` 是 80。Alice 给 Carol 的 HTLC 应该在哪个高度到期？
   - [ ] 969,040
   - [ ] 969,080
   - [x] 969,120
   - [ ] 969,200
   > 从收款方往回算：$T_{\text{Bob}} = 969{,}000 + 40 = 969{,}040$，$T_{\text{Carol}} = 969{,}040 + 80 = 969{,}120$。969,080 是把 Carol 的缓冲直接加在当前高度上，忽略了下游的期限。
2. Carol 的费率是 base 2 聪、500 ppm。Bob 要收到 200,000 聪，Alice 需要交给 Carol 多少？
   - [ ] 200,002 聪
   - [x] 200,102 聪
   - [ ] 200,500 聪
   - [ ] 201,000 聪
   > $\text{fee} = 2 + 500 \times 200{,}000 / 10^6 = 2 + 100 = 102$ 聪。ppm 是“百万分之一”，500 ppm 就是 0.05%。
3. 付款成功后，Alice 手里的原像 $R$ 有什么用？
   - [ ] 可以用来关闭和 Carol 的通道
   - [x] 它证明 Bob 已经收到了钱，因为只有 Bob 事先知道 $R$
   - [ ] 可以用它再付一次同一张发票，省下手续费
   - [ ] 没有用，付款后就作废了
   > $R$ 只有 Bob 知道，它沿路传回来，说明 Bob 已经交出它来领钱，所以它就是付款收据。用同一张发票再付一次反而危险：路径上所有节点都见过 $R$，可以直接领走。
4. 如果 Carol 从 Bob 那里拿到 $R$ 之后，决定不去找 Alice 领钱，会怎样？
   - [ ] Alice 损失 100,011 聪
   - [ ] Bob 的付款会被撤销
   - [x] 只有 Carol 自己吃亏：Carol 已经付给 Bob 100,000 聪，而 Alice 的 HTLC 到期后会退回给 Alice
   - [ ] 整个网络会暂停这笔付款，直到 Carol 行动
   > HTLC 的设计让每个参与者只能伤害自己。Carol 放着 $R$ 不用，Alice 那边的 HTLC 到期退款，Bob 已经收到了钱，损失全部落在 Carol 身上。
5. 一位新用户自己出资 1,000,000 聪开了一条通道，然后请朋友付给自己 50,000 聪，付款失败了。最可能的原因是？
   - [ ] 通道容量太小
   - [x] 通道里的钱全在自己这一侧，没有入站流动性
   - [ ] 闪电网络不能处理 50,000 聪这么小的金额
   - [ ] 注资交易还需要 100 个确认
   > 容量足够，但全在这位用户一侧：自己能付出去，别人却没法付进来。解决办法是先花掉一些、请别人向自己开通道、用 LSP，或者用拼接之类的工具调整。
6. 路径上两条通道容量分别是 1,000,000 聪和 200,000 聪。按均匀分布模型，付 100,000 聪成功的概率大约是？
   - [ ] 90%
   - [ ] 72%
   - [x] 45%
   - [ ] 10%
   > $P \approx \dfrac{900{,}000}{1{,}000{,}000} \times \dfrac{100{,}000}{200{,}000} = 0.9 \times 0.5 = 0.45$。最窄的那条通道决定了大部分的失败概率。

## @further
- [BOLT 11：发票格式](https://github.com/lightning/bolts/blob/master/11-payment-encoding.md) —— `lnbc` 前缀、金额单位、每个字段的定义。
- [BOLT 4：洋葱路由](https://github.com/lightning/bolts/blob/master/04-onion-routing.md) —— Sphinx 包的结构和逐跳处理规则。
- [Lightning Network 白皮书（Poon & Dryja）](https://lightning.network/lightning-network-paper.pdf) —— HTLC 与多跳付款的最初设计。
- [Bitcoin Optech：Offers（BOLT12）](https://bitcoinops.org/en/topics/offers/) —— 可重复使用的收款码、盲化路径与各实现的进度。
- [Bitcoin Optech：拼接](https://bitcoinops.org/en/topics/splicing/) —— 不关通道就调整容量的设计与部署历史。
- [mempool.space 闪电网络面板](https://mempool.space/lightning) —— 公开节点、通道与容量的实时统计（记住它只是下限）。
- [《精通闪电网络》（开源书）](https://github.com/lnbook/lnbook) —— 路由、洋葱与寻路各有专章。

## @next
闪电是一种特定的信任模型：可以单方面退出，但要看链、要管流动性。别的“二层”做了完全不同的取舍：联邦侧链、ecash 铸币厂、Ark、状态链、BitVM 桥。[[l2-spectrum]] 用同一把尺子去量它们：谁能偷走你的钱，谁能冻结它，你能不能不经任何人同意就自己走。
