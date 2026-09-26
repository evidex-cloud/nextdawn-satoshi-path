---
id: derivation-paths
prereqs: hd-wallets, address-types
demo: derivation-paths
---

# 派生路径：m/84'/0'/0'/0/0 的每一段

## @hook
`m/84'/0'/0'/0/0` 看起来像乱码，其实是一个门牌号：用途、币种、账户、收款还是找零、第几个地址。读懂它，你就明白为什么同一组助记词在两个钱包里会显示不同的余额，也知道怎样把“消失”的币找回来。

## @bridge
[[hd-wallets]] 给了我们一棵每个节点都有 $2^{32}$ 个分叉、可以无限往下长的钥匙树。树这么大，钱包之间必须约定：钥匙放在哪根树枝上。这一课读懂 BIP44 定下的五层门牌号，以及 BIP49、84、86 怎样把它和 [[address-types]] 里的地址类型绑在一起。它打磨的还是第 ① 把钥匙“所有权”：种子对了、路径错了，钱包就找不到你的钥匙，币虽然还在链上，你却花不了。后面的 [[descriptors]] 会把路径和脚本类型明明白白写进一行字里，[[multisig]] 则会用到专门的多签路径。

## @intuition
### 一棵太大的树需要门牌号

一个 HD 钱包的种子能派生出的钥匙，多到永远用不完：每个节点有约 43 亿个孩子，每个孩子又有 43 亿个孩子。可一个普通钱包真正用到的，往往只是其中二三十把。

问题来了：Alice 用 A 钱包收了币，后来想在 B 钱包里恢复。B 钱包拿到 12 个词，算出了整棵树的根，然后呢？它得知道 A 钱包把钥匙放在哪根树枝上，否则就像拿着一栋 43 亿层大楼的万能钥匙，却不知道自己住几楼几号。

BIP44（2014 年）给出了答案：所有钱包都按同一个五层结构编号。Alice 那枚 80,000 聪硬币的门牌号，从左往右读是这样的：

<figure>
<svg viewBox="0 0 700 232" role="img" aria-label="派生路径 m/84'/0'/0'/0/0 的六个部分">
<line x1="115" y1="56" x2="425" y2="56" class="fx-line-hl"/><text x="270" y="44" text-anchor="middle" class="fx-t-hl">硬化 '：只有私钥能往下派生</text>
<line x1="445" y1="56" x2="645" y2="56" class="fx-line-blue"/><text x="545" y="44" text-anchor="middle" class="fx-t-blue">普通：zpub 就能派生</text>
<rect x="35" y="70" width="60" height="42" rx="8" class="fx-box2"/><text x="65" y="97" text-anchor="middle" class="fx-t-b">m</text>
<rect x="115" y="70" width="90" height="42" rx="8" class="fx-hl"/><text x="160" y="97" text-anchor="middle" class="fx-t-b">84'</text>
<rect x="225" y="70" width="90" height="42" rx="8" class="fx-hl"/><text x="270" y="97" text-anchor="middle" class="fx-t-b">0'</text>
<rect x="335" y="70" width="90" height="42" rx="8" class="fx-hl"/><text x="380" y="97" text-anchor="middle" class="fx-t-b">0'</text>
<rect x="445" y="70" width="90" height="42" rx="8" class="fx-blue"/><text x="490" y="97" text-anchor="middle" class="fx-t-b">0</text>
<rect x="555" y="70" width="90" height="42" rx="8" class="fx-blue"/><text x="600" y="97" text-anchor="middle" class="fx-t-b">0</text>
<text x="105" y="97" text-anchor="middle" class="fx-t-sm">/</text><text x="215" y="97" text-anchor="middle" class="fx-t-sm">/</text><text x="325" y="97" text-anchor="middle" class="fx-t-sm">/</text><text x="435" y="97" text-anchor="middle" class="fx-t-sm">/</text><text x="545" y="97" text-anchor="middle" class="fx-t-sm">/</text>
<text x="65" y="134" text-anchor="middle" class="fx-t-b">根</text><text x="160" y="134" text-anchor="middle" class="fx-t-b">用途</text><text x="270" y="134" text-anchor="middle" class="fx-t-b">币种</text><text x="380" y="134" text-anchor="middle" class="fx-t-b">账户</text><text x="490" y="134" text-anchor="middle" class="fx-t-b">链</text><text x="600" y="134" text-anchor="middle" class="fx-t-b">序号</text>
<text x="65" y="154" text-anchor="middle" class="fx-t-sm">主密钥</text><text x="160" y="154" text-anchor="middle" class="fx-t-sm">BIP84 → bc1q</text><text x="270" y="154" text-anchor="middle" class="fx-t-sm">比特币主网</text><text x="380" y="154" text-anchor="middle" class="fx-t-sm">第 1 个账户</text><text x="490" y="154" text-anchor="middle" class="fx-t-sm">0 = 收款</text><text x="600" y="154" text-anchor="middle" class="fx-t-sm">第 1 个地址</text>
<line x1="435" y1="30" x2="435" y2="172" class="fx-line fx-dash"/>
<text x="435" y="190" text-anchor="middle" class="fx-t-sm">账户级扩展公钥（zpub）就挂在这道虚线上</text>
<text x="350" y="220" text-anchor="middle" class="fx-mono">→ bc1qt4ymv86vm3ufpx4k2awuepeav2tx3fhkt4awv7</text>
</svg>
<figcaption>图 1 · 一个标准路径有五层。前三层（橙色）是硬化的，决定“哪一类、哪个币、哪个账户”；后两层（蓝色）是普通的，决定“收款还是找零、第几个”。Alice 的 80,000 聪就在这个地址上。</figcaption>
</figure>

读法很像寄信地址：国家、城市、街道、门牌、房间号，一层比一层细。

- **m**：树根，也就是从 12 个词算出的主密钥；
- **84'**：用途（purpose）。84 表示“这根树枝遵守 BIP84”，生成 `bc1q` 开头的原生 SegWit 地址；
- **0'**：币种（coin type）。0 是比特币主网，1 是测试网；
- **0'**：账户（account）。第一个账户，像银行里的第一个子账户；
- **0**：链（change）。0 是对外收款的地址，1 是找零给自己的地址；
- **0**：序号（index）。这条链上的第几个地址，从 0 开始数。

带撇号 `'` 的三层是**硬化**派生，不带的是**普通**派生（[[hd-wallets]]）。分界线正好在账户和链之间：账户级的 zpub 能派生下面的一切，却碰不到上面。

### 同一组词，不同的树枝

同样 Alice 的 12 个词，只把第一段换一换，就是完全不同的树枝，第一个地址也完全不同（以下都是真实计算）：

| 路径 | 地址类型 | Alice 在这根树枝上的第一个地址 |
|---|---|---|
| `m/44'/0'/0'/0/0` | 传统 P2PKH | `1CqzJ4Z5ZH4K7odsWWYA9tKzKzGf3nsfpV` |
| `m/49'/0'/0'/0/0` | 嵌套 SegWit | `3QBHuMzhPi1V9rx94js4dR9ZftY1dRW3kA` |
| `m/84'/0'/0'/0/0` | 原生 SegWit | `bc1qt4ymv86vm3ufpx4k2awuepeav2tx3fhkt4awv7` |
| `m/86'/0'/0'/0/0` | Taproot | `bc1pzdj5vhzu2antk4ku8mzfzvu2dxxyvyyerutf9z0w8fcq7pw2quvqft9are` |

Alice 的币只在第三行。一个只会找第一行的钱包，扫遍了 `1…` 开头的地址，当然什么也找不到。

> [!THINK] Alice 把自己的 12 个词输进一个老钱包软件，它只支持 BIP44。软件显示余额为 0。Alice 的币丢了吗？
> 想一想：币在哪里？软件在哪里找？
> ---
> 没丢。币一直在链上，锁在 84' 树枝上的 `bc1q…` 地址里。老软件只去 44' 树枝上找 `1…` 地址，自然一个也对不上。解决办法是换一个支持 BIP84 的钱包，或者在软件的高级设置里把路径和地址类型改成 84' / 原生 SegWit。千万不要因为“余额是 0”就慌忙去网上找“恢复服务”，更不要把助记词交给任何人。

## @mechanics
### ① BIP44 的五层结构

BIP44 规定路径一律写成：

`m / purpose' / coin_type' / account' / change / address_index`

前三层硬化，后两层普通。硬化序号在计算里是一个大于等于 $2^{31}$ 的 32 位整数：

$$
i' = i + 2^{31}
$$

- $i$：人看到的序号，比如 84；
- $2^{31} = 2{,}147{,}483{,}648$：硬化序号的起点，也就是 32 位整数的最高位；
- $i'$：真正写进 HMAC 和扩展密钥里的数。

> [!EXAMPLE] 84' 和 0' 到底是多少
> $84' = 84 + 2{,}147{,}483{,}648 = 2{,}147{,}483{,}732$，十六进制是 `0x80000054`。
> $0' = 2{,}147{,}483{,}648$ = `0x80000000`。上一课拆开 Alice 的 zpub 时，“序号”字段正是 `80000000`：它说明这个节点是父节点的第 $0'$ 个孩子。
> 撇号有时写成 `h`，比如 `84h`，意思完全一样；描述符和命令行里常用 `h`，因为 `'` 在命令行和 JSON 里容易出问题。

每一层的含义：

- **purpose'（用途）**：一个常数，等于规定这套结构的 BIP 编号。它告诉钱包“下面这棵子树按哪个标准生成地址”，第 ② 节细讲。
- **coin_type'（币种）**：来自 SLIP-44 登记表。比特币主网是 $0'$；**所有测试网**（testnet、testnet4、signet、regtest）共用 $1'$；其他币种有各自的编号，例如以太坊是 $60'$。Alice 的测试网第一个地址 `m/84'/1'/0'/0/0` 是 `tb1qp5x954rqjeztfjj66g2dqtn5tjtqkfle52ltm5`，和主网地址毫无关系。
- **account'（账户）**：让一个种子管理几个互相独立的“子钱包”，比如日常开销和长期储蓄。Alice 的第二个账户 `m/84'/0'/1'/0/0` 的第一个地址是 `bc1q89fzcatthtmsmvgrejaxflfzwmql4qp97zcr3w`。每个账户有自己的 zpub，交出一个账户的 zpub 不会暴露另一个。
- **change（链）**：只取 0 或 1。0 叫外部链，给别人付款用；1 叫内部链，存放找零。
- **address_index（序号）**：从 0 开始依次递增。

每个“用途 + 币种”下面能放多少地址？

$$
\underbrace{2^{31}}_{\text{账户}} \times \underbrace{2}_{\text{链}} \times \underbrace{2^{31}}_{\text{序号}} = 2^{63} \approx 9.2 \times 10^{18}
$$

- 账户和序号都是普通的 31 位范围（账户虽然硬化，可用的编号个数同样是 $2^{31}$）；
- 链只有收款和找零两条。

约 922 亿亿个地址：就算每秒用掉一个，也要用 2,900 亿年。

### ② 用途号与地址类型：44、49、84、86

BIP44 定下了五层骨架，后来的 BIP 沿用同一副骨架，只换掉用途号，让每种地址类型各占一根树枝：

| 用途 | 标准 | 脚本类型 | 地址前缀 | 扩展公钥前缀 |
|---|---|---|---|---|
| $44'$ | BIP44（2014） | P2PKH | `1…` | xpub |
| $49'$ | BIP49（2016） | P2SH-P2WPKH（嵌套 SegWit） | `3…` | ypub |
| $84'$ | BIP84（2017） | P2WPKH（原生 SegWit） | `bc1q…` | zpub |
| $86'$ | BIP86（2021） | P2TR，仅密钥路径 | `bc1p…` | xpub |

为什么要分树枝，而不是在同一根树枝上换一种地址？因为这样一来，**看路径就知道该生成哪种地址**，恢复时不用猜；而且同一把钥匙永远不会同时出现在两种地址里，隐私和记账都更清楚。

要特别注意的是：**用途号只是约定，不是数学约束。**同一个公钥，可以写成四种完全不同的地址。比如 Alice 在 `m/84'/0'/0'/0/0` 上的这一把钥匙：

- 写成 P2WPKH 是 `bc1qt4ym…awv7`（正确的那个）；
- 写成 P2PKH、P2SH-P2WPKH、P2TR，又是另外三个合法地址，钱都不在那里。

所以恢复一个钱包，真正需要的是：**种子 + 口令 + 路径 + 脚本类型**。少一样，钱包就可能找错地方。

BIP86 还多了一步：Taproot 地址里放的不是公钥本身，而是公钥经过一次“不带脚本树”的调整之后的输出公钥（细节见 [[taproot]]）。所以就算知道了公钥，不做这一步调整也算不出正确的 `bc1p` 地址。

### ③ 收款链、找零链与间隙上限

**两条链分工明确。**钱包界面上“收款”按钮给出的永远是外部链（`…/0/i`）的下一个空地址；付款时找零则自动送到内部链（`…/1/i`）。Alice 付给 Bob 之后，那 23,955 聪找零就落在 `m/84'/0'/0'/1/0`，地址 `bc1qnrg53kpzn3zzh7z8v6hm3z9jns4pq299cm5qhc`。分开两条链，钱包就能分清“别人付给我的”和“我自己找回的”，找零的统计与隐私问题见 [[privacy]]。

**恢复时，钱包怎么知道该扫到第几个地址？**区块链上没有“这个钱包用到第几号”的记录，钱包只能从 0 号开始，一个个派生地址、去查有没有交易。什么时候停？BIP44 的规则是**间隙上限**（gap limit）：连续遇到 20 个从没用过的地址，就认为后面也没有了。每条链要派生和查询的地址数是：

$$
D = \ell + 1 + G
$$

- $D$：这条链上要派生并查询的地址个数；
- $\ell$：最后一个用过的地址序号（一个都没用过时为 $-1$）；
- $G$：间隙上限，BIP44 建议为 20。

> [!EXAMPLE] 恢复 Alice 的钱包要查多少个地址
> 收款链上 Alice 用过 `/0/0` 和 `/0/1`，所以 $\ell = 1$，$D = 1 + 1 + 20 = 22$：查到 `/0/21` 为止。
> 付款后找零链用了 `/1/0`，$\ell = 0$，$D = 0 + 1 + 20 = 21$。
> 一共约 43 个地址，每个都要派生并查询一次。

<figure>
<svg viewBox="0 0 700 176" role="img" aria-label="间隙上限：连续 20 个空地址后停止扫描，后面的币被漏掉">
<line x1="130" y1="44" x2="568" y2="44" class="fx-line-blue"/><text x="349" y="34" text-anchor="middle" class="fx-t-blue">连续 20 个空地址 → 钱包停止扫描</text>
<rect x="20" y="56" width="20" height="30" rx="3" class="fx-ok"/><rect x="42" y="56" width="20" height="30" rx="3" class="fx-ok"/><rect x="64" y="56" width="20" height="30" rx="3" class="fx-ok"/><rect x="86" y="56" width="20" height="30" rx="3" class="fx-ok"/><rect x="108" y="56" width="20" height="30" rx="3" class="fx-ok"/>
<rect x="130" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="152" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="174" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="196" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="218" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="240" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="262" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="284" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="306" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="328" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="350" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="372" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="394" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="416" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="438" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="460" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="482" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="504" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="526" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="548" y="56" width="20" height="30" rx="3" class="fx-blue"/>
<rect x="570" y="56" width="20" height="30" rx="3" class="fx-box2"/><rect x="592" y="56" width="20" height="30" rx="3" class="fx-box2"/><rect x="614" y="56" width="20" height="30" rx="3" class="fx-bad"/><rect x="636" y="56" width="20" height="30" rx="3" class="fx-box2"/><rect x="658" y="56" width="20" height="30" rx="3" class="fx-box2"/>
<text x="30" y="104" text-anchor="middle" class="fx-t-sm">0</text><text x="140" y="104" text-anchor="middle" class="fx-t-sm">5</text><text x="250" y="104" text-anchor="middle" class="fx-t-sm">10</text><text x="360" y="104" text-anchor="middle" class="fx-t-sm">15</text><text x="470" y="104" text-anchor="middle" class="fx-t-sm">20</text><text x="580" y="104" text-anchor="middle" class="fx-t-sm">25</text>
<text x="624" y="124" text-anchor="middle" class="fx-t-bad">27 号有币，没扫到</text>
<text x="20" y="152" class="fx-t-sm">绿 = 用过、找到了　蓝 = 扫过、是空的　灰 = 没有扫　红 = 有币却被漏掉</text>
</svg>
<figcaption>图 2 · 间隙上限 $G = 20$ 时的一次恢复扫描。0–4 号用过；5–24 号连续 20 个空地址，钱包在 24 号停下，于是 27 号上的币“看不见”了。</figcaption>
</figure>

间隙上限最容易坑到**网店**：每张发票生成一个新地址，很多顾客下单却没付款，空地址很快就连成一片。发票 4–33 号都没付款、34 号付了款，用默认的 $G = 20$ 恢复，34 号就找不到。解决办法是在恢复时把间隙上限调大（很多钱包允许设置），或者由网店软件自己记录用过的最大序号。BIP44 也建议：钱包不要让用户预先生成超过 20 个未使用的收款地址。

::demo[derivation-paths-gap]

### ④ 账户发现，以及“恢复后余额是 0”

多个账户的恢复，BIP44 也有一套**账户发现**流程：

1. 从账户 $0'$ 开始，按间隙上限扫描它的外部链；
2. 如果发现了交易，就接着扫描账户 $1'$，依此类推；
3. 遇到第一个**没有任何交易**的账户就停下。

这意味着：如果你用了账户 $0'$ 和 $2'$ 却跳过了 $1'$，标准的账户发现会在 $1'$ 停下，**永远看不到账户 $2'$**。

把前面几节合起来，“恢复后余额是 0”几乎总是下面某一项出了错：

| 可能的原因 | 例子 | 怎么办 |
|---|---|---|
| 用途 / 脚本类型不对 | 币在 84'，软件扫 44' | 换成对应的地址类型，或手动填路径 |
| 账户不对 | 币在账户 1'，软件只扫 0' | 手动添加账户 |
| 口令不一致 | 原来设了口令，恢复时没填 | 找回正确口令（见 [[bip39]]） |
| 超过间隙上限 | 网店有大量未付款发票 | 调大间隙上限 |
| 非标准路径 | 早期 Bitcoin Core 的 HD 钱包用全硬化的 `m/0'/0'/i'` | 查清原钱包用的路径 |
| 助记词标准不同 | Electrum 自己的助记词 | 用支持该标准的钱包恢复 |
| 网络不对 | 测试网币（coin type $1'$） | 切换到对应网络 |

::demo[derivation-paths-restore]

> [!WARN] 找币时，最危险的是“帮你找币的人”
> “余额为 0”的恐慌，正是骗子最爱的时机：假客服、假“恢复工具”、要你“验证助记词”的网页。币在链上是安全的，真正让它消失的，是你把 12 个词交出去的那一刻。只用可信的开源钱包，最好在离线设备上尝试不同路径；查不同钱包默认路径的公开资料就够了，不需要任何人碰你的助记词。

### ⑤ 多签路径（BIP48）与描述符

多签钱包的每位联署人，要各自从自己的种子里导出一把扩展公钥交给协调软件。BIP48 为此定了一条专门的路径：

`m / 48' / coin_type' / account' / script_type'`

其中 script_type 为 $2'$ 表示原生 P2WSH 多签，$1'$ 表示嵌套在 P2SH 里的 P2WSH。比如 Alice 做主网原生多签的联署人，就从 `m/48'/0'/0'/2'` 导出扩展公钥，并附上“来源”`[0f8847fa/48h/0h/0h/2h]`，让协调软件知道它来自哪个主密钥、哪条路径。多签地址要等所有联署人的公钥凑齐才能算出来，细节见 [[multisig]]。

到这里，一个规律已经很明显：**光有种子不够，还得知道路径和脚本类型**。多签更是如此，还得知道其他人的扩展公钥和几人签名的规则。与其每次靠猜，不如把这些信息直接写下来。这正是**输出描述符**的思路：

`wpkh([0f8847fa/84h/0h/0h]xpub6CfVvuB2…/0/*)`

一行字说清楚：脚本类型是 `wpkh`（P2WPKH），钥匙来自指纹 `0f8847fa` 的 `84h/0h/0h`，地址在它下面的 `/0/*`。下一课 [[descriptors]] 会逐个字符拆开这种写法。实用建议：备份助记词时，顺手记下钱包用的路径和地址类型（或导出描述符）；这些信息不是秘密，却能在将来省下大量麻烦。

### ⑥ 现状（2026）

> [!FACT] 截至 2026 年 9 月
> Bitcoin Core 从 30.0 起只支持描述符钱包，每个描述符都明确写出了脚本类型和派生路径。按公开统计的粗略估计，全网交易输入里原生 SegWit v0（`bc1q` 这一类）仍占主导，Taproot 输入仍是少数。

据我们了解，Bitcoin Core 新建钱包默认给出的仍是 `bc1q`（P2WPKH）收款地址，Taproot 需要主动选择；多数硬件和手机钱包也默认 BIP84，同时支持 BIP86。越来越多的钱包在恢复时会自动扫描 44'、49'、84'、86' 四根树枝，减少了“余额为 0”的惊吓，但前提仍是标准路径、标准间隙上限、以及你记得口令。

还有一个隐私细节：恢复扫描需要逐个查询地址的历史。如果你的钱包连的是别人的服务器，这一连串查询就等于把你的地址清单交给了对方；连接自己的节点（[[run-node]]）可以避免。

## @analogy
派生路径像**图书馆的索书号**。

一座图书馆有无数本书（钥匙），光知道“书在这座图书馆里”（种子）没有用，你得有索书号。`84'` 是分馆：这个分馆只收某一种装帧的书（原生 SegWit 地址）；`0'` 是语种：比特币区还是测试区；下一个 `0'` 是你名下的书架；再往下的 `0` 是书架的上层（对外借出的）还是下层（自己留着的）；最后一个数字是这一层的第几本。换一座分馆（44'、49'、86'），同样的书架号指向的是完全不同的书。

图书馆的管理员（钱包软件）找书时还有个习惯：沿着书架一本本往后翻，连续翻到 20 个空位，就认为后面没书了。这就是间隙上限。

这个比喻有一处不准：真实图书馆里，一本书放错了分馆，它还是那本书；在比特币里，同一把钥匙换一种地址写法，就成了另一个地址，钱并不在那里。所以索书号的每一段都必须对，连分馆（用途号）也不能错。

## @misconceptions
- **“同一组助记词，在任何钱包里显示的余额都一样。”** —— 只有在路径、脚本类型、口令、间隙上限都一致时才一样。不同钱包的默认设置不同，余额为 0 往往只是找错了树枝。
- **“恢复后余额是 0，说明币被偷了。”** —— 大多数情况下币好好地待在链上，只是软件在找别的路径。先检查用途号、账户和口令，再下结论；千万别把助记词交给“恢复服务”。
- **“用途号是数学上决定地址类型的。”** —— 它只是约定。同一个公钥可以写成 P2PKH、P2SH-P2WPKH、P2WPKH、P2TR 四种地址；钱包按约定选其中一种，恢复时也必须按同一约定。
- **“账户和地址序号是一回事。”** —— 账户是互相独立的子钱包，各有自己的扩展公钥；序号只是一条链上的第几个地址。
- **“找零地址和收款地址用同一条链，只是序号不同。”** —— 标准路径把它们分在两条链上：`…/0/i` 收款，`…/1/i` 找零。
- **“测试网币和主网币用同一条路径。”** —— 测试网统一用币种 $1'$，派生出的钥匙和主网完全不同，地址前缀也不同（`tb1…`）。

## @takeaways
- 标准路径是 `m / purpose' / coin_type' / account' / change / index`：前三层硬化，后两层普通，账户级扩展公钥挂在两者之间。
- 硬化序号 $i' = i + 2^{31}$：$84'$ 在计算里是 $2{,}147{,}483{,}732$（`0x80000054`）。
- 用途号把树枝和地址类型绑在一起：44' → `1…`，49' → `3…`，84' → `bc1q…`，86' → `bc1p…`；但这只是约定，恢复需要种子、口令、路径、脚本类型四样都对。
- 恢复钱包按间隙上限扫描：连续 20 个空地址就停，需查询 $D = \ell + 1 + G$ 个地址；账户发现遇到第一个空账户就停。
- “余额为 0”几乎总是找错了地方，而不是币丢了；描述符把路径和脚本类型写明白，是根本的解决办法。

## @quiz
1. `m/84'/0'/0'/0/0` 里的 84' 表示什么？
   - [ ] 第 84 个账户
   - [x] 这根树枝遵守 BIP84，生成原生 SegWit（`bc1q…`）地址
   - [ ] 手续费率为 84 聪/vB
   - [ ] 币种编号 84
   > 第一段是用途号，等于规定这套结构的 BIP 编号。账户是第三段，币种是第二段（比特币是 0'）。
2. 硬化序号 $0'$ 在计算里实际是哪个 32 位整数？
   - [ ] 0
   - [ ] 1
   - [x] 2,147,483,648（`0x80000000`）
   - [ ] 4,294,967,295
   > $i' = i + 2^{31}$，所以 $0' = 2^{31} = 2{,}147{,}483{,}648$。上一课拆开 Alice 的 zpub 时，序号字段正是 `80000000`。
3. Alice 在一个默认 BIP44 的钱包里恢复助记词，余额显示为 0。最合理的第一步是什么？
   - [ ] 马上把助记词发给钱包客服，请他们检查
   - [ ] 认定币被偷了，赶紧换一组新助记词
   - [x] 把钱包的地址类型 / 路径改成原生 SegWit（84'），或换一个支持 BIP84 的钱包
   - [ ] 等几天，让区块链同步完成
   > Alice 的币在 84' 树枝上的 `bc1q…` 地址里，44' 树枝上的 `1…` 地址当然是空的。换对路径，余额就回来了。助记词永远不能交给任何人。
4. 一家网店的发票地址 4–33 号都没人付款，34 号收到了付款。用间隙上限 20 恢复钱包，为什么看不到这笔钱？
   - [ ] 34 号地址的私钥无法从种子派生
   - [x] 钱包在连续遇到 20 个空地址后就停止扫描，根本没查到 34 号
   - [ ] 超过 32 号的地址需要硬化派生
   - [ ] 间隙上限会让地址 34 自动作废
   > 从 4 号开始连续 20 个空地址，扫描在 23 号停下。34 号的钥匙完好无损，把间隙上限调到 31 或更大就能找到。
5. Alice 用过账户 $0'$ 和 $2'$，从没用过 $1'$。按 BIP44 的账户发现流程恢复，会找到哪些账户？
   - [ ] $0'$、$1'$、$2'$ 全部找到
   - [x] 只有 $0'$，因为扫描在第一个空账户 $1'$ 处停止
   - [ ] 只有 $2'$，因为它是最新的
   - [ ] 一个也找不到
   > 账户发现遇到第一个没有交易的账户就停。跳着用账户，标准恢复流程就会漏掉后面的账户，只能手动添加。
6. 为什么说“恢复钱包光有助记词不够”？
   - [ ] 因为助记词每隔几年会过期
   - [ ] 因为私钥存在钱包公司的服务器上
   - [x] 因为还需要知道口令、路径和脚本类型，同一把钥匙可以对应不同的地址
   - [ ] 因为恢复必须联系原来的钱包公司
   > 种子决定整棵树，但币具体锁在哪根树枝、哪种地址里，由口令、路径和脚本类型决定。描述符就是把这些信息写下来的标准格式。

## @further
- [BIP44 原文](https://github.com/bitcoin/bips/blob/master/bip-0044.mediawiki) —— 五层路径、账户发现和间隙上限的原始定义。
- [BIP84 原文](https://github.com/bitcoin/bips/blob/master/bip-0084.mediawiki) —— 原生 SegWit 的路径约定和测试向量。
- [BIP86 原文](https://github.com/bitcoin/bips/blob/master/bip-0086.mediawiki) —— 单钥 Taproot 的路径和“不带脚本树”的调整规则。
- [BIP48 原文](https://github.com/bitcoin/bips/blob/master/bip-0048.mediawiki) —— 多签钱包联署人的派生路径。
- [SLIP-44 币种登记表](https://github.com/satoshilabs/slips/blob/master/slip-0044.md) —— coin_type 编号的官方来源。
- [Wallets Recovery](https://walletsrecovery.org/) —— 各家钱包使用的默认路径汇总，“余额为 0”时的第一站。

## @next
`wpkh([0f8847fa/84h/0h/0h]xpub…/0/*)` 这一行字，能把“种子之外还要记住的一切”装进去，甚至能描述“Alice 随时可花，或者继承人一年后可花”这样的规则。下一课 [[descriptors]] 把钱包写成一行字。
