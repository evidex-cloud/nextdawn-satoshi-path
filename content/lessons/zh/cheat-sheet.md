---
id: cheat-sheet
prereqs: capstone, contribute
demo: cheat-sheet
short: true
---

# 附录：关键数字与公式速查

## @hook
一页收齐整门课：永远不变的共识常数、每一课的核心公式、截至 2026 年 9 月的实时数字。每一行都链接回讲它的那一课，下面的计算器可以把任何一个公式现场代入。

## @bridge
你已经从 [[welcome]] 一路走到了 [[contribute]]。这一页不讲新东西，只把散落在各课里的数字和公式按四把钥匙收拢：① 所有权的密码学常数，② 顺序的时间与难度，③ 规则的大小与政策限制，④ 激励的发行与费用。忘了某个数时回到这里，想弄懂它时顺着链接回到原来那一课。

## @intuition
### 先记住六个数

整门课可以压缩成六个数。记住它们，其余大多能推出来：

<figure>
<svg viewBox="0 0 700 250" role="img" aria-label="比特币的六个关键数字">
<rect x="10" y="20" width="220" height="100" rx="12" class="fx-hl"/><text x="120" y="60" text-anchor="middle" class="fx-t-b">10⁸</text><text x="120" y="84" text-anchor="middle" class="fx-t">1 BTC = 100,000,000 聪</text><text x="120" y="106" text-anchor="middle" class="fx-t-sm">单位 · ④</text>
<rect x="240" y="20" width="220" height="100" rx="12" class="fx-purple"/><text x="350" y="60" text-anchor="middle" class="fx-t-b">10 分钟</text><text x="350" y="84" text-anchor="middle" class="fx-t">平均出块间隔</text><text x="350" y="106" text-anchor="middle" class="fx-t-sm">节奏 · ②</text>
<rect x="470" y="20" width="220" height="100" rx="12" class="fx-purple"/><text x="580" y="60" text-anchor="middle" class="fx-t-b">2016 块</text><text x="580" y="84" text-anchor="middle" class="fx-t">难度调整一次（约两周）</text><text x="580" y="106" text-anchor="middle" class="fx-t-sm">校准 · ②</text>
<rect x="10" y="135" width="220" height="100" rx="12" class="fx-hl"/><text x="120" y="175" text-anchor="middle" class="fx-t-b">210,000 块</text><text x="120" y="199" text-anchor="middle" class="fx-t">补贴减半一次（约四年）</text><text x="120" y="221" text-anchor="middle" class="fx-t-sm">发行 · ④</text>
<rect x="240" y="135" width="220" height="100" rx="12" class="fx-hl"/><text x="350" y="175" text-anchor="middle" class="fx-t-b">约 2100 万</text><text x="350" y="199" text-anchor="middle" class="fx-t">总量 20,999,999.9769 BTC</text><text x="350" y="221" text-anchor="middle" class="fx-t-sm">上限 · ④</text>
<rect x="470" y="135" width="220" height="100" rx="12" class="fx-teal"/><text x="580" y="175" text-anchor="middle" class="fx-t-b">4,000,000 WU</text><text x="580" y="199" text-anchor="middle" class="fx-t">每个区块的重量上限</text><text x="580" y="221" text-anchor="middle" class="fx-t-sm">容量 · ③</text>
</svg>
<figcaption>图 1 · 六个共识常数。它们互相咬合：10 分钟 × 2016 = 两周；10 分钟 × 210,000 ≈ 4 年；50 BTC × 210,000 × (1 + ½ + ¼ + …) ≈ 2100 万。</figcaption>
</figure>

- **$10^8$：**1 BTC = 100,000,000 聪。按课程的示意价 1 BTC = 100,000 美元，1 聪 = 0.001 美元（[[welcome]]）。
- **10 分钟：**不是规定每块 10 分钟，而是难度调整把**平均**间隔拉回 10 分钟；单个区块的间隔是随机的（[[block-timing]]）。
- **2016 块：**每 2016 块，按实际用时重新计算目标值，单次最多 ×4 或 ×¼（[[difficulty]]）。
- **210,000 块：**补贴每 210,000 块减半一次，2024 年 4 月 20 日第 4 次减半后是 3.125 BTC（[[supply]]）。
- **约 2100 万：**所有补贴加起来是 20,999,999.9769 BTC，略少于 2100 万，因为每次右移都舍掉了零头（[[contribute]]）。
- **4,000,000 WU：**区块重量上限；见证字节 1 WU，其他字节 4 WU（[[segwit]]）。

> [!THINK] 下面哪些数字，节点运营者自己改一下配置就能换，哪些改了就会分叉？最低转发费 0.1 聪/vB、区块重量上限 4,000,000 WU、粉尘门槛 294 聪、每 210,000 块减半。
> 先自己分一分类，再看答案。
> ---
> 最低转发费和粉尘门槛是**政策**：每个节点可以自己设，只影响它转发什么，不影响区块是否有效。重量上限和减半间隔是**共识**：改了它们，你的节点就会和其余网络对“哪些区块有效”产生分歧，也就是分叉（[[policy-vs-consensus]]、[[forks]]）。

### 怎样用这一页

下面每一张表都分成三列：数字或公式、它是什么意思、在哪一课学的。**共识常数**（带“永不改变”的那些）从 2009 年到今天没变过，将来要改也需要分叉；**政策默认值**会随 Bitcoin Core 版本变化；**实时数字**只是 2026 年 9 月的快照，读的时候看清日期。

## @mechanics
### ① 单位与换算

| 数字 / 公式 | 含义 | 课程 |
|---|---|---|
| $1\ \text{BTC} = 10^{8}\ \text{sat}$ | 最小单位“聪” | [[welcome]] |
| 1 BTC = 100,000 美元 | 课程示意价，**不是**行情 | [[welcome]] |
| $\text{USD} = \text{sats} \times P / 10^{8}$ | 聪换美元，$P$ 为每 BTC 价格 | [[send-receive]] |
| $\text{SF} = \text{存量} / \text{年产量}$ | 存量流量比，衡量“硬度” | [[money]] |
| $P_t = P_0 / (1 + \pi)^t$ | 通胀率 $\pi$ 下的购买力 | [[fiat]] |

$$
\text{USD} = \text{sats} \times \frac{P}{10^{8}}
$$

- $\text{sats}$：金额（聪）；$P$：每 BTC 的价格（这里用示意价 100,000 美元）。

> [!EXAMPLE] 一条换算链
> Alice 的相机：$100{,}000 \times 100{,}000 / 10^8 = 100$ 美元；手续费 1,045 聪约 1.05 美元。2024 年减半后的存量流量比：年产量 $3.125 \times 52{,}560 = 164{,}250$ BTC，存量约 2009 万，$\text{SF} \approx 122$；年通胀约 $164{,}250 / 20{,}090{,}000 \approx 0.8\%$。

### ② 钥匙、哈希与地址（① 所有权）

| 数字 / 公式 | 含义 | 课程 |
|---|---|---|
| $p = 2^{256} - 2^{32} - 977$ | secp256k1 的有限域大小 | [[elliptic-curves]] |
| $n \approx 1.158 \times 10^{77}$ | 曲线的阶；私钥在 $[1, n-1]$ | [[keys-addresses]] |
| $Q = d \cdot G$ | 公钥 = 私钥 × 生成点 | [[elliptic-curves]] |
| 33 / 65 / 32 字节 | 压缩公钥 / 未压缩公钥 / x-only 公钥 | [[schnorr]] |
| 约 70–72 字节 + 1 | ECDSA 签名的 DER 编码，外加 sighash 类型字节 | [[signatures]] |
| 64 字节 | Schnorr 签名（BIP340） | [[schnorr]] |
| $s = k^{-1}(z + r d) \bmod n$ | ECDSA 签名方程 | [[signatures]] |
| $sG = R + eP$ | Schnorr 验证方程 | [[schnorr]] |
| 32 / 20 字节 | SHA256d 输出 / HASH160 输出 | [[hashing]] |
| $P \approx 1 - e^{-k^2 / 2N}$ | 生日碰撞概率；SHA-256 碰撞约 $2^{128}$ 次 | [[hashing]] |
| $2^{-32}$ | Base58Check 漏检随机错误的概率 | [[address-types]] |
| 42 / 62 / 62 字符 | P2WPKH、P2WSH、P2TR 地址长度 | [[address-types]] |
| $\text{CS} = \text{ENT}/32$，词数 $= (\text{ENT} + \text{CS})/11$ | BIP39：12 词 = 128 + 4 位 | [[bip39]] |
| 2,048 词、2,048 轮 | 词表大小；PBKDF2-HMAC-SHA512 迭代次数 | [[bip39]] |
| $i' = i + 2^{31}$ | BIP32 硬化索引 | [[derivation-paths]] |
| $k_i = (I_L + k) \bmod n$ | 子私钥派生 | [[hd-wallets]] |

### ③ 交易与手续费（③ 规则）

| 数字 / 公式 | 含义 | 课程 |
|---|---|---|
| $w = 3 \times \text{base} + \text{total}$ | 交易重量（WU） | [[raw-transaction]] |
| $\text{vsize} = \lceil w / 4 \rceil$ | 虚拟字节 | [[fees]] |
| $\text{fee} = \sum \text{in} - \sum \text{out}$ | 手续费没有字段，是差额 | [[utxo]] |
| 68 / 57.5 / 148 vB | P2WPKH / P2TR / P2PKH 输入的典型大小 | [[fees]] |
| 31 / 43 / 34 vB | P2WPKH / P2TR 或 P2WSH / P2PKH 输出大小 | [[fees]] |
| 0.1 聪/vB | Core 默认最低转发费（自 29.1 起，政策） | [[mempool]] |
| 294 / 330 / 546 聪 | P2WPKH / P2TR / P2PKH 粉尘门槛（政策） | [[policy-vs-consensus]] |
| 400,000 WU | 单笔标准交易的重量上限（政策） | [[policy-vs-consensus]] |
| $r_{\text{pkg}} = \dfrac{f_p + f_c}{v_p + v_c}$ | CPFP 的包费率 | [[fees]] |
| < 500,000,000 | nLockTime 小于它按区块高度，否则按 Unix 时间 | [[timelocks]] |
| 512 秒、16 位 | 相对时间锁的时间单位与数值位宽，最长约 388 天 | [[timelocks]] |
| 100 块 | 币基输出的成熟期（共识） | [[coinbase]] |

$$
\text{fee} = r \times \left\lceil \frac{3 \times \text{base} + \text{total}}{4} \right\rceil
$$

- $r$：费率（聪/vB）；$\text{base}$：不含见证的字节数；$\text{total}$：完整字节数。

代入 Alice 的交易（[[capstone]]）：$5 \times \lceil (3 \times 154 + 371)/4 \rceil = 5 \times 209 = 1{,}045$ 聪。

### ④ 区块、挖矿与供应（② 顺序 · ④ 激励）

| 数字 / 公式 | 含义 | 课程 |
|---|---|---|
| 80 字节 | 区块头：版本 4 + 前块哈希 32 + 默克尔根 32 + 时间 4 + bits 4 + nonce 4 | [[block-header]] |
| $\HASH(\text{header}) \le T$ | 工作量证明的判据 | [[mining]] |
| $T_{\max} = \text{0xffff} \times 2^{208}$ | 难度 1 的目标值 | [[difficulty]] |
| $D = T_{\max} / T$ | 难度 | [[difficulty]] |
| $\mathbb{E}[\text{哈希次数}] \approx D \times 2^{32}$ | 挖一个块平均要算多少次 | [[difficulty]] |
| $D_{\text{new}} = D_{\text{old}} \times 14\ \text{天} / t$ | 每 2016 块校准，限 ×4 / ×¼ | [[difficulty]] |
| $\text{work} = 2^{256} / (T + 1)$ | 每块工作量，累加为 chainwork | [[consensus]] |
| $32 \lceil \log_2 n \rceil$ 字节 | 默克尔证明的大小 | [[merkle-trees]] |
| 币基输出 $\le$ 补贴 + 手续费 | 矿工能领的上限 | [[coinbase]] |
| $P(\text{赢下一块}) = h / H$ | 你的算力占全网的比例 | [[mining]] |
| 哈希价 $= (\text{补贴} + \bar f) \times 144 \times P / H$ | 每单位算力每天的收入 | [[mining-economics]] |

$$
\begin{gathered}
\text{subsidy}(h) = \left\lfloor \frac{50 \times 10^{8}}{2^{\lfloor h / 210000 \rfloor}} \right\rfloor\ \text{聪}, \\
S_{\max} = \sum_{i=0}^{32} 210{,}000 \times \left\lfloor \frac{50 \times 10^{8}}{2^{i}} \right\rfloor = 20{,}999{,}999.9769\ \text{BTC}
\end{gathered}
$$

- $h$：区块高度；$i$：第几个“时代”（每 210,000 块一个）；第 33 个时代起补贴右移成 0。

<figure>
<svg viewBox="0 0 680 210" role="img" aria-label="减半阶梯">
<line x1="60" y1="170" x2="660" y2="170" class="fx-axis"/><line x1="60" y1="20" x2="60" y2="170" class="fx-axis"/>
<rect x="62" y="30" width="96" height="140" class="fx-hl"/><rect x="160" y="100" width="96" height="70" class="fx-hl"/><rect x="258" y="135" width="96" height="35" class="fx-hl"/><rect x="356" y="152" width="96" height="18" class="fx-hl"/><rect x="454" y="161" width="96" height="9" class="fx-fill-orange"/><rect x="552" y="165" width="96" height="5" class="fx-blue fx-dash"/>
<text x="110" y="24" text-anchor="middle" class="fx-t-b">50</text><text x="208" y="94" text-anchor="middle" class="fx-t-b">25</text><text x="306" y="129" text-anchor="middle" class="fx-t-b">12.5</text><text x="404" y="146" text-anchor="middle" class="fx-t-b">6.25</text><text x="502" y="155" text-anchor="middle" class="fx-t-hl">3.125</text><text x="600" y="159" text-anchor="middle" class="fx-t-blue">1.5625</text>
<text x="110" y="188" text-anchor="middle" class="fx-t-sm">0 · 2009</text><text x="208" y="188" text-anchor="middle" class="fx-t-sm">210k · 2012</text><text x="306" y="188" text-anchor="middle" class="fx-t-sm">420k · 2016</text><text x="404" y="188" text-anchor="middle" class="fx-t-sm">630k · 2020</text><text x="502" y="188" text-anchor="middle" class="fx-t-sm">840k · 2024</text><text x="600" y="188" text-anchor="middle" class="fx-t-sm">1.05M · ~2028</text>
<text x="30" y="100" text-anchor="middle" class="fx-t-sm">BTC</text>
<text x="360" y="206" text-anchor="middle" class="fx-t-sm">起始高度 · 年份（橙色实心 = 截至 2026 年 9 月的当前时代）</text>
</svg>
<figcaption>图 2 · 每块补贴的阶梯。第 5 次减半在第 1,050,000 块，约 2028 年 4 月；每一级台阶的面积（补贴 × 210,000 块）都是上一级的一半。</figcaption>
</figure>

代入 2026 年 9 月的高度 968,645：$\lfloor 968645/210000 \rfloor = 4$，补贴 $5 \times 10^9 / 16 = 312{,}500{,}000$ 聪 = 3.125 BTC；已发行约 2009 万 BTC，约占上限的 95.7%。

### ⑤ 时间、概率与安全

| 数字 / 公式 | 含义 | 课程 |
|---|---|---|
| $P(\text{t 分钟内出块}) = 1 - e^{-t/10}$ | 出块等待时间服从指数分布 | [[block-timing]] |
| $P(k) = \dfrac{\lambda^k e^{-\lambda}}{k!}$，$\lambda = t/10$ | $t$ 分钟内出 $k$ 块的概率（泊松） | [[block-timing]] |
| $P(\text{孤块}) \approx 1 - e^{-\tau/600}$ | 传播延迟 $\tau$ 秒造成的孤块率 | [[block-timing]] |
| $q_z = (q/p)^z$ | 落后 $z$ 块时最终追上的概率 | [[whitepaper]] |
| $\alpha > \dfrac{1 - \gamma}{3 - 2\gamma}$ | 自私挖矿有利可图的门槛（γ = 0 时 1/3） | [[mining-attacks]] |
| 1,916 / 2,016；1,815 / 2,016 | BIP9 的 95% 门槛；Speedy Trial 的 90% 门槛 | [[forks]] |
| $3p^2(1-p) + p^3$ | 2-of-3 多签丢失两份以上备份的概率 | [[security]] |
| $\text{fee} = \text{base} + \text{ppm} \times \text{amt} / 10^{6}$ | 闪电网络每跳路由费 | [[lightning]] |
| $\mathbb{E}[\text{attack}] = P V - C$ | 攻击者的期望收益 | [[game-theory]] |

$$
P(q, z) = 1 - \sum_{k=0}^{z} \frac{\lambda^k e^{-\lambda}}{k!}\left(1 - \left(\frac{q}{p}\right)^{z-k}\right), \qquad \lambda = z\,\frac{q}{p}
$$

- $q$、$p = 1 - q$：攻击者与诚实矿工的算力占比；$z$：已等待的确认数（[[fifty-one]]）。

代入 $q = 10\%$：1 个确认 20.5%，3 个 1.3%，6 个 0.024%。下面的小计算器算“等 $z$ 个确认要多久”：

::demo[cheat-sheet-time]

### ⑥ 截至 2026 年 9 月的实时数字

> [!FACT] 截至 2026 年 9 月（取整，会过时）
> 这些数字来自 2026-09-26 前后的公开数据，只用来建立量级感。实时数据请看 mempool.space 等浏览器，或者问你自己的节点。

| 项目 | 数值 | 课程 |
|---|---|---|
| 区块高度 | 约 969,000（2026 年 9 月下旬） | [[ledger]] |
| 已发行 | 约 2009 万 BTC（约 95.7%） | [[supply]] |
| 当前补贴 / 下次减半 | 3.125 BTC / 第 1,050,000 块，约 2028 年 4 月 | [[supply]] |
| 全网算力 | 约 0.9 ZH/s（2025 年底曾短暂超过 1 ZH/s） | [[mining]] |
| 难度 | 约 130 T（区块 967,680 设为 132.76 T） | [[difficulty]] |
| 区块数据 | 约 770 GB，每月增长约 7 GB | [[node-types]] |
| UTXO 集 | 约 1.65 亿个输出 | [[utxo]] |
| 可达节点 | 约 25,000 个，约一半经由 Tor；Knots 约占六分之一 | [[p2p]]、[[governance]] |
| 手续费占矿工收入 | 不到 1%（约 0.7%），每块约 0.02 BTC | [[security-budget]] |
| 哈希价 | 约每 PH/s 每天 30–40 美元 | [[mining-economics]] |
| 最新矿机效率 | 约 10–13 J/TH | [[mining-economics]] |
| 矿池集中度 | 前 3 大矿池出块约 55–60%，Foundry 约 25% | [[mining-pools]] |
| 闪电网络公开容量 | 约 3,700–3,800 BTC（2026 年 8 月底） | [[lightning]] |
| 美国现货 ETF | 约 130 万 BTC，其中 IBIT 约 80 万 | [[bitcoin-world]] |
| Bitcoin Core | 最新版 31.1；32.0 处于候选阶段 | [[run-node]] |
| 最近一次软分叉 | Taproot，2021-11-14，区块 709,632 | [[taproot]] |
| 未激活的提案 | CTV、CSFS、OP_CAT、APO、BIP54、BIP360、BIP361、SHRINCS 等均未激活 | [[covenants]]、[[quantum-upgrades]] |

## @analogy
这一页像飞行员的**快速检查单**。

飞行员当然懂空气动力学，也背得出每个仪表的原理。可是真到了起飞前，他们不靠记忆，而是拿出一张卡片，一行一行对：襟翼角度、燃油量、应答机代码。卡片不解释为什么，它只保证在压力之下、在疲劳之中，关键的数字一个都不会记错。

这张速查表也是这样。算手续费时，你不需要重新推导隔离见证的重量公式，只要查到 $w = 3 \times \text{base} + \text{total}$；估计该等几个确认时，你不需要重读白皮书第 11 节，只要把 $q$ 和 $z$ 代进去。

比喻不完全贴切的地方在于：飞行检查单是给已经受过训练的人用的，它帮你**想起**，但不能替你**理解**。如果某一行的数字你看了只觉得陌生，那就说明该顺着链接回到那一课，而不是把它背下来。检查单上的每一行，背后都有一整课的故事。

## @misconceptions
- **“这些数字都是写死在协议里的。”** —— 只有共识常数（2016、210,000、4,000,000 WU、100 块成熟期等）不改就不会变；最低转发费、粉尘门槛等是政策默认值，随 Core 版本和每个节点的配置变化；算力、难度等是实时数字。
- **“10 分钟出一块是规定。”** —— 10 分钟是难度调整追求的平均值。单个间隔服从指数分布，一个小时不出块也会偶尔发生。
- **“总量正好是 2100 万枚。”** —— 所有补贴加起来是 20,999,999.9769 BTC；再扣掉创世区块无法花费的 50 BTC 和丢失的币，实际能流通的更少。
- **“1 BTC = 100,000 美元是课程给出的价格。”** —— 这只是为了算数方便的示意价，不是行情，也不是预测。本课程不提供投资建议。

## @takeaways
- 六个共识常数撑起整个系统：$10^8$ 聪、10 分钟、2016 块、210,000 块、约 2100 万、4,000,000 WU。
- 区分三类数字：共识常数（改了就分叉）、政策默认值（节点自己可调）、实时数字（看清日期）。
- 最常用的三条公式：$\text{fee} = r \times \lceil w/4 \rceil$、$\mathbb{E}[\text{哈希次数}] \approx D \times 2^{32}$、白皮书的 $P(q, z)$。
- 每一行都链接回原来那一课：查数字靠这一页，理解数字要回到那一课。

## @quiz
1. 下面哪一个改了之后，你的节点会和网络分叉？
   - [ ] 把最低转发费从 0.1 聪/vB 调到 1 聪/vB
   - [ ] 把粉尘门槛调高
   - [x] 把区块重量上限改成 8,000,000 WU
   - [ ] 把交易池大小从 300 MB 改成 1 GB
   > 重量上限是共识规则：你的节点会接受别人拒绝的大区块，从而走上另一条链。其余三项都是政策或本地设置，只影响你的节点转发和保存什么。
2. 一笔交易的基础部分 200 字节、总共 400 字节，费率 10 聪/vB。手续费是多少？
   - [ ] 4,000 聪
   - [x] 2,500 聪
   - [ ] 2,000 聪
   - [ ] 1,000 聪
   > $w = 3 \times 200 + 400 = 1{,}000$ WU，$\text{vsize} = 250$ vB，手续费 $= 10 \times 250 = 2{,}500$ 聪。按总字节算会得出 4,000，那就忽略了见证折扣。
3. 在高度 1,100,000 的区块，补贴是多少？
   - [ ] 3.125 BTC
   - [x] 1.5625 BTC
   - [ ] 0.78125 BTC
   - [ ] 取决于当时的难度
   > $\lfloor 1{,}100{,}000 / 210{,}000 \rfloor = 5$，$50 / 2^5 = 1.5625$ BTC。补贴只取决于高度，与难度无关。
4. 难度约为 $1.33 \times 10^{14}$，挖一个块平均需要多少次哈希？
   - [ ] 约 $1.33 \times 10^{14}$ 次
   - [ ] 约 $2^{256}$ 次
   - [x] 约 $5.7 \times 10^{23}$ 次
   - [ ] 约 600 次
   > $\mathbb{E} \approx D \times 2^{32} = 1.33 \times 10^{14} \times 4.29 \times 10^{9} \approx 5.7 \times 10^{23}$。只写 $D$ 就漏掉了难度 1 本身就需要约 $2^{32}$ 次这一点。

## @further
- [比特币白皮书](https://bitcoin.org/bitcoin.pdf) —— 第 11 节的计算和表格，是速查表里概率公式的源头。
- [Bitcoin Wiki：Protocol rules](https://en.bitcoin.it/wiki/Protocol_rules) —— 共识规则的社区汇总（以源码为准）。
- [learnmeabitcoin 技术参考](https://learnmeabitcoin.com/technical/) —— 几乎每个常数和字段都有图解。
- [mempool.space](https://mempool.space/) —— 实时的区块高度、费率、难度调整和矿池数据。
- [Bitcoin Core 源码](https://github.com/bitcoin/bitcoin) —— `src/consensus/consensus.h` 和 `src/kernel/chainparams.cpp` 是其中许多常数的原始出处。
