---
id: privacy-tools
prereqs: privacy, elliptic-curves, taproot
demo: privacy-tools
---

# 隐私工具：CoinJoin、PayJoin 与静默支付

## @hook
好习惯只能少送线索。要主动打破 Eve 的启发式，有三件专门的工具：CoinJoin 让很多人合开一笔交易，PayJoin 让收款人也放进一个输入，静默支付让 Bob 只公布一个地址、却永远不在同一个输出上收两次钱。它们都不需要改共识规则，用的全是你已经学过的数学。

## @bridge
[[privacy]] 里，Eve 靠共同输入和找零检测，以九成以上的把握认出了 Alice 的找零。这一课看三件反制工具各自打破哪一条启发式、要付出什么代价，以及 2024–2026 年它们在法律和软件上的处境。它继续打磨第 ① 把钥匙“所有权”：静默支付直接用 [[elliptic-curves]] 里的点乘做密钥交换，输出是 [[taproot]] 的普通单签输出；它也牵涉第 ③ 把钥匙“规则”：这些工具全部建在现有规则之上，没有一条需要软分叉。

## @intuition
### 三件工具，各打一条启发式

| 工具 | 打破哪条启发式 | 代价 | 截至 2026 年 9 月 |
|---|---|---|---|
| CoinJoin | 输入和输出的对应关系 | 需要凑人、协调；事后操作不当会前功尽弃 | 多个协调者已关停，个人软件仍在 |
| PayJoin | 共同输入所有权 | 收款方钱包要支持，双方要交互 | BIP77 已并入，远未成为默认 |
| 静默支付 | 地址复用 | 收款方扫描链上数据的计算量大 | 多款钱包支持；Bitcoin Core 尚无发布版支持 |

### CoinJoin：大家一起上车

五个人各拿一枚大小不同的币，一起签一笔交易。交易输出五个**金额完全相同**的新币，比如每个 100,000 聪，再加上各自的找零。Eve 看这笔交易，知道每个等额输出属于五个人中的某一个，却分不清是谁的。

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="CoinJoin 的结构">
<text x="110" y="22" text-anchor="middle" class="fx-t-b">输入（每人一枚）</text>
<text x="570" y="22" text-anchor="middle" class="fx-t-b">输出</text>
<rect x="30" y="34" width="160" height="30" rx="6" class="fx-hl"/><text x="110" y="54" text-anchor="middle" class="fx-t">Alice · 130,000</text>
<rect x="30" y="72" width="160" height="30" rx="6" class="fx-box"/><text x="110" y="92" text-anchor="middle" class="fx-t">Carol · 250,000</text>
<rect x="30" y="110" width="160" height="30" rx="6" class="fx-box"/><text x="110" y="130" text-anchor="middle" class="fx-t">Dave · 110,000</text>
<rect x="30" y="148" width="160" height="30" rx="6" class="fx-box"/><text x="110" y="168" text-anchor="middle" class="fx-t">？ · 400,000</text>
<rect x="260" y="60" width="140" height="92" rx="10" class="fx-box2"/><text x="330" y="100" text-anchor="middle" class="fx-t-b">一笔交易</text><text x="330" y="120" text-anchor="middle" class="fx-t-sm">每人只签自己的输入</text>
<line x1="190" y1="49" x2="258" y2="86" class="fx-line"/><line x1="190" y1="87" x2="258" y2="98" class="fx-line"/><line x1="190" y1="125" x2="258" y2="114" class="fx-line"/><line x1="190" y1="163" x2="258" y2="128" class="fx-line"/>
<rect x="480" y="34" width="180" height="26" rx="6" class="fx-ok"/><text x="570" y="52" text-anchor="middle" class="fx-t">100,000</text>
<rect x="480" y="64" width="180" height="26" rx="6" class="fx-ok"/><text x="570" y="82" text-anchor="middle" class="fx-t">100,000</text>
<rect x="480" y="94" width="180" height="26" rx="6" class="fx-ok"/><text x="570" y="112" text-anchor="middle" class="fx-t">100,000</text>
<rect x="480" y="124" width="180" height="26" rx="6" class="fx-ok"/><text x="570" y="142" text-anchor="middle" class="fx-t">100,000</text>
<rect x="480" y="160" width="180" height="46" rx="6" class="fx-bad"/><text x="570" y="178" text-anchor="middle" class="fx-t">4 个找零（金额各不相同）</text><text x="570" y="196" text-anchor="middle" class="fx-t-sm">可能被算回各自的输入</text>
<line x1="400" y1="90" x2="478" y2="47" class="fx-line-ok"/><line x1="400" y1="98" x2="478" y2="77" class="fx-line-ok"/><line x1="400" y1="106" x2="478" y2="107" class="fx-line-ok"/><line x1="400" y1="114" x2="478" y2="137" class="fx-line-ok"/><line x1="400" y1="130" x2="478" y2="180" class="fx-line-bad fx-dash"/>
<text x="340" y="222" text-anchor="middle" class="fx-t-sm">绿色等额输出：Eve 分不清哪个是谁的　红色找零：金额不同，要单独小心处理</text>
</svg>
<figcaption>图 1 · CoinJoin 的价值全在等额输出上。每个人只在“自己的输出确实在里面”时才签名，所以没有人能卷走别人的币，协调者也不例外。</figcaption>
</figure>

这里有两个要点。第一，**没有托管**：每个参与者只签自己的那个输入，签名承诺了整笔交易的全部输出（[[sighash]] 里的 SIGHASH_ALL），如果自己的输出被改掉，签名就作废。第二，**匿名集**决定效果：能和你混在一起、又没被识破的人越多，Eve 越难猜。下面的小实验会告诉你，名义上的“20 人混币”，真正起作用的往往没有那么多。

::demo[privacy-tools-coinjoin]

### PayJoin：让收款人也出一枚币

共同输入启发式有个隐含前提：付款时只有付款人出钱。PayJoin 故意打破它。Alice 付款时，Bob 的钱包也往同一笔交易里放一枚自己的币，再把它加到自己的收款输出上。链上看起来仍然是一笔普通的多输入付款，Eve 照常套用启发式，于是得出一个**看起来很合理、但完全错误**的结论。

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="普通付款与 PayJoin 的对比">
<text x="170" y="20" text-anchor="middle" class="fx-t-b">普通付款</text>
<text x="510" y="20" text-anchor="middle" class="fx-t-b">PayJoin</text>
<rect x="20" y="34" width="120" height="30" rx="6" class="fx-hl"/><text x="80" y="54" text-anchor="middle" class="fx-t">A · 80,000</text>
<rect x="20" y="72" width="120" height="30" rx="6" class="fx-hl"/><text x="80" y="92" text-anchor="middle" class="fx-t">A · 45,000</text>
<rect x="200" y="34" width="130" height="30" rx="6" class="fx-blue"/><text x="265" y="54" text-anchor="middle" class="fx-t">Bob · 100,000</text>
<rect x="200" y="72" width="130" height="30" rx="6" class="fx-hl"/><text x="265" y="92" text-anchor="middle" class="fx-t">A · 23,955</text>
<line x1="140" y1="49" x2="198" y2="49" class="fx-line"/><line x1="140" y1="87" x2="198" y2="87" class="fx-line"/>
<rect x="360" y="34" width="120" height="30" rx="6" class="fx-hl"/><text x="420" y="54" text-anchor="middle" class="fx-t">A · 80,000</text>
<rect x="360" y="72" width="120" height="30" rx="6" class="fx-hl"/><text x="420" y="92" text-anchor="middle" class="fx-t">A · 45,000</text>
<rect x="360" y="110" width="120" height="30" rx="6" class="fx-blue"/><text x="420" y="130" text-anchor="middle" class="fx-t">Bob · 50,000</text>
<rect x="540" y="34" width="130" height="30" rx="6" class="fx-blue"/><text x="605" y="54" text-anchor="middle" class="fx-t">Bob · 150,000</text>
<rect x="540" y="72" width="130" height="30" rx="6" class="fx-hl"/><text x="605" y="92" text-anchor="middle" class="fx-t">A · 23,615</text>
<line x1="480" y1="49" x2="538" y2="49" class="fx-line"/><line x1="480" y1="87" x2="538" y2="87" class="fx-line"/><line x1="480" y1="125" x2="538" y2="56" class="fx-line-blue"/>
<rect x="20" y="160" width="310" height="70" rx="8" class="fx-box2"/><text x="175" y="185" text-anchor="middle" class="fx-t">Eve：输入都是 Alice 的，付了 100,000</text><text x="175" y="210" text-anchor="middle" class="fx-t-ok">结论正确</text>
<rect x="360" y="160" width="310" height="70" rx="8" class="fx-box2"/><text x="515" y="185" text-anchor="middle" class="fx-t">Eve：Alice 有 175,000，付了 150,000</text><text x="515" y="210" text-anchor="middle" class="fx-t-bad">两处都错</text>
</svg>
<figcaption>图 2 · PayJoin 让 Bob 的 50,000 聪也进了这笔交易。橙色是 Alice 的币，蓝色是 Bob 的。Eve 照常套用共同输入启发式，就把 Bob 的币算成 Alice 的，还把付款金额看错了 50,000 聪。</figcaption>
</figure>

PayJoin 的妙处在于它**不显眼**。CoinJoin 有一眼能认出来的等额输出，PayJoin 看起来和普通付款没有区别。只要有一部分付款是 PayJoin，Eve 就再也不能把共同输入启发式当成铁律，连从没用过 PayJoin 的人也跟着受益。

### 静默支付：一个静态地址，永远收到新输出

Bob 开了一个网店，想在页面上挂一个收款地址。如果挂一个普通地址，所有顾客的付款都会打到同一个地址上，谁都能数出 Bob 收了多少钱，这就是 [[privacy]] 里说的地址复用。每次生成新地址又得有一台在线服务器。

**静默支付**（silent payments，BIP352）让 Bob 只发布一个以 `sp1` 开头的静态地址。每个付款人用**自己输入的私钥**和 Bob 地址里的公钥，算出一个只有 Bob 能认出来的一次性 Taproot 输出。链上不会出现 Bob 发布的那个地址，每笔付款落在一个互不相干的 `bc1p…` 上。Bob 扫描新区块，用自己的扫描私钥逐笔检查“这笔是不是给我的”。

<figure>
<svg viewBox="0 0 680 240" role="img" aria-label="静默支付的流程">
<defs><marker id="privacy-tools-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="240" y="14" width="200" height="50" rx="10" class="fx-blue"/><text x="340" y="36" text-anchor="middle" class="fx-t-b">Bob 公布 sp1…</text><text x="340" y="54" text-anchor="middle" class="fx-t-sm">内含 B_scan 和 B_spend</text>
<rect x="20" y="96" width="200" height="60" rx="10" class="fx-hl"/><text x="120" y="118" text-anchor="middle" class="fx-t-b">Alice（付款人）</text><text x="120" y="138" text-anchor="middle" class="fx-t-sm">a·B_scan → 一次性 P</text>
<rect x="240" y="170" width="200" height="54" rx="10" class="fx-box2"/><text x="340" y="192" text-anchor="middle" class="fx-t-b">链上：一个 bc1p 输出</text><text x="340" y="210" text-anchor="middle" class="fx-t-sm">和普通 Taproot 输出无异</text>
<rect x="460" y="96" width="200" height="60" rx="10" class="fx-ok"/><text x="560" y="118" text-anchor="middle" class="fx-t-b">Bob（扫描）</text><text x="560" y="138" text-anchor="middle" class="fx-t-sm">b_scan·A → 同一个 P</text>
<path d="M240,48 C170,52 130,70 124,94" class="fx-line" marker-end="url(#privacy-tools-ah1)"/>
<path d="M124,158 C130,190 180,198 238,198" class="fx-line-hl" marker-end="url(#privacy-tools-ah1)"/>
<path d="M442,198 C500,198 552,190 556,158" class="fx-line-ok" marker-end="url(#privacy-tools-ah1)"/>
<text x="120" y="80" text-anchor="middle" class="fx-t-sm">读取地址</text>
<text x="170" y="222" text-anchor="middle" class="fx-t-sm">广播</text>
<text x="545" y="222" text-anchor="middle" class="fx-t-sm">扫描每个新区块</text>
</svg>
<figcaption>图 3 · 付款人和收款人各用一把自己的私钥、一把对方的公钥，算出同一个共享秘密。发布出来的地址本身从不上链。</figcaption>
</figure>

> [!THINK] Alice 平时找 Bob 要一个新地址就好，静默支付解决的是什么问题？
> 想一想哪些场合“要一个新地址”做不到。
> ---
> 当双方能实时沟通时，每次要一个新地址确实最简单，大多数钱包也正是这么做的。静默支付针对的是**非交互**场合：挂在网页上的捐款地址、印在名片上的收款码、给很多人发同一个地址的创作者。这些场合里付款人没法先问一句，收款人又不想让所有付款都挤在一个地址上。

## @mechanics
### ① 椭圆曲线 Diffie–Hellman：双方各算出同一个秘密

静默支付的核心是一个 1976 年就有的想法，在 [[elliptic-curves]] 的群里实现。Alice 有私钥 $a$ 和公钥 $A = aG$，Bob 有私钥 $b$ 和公钥 $B = bG$。

$$
a \cdot B = a \cdot (b \cdot G) = b \cdot (a \cdot G) = b \cdot A
$$

- $G$：secp256k1 的生成点；
- $a, b$：两人各自的私钥（256 位整数），只有自己知道；
- $A, B$：公钥，可以公开；
- 等式两边是同一个曲线上的点，叫作**共享秘密**。标量乘法满足交换律，所以两人不用见面、不用传任何秘密，就能各自算出它。

用小数字走一遍：取 $a = 7$、$b = 11$。Alice 拿到 Bob 的公钥 $B = 11G$，算 $7 \cdot 11G = 77G$；Bob 拿到 Alice 的公钥 $A = 7G$，算 $11 \cdot 7G = 77G$。两人得到同一个点 $77G$。Eve 手里只有 $7G$ 和 $11G$，要得到 $77G$ 就得先从 $7G$ 求出 7。真实私钥是 256 位的数，已知最好的办法也要约 $2^{128}$ 步，这就是椭圆曲线离散对数难题。

### ② 静默支付一步一步（BIP352）

Bob 的静默支付地址里装着两个公钥：**扫描公钥** $B_{\text{scan}} = b_{\text{scan}} G$ 和**花费公钥** $B_{\text{spend}} = b_{\text{spend}} G$。付款人把自己各输入的私钥加起来得到 $a$（对应的公钥和是 $A$，交易上链后人人可见），然后计算第 $k$ 个给 Bob 的输出。先看去掉细节的简化版：

$$
P_k = B_{\text{spend}} + \Hash\big(a \cdot B_{\text{scan}} \,\|\, k\big) \cdot G
$$

- $a \cdot B_{\text{scan}}$：付款人这一侧的共享秘密；
- $k$：同一笔交易里付给 Bob 的第几个输出（0、1、2……），让多个输出各不相同；
- $\Hash(\cdot)$：把秘密和序号哈希成一个标量 $t_k$，BIP352 用带标签的 SHA-256；
- $P_k$：这个输出的 Taproot 公钥，写进一个 `bc1p…` 输出。

Bob 这一侧没有 $a$，但有 $b_{\text{scan}}$，而 $A$ 就在链上。Bob 算出同一个秘密 $b_{\text{scan}} \cdot A$，得到同样的 $t_k$ 和 $P_k$；只要链上某个输出的公钥等于 $P_k$，就是给 Bob 的。花这个输出用的私钥是：

$$
d_k = b_{\text{spend}} + t_k \pmod n, \qquad d_k \cdot G = B_{\text{spend}} + t_k G = P_k
$$

- $n$：曲线群的阶；
- $d_k$：只有同时知道 $b_{\text{spend}}$ 和 $t_k$ 的人才算得出来，也就是只有 Bob。

真实的 BIP352 还多一个 **input_hash**：$\text{input\_hash} = \Hash_{\text{BIP0352/Inputs}}(\text{outpoint}_L \,\|\, A)$，其中 $\text{outpoint}_L$ 是这笔交易里字典序最小的那个输入引用。共享秘密变成 $\text{input\_hash} \cdot a \cdot B_{\text{scan}}$。每个 UTXO 只能花一次，所以即使同一个人用同一把钥匙再付一次，输出也不会重复。

> [!EXAMPLE] 如果 Alice 用那两枚币付给 Bob 的静默支付地址
> 本课的演示从课程公开的教学助记词里派生出 Bob 的扫描和花费密钥（路径 m/352'/0'/0'/1'/0 和 m/352'/0'/0'/0'/0），Bob 的地址是 116 个字符的 `sp1qq2yd93m4…fs2pjqcku5j50xd`。Alice 用那笔真实交易的两个输入：$a$ 是两个私钥之和，$A$ 的压缩编码以 `03c71ead…` 开头。算出的输出是
> `bc1p83wmwa34js6xn24ptpkuumhf067h86cnrgy7x5a07zar07f44jwshnu9y4`。
> Bob 用 $b_{\text{scan}} \cdot A$ 独立算出同一个地址，并验证 $d_0 G = P_0$。这是按 BIP352 核心步骤写的教学实现，没有用官方测试向量核对过，省略了标签、输入资格规则和 Taproot 输入的取负。

为什么要两把密钥？扫描需要在线、需要大量计算，花费却只需偶尔一次。Bob 可以把 $b_{\text{scan}}$ 放在联网的设备上，甚至交给一台扫描服务器：它能认出哪些付款是给 Bob 的，**却花不了**，因为花费还需要冷存储里的 $b_{\text{spend}}$。代价是这台服务器会知道 Bob 收了哪些钱。

**扫描的成本**是静默支付最大的工程难题。Bob 必须对每一笔**可能**给 Bob 的交易做一次椭圆曲线乘法。在本课的 JavaScript 引擎里一次约 2 毫秒；一个区块有几千笔候选交易，就要几秒钟；优化过的 C 库（libsecp256k1）快得多。轻钱包的常见做法是从索引服务器下载每笔交易预先算好的“调整数据” $\text{input\_hash} \cdot A$（每笔 33 字节），自己在本地完成剩下的一次乘法和比较。

> [!DEEP] 标签、找零与 Taproot 的细节
> 同一个 Bob 可能想分辨“这笔来自网店，那笔来自捐款页”。BIP352 的**标签**把 $B_{\text{spend}}$ 换成 $B_{\text{spend}} + \Hash(b_{\text{scan}} \,\|\, m) G$，扫描时多做一次加法就能认出第 $m$ 个标签，标签 $m = 0$ 留给找零。输入必须是 P2TR、P2WPKH、P2SH-P2WPKH 或 P2PKH 这类能读出公钥的类型；Taproot 输入的公钥只有 x 坐标，如果它对应的 y 是奇数，付款人要先把私钥取负。输出本身是 Taproot 的 key-path 输出，所以它和普通单签输出完全一样，也和所有 key-path 输出一样把公钥摆在链上，这对 [[quantum]] 讨论有影响。

### ③ CoinJoin 的匿名集：名义上的人数和真正的人数

一轮 CoinJoin 有 $N$ 个等额输出，名义匿名集就是 $N$。但 Eve 能从名单上划掉一些人：

$$
|S| = N - s - c, \qquad H = \log_2 |S|
$$

- $N$：等额输出的个数（参与人数）；
- $s$：Eve 自己暗中参与的输入个数（**女巫攻击**），Eve 当然知道自己的输出是哪个；
- $c$：事后被识破的粗心参与者，比如把混出来的币和找零一起花掉的人；
- $|S|$：Alice 的输出真正混在其中的候选人数；$H$：Eve 还剩多少比特的不确定性。

算一轮 20 人的混币：$N = 20$，Eve 暗中放进 3 个输入（$s = 3$），另外 3 个人事后把混币和找零合在一起花了（$c = 3$）。Alice 的匿名集是 $20 - 3 - 3 = 14$，$H = \log_2 14 \approx 3.81$ 比特，而不是名义上的 $\log_2 20 \approx 4.32$ 比特。如果 Alice 自己也粗心，$|S|$ 直接变成 1。

所以混币之后的纪律比混币本身更重要：**不要把混出来的等额币和找零合在一起花，也不要把几个混币一起花**；找零（金额各不相同，可以被算术连回输入）要当作没混过的币单独对待。多轮重复混合（remix）能让不同轮次的匿名集叠加，但前提是每一轮都没被识破。

协调方式有两大类。一类有**协调者**：一台服务器收集输入和输出、拼出交易，再由各方签名。好的设计用密码学凭证（比如盲签名）让协调者也无法把输入和输出对上，但协调者仍能看到网络元数据，也能拒绝某些用户。另一类是 **JoinMarket** 式的市场：没有中央协调者，“做市方”挂出自己的币等人来混并收取小额费用，“接单方”付费发起一轮混币。

### ④ PayJoin：BIP78 与异步的 BIP77

PayJoin 的流程建立在 PSBT 之上（[[psbt]]）：

1. Alice 的钱包构造一笔普通付款并签好名（“原始交易”），但先不广播，而是发给 Bob 的钱包；
2. Bob 的钱包加入自己的一个输入，把自己的收款输出加大同样的金额，发回给 Alice；
3. Alice 检查：付给 Bob 的净额没变、自己多付的手续费在事先允许的范围内，然后签名广播；
4. 如果 Bob 没回应，Bob 可以直接广播那笔原始交易，Alice 的付款照常完成。

> [!ALICE] 这笔相机钱如果用 PayJoin 付
> Bob 放进一枚 50,000 聪的币。多出一个 P2WPKH 输入，交易变大 68 vB，按 5 聪/vB 多出 340 聪手续费，这里由 Alice 承担，Alice 的找零从 23,955 变成 23,615。链上的结果：输入 $80{,}000 + 45{,}000 + 50{,}000 = 175{,}000$，输出 $150{,}000 + 23{,}615$，手续费 $1{,}385$ 聪（仍然是 5 聪/vB × 277 vB）。

Bob 真正收到的钱，要用 Bob 自己的输入去抵：

$$
v_{\text{付款}} = v_{\text{Bob, 出}} - v_{\text{Bob, 入}} = 150{,}000 - 50{,}000 = 100{,}000\ \text{聪}
$$

- $v_{\text{Bob, 出}}$：交易里付给 Bob 的输出；
- $v_{\text{Bob, 入}}$：Bob 自己放进来的输入；
- 只有 Alice 和 Bob 知道哪个输入是 Bob 的，Eve 看不出来。

Eve 的故事是“Alice 拥有 175,000 聪，付了 150,000 聪”：所有权和金额都错了。顺带一个好处：Bob 每收一次款就把一枚旧币并进新输出，省掉了日后单独合并的手续费。

BIP78 要求收款方运行一个在线服务器（比如 BTCPay Server 商户）。**BIP77（异步 PayJoin，常被称为 v2）**改用一个只转发加密消息的“目录”服务器，通过 Oblivious HTTP 传递，双方不必同时在线，普通手机钱包之间也能用。

### ⑤ 其他层面：选币、闪电网络与网络层

专门的工具之外，还有几层同样重要：

- **选币和标签。**钱包里的每个 UTXO 都该有备注（“交易所提币”“朋友还钱”）。BIP329 定义了标签的导出格式，换钱包时标签不会丢。选币功能让你决定哪几枚币一起花，这是所有隐私工具的前提。
- **闪电网络。**付款在通道里转手，不上链；路由使用洋葱加密，中间节点只知道上一跳和下一跳（[[lightning]]）。付款方的隐私较好，收款方较弱：普通发票会暴露收款节点；BOLT12 offers 支持盲化路径来遮住收款节点。开通道和关通道仍然是链上交易。
- **网络层。**通过 Tor/I2P 广播交易，BIP324 加密节点间的流量（[[p2p]]）。

### ⑥ 现状与法律环境（截至 2026 年 9 月）

> [!FACT] 截至 2026 年 9 月
> **静默支付：**没有任何已发布的 Bitcoin Core 版本支持收发。实现协议基础部分和测试向量的 PR #35301 约在 2026-09-23 合并进 master 分支，但不含钱包功能；收款和付款的 PR 仍未合并，也不在 32.0 里。libsecp256k1 0.8.0 带有静默支付模块。钱包方面：Cake Wallet 自 2024 年 5 月支持完整收发；BitBox02、Wasabi 支持发送；Sparrow 2.3.0 支持发送，2.5.0 起支持接收。`sp()` 描述符（BIP392）还是草案。
> **PayJoin：**BIP77 于 2025 年 6 月并入 BIP 仓库；Payjoin Dev Kit 1.0 约在 2026 年 8 月发布；Bull Bitcoin 和 Cake Wallet 支持 BIP77。它仍然不是生态里的默认付款方式。

CoinJoin 的格局在 2024 年剧烈变化。**2024 年 4 月**，美国当局逮捕了 Samourai Wallet 的两位创始人并查封了服务，其 Whirlpool 混币随之消失。**2025 年 7 月**，两人承认共谋经营无牌货币转移业务；**2025 年 11 月**，法官分别判处 Keonne Rodriguez 5 年、William Hill 4 年监禁。Wasabi 背后的 zkSNACKs 在 **2024-06-01** 关闭了默认协调者，Wasabi 钱包仍在更新，用户需要自己选择第三方协调者。JoinMarket 的原始代码库在 **2026-04-27** 被归档，标注为不再建议使用；活动转向社区分支 JoinMarket-NG 和 Jam 界面（分支的具体情况尚待核实）。

> [!WARN] 怎样理解这些案子
> Samourai 案的罪名针对的是**经营**一项混币服务的公司和个人，法院判的是认罪协议，不是“所有 CoinJoin 都违法”的判例；个人使用 CoinJoin 不是这个案子的指控内容。但法律因国家而异，交易所也可能对混过的币额外审查甚至拒收。使用任何隐私工具前，先弄清你所在地的规定，保留资金来源的记录，依法报税。本课不构成法律建议。

## @analogy
三件工具像三种躲开跟踪者的办法。

**CoinJoin** 像一群人约好同一时间走进一家商场，每人进门时都换上一件一模一样的灰色外套，再从不同的门出去。跟踪者知道你是出来的某个穿灰外套的人，却分不清是哪一个。人越多越好；如果有几个人一出门就脱下外套露出原来的衣服（粗心地合并找零），或者人群里混进了跟踪者的同伙（女巫），真正能帮你打掩护的人就少了。

**PayJoin** 像你和店主一起把各自的钱放进同一个信封寄给银行。跟踪者看到信封，以为里面全是你的钱，也把你付了多少算错了。它的厉害之处在于这个信封和普通信封一模一样，于是跟踪者对“一个信封只装一个人的钱”这条规律再也没法放心。

**静默支付**像一个只接受“暗号信箱”的收件人。收件人在门口公开贴出一把挂锁的样式，每个寄信人用自己的钥匙和这把锁的样式，现场配出一个全新的信箱；街上每天冒出很多新信箱，只有收件人拿着自己的钥匙挨个试，才知道哪些是给自己的。

这些比喻都有不准的地方：比特币的“商场”“信封”和“信箱”都永久公开，跟踪者可以在几年后拿着更好的方法回头重看，所以今天的一次疏忽，日后仍可能被翻出来。

## @misconceptions
- **“CoinJoin 就是把币交给混币服务。”** —— 设计良好的 CoinJoin 不托管：每个人只签自己的输入，签名覆盖全部输出，协调者拿不走任何人的币。
- **“混过一次币就永远安全了。”** —— 混币之后把等额币和找零合在一起花，或者把几个混币一起花，匿名集立刻缩回 1。事后的纪律和混币本身同样重要。
- **“PayJoin 很容易被识别出来。”** —— 它的设计目标正是看起来像普通付款。它的价值恰恰在于不显眼：它让共同输入启发式对所有交易都变得不可靠。
- **“静默支付隐藏了金额和付款人。”** —— 它只保证收款人的每个输出互不关联。金额、付款人的输入和找零照样在链上，Eve 的其他启发式对付款人一侧依然有效。
- **“Samourai 案之后，个人使用 CoinJoin 在哪里都违法。”** —— 该案是经营者认罪，不是针对个人用户的判例。法律因地而异，要以当地规定为准，并做好记录。

## @takeaways
- CoinJoin 打破输入和输出的对应关系，效果由真正的匿名集 $|S| = N - s - c$ 决定，事后绝不能把混币和找零合并。
- PayJoin 让收款人也出一个输入，使共同输入启发式得出错误结论；它和普通付款外观一样，所以能保护所有人。
- 静默支付用 ECDH（$aB = bA$）让一个静态 `sp1` 地址每次都收到全新的 Taproot 输出；代价是收款方要扫描，截至 2026 年 9 月 Bitcoin Core 尚无发布版支持。
- 这些工具都建在现有规则上，不需要软分叉；选币、标签、Tor 和闪电网络是它们的地基。
- 2024–2026 年，多个混币协调者被关停或起诉，法律因地而异：依法使用、保留记录。

## @quiz
1. PayJoin 主要让 Eve 的哪一条推理失效？
   - [ ] 找零一定是金额最小的输出
   - [x] 一笔交易的所有输入都属于同一个人
   - [ ] 地址复用会把收款连在一起
   - [ ] 第一个广播交易的节点就是发起者
   > PayJoin 让收款人也出一个输入，于是“所有输入同属付款人”不再成立。它在外观上和普通付款一样，Eve 无从知道哪些交易该排除。
2. Bob 把 $b_{\text{scan}}$ 交给一台扫描服务器，自己把 $b_{\text{spend}}$ 留在硬件钱包里。这台服务器能做什么？
   - [ ] 认出给 Bob 的付款，也能把它们花掉
   - [x] 认出给 Bob 的付款，但花不掉
   - [ ] 什么也做不了，因为扫描还需要 $b_{\text{spend}}$
   - [ ] 能伪造付给 Bob 的交易
   > 扫描只需要 $b_{\text{scan}} \cdot A$ 这个共享秘密；花费需要私钥 $d_k = b_{\text{spend}} + t_k$。所以服务器会知道 Bob 收了哪些钱（隐私代价），但动不了钱。
3. 一轮 CoinJoin 有 30 个等额输出。Eve 暗中控制其中 5 个输入，另有 10 个参与者事后把混币和找零合在一起花了。Alice 小心谨慎，Alice 的匿名集大约是多少？
   - [ ] 30
   - [ ] 25
   - [x] 15
   - [ ] 1
   > $|S| = 30 - 5 - 10 = 15$，约 $\log_2 15 \approx 3.9$ 比特。Eve 知道自己的输出，也能划掉被识破的粗心者，剩下的才是真正的掩护。
4. Alice 刚完成一轮 CoinJoin，拿到一枚 100,000 聪的等额币和一枚 30,000 聪的找零。Alice 要付 120,000 聪，最糟糕的做法是哪一个？
   - [ ] 只用等额币付一部分，余下的换个时间另付
   - [ ] 先让等额币再参加一轮混币
   - [x] 把等额币和找零放进同一笔交易一起花
   - [ ] 用另一枚与混币无关、已经公开属于 Alice 的币来付
   > 合并等额币和找零，共同输入启发式立刻把混币连回 Alice 的找零，找零又能用算术连回 Alice 的原始输入，这一轮混币等于白做。
5. 同一个付款人连续两次付款给 Bob 的同一个静默支付地址，链上的两个输出为什么不一样？
   - [ ] 因为 Bob 每次都会换一个新的 sp1 地址
   - [ ] 因为矿工会给输出加随机数
   - [x] 因为共享秘密里包含 input_hash，它依赖这笔交易实际花掉的输入，而 UTXO 只能花一次
   - [ ] 因为签名算法每次用不同的随机数
   > input_hash 由最小的输入引用和 $A$ 算出，每笔交易的输入不同，共享秘密就不同，$t_k$ 和 $P_k$ 也就不同。同一笔交易里的多个输出再靠序号 $k$ 区分。

## @further
- [BIP352：Silent Payments](https://github.com/bitcoin/bips/blob/master/bip-0352.mediawiki) —— 规范原文，包括标签、输入资格和扫描方法。
- [Bitcoin Optech：Silent payments](https://bitcoinops.org/en/topics/silent-payments/) —— 历次进展汇总：库、钱包和 Bitcoin Core 的实现状态。
- [BIP78：PayJoin](https://github.com/bitcoin/bips/blob/master/bip-0078.mediawiki) —— 同步版 PayJoin 的协议和发送方必须做的检查。
- [Bitcoin Optech：Payjoin](https://bitcoinops.org/en/topics/payjoin/) —— BIP77 异步版和 Payjoin Dev Kit 的进展。
- [Bitcoin Optech：Coinjoin](https://bitcoinops.org/en/topics/coinjoin/) —— CoinJoin 的各种设计与研究的索引。
- [美国司法部：Samourai Wallet 创始人被判刑](https://www.justice.gov/usao-sdny/pr/founders-samourai-wallet-cryptocurrency-mixing-service-sentenced-five-and-four-years) —— 案件的官方表述，读原文比读二手转述更准确。

## @next
隐私之争问的是“别人能从区块链上读到什么”。下一场争论问的是“人们能往区块链上写什么”：铭文、Runes 和 OP_RETURN 把图片和代币塞进了区块。下一课 [[data-on-chain]] 算清楚这些数据的价钱，并把 2025–2026 年那场“过滤垃圾”之争双方最强的论据摆在一起。
