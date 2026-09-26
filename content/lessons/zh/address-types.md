---
id: address-types
prereqs: keys-addresses, hashing, utxo, script
demo: address-types
---

# 地址类型：从 1… 到 bc1p…

## @hook
地址不是账户，而是**一把锁**的一种简短、防打错的写法。比特币常见的地址有四大类，分别以 `1…`、`3…`、`bc1q…`、`bc1p…` 开头，各自代表一种不同的锁。它们的区别在于：链上会知道你什么，花的时候要付多少，以及打错一个字符时，能不能在钱被转走之前就被发现。

## @bridge
在 [[keys-addresses]] 里我们说过，地址是“公钥的哈希，再加上带校验和的编码”。[[script]] 随后展示了锁本身：P2PKH、P2SH、P2WPKH、P2WSH、P2TR。这一课把两者接起来：每把锁怎样变成你粘贴的那串字符，里面的校验和又保证了什么。它打磨第 ① 把钥匙“所有权”（地址把钱钉在唯一的一把锁上）和第 ③ 把钥匙“规则”（付款无法撤销，所以编码设计成在出错之前就拒绝错误）。手续费那一面通向 [[fees]]，新格式背后的升级故事在 [[segwit]] 和 [[taproot]]。

## @intuition
### 一把钥匙，四把锁，四个地址

Alice 的钱包用公钥 `02945066…5415665e` 生成第一个收款地址。同一把公钥可以装进四种不同的锁，每种锁有自己的地址：

| 锁（模板） | Alice 这把公钥对应的地址 | 锁的意思 |
|---|---|---|
| P2PKH | `19WG9Q9hViXnGqqDUMtQFdNKoSY5XzYFYs` | “出示哈希等于这个值的公钥，并签名” |
| P2SH-P2WPKH | `396SScuYcmkVqWkmXLbo9S3PrYnhnKGdp8` | “出示哈希等于这个值的脚本，再满足它” |
| P2WPKH | `bc1qt4ymv86vm3ufpx4k2awuepeav2tx3fhkt4awv7` | 规则同 P2PKH，只是公钥和签名放在见证区 |
| P2TR | `bc1pvs82c8d92nvwytztpzv2k7yhtswtzxc9vrjf5r7dgv99qq43fd0qqt8drh` | “用这把调整过的公钥签名，或亮出一段隐藏脚本” |

这四串字符看起来毫无关系，却都是从同一把公钥算出来的（P2TR 那一行把它当作 Taproot 内部公钥，仅作对比）。Alice 实际用的是 BIP84 钱包，所以钱包显示的是第三个。地址告诉付款方的钱包**该写哪种输出脚本**；背后的钥匙始终是同一把。

<figure>
<svg viewBox="0 0 680 240" role="img" aria-label="一把公钥派生出四种地址">
<defs><marker id="addr-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="92" width="150" height="56" rx="10" class="fx-hl"/>
<text x="95" y="116" text-anchor="middle" class="fx-t-b">公钥 K</text>
<text x="95" y="136" text-anchor="middle" class="fx-mono">02945066…</text>
<rect x="225" y="40" width="150" height="44" rx="8" class="fx-box"/><text x="300" y="67" text-anchor="middle" class="fx-t">HASH160(K)，20 字节</text>
<rect x="225" y="160" width="150" height="44" rx="8" class="fx-box"/><text x="300" y="181" text-anchor="middle" class="fx-t">调整 K → Q</text><text x="300" y="197" text-anchor="middle" class="fx-t-sm">x 坐标，32 字节</text>
<line x1="170" y1="110" x2="222" y2="66" class="fx-line" marker-end="url(#addr-ah1)"/>
<line x1="170" y1="130" x2="222" y2="180" class="fx-line" marker-end="url(#addr-ah1)"/>
<rect x="440" y="10" width="220" height="40" rx="8" class="fx-box2"/><text x="550" y="35" text-anchor="middle" class="fx-t">P2PKH · Base58 · 1…</text>
<rect x="440" y="62" width="220" height="40" rx="8" class="fx-box2"/><text x="550" y="87" text-anchor="middle" class="fx-t">P2SH-P2WPKH · Base58 · 3…</text>
<rect x="440" y="114" width="220" height="40" rx="8" class="fx-blue"/><text x="550" y="139" text-anchor="middle" class="fx-t-b">P2WPKH · Bech32 · bc1q…</text>
<rect x="440" y="176" width="220" height="40" rx="8" class="fx-purple"/><text x="550" y="201" text-anchor="middle" class="fx-t">P2TR · Bech32m · bc1p…</text>
<line x1="375" y1="56" x2="437" y2="32" class="fx-line" marker-end="url(#addr-ah1)"/>
<line x1="375" y1="62" x2="437" y2="82" class="fx-line" marker-end="url(#addr-ah1)"/>
<line x1="375" y1="70" x2="437" y2="130" class="fx-line" marker-end="url(#addr-ah1)"/>
<line x1="375" y1="184" x2="437" y2="196" class="fx-line" marker-end="url(#addr-ah1)"/>
</svg>
<figcaption>图 1 · 四类地址里有三类承诺的是公钥的 20 字节哈希；Taproot 承诺的是公钥本身的一个调整版本。然后由 Base58 或 Bech32 把这些字节写成文字。</figcaption>
</figure>

下面可以亲手把这四种地址一个字节一个字节地算出来，再比较花每种币要付多少：

::demo[address-types-anatomy]

### 为什么要内置校验和

比特币付款无法撤销。如果 Alice 把 Bob 的地址打错一个字符，钱包照样发出，这些币就会进入一把大概率谁也打不开的锁，没人能还回来。所以每种地址格式都带着**校验和**：由其余所有字符算出的几个额外字符。钱包付款前会重算一遍，对不上就拒绝，除了几秒钟什么都不会损失。

它的作用和信用卡号、书号（ISBN）最后那位校验码一样，只是强得多。旧格式发现随机打错的概率约为 $1 - 2^{-32}$；新格式则**保证**能发现最多四个错误字符。

> [!THINK] Alice 手动输入 Bob 的地址，打错了两个字符。Alice 的钱包用的是 Bech32（`bc1q…`）。这 100,000 聪会怎样？
> 先判断，再打开。
> ---
> 什么都不会发生。Bech32 的校验和保证能发现最多四个字符的错误，所以钱包会拒绝这个地址，根本不会构造交易。真正的危险不是打错字，而是一个**有效的**错误地址，比如被恶意软件替换的、或者从错误地方复制来的地址。任何校验和都抓不住这种情况（见第 ⑤ 节）。

## @mechanics
### ① Base58Check：`1…` 和 `3…` 地址

最早的两类地址使用 **Base58Check**，沿用自中本聪的原始代码。它由三段字节组成：

1. **版本字节**：P2PKH（主网）是 `0x00`，P2SH 是 `0x05`（测试网络上是 `0x6f` 和 `0xc4`）；
2. **载荷**：一个 20 字节哈希（P2PKH 是公钥的哈希，P2SH 是脚本的哈希）；
3. **校验和**：前两段做 SHA256d 后的前 4 个字节。

$$
\text{checksum} = \HASH\big(\text{version} \,\|\, \text{payload}\big)_{[0..4)}
$$

- $\HASH$：连做两次 SHA-256；
- $\|$：拼接（字节首尾相连）；
- $_{[0..4)}$：只取 32 字节输出的前 4 个字节。

这 25 个字节再被当成一个大数，写成 58 进制。字母表是数字和大小写字母共 62 个，去掉容易混淆的 `0`、`O`、`I`、`l`；开头的每个零字节写成一个 `1`，这就是所有 P2PKH 地址都以 `1` 开头的原因。

> [!EXAMPLE] 拆开创世地址
> 创世区块币基交易里的公钥，对应那个著名的地址 `1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa`。解码后是 25 个字节：版本 `00`，载荷 `62e907b1…ebb88f18`（公钥的 HASH160），校验和 `c29b7d93`。随便改一个字符，重算出的校验和就对不上最后 4 个字节。一次随机改动产生的是一个随机的 32 位校验和，所以打错的字蒙混过关的概率是 $2^{-32} \approx 2.3 \times 10^{-10}$，约 43 亿分之一。

这样的地址有多长？每个 58 进制字符携带 $\log_2 58 \approx 5.86$ 比特，所以

$$
L \approx \left\lceil \frac{8b}{\log_2 58} \right\rceil
$$

- $b$：被编码的字节数（这里是 25）；
- $\log_2 58$：一个字符携带的信息量（比特）；
- $L$：字符数。

25 个字节得到 $L \approx \lceil 200 / 5.86 \rceil = \lceil 34.1 \rceil$，P2PKH 地址也确实是 34 个字符（偶尔 33 个）。Base58 有两个弱点：大小写混排，念出来别扭，二维码也更大；它的校验和只能**发现**错误，对能发现多少个错误没有任何保证。

### ② Bech32 与 Bech32m：`bc1…` 地址

SegWit（2017 年）带来了一种全新的格式 **Bech32**（BIP173），从一开始就为发现错误而设计。一个 Bech32 地址有五个部分。以 Bob 的地址为例：

<figure>
<svg viewBox="0 0 680 190" role="img" aria-label="Bob 的 Bech32 地址结构">
<rect x="30" y="40" width="44" height="44" rx="6" class="fx-hl"/><text x="52" y="68" text-anchor="middle" class="fx-mono">bc</text>
<rect x="78" y="40" width="28" height="44" rx="6" class="fx-box2"/><text x="92" y="68" text-anchor="middle" class="fx-mono">1</text>
<rect x="110" y="40" width="28" height="44" rx="6" class="fx-blue"/><text x="124" y="68" text-anchor="middle" class="fx-mono">q</text>
<rect x="142" y="40" width="376" height="44" rx="6" class="fx-ok"/><text x="330" y="68" text-anchor="middle" class="fx-mono">7xrwzvr8rl04qw8hh6ss94zs8nse4ql7</text>
<rect x="522" y="40" width="128" height="44" rx="6" class="fx-purple"/><text x="586" y="68" text-anchor="middle" class="fx-mono">wplwa7</text>
<text x="52" y="108" text-anchor="middle" class="fx-t-sm">网络</text>
<text x="52" y="124" text-anchor="middle" class="fx-t-sm">（hrp）</text>
<text x="92" y="108" text-anchor="middle" class="fx-t-sm">分隔</text>
<text x="124" y="108" text-anchor="middle" class="fx-t-sm">v0</text>
<text x="330" y="108" text-anchor="middle" class="fx-t-sm">见证程序：32 字符 × 5 比特 = 160 比特 = Bob 公钥的 20 字节哈希</text>
<text x="586" y="108" text-anchor="middle" class="fx-t-sm">校验和（30 比特）</text>
<text x="340" y="160" text-anchor="middle" class="fx-t">bc1q7xrwzvr8rl04qw8hh6ss94zs8nse4ql7wplwa7 · 42 个字符 · 全小写</text>
</svg>
<figcaption>图 2 · Bob 的收款地址。“bc”表示主网（“tb”是测试网/signet）；“1”把它和数据隔开；“q”代表数值 0，即见证版本；其余是见证程序和 6 个字符的校验和。</figcaption>
</figure>

数据部分使用 32 个字符的字母表 `qpzry9x8gf2tvdw0s3jn54khce6mua7l`：数字和小写字母，去掉 `1`、`b`、`i`、`o`。每个字符正好携带 5 比特，所以长度很好预测：

$$
L = |\text{hrp}| + 1 + 1 + \left\lceil \frac{8\ell}{5} \right\rceil + 6
$$

- $|\text{hrp}|$：人类可读部分的长度（`bc` 是 2）；
- 两个 1：分隔符和见证版本字符；
- $\ell$：见证程序的字节数（P2WPKH 是 20，P2WSH 和 P2TR 是 32）；
- 6：校验和的字符数。

P2WPKH 得到 $2 + 2 + 32 + 6 = 42$；P2WSH 和 P2TR 得到 $2 + 2 + \lceil 51.2 \rceil + 6 = 62$。这正是你在真实钱包里看到的长度。

校验和是一种以 32 个字母为字母表的 **BCH 码**，和保护光盘数据、二维码数据的纠错码属于同一家族。设计者选中它，是因为它**保证能发现任何只涉及最多 4 个字符的错误**（Bech32 字符串最长 90 个字符）。更大的错误蒙混过关的概率约为 $2^{-30} \approx 9.3 \times 10^{-10}$，不到十亿分之一。下面的主演示可以对任意地址随机打错一万次，数一数漏掉了几次。

Bech32 地址还是单一大小写的。念、抄都方便，二维码也能用更紧凑的大写字母数字模式（全大写的 `BC1Q…` 同样有效；大小写混用则被拒绝）。

> [!DEEP] Taproot 为什么需要 Bech32m
> 2019 年人们发现了一个弱点：如果 Bech32 字符串以字符 `p` 结尾，在这个 `p` 前面插入或删除若干个 `q`，校验和可能依然有效。对版本 0 的地址来说，固定长度（42 或 62）本身就能拦住这种错误，但未来的版本可能允许其他长度。于是 BIP350 定义了 **Bech32m**，它和 Bech32 完全相同，只改了校验和最后一步里的一个常数。版本 0 继续用 Bech32；版本 1 及以上（从 Taproot 的 `bc1p…` 开始）必须用 Bech32m。解码器发现某个版本用错了变体，就拒绝这个地址。

### ③ 每把锁承诺什么，花起来要多少钱

几类地址的区别在于：币在等待被花时链上存了什么，以及花的人日后要追加多少字节。下表是单签情况下的典型大小，单位为虚拟字节（vB）：

| 类型 | 起始 | 输出脚本 | 承诺的内容 | 输出大小 | 输入大小 |
|---|---|---|---|---|---|
| P2PKH `1…` | 2009 | 25 B | 公钥的 HASH160 | 34 vB | 148 vB |
| P2SH `3…` | 2012（BIP16） | 23 B | 脚本的 HASH160 | 32 vB | 91 vB（包装的 P2WPKH） |
| P2WPKH `bc1q…`（42） | 2017（BIP141/173） | 22 B | 公钥的 HASH160 | 31 vB | 68 vB |
| P2WSH `bc1q…`（62） | 2017 | 34 B | 脚本的 SHA-256 | 43 vB | 取决于脚本 |
| P2TR `bc1p…` | 2021（BIP341/350） | 34 B | 调整后的公钥 $Q$ | 43 vB | 57.5 vB（密钥路径） |

为什么 SegWit 输入更便宜？P2PKH 输入把签名（约 72 字节）和公钥（33 字节）放在 scriptSig 里，按全额计重。SegWit 把它们挪进**见证区**，只按四分之一计（原因见 [[segwit]]）。Taproot 更进一步：密钥路径花费只需要一个 64 字节的 Schnorr 签名，连公钥都不用，因为公钥本来就在输出里。花掉一枚币的手续费就是

$$
f_{\text{in}} = r \times s_{\text{in}}
$$

- $r$：费率，单位聪/vB；
- $s_{\text{in}}$：表里的输入大小；
- $f_{\text{in}}$：这一个输入增加的手续费。

> [!EXAMPLE] 如果 Alice 用的是老地址
> Alice 的真实交易（2 个 P2WPKH 输入、2 个输出）是 209 vB，按 5 聪/vB 付了 1,045 聪。如果 Alice 的两枚币都在 `1…` 地址上，同样的付款约为 $10 + 2 \times 148 + 2 \times 31 = 368$ vB，手续费约 $368 \times 5 = 1{,}840$ 聪：同一笔付款**多付 76%**。费率 50 聪/vB 时，每个输入的差距是 $50 \times (148 - 68) = 4{,}000$ 聪。

留意表里的取舍。P2TR 的**输出**（43 vB）比 P2WPKH 输出（31 vB）大，所以付款**给** `bc1p` 地址时，付款方要多付一点；收款方日后**花**它时省得更多。另外，P2PKH、P2SH、P2WPKH 在币被花掉之前，只把公钥藏在哈希后面；P2TR 和最古老的 P2PK 则从一开始就把公钥放在链上。这一点关系到 [[quantum]] 风险。

### ④ 包装 SegWit，以及为什么升级要花好几年

2017 年 8 月 SegWit 激活时，许多钱包和交易所还不能向 `bc1` 地址**付款**。变通办法是 **P2SH-P2WPKH**：把 SegWit 程序 `OP_0 <20 字节哈希>` 放进一段 P2SH 赎回脚本里。老软件看到的是一个普通的 `3…` 地址；收款人依然享受大部分见证折扣（91 vB，而不是 148）。这也是为什么一个 `3…` 地址几乎透露不了什么：它可能是包装的 SegWit、一个 2-of-3 多签，或者任何其他脚本，要等被花掉时才知道。

SegWit 和 Taproot 输出被刻意设计成：在老节点眼里是“任何人都能花”。`OP_0 <20 B>` 或 `OP_1 <32 B>` 只会在栈上留下一个非空项（[[script]]）。所以老节点不理解新交易也会接受它们，而升级过的节点执行真正的规则。正因如此，这些升级是软分叉而不是链分裂（[[forks]]）。这也解释了为什么钱包绝不应该向未知的未来见证版本（比如 `bc1z…`）付款：今天它真的是谁都能花。

### ⑤ 2026 年的地址：普及、隐私与骗局

> [!FACT] 截至 2026 年 9 月的现状
> 原生 SegWit v0（`bc1q…`）在花费中占主导，Taproot（`bc1p…`）激活四年多之后，仍只占输入的少数。Bitcoin Core 28.0 把 **Pay-to-Anchor**（`bc1pfeessrawgf`，一种没有钥匙的 2 字节版本 1 输出，用来追加手续费）列为标准输出。**BIP360** 现在提议 **P2MR**（付款到默克尔根），一种没有密钥路径、面向抗量子的类 Taproot 输出，地址以 `bc1z…` 开头；它还是草案，没有排期，也没有激活。

从地址的工作方式，可以推出三条实际建议：

- **每个地址只用一次。**地址是锁，不是身份。重复使用虽然没有技术障碍，但发到同一把锁上的每枚币都会被一眼关联起来；第一次花费后，公钥也暴露了。钱包会为每次收款、每次找零派生新地址（[[privacy]]）。
- **付款方的软件必须认识这种格式。**几乎所有钱包和交易所都能向 `bc1q` 付款；少数老系统仍不能向 `bc1p` 付款。某个老服务提示“地址无效”，通常意味着它的软件过时了，而不是地址有错。
- **校验和防的是打错字，不是诈骗。**

> [!WARN] 地址投毒能绕过所有校验和
> 一种常见骗局：攻击者生成一个首尾几个字符与你常用地址相同的地址，然后用它给你转一笔极小的钱，让它出现在你的交易记录里。之后你从记录里复制那个“眼熟”的地址，钱就进了攻击者的口袋。投毒地址完全有效，所以没有任何校验和会报错。永远从收款方当前的请求里复制地址，在硬件钱包屏幕上完整核对，不要只看首尾四个字符（[[security]]）。

## @analogy
地址就像**包裹面单上的分拣代码**，而不是包裹要去的那栋房子。代码告诉分拣中心要投进哪种带锁的箱子：一把钥匙就能开的信箱（P2PKH）；附着一个密封说明信封、取件时才拆开的箱子（P2SH）；带侧格的新式箱子，侧格里的东西过秤只算四分之一（SegWit）；外表和普通信箱一模一样，却还能从一条秘密的备用通道打开的箱子（Taproot）。

面单末尾有几个校验字符，就像银行转账单上的校验位。分拣员重新录入你的面单时手指一滑，录出的代码就通不过校验，包裹会被扣下，而不是送给陌生人。最新式的面单只用一种大小写，校验强到录错最多四处都**一定**会被发现。

这个比喻在旅程的终点不成立。寄往不存在地址的真实包裹会被退回寄件人；而付给一把有效却无人拥有的锁的比特币，永远不会回来。这正是校验字符存在的原因，也是为什么对任何通过了校验的地址，你都得亲自核对整张面单。

## @misconceptions
- **“前缀不同的地址里装着不同的币。”** —— 它们装的都是同一条链上的普通比特币。前缀只告诉付款方该写哪种锁定脚本，别无其他。
- **“地址就是我的账户，余额存在里面。”** —— 地址是一把锁的编码。你的钱包握着许多把这类锁的钥匙，把锁里的币加起来给你看（[[utxo]]）。
- **“地址打错一个字，钱就掉进虚空。”** —— 钱包会先验证校验和。Bech32 保证能发现最多四个错误字符；Base58Check 对随机打错的漏检率只有约 43 亿分之一。
- **“首尾几个字符对得上，地址就是对的。”** —— 骗子专门生成首尾相同的仿冒地址来利用这个习惯。校验和帮不上忙，因为他们的地址是有效的。要完整核对。
- **“`bc1p` 只是更长的 `bc1q`。”** —— 它是另一种锁（Taproot，见证版本 1）：承诺的是调整后的公钥而不是哈希，使用 Schnorr 签名，必须用 Bech32m 而不是 Bech32 编码。
- **“`3…` 地址一定是多签。”** —— 它承诺的是**某段**脚本的哈希，可能是多签、包装的 SegWit 单签，或者别的任何东西；脚本要等币被花掉时才揭晓。

## @takeaways
- 地址是**锁定脚本**（或其中哈希）的一种人类友好编码，外加网络标签和校验和；同一把钥匙可以对应 `1…`、`3…`、`bc1q…` 或 `bc1p…` 地址。
- **Base58Check** 附加 $\HASH(\cdot)_{[0..4)}$，随机打错蒙混过关的概率是 $2^{-32}$；**Bech32/Bech32m** 使用 BCH 码，最多 4 个错误字符一定能被发现。
- Bech32 的长度由“每字符 5 比特”决定：20 字节程序 42 个字符，32 字节程序 62 个字符；版本 0 用 Bech32，版本 1 及以上（Taproot）用 Bech32m。
- 越新的类型花起来越便宜（每个输入 148 → 91 → 68 → 57.5 vB），因为签名搬进了打折的见证区；Taproot 的输出稍大，而且公开了公钥。
- 校验和防打错，不防诈骗：用新地址，并在可信的屏幕上核对完整地址。

## @quiz
1. Alice 输入 Bob 的 `bc1q…` 地址时打错了两个字符。会发生什么？
   - [ ] 币被发到一个随机地址，丢了
   - [ ] 币照样到 Bob 手里，因为网络会纠正错误
   - [x] 钱包拒绝这个地址，因为 Bech32 一定能发现最多 4 个错误字符
   - [ ] 看运气：大约一半的情况下能发现错误
   > Bech32 的 BCH 校验和保证能发现涉及最多 4 个字符的任何错误，所以钱包拒绝构造交易。什么都不会发出，网络也从不“纠正”任何东西。
2. 哪种地址类型在币还没花时，就把一个（调整过的）公钥放在了链上？
   - [ ] P2PKH（`1…`）
   - [ ] P2WPKH（`bc1q…`）
   - [x] P2TR（`bc1p…`）
   - [ ] P2SH（`3…`）
   > Taproot 输出直接存储调整后公钥 $Q$ 的 32 字节 x 坐标。基于哈希的类型在币被花之前只露出一个 20 字节哈希，这和量子风险的讨论有关。
3. 费率相同时，为什么花一枚 `1…` 地址上的币，比花 `bc1q…` 地址上的币贵一倍左右？
   - [ ] 矿工对老地址额外收费
   - [x] P2PKH 的签名和公钥在 scriptSig 里按全额计重，而 SegWit 把它们挪进了只按四分之一计的见证区
   - [ ] Base58 地址更长，手续费由地址长度决定
   - [ ] 老式签名用的是更大的曲线
   > 两种输入携带的数据差不多，但 P2PKH 输入约 148 vB，P2WPKH 输入约 68 vB，因为见证字节只算四分之一。和地址字符串的长度毫无关系。
4. Bob 给你一个 `3…` 地址。关于它背后的锁，你知道什么？
   - [ ] 它一定是 2-of-3 多签
   - [ ] 它是老式单钥地址，和 `1…` 一样
   - [x] 它承诺的是某段脚本的哈希，这段脚本要等币被花时才会揭晓
   - [ ] 它只能从其他 `3…` 地址收款
   > P2SH 只存一个 20 字节的脚本哈希。脚本可能是多签、包装的 SegWit 或其他任何东西，付款方也不需要知道是哪种。
5. 你的交易记录里有一个地址，首 5 个和尾 5 个字符都和你在交易所的充值地址一样，但你从没往它转过钱。最稳妥的判断是什么？
   - [ ] 一定是同一个地址，因为有任何不同校验和都会发现
   - [x] 它可能是投毒的仿冒地址：完全可以是一个属于攻击者的有效地址
   - [ ] 这是 Bech32 纠错留下的痕迹
   - [ ] 两个地址打开的是同一把锁，用哪个都行
   > 地址投毒用的是有效地址，只是可见的首尾与你的相同。校验和只能抓住被损坏的字符串，抓不住故意换掉的地址。要从源头复制，并完整核对。

## @further
- [BIP173：原生 v0–16 见证输出的 Base32 地址格式](https://github.com/bitcoin/bips/blob/master/bip-0173.mediawiki) —— Bech32 规范，包括它的错误检测保证。
- [BIP350：v1 及以上见证地址的 Bech32m 格式](https://github.com/bitcoin/bips/blob/master/bip-0350.mediawiki) —— 插入弱点，以及只改一个常数的修复。
- [BIP13：付款到脚本哈希的地址格式](https://github.com/bitcoin/bips/blob/master/bip-0013.mediawiki) —— `3…` 地址为什么带着版本字节 0x05。
- [Bitcoin Wiki：Base58Check 编码](https://en.bitcoin.it/wiki/Base58Check_encoding) —— 版本字节与校验和，一步一步。
- [Bitcoin Optech：bech32 专题](https://bitcoinops.org/en/topics/bech32/) —— Bech32 的普及历程与 Bech32m 的改动。

## @next
这一课里的每把锁，最后都落在同一个要求上：“这把公钥的有效签名”。可签名签的**到底是什么**？Alice 的签名覆盖了交易里的哪些字节，又有哪些可以被人改动而不破坏签名？下一课 [[sighash]] 会算出真实的摘要，并展示一个标志字节怎样改变答案。
