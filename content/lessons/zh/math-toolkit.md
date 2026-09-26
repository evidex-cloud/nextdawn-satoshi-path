---
id: math-toolkit
prereqs: ledger, mining, supply
demo: math-toolkit
---

# 数学工具箱：大数、十六进制与模运算

## @hook
比特币的密码学看起来吓人，其实只用到五件小工具：二进制与十六进制、指数与对数、字节顺序、“时钟算术”（模运算）、稀有事件的概率。这一课把它们一件件放进工具箱，每件都配上真实的数字，后面四课就能直接拿来用。

## @bridge
在第二阶段，我们已经见过一些“怪数字”：64 位十六进制的区块哈希（[[ledger]]）、$2^{256}$ 这么大的号码空间（[[mining]]）、精确到聪的发行总量（[[supply]]）。这一阶段要回答：**哪些数学让“只有你能花、谁都能验证”成为可能？**本课先准备工具，后面依次用它们打造第 ① 把钥匙“所有权”（[[elliptic-curves]]、[[signatures]]）和第 ② 把钥匙“顺序”（[[hashing]]、[[merkle-trees]]）。

## @intuition
### 数字的三种写法：十进制、二进制、十六进制

计算机只认识开和关，也就是 0 和 1。一个 0 或 1 叫一个**比特**（bit），8 个比特叫一个**字节**（byte）。一个字节能表示 $2^8 = 256$ 种状态，也就是 0 到 255。

用 0 和 1 写数字太长。于是程序员把 4 个比特打包成一位**十六进制**数字（hex），用 `0–9` 和 `a–f` 这 16 个符号表示 0 到 15。这样一个字节正好是两位十六进制，比如 `a0`。

<figure>
<svg viewBox="0 0 660 200" role="img" aria-label="一个字节的三种写法">
<rect x="40" y="30" width="36" height="40" rx="4" class="fx-hl"/><text x="58" y="56" text-anchor="middle" class="fx-t-b">1</text>
<rect x="76" y="30" width="36" height="40" rx="4" class="fx-box"/><text x="94" y="56" text-anchor="middle" class="fx-t-b">0</text>
<rect x="112" y="30" width="36" height="40" rx="4" class="fx-hl"/><text x="130" y="56" text-anchor="middle" class="fx-t-b">1</text>
<rect x="148" y="30" width="36" height="40" rx="4" class="fx-box"/><text x="166" y="56" text-anchor="middle" class="fx-t-b">0</text>
<rect x="190" y="30" width="36" height="40" rx="4" class="fx-box"/><text x="208" y="56" text-anchor="middle" class="fx-t-b">0</text>
<rect x="226" y="30" width="36" height="40" rx="4" class="fx-box"/><text x="244" y="56" text-anchor="middle" class="fx-t-b">0</text>
<rect x="262" y="30" width="36" height="40" rx="4" class="fx-box"/><text x="280" y="56" text-anchor="middle" class="fx-t-b">0</text>
<rect x="298" y="30" width="36" height="40" rx="4" class="fx-box"/><text x="316" y="56" text-anchor="middle" class="fx-t-b">0</text>
<text x="58" y="88" text-anchor="middle" class="fx-t-sm">128</text><text x="94" y="88" text-anchor="middle" class="fx-t-sm">64</text><text x="130" y="88" text-anchor="middle" class="fx-t-sm">32</text><text x="166" y="88" text-anchor="middle" class="fx-t-sm">16</text><text x="208" y="88" text-anchor="middle" class="fx-t-sm">8</text><text x="244" y="88" text-anchor="middle" class="fx-t-sm">4</text><text x="280" y="88" text-anchor="middle" class="fx-t-sm">2</text><text x="316" y="88" text-anchor="middle" class="fx-t-sm">1</text>
<line x1="40" y1="100" x2="184" y2="100" class="fx-line-hl"/><line x1="190" y1="100" x2="334" y2="100" class="fx-line-blue"/>
<text x="112" y="122" text-anchor="middle" class="fx-t-hl">1010 → a</text><text x="262" y="122" text-anchor="middle" class="fx-t-blue">0000 → 0</text>
<text x="370" y="46" class="fx-t">二进制 1010 0000</text>
<text x="370" y="70" class="fx-t">十六进制 a0</text>
<text x="370" y="94" class="fx-t">十进制 128 + 32 = 160</text>
<text x="40" y="160" class="fx-t-b">1 字节 = 8 比特 = 2 位十六进制</text>
<text x="40" y="184" class="fx-t-sm">32 字节的哈希 = 256 比特 = 64 位十六进制，所以区块哈希总是 64 个字符</text>
</svg>
<figcaption>图 1 · 同一个字节的三种写法。每 4 个比特合成 1 位十六进制，这就是 64 个字符的哈希恰好代表 256 比特的原因。</figcaption>
</figure>

Alice 付给 Bob 的 100,000 聪，在十六进制里写作 `0x186a0`：

$$
\text{0x186a0} = 1 \times 16^4 + 8 \times 16^3 + 6 \times 16^2 + 10 \times 16^1 + 0 \times 16^0 = 100{,}000
$$

- $16^4, 16^3, \dots$：每一位的“位权”，就像十进制里的万、千、百、十、个；
- 数字 $10$：十六进制里的 `a`。

逐项算：$65{,}536 + 32{,}768 + 1{,}536 + 160 + 0 = 100{,}000$。**十六进制不是加密，只是换了一种记数法。**

### $2^{256}$ 到底有多大

比特币的私钥是一个 256 比特的数，哈希输出也是 256 比特，所以可能的值一共有 $2^{256}$ 个。把一张纸对折一次，厚度翻倍；对折 10 次，大约是 $2^{10} = 1024$ 倍，也就是“一千倍”。这个近似很好用：

$$
2^{10} \approx 10^3 \quad\Longrightarrow\quad 2^{256} = \left(2^{10}\right)^{25.6} \approx 10^{77}
$$

- $2^{10} = 1024$：比 1000 多 2.4%，所以这个估计会略偏小；
- $25.6 = 256/10$：256 个比特里有 25.6 组“10 个比特”。

精确值是 $2^{256} \approx 1.16 \times 10^{77}$。作为对比，地球上的原子大约有 $10^{50}$ 个。

::demo[math-toolkit-scale]

### 时钟算术：数到头就绕回来

现在是 9 点，再过 5 小时是几点？答案是 2 点，而不是 14 点。时钟只有 12 个刻度，数到 12 就回到 0。这种“绕圈”的算术叫**模运算**（modular arithmetic），12 叫**模数**。

<figure>
<svg viewBox="0 0 640 300" role="img" aria-label="模 12 的时钟算术">
<defs><marker id="math-toolkit-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead-hl"/></marker></defs>
<circle cx="150" cy="150" r="100" class="fx-line"/>
<circle cx="150.0" cy="50.0" r="4" class="fx-fill-muted"/><text x="150.0" y="33.0" text-anchor="middle" class="fx-t">0</text><circle cx="200.0" cy="63.4" r="4" class="fx-fill-muted"/><text x="211.0" y="49.3" text-anchor="middle" class="fx-t">1</text><circle cx="236.6" cy="100.0" r="7" class="fx-fill-orange"/><text x="255.7" y="94.0" text-anchor="middle" class="fx-t-hl">2</text><circle cx="250.0" cy="150.0" r="4" class="fx-fill-muted"/><text x="272.0" y="155.0" text-anchor="middle" class="fx-t">3</text><circle cx="236.6" cy="200.0" r="4" class="fx-fill-muted"/><text x="255.7" y="216.0" text-anchor="middle" class="fx-t">4</text><circle cx="200.0" cy="236.6" r="4" class="fx-fill-muted"/><text x="211.0" y="260.7" text-anchor="middle" class="fx-t">5</text><circle cx="150.0" cy="250.0" r="4" class="fx-fill-muted"/><text x="150.0" y="277.0" text-anchor="middle" class="fx-t">6</text><circle cx="100.0" cy="236.6" r="4" class="fx-fill-muted"/><text x="89.0" y="260.7" text-anchor="middle" class="fx-t">7</text><circle cx="63.4" cy="200.0" r="4" class="fx-fill-muted"/><text x="44.3" y="216.0" text-anchor="middle" class="fx-t">8</text><circle cx="50.0" cy="150.0" r="7" class="fx-fill-blue"/><text x="28.0" y="155.0" text-anchor="middle" class="fx-t-blue">9</text><circle cx="63.4" cy="100.0" r="4" class="fx-fill-muted"/><text x="44.3" y="94.0" text-anchor="middle" class="fx-t">10</text><circle cx="100.0" cy="63.4" r="4" class="fx-fill-muted"/><text x="89.0" y="49.3" text-anchor="middle" class="fx-t">11</text>
<path d="M74.0,150.0 A76,76 0 0 1 215.8,112.0" class="fx-line-hl" marker-end="url(#math-toolkit-ah1)"/>
<text x="150" y="155" text-anchor="middle" class="fx-t-hl">+5</text>
<text x="330" y="70" class="fx-t-b">9 + 5 = 14 ≡ 2 (mod 12)</text>
<text x="330" y="92" class="fx-t-sm">从 9 出发走 5 格，越过 0 继续走</text>
<text x="330" y="140" class="fx-t-b">7 × 8 = 56 ≡ 8 (mod 12)</text>
<text x="330" y="162" class="fx-t-sm">56 = 4 × 12 + 8，只留下余数 8</text>
<text x="330" y="210" class="fx-t-b">−1 ≡ 11 (mod 12)</text>
<text x="330" y="232" class="fx-t-sm">往回走 1 格，落在 11</text>
</svg>
<figcaption>图 2 · 模 12 的时钟。“≡” 读作“同余”：两边除以 12 的余数相同。比特币的椭圆曲线用的是同样的规则，只是钟面上有约 $1.16 \times 10^{77}$ 个刻度。</figcaption>
</figure>

写成数学语言：$a \bmod n$ 表示“$a$ 除以 $n$ 的余数”。$14 \bmod 12 = 2$，$56 \bmod 12 = 8$。比特币的公钥、签名全都活在这样一个巨大的钟面上，所以数永远不会“越界”，也永远是精确的整数。

> [!THINK] 一个字节最多表示 255。给 `0xff` 再加 1，在“只有一个字节”的世界里会得到什么？
> 先想一想，再看答案。
> ---
> 得到 `0x00`。一个字节就是一个 256 格的钟：$255 + 1 = 256 \equiv 0 \pmod{256}$。计算机里的定长整数天生就是模运算，这叫“溢出绕回”。比特币 2010 年的数值溢出事件，正是两个巨大的输出金额相加时超出 64 位整数的范围、绕回成负数，骗过了“输出不大于输入”的检查（[[coinbase]] 会讲这段历史）。

## @mechanics
### ① 比特、字节与十六进制：位置记数法

任何进制都是同一个规则：**每一位的数字乘以“基数的若干次方”，再全部加起来**。

$$
N = \sum_{i=0}^{k-1} d_i \, b^{\,i}
$$

- $b$：基数（二进制 2、十进制 10、十六进制 16）；
- $d_i$：从右往左数第 $i$ 位的数字，范围是 $0$ 到 $b-1$；
- $k$：一共有几位。

再看一个真实的数。创世区块头里的 nonce 是 2,083,236,893，换成十六进制是 `0x7c2bac1d`：

$$
\begin{aligned}
&7 \times 16^7 + 12 \times 16^6 + 2 \times 16^5 + 11 \times 16^4 \\
&{}+ 10 \times 16^3 + 12 \times 16^2 + 1 \times 16 + 13 \\
&= 2{,}083{,}236{,}893
\end{aligned}
$$

它正好占 4 个字节（8 位十六进制），因为区块头给 nonce 留的就是 32 个比特，最大 $2^{32} - 1 \approx 43$ 亿（[[block-header]]）。十六进制的好处在这里一目了然：8 个字符就能看出它占满了 4 个字节，十进制的 10 位数字却看不出来。

几个经常出现的尺寸：

| 东西 | 字节 | 比特 | 十六进制字符 |
|---|---|---|---|
| 金额（聪） | 8 | 64 | 16 |
| nonce、版本号、时间戳 | 4 | 32 | 8 |
| RIPEMD-160 / HASH160 | 20 | 160 | 40 |
| SHA-256、txid、私钥 | 32 | 256 | 64 |
| 压缩公钥 | 33 | 264 | 66 |

看到一串十六进制，先数字符再除以 2，就知道它有几个字节。64 个字符的，多半是哈希或私钥；66 个字符、以 `02` 或 `03` 开头的，多半是压缩公钥（[[elliptic-curves]]）。

### ② 指数与对数：“翻倍多少次”

指数回答“翻倍 $n$ 次是多少”，**以 2 为底的对数**回答反过来的问题：“要翻倍多少次才能到 $x$”，或者等价地，“$x$ 能对半切多少次才到 1”。

$$
\log_2 x = y \iff 2^y = x, \qquad \log_2(a \times b) = \log_2 a + \log_2 b
$$

- $x$：一个正数；
- $y$：翻倍的次数，也是写下 $x$ 大约需要的比特数；
- 第二条规则：相乘的数，比特数相加。

对数把巨大的乘法变成加法，所以密码学家习惯用“比特”说话：

- $\log_2 4000 \approx 11.97$：4,000 笔交易的默克尔树只有 12 层（[[merkle-trees]]）；
- $\log_2(5.7 \times 10^{23}) \approx 79$：今天挖一个块大约相当于要求 79 个前导零比特（[[difficulty]]）；
- 全网每秒约 $9 \times 10^{20}$ 次哈希，$\log_2 \approx 69.6$；一年约 $3.2 \times 10^7$ 秒，$\log_2 \approx 24.9$；两者相加，**全网一年大约做 $2^{94.5}$ 次哈希**。

> [!KEY] 比特数相减，就是倍数
> $2^{256}$ 不是 $2^{128}$ 的两倍，而是 $2^{256-128} = 2^{128}$ 倍。安全性每多 1 比特，攻击者的工作量翻一倍；多 10 比特，就是一千倍。

### ③ 字节顺序：为什么浏览器里的 txid 是“倒着”的

一个多字节的整数存进内存，有两种排法：

- **大端序**（big-endian）：高位字节在前，和人写数字的习惯一样；
- **小端序**（little-endian）：低位字节在前。

比特币的交易和区块头里，整数一律用**小端序**。100,000 用 8 个字节表示，大端序是 `00 00 00 00 00 01 86 a0`，小端序正好倒过来。

<figure>
<svg viewBox="0 0 660 190" role="img" aria-label="大端序与小端序">
<defs><marker id="math-toolkit-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="20" y="44" class="fx-t-b">大端</text>
<rect x="90" y="24" width="60" height="32" rx="4" class="fx-box2"/><text x="120" y="45" text-anchor="middle" class="fx-mono">00</text>
<rect x="150" y="24" width="60" height="32" rx="4" class="fx-box2"/><text x="180" y="45" text-anchor="middle" class="fx-mono">00</text>
<rect x="210" y="24" width="60" height="32" rx="4" class="fx-box2"/><text x="240" y="45" text-anchor="middle" class="fx-mono">00</text>
<rect x="270" y="24" width="60" height="32" rx="4" class="fx-box2"/><text x="300" y="45" text-anchor="middle" class="fx-mono">00</text>
<rect x="330" y="24" width="60" height="32" rx="4" class="fx-box2"/><text x="360" y="45" text-anchor="middle" class="fx-mono">00</text>
<rect x="390" y="24" width="60" height="32" rx="4" class="fx-teal"/><text x="420" y="45" text-anchor="middle" class="fx-mono">01</text>
<rect x="450" y="24" width="60" height="32" rx="4" class="fx-blue"/><text x="480" y="45" text-anchor="middle" class="fx-mono">86</text>
<rect x="510" y="24" width="60" height="32" rx="4" class="fx-hl"/><text x="540" y="45" text-anchor="middle" class="fx-mono">a0</text>
<text x="20" y="144" class="fx-t-b">小端</text>
<rect x="90" y="124" width="60" height="32" rx="4" class="fx-hl"/><text x="120" y="145" text-anchor="middle" class="fx-mono">a0</text>
<rect x="150" y="124" width="60" height="32" rx="4" class="fx-blue"/><text x="180" y="145" text-anchor="middle" class="fx-mono">86</text>
<rect x="210" y="124" width="60" height="32" rx="4" class="fx-teal"/><text x="240" y="145" text-anchor="middle" class="fx-mono">01</text>
<rect x="270" y="124" width="60" height="32" rx="4" class="fx-box2"/><text x="300" y="145" text-anchor="middle" class="fx-mono">00</text>
<rect x="330" y="124" width="60" height="32" rx="4" class="fx-box2"/><text x="360" y="145" text-anchor="middle" class="fx-mono">00</text>
<rect x="390" y="124" width="60" height="32" rx="4" class="fx-box2"/><text x="420" y="145" text-anchor="middle" class="fx-mono">00</text>
<rect x="450" y="124" width="60" height="32" rx="4" class="fx-box2"/><text x="480" y="145" text-anchor="middle" class="fx-mono">00</text>
<rect x="510" y="124" width="60" height="32" rx="4" class="fx-box2"/><text x="540" y="145" text-anchor="middle" class="fx-mono">00</text>
<line x1="540" y1="58" x2="124" y2="120" class="fx-line" marker-end="url(#math-toolkit-ah2)"/>
<line x1="480" y1="58" x2="182" y2="120" class="fx-line" marker-end="url(#math-toolkit-ah2)"/>
<line x1="420" y1="58" x2="240" y2="120" class="fx-line" marker-end="url(#math-toolkit-ah2)"/>
<text x="590" y="45" class="fx-t-sm">人读</text>
<text x="590" y="145" class="fx-t-sm">交易里</text>
<text x="90" y="182" class="fx-t-sm">100,000 = 0x0186a0，用 8 字节小端序写进 Alice 的交易：a086010000000000</text>
</svg>
<figcaption>图 3 · 同一个数，两种字节顺序。数值没变，只是字节的先后换了。在 Alice 交易的十六进制里搜索 `a086010000000000`，就能找到付给 Bob 的那 100,000 聪。</figcaption>
</figure>

> [!ALICE] 在原始字节里找到 Bob 的钱
> Alice 交易的第一个输出金额是 100,000 聪，原始字节是 `a086010000000000`；找零 23,955 聪 $= \text{0x5d93}$，原始字节是 `935d000000000000`。交易开头的 `02000000` 是版本号 2，也是小端序。[[raw-transaction]] 会把整笔交易逐字节拆开。

**txid 为什么是倒着的？**交易的 SHA256d 输出是 32 个字节，比特币内部把它当作一个小端序的 256 位整数。浏览器为了“像数字一样”显示，把字节倒过来打印。Alice 交易的哈希原始输出以 `9ba9fe5d…` 开头，浏览器里显示的 txid 却是 `b8f86e95…a99b`，两者是同一串字节，顺序相反。区块哈希也一样，所以“前导零”出现在显示形式的左边（[[difficulty]]）。

### ④ 模运算：加、乘、逆元与费马小定理

**同余**的正式定义：

$$
a \equiv b \pmod{n} \iff n \text{ 整除 } (a - b)
$$

- $a, b$：两个整数；
- $n$：模数；
- 含义：$a$ 和 $b$ 在 $n$ 格的钟面上指向同一个刻度。

加、减、乘都可以“先算再取余”，也可以“先取余再算”，结果一样。难的是**除法**。在模运算里，“除以 $a$”的意思是“乘以 $a$ 的**逆元** $a^{-1}$”，也就是满足 $a \times a^{-1} \equiv 1$ 的那个数。

逆元不一定存在。模 12 时，3 就没有逆元：$3 \times 1, 3 \times 2, \dots$ 除以 12 的余数只可能是 0、3、6、9，永远到不了 1。原因是 3 和 12 有公因数。**如果模数是质数 $p$，那么 1 到 $p-1$ 的每个数都有逆元。**这就是比特币的曲线和签名都在“模一个大质数”下进行的原因。

怎么求逆元？有两条路。第一条是**扩展欧几里得算法**，用辗转相除倒推。以 $5^{-1} \bmod 97$ 为例：

$$
\begin{aligned}
97 &= 19 \times 5 + 2 \\
5 &= 2 \times 2 + 1 \\
\Rightarrow\ 1 &= 5 - 2 \times 2 = 5 - 2 \times (97 - 19 \times 5) = 39 \times 5 - 2 \times 97
\end{aligned}
$$

所以 $5 \times 39 \equiv 1 \pmod{97}$，即 $5^{-1} \equiv 39$。验算：$5 \times 39 = 195 = 2 \times 97 + 1$。

第二条路是**费马小定理**：

$$
\begin{gathered}
a^{p-1} \equiv 1 \pmod{p} \qquad (p \text{ 是质数},\ p \nmid a) \\
\Longrightarrow\quad a^{-1} \equiv a^{p-2} \pmod{p}
\end{gathered}
$$

- $p$：质数模数；
- $a$：不是 $p$ 的倍数的整数；
- 推论：把 $a^{p-1}$ 拆成 $a \times a^{p-2}$，后者就是逆元。

> [!EXAMPLE] 用费马小定理求 $5^{-1} \bmod 97$
> $5^{95} \bmod 97 = 39$，和扩展欧几里得的结果一样；$5^{96} \bmod 97 = 1$，正是费马小定理。
> 算 $5^{95}$ 不用真的乘 94 次。$95 = 64 + 16 + 8 + 4 + 2 + 1$，先把 5 连续平方 6 次得到 $5^2, 5^4, \dots, 5^{64}$，再把需要的几项乘起来，一共十来次乘法。这个“平方再相乘”的技巧，在 [[elliptic-curves]] 里会变成从私钥算公钥的“倍点再相加”。

::demo[math-toolkit-clock]

### ⑤ 稀有事件的概率：期望次数与“至少一次”

挖矿、猜私钥、找哈希碰撞，本质都是“每次成功概率 $p$ 很小，反复独立尝试”。两条公式就够用：

$$
\begin{gathered}
\mathbb{E}[\text{尝试次数}] = \frac{1}{p}, \\
P(\text{N 次里至少成功一次}) = 1 - (1-p)^N \approx 1 - e^{-Np}
\end{gathered}
$$

- $p$：单次成功的概率；
- $N$：尝试次数；
- **独立**：每次尝试互不影响，前面失败多少次，下一次的概率还是 $p$；
- 近似 $1 - e^{-Np}$ 在 $p$ 很小时非常准。

> [!EXAMPLE] 掷骰子与挖矿
> 掷出 6 的概率 $p = 1/6$，平均要掷 6 次。但掷 6 次**至少出一个 6** 的概率只有 $1 - (5/6)^6 \approx 66.5\%$，不是 100%。
> 一般规律：尝试次数等于期望次数（$Np = 1$）时，成功概率约为 $1 - e^{-1} \approx 63\%$。一台矿机“期望” 86 年挖出一个块，并不保证 86 年一定挖到，也可能明天就中（[[mining]]）。

同一套公式也说明了私钥为什么安全。随机猜一个比特币私钥，单次命中的概率约 $2^{-256}$。即使把全网一年 $2^{94.5}$ 次哈希的算力都用来猜，$Np \approx 2^{94.5-256} = 2^{-161.5}$，几乎就是零。

但这个结论有一个前提：**私钥必须是真正随机地从 $2^{256}$ 个数里挑出来的。**如果有人拿一句话的哈希当私钥（所谓“脑钱包”），或者钱包软件的随机数发生器有缺陷，真正的搜索空间就小得多。攻击者不必试遍 $2^{256}$ 个值，只要试遍常见的句子，或者那个有缺陷的发生器能产生的几十亿个值。历史上，大量脑钱包里的币很快就被自动脚本扫走了。用比特数来衡量：从 2,048 个单词里随机选出 12 个，扣掉校验位，恰好是 128 比特的随机性（[[bip39]]）；而一句人自己想出来的“好记的话”，也许只有二三十比特。安全性取决于你**实际**挑选的范围有多大，而不是理论上的上限。

### ⑥ 工具与后面课程的对应

| 工具 | 在哪里用到 |
|---|---|
| 十六进制、字节尺寸 | [[raw-transaction]] 逐字节读交易；[[block-header]] 的 80 字节 |
| $\log_2$ 与比特 | [[difficulty]] 的前导零；[[merkle-trees]] 的树高；[[hashing]] 的攻击成本 |
| 小端序 | txid、区块哈希的显示；交易里的金额与版本号 |
| 模运算、逆元 | [[elliptic-curves]] 的点加法；[[signatures]] 的 $s = k^{-1}(z + rd)$ |
| 期望与概率 | [[mining]]、[[block-timing]]、[[hashing]] 的生日攻击 |

> [!DEEP] 为什么不用浮点数
> JavaScript 的普通数字是 64 位浮点数，只能精确表示 $2^{53}$ 以内的整数。比特币的金额最多 $2.1 \times 10^{15}$ 聪，刚好在范围内；但 256 位的私钥和哈希远远超出，必须用大整数（BigInt）。本课的演示和后面的签名演示都用 BigInt，保证每一位都算对。

## @analogy
整个工具箱可以装进一个汽车**里程表**。

里程表有固定的几个转轮，就像 256 比特的数有固定的位数。每个转轮转到头就绕回 0，并让左边的转轮进一格，这就是模运算和进位。转轮上可以印 0–9，也可以印 0–f，这就是十进制和十六进制的区别，读数本身没变。里程表能走多远而不归零，取决于转轮个数：多一个十六进制转轮，里程上限就乘以 16，这就是指数；反过来问“这段路需要几个转轮”，就是对数。有人习惯从左往右读，有人从右往左读，这就是大端和小端。至于“开一整天车，恰好停在某个读数上”的机会，就是稀有事件的概率。

比喻也有不准的地方。里程表只会加 1，不会做乘法；更没有“逆元”这回事。比特币用的钟面必须有**质数**个刻度，才能保证每一步乘法都能“除回去”，这一点在任何机械里程表上都看不到，要到 [[elliptic-curves]] 和 [[signatures]] 里才真正显出威力。

## @misconceptions
- **“十六进制是一种加密。”** —— 不是。它只是每 4 个比特写成一个符号的记数法，任何人都能换算回十进制。私钥写成十六进制，照样是明文。
- **“$2^{256}$ 只是 $2^{128}$ 的两倍。”** —— 是 $2^{128}$ 倍。指数每加 1，数就翻倍；指数多 128，就翻倍 128 次。
- **“浏览器里显示的 txid 就是 SHA256d 的原始输出。”** —— 显示的是字节倒序后的结果。直接拿原始输出去搜索，会找不到交易。
- **“模运算是近似计算，会丢精度。”** —— 恰恰相反，模运算只保留余数，全程是精确的整数运算，没有任何舍入。
- **“成功概率是千分之一，试一千次就一定成功。”** —— 只有约 63%。要把成功率提到 99%，大约需要 4,600 次。
- **“模运算里任何数都能做除法。”** —— 只有和模数互质的数才有逆元。模数是质数时，除了 0 都可以，这正是比特币选用质数模数的原因。

## @takeaways
- 1 字节 = 8 比特 = 2 位十六进制；32 字节的哈希或私钥写成 64 个十六进制字符。
- $2^{10} \approx 10^3$，所以 $2^{256} \approx 10^{77}$；$\log_2$ 把“翻倍多少次”变成比特数，安全性每多 1 比特，攻击成本翻倍。
- 比特币在交易和区块头里用小端序存整数；浏览器把 txid 和区块哈希按字节倒序显示。
- 模运算是“时钟算术”；模数为质数 $p$ 时每个非零数都有逆元，$a^{-1} \equiv a^{p-2} \pmod p$。
- 独立重复尝试时，期望次数是 $1/p$，而“至少成功一次”的概率是 $1 - (1-p)^N \approx 1 - e^{-Np}$。

## @quiz
1. 在只能存一个字节的计数器里，`0xff` 再加 1 会变成什么？
   - [ ] `0x100`
   - [x] `0x00`
   - [ ] `0xfe`
   - [ ] 程序报错停止
   > 一个字节就是模 256 的钟面：$255 + 1 = 256 \equiv 0 \pmod{256}$。`0x100` 需要 9 个比特，一个字节放不下，最高位被丢掉，只剩 `00`。
2. 版本号 2 用 4 字节小端序写进交易，原始字节是哪一串？
   - [ ] `00000002`
   - [x] `02000000`
   - [ ] `20000000`
   - [ ] `00000020`
   > 小端序把最低位字节放在最前面。2 的四字节大端写法是 `00 00 00 02`，倒过来就是 `02 00 00 00`。每个字节内部的两位十六进制不会被拆开。
3. 一个方案的安全性是 128 比特，另一个是 256 比特。后者比前者难破解多少？
   - [ ] 2 倍
   - [ ] 128 倍
   - [x] $2^{128}$ 倍
   - [ ] $2^{256}$ 倍
   > 比特数相减就是倍数的指数：$2^{256} / 2^{128} = 2^{128} \approx 3.4 \times 10^{38}$ 倍。“两倍”是把指数当成了普通数字。
4. 模 7 时，3 的逆元是多少？
   - [ ] 2
   - [ ] 4
   - [x] 5
   - [ ] 3 没有逆元
   > $3 \times 5 = 15 = 2 \times 7 + 1 \equiv 1 \pmod 7$。也可以用费马小定理：$3^{7-2} = 3^5 = 243 \equiv 5 \pmod 7$。7 是质数，所以 1 到 6 都有逆元。
5. 每次尝试成功的概率是 $1/1000$，独立尝试 1,000 次，至少成功一次的概率大约是多少？
   - [ ] 100%
   - [ ] 50%
   - [x] 63%
   - [ ] 10%
   > $1 - (1 - 0.001)^{1000} \approx 1 - e^{-1} \approx 63\%$。期望次数是 1,000，但“期望”不是“保证”，有 37% 的可能一次都没中。
6. 比特币的椭圆曲线运算为什么要在“模一个大质数”下进行？
   - [ ] 质数让数字更小，计算更快
   - [x] 模质数时每个非零数都有逆元，“除法”总能做
   - [ ] 质数保证哈希没有碰撞
   - [ ] 这是历史偶然，换成合数也一样
   > 点加法和签名公式里都有除法（乘以逆元）。模合数时有些数没有逆元，公式会在某些点上失效；模质数就没有这个问题。

## @further
- [Wikipedia：Modular arithmetic](https://en.wikipedia.org/wiki/Modular_arithmetic) —— 同余、逆元和中国剩余定理的系统介绍。
- [Wikipedia：Fermat's little theorem](https://en.wikipedia.org/wiki/Fermat%27s_little_theorem) —— 费马小定理的几种证明，以及它在密码学中的用法。
- [Wikipedia：Endianness](https://en.wikipedia.org/wiki/Endianness) —— 大端与小端的来历，以及不同系统的选择。
- [learnmeabitcoin：技术指南](https://learnmeabitcoin.com/technical/) —— 大量十六进制与字节顺序的实例，都取自真实的比特币数据。
- [Mastering Bitcoin（第 3 版）](https://github.com/bitcoinbook/bitcoinbook) —— 第 4 章从数学角度讲密钥，可配合本阶段阅读。

## @next
工具已经备好。第一件要用它们打造的东西，是一台能把任何数据压成 256 比特“指纹”的机器：同样的输入永远得到同样的指纹，改一个比特就面目全非，而且没人能从指纹倒推出原文。下一课 [[hashing]] 拆开这台机器，并用真实的碰撞实验算出 $2^{128}$ 这个数字的来历。
