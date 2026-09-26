---
id: signatures
prereqs: elliptic-curves, hashing, math-toolkit
demo: signatures
---

# 数字签名：ECDSA 怎样证明“是我签的”

## @hook
Alice 要向全世界证明“这笔付款是我批准的”，却一个比特的私钥都不能泄露。ECDSA 用两个数 $(r, s)$ 做到了这一点：任何人拿公钥都能核对，没有私钥谁也造不出来。但它有一个致命的要求：每次签名用的随机数 $k$ 必须是新的。用两次，私钥就能被当场算出来。

## @bridge
在 [[elliptic-curves]] 里，Alice 有了秘密数 $d$ 和公开的点 $Q = dG$；在 [[hashing]] 里，我们知道怎样把一整笔交易压成一个 32 字节的指纹。这一课把两者合在一起，完成第 ① 把钥匙“所有权”：**谁能花这笔币？能为它出示有效签名的人。**我们会给 Alice 那笔真实交易重新签一次名，结果和链上的字节一模一样。签名到底签了交易里的哪些字节，留给 [[sighash]]；签名为什么会让 txid 可变、又怎样被修好，留给 [[segwit]]。

## @intuition
### 签名要证明什么

纸上的签名有一个大毛病：它在每份文件上都长得一样。复印一下，就能贴到别的文件上。数字签名必须做到三件事：

1. **只有私钥的主人造得出来**：不知道 $d$，就造不出能通过核对的签名；
2. **和内容绑死**：签名只对这一份内容有效，改一个比特就作废；
3. **人人都能核对**：核对只需要公钥 $Q$，不需要任何秘密。

比特币里，“内容”是交易的**签名哈希** $z$：把交易的相关字段按固定规则拼起来，做一次 SHA256d，得到一个 256 比特的数（[[sighash]]）。节点执行 `OP_CHECKSIG` 时（[[script]]），做的就是“拿公钥核对签名和 $z$ 是否对得上”。

> [!THINK] 如果数字签名也像手写签名一样，对每份文件都相同，Mallory 能做什么？
> 先想一想，再看答案。
> ---
> Mallory 可以把 Alice 在任何一笔交易里的签名抄下来，贴到一笔“付给 Mallory”的新交易上，节点也会认。所以签名一定要依赖被签的内容：内容一变，签名就必须作废。ECDSA 里的 $s$ 把消息哈希 $z$ 直接算了进去，这正是为了堵住这个口子。

### 一张图看懂签名与验证

<figure>
<svg viewBox="0 0 680 270" role="img" aria-label="ECDSA 的签名与验证流程">
<defs><marker id="signatures-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="10" width="320" height="250" rx="12" class="fx-box2"/>
<text x="170" y="34" text-anchor="middle" class="fx-t-b">签名（Alice 的设备里，保密）</text>
<rect x="24" y="50" width="90" height="30" rx="6" class="fx-blue"/><text x="69" y="70" text-anchor="middle" class="fx-t">消息哈希 z</text>
<rect x="124" y="50" width="90" height="30" rx="6" class="fx-bad"/><text x="169" y="70" text-anchor="middle" class="fx-t">私钥 d</text>
<rect x="224" y="50" width="90" height="30" rx="6" class="fx-purple"/><text x="269" y="70" text-anchor="middle" class="fx-t">一次性 k</text>
<rect x="40" y="110" width="260" height="84" rx="8" class="fx-hl"/>
<text x="170" y="134" text-anchor="middle" class="fx-mono">R = k·G</text>
<text x="170" y="156" text-anchor="middle" class="fx-mono">r = R 的 x 坐标 mod n</text>
<text x="170" y="178" text-anchor="middle" class="fx-mono">s = k⁻¹ (z + r·d) mod n</text>
<line x1="69" y1="80" x2="120" y2="107" class="fx-line" marker-end="url(#signatures-ah1)"/><line x1="169" y1="80" x2="169" y2="107" class="fx-line" marker-end="url(#signatures-ah1)"/><line x1="269" y1="80" x2="220" y2="107" class="fx-line" marker-end="url(#signatures-ah1)"/>
<rect x="110" y="214" width="120" height="32" rx="6" class="fx-ok"/><text x="170" y="235" text-anchor="middle" class="fx-t-b">签名 (r, s)</text>
<line x1="170" y1="194" x2="170" y2="211" class="fx-line" marker-end="url(#signatures-ah1)"/>
<rect x="350" y="10" width="320" height="250" rx="12" class="fx-box2"/>
<text x="510" y="34" text-anchor="middle" class="fx-t-b">验证（任何节点，公开）</text>
<rect x="364" y="50" width="90" height="30" rx="6" class="fx-blue"/><text x="409" y="70" text-anchor="middle" class="fx-t">消息哈希 z</text>
<rect x="464" y="50" width="90" height="30" rx="6" class="fx-ok"/><text x="509" y="70" text-anchor="middle" class="fx-t">公钥 Q</text>
<rect x="564" y="50" width="90" height="30" rx="6" class="fx-ok"/><text x="609" y="70" text-anchor="middle" class="fx-t">(r, s)</text>
<rect x="380" y="110" width="260" height="84" rx="8" class="fx-blue"/>
<text x="510" y="134" text-anchor="middle" class="fx-mono">u₁ = z/s，u₂ = r/s（mod n）</text>
<text x="510" y="156" text-anchor="middle" class="fx-mono">X = u₁·G + u₂·Q</text>
<text x="510" y="178" text-anchor="middle" class="fx-mono">X 的 x 坐标 ≡ r ?</text>
<line x1="409" y1="80" x2="460" y2="107" class="fx-line" marker-end="url(#signatures-ah1)"/><line x1="509" y1="80" x2="509" y2="107" class="fx-line" marker-end="url(#signatures-ah1)"/><line x1="609" y1="80" x2="560" y2="107" class="fx-line" marker-end="url(#signatures-ah1)"/>
<rect x="450" y="214" width="120" height="32" rx="6" class="fx-ok"/><text x="510" y="235" text-anchor="middle" class="fx-t-b">✓ 或 ✗</text>
<line x1="510" y1="194" x2="510" y2="211" class="fx-line" marker-end="url(#signatures-ah1)"/>
<line x1="230" y1="230" x2="447" y2="230" class="fx-line-hl fx-dash" marker-end="url(#signatures-ah1)"/>
<text x="340" y="222" text-anchor="middle" class="fx-t-sm">只公开 (r, s)</text>
</svg>
<figcaption>图 1 · 左半部分用到私钥 $d$ 和一次性随机数 $k$，两者都绝不离开 Alice 的设备；右半部分只用公开的东西。签名 $(r, s)$ 是两个 256 比特的数。</figcaption>
</figure>

签名时，Alice 先挑一个一次性的随机数 $k$，算出曲线上的点 $R = kG$，取它的横坐标得到 $r$。然后用 $k$、私钥 $d$ 和消息哈希 $z$ 算出第二个数 $s$。验证者不知道 $d$ 也不知道 $k$，但能用公钥 $Q$ 和 $(r, s)$ 重新“拼”出同一个点 $R$。拼得出来，说明签名者确实知道 $d$。

这里有一个隐患，也是本课的重点：**$k$ 和 $d$ 一样要命。**每个签名都是一个含两个未知数（$k$ 和 $d$）的方程，单独一个解不出来；可如果同一个 $k$ 用了两次，就有了两个方程、两个未知数，初中代数就能把 $d$ 解出来。

## @mechanics
### ① 签名：三行公式

签名的输入是消息哈希 $z$（看作 $[0, 2^{256})$ 里的整数）、私钥 $d$，以及一个在 $[1, n-1]$ 里随机取的一次性数 $k$：

$$
\begin{aligned}
R &= k \cdot G \\
r &= R_x \bmod n \\
s &= k^{-1}\,(z + r\,d) \bmod n
\end{aligned}
$$

- $G$、$n$：secp256k1 的生成元和它的阶（[[elliptic-curves]]）；
- $R_x$：点 $R$ 的横坐标；
- $k^{-1}$：$k$ 模 $n$ 的逆元（[[math-toolkit]]）；
- 输出的签名是一对数 $(r, s)$；若 $r = 0$ 或 $s = 0$，换一个 $k$ 重来（概率可以忽略）。

注意两个不同的模数：点的**坐标**模 $p$，签名里的**标量**模 $n$。$r$ 是把一个坐标“搬”成一个标量，所以要模 $n$。消息哈希 $z$ 是 256 比特的数，可能略大于 $n$，参与运算时也按模 $n$ 处理。

为什么签的是哈希 $z$，而不是整笔交易？一是长度固定，交易再大，签名运算的成本都一样；二是安全性可以“借”给哈希：只要 SHA256d 抗碰撞（[[hashing]]），就找不到另一笔哈希相同的交易，签名也就没法被挪用。反过来，如果哈希被攻破，签名会跟着失效，所以签名哈希一律用完整的 256 比特哈希（SegWit v0 用 SHA256d，Taproot 用标签 SHA-256）。

> [!EXAMPLE] 在模 97 的小曲线上签一次名
> 沿用 [[elliptic-curves]] 的小曲线：$y^2 = x^3 + 7 \pmod{97}$，$G = (1, 28)$，阶 $n = 79$。Alice 的私钥 $d = 13$，公钥 $Q = 13G = (13, 19)$。要签的哈希 $z = 42$，随机数 $k = 7$。
> - $R = 7G = (12, 38)$，所以 $r = 12 \bmod 79 = 12$；
> - $k^{-1} = 7^{-1} \bmod 79 = 34$（因为 $7 \times 34 = 238 = 3 \times 79 + 1$）；
> - $z + r d = 42 + 12 \times 13 = 198 \equiv 40 \pmod{79}$；
> - $s = 34 \times 40 = 1360 \equiv 17 \pmod{79}$。
>
> 签名就是 $(r, s) = (12, 17)$。

下面的小演示可以换 $d$、$z$、$k$，每一步都用这条 79 个点的曲线真算。

::demo[signatures-toy]

### ② 验证，以及它为什么成立

验证者手里只有 $Q$、$z$ 和 $(r, s)$：

$$
\begin{aligned}
w &= s^{-1} \bmod n, \qquad u_1 = z\,w \bmod n, \qquad u_2 = r\,w \bmod n \\
X &= u_1 \cdot G + u_2 \cdot Q, \qquad \text{有效} \iff X \ne O \ \text{且}\ X_x \bmod n = r
\end{aligned}
$$

- $w$：$s$ 的逆元；
- $u_1, u_2$：两个由公开数据算出的标量；
- $X$：验证者“拼”出来的点。

为什么诚实的签名一定能通过？把 $Q = dG$ 代进去，利用 [[elliptic-curves]] 里的结合律：

$$
\begin{aligned}
u_1 G + u_2 Q &= z s^{-1} G + r s^{-1} (d G) \\
&= s^{-1}\,(z + r d)\, G \\
&= \big(k^{-1}(z + r d)\big)^{-1} (z + r d)\, G \\
&= k\, G = R
\end{aligned}
$$

拼出来的正是签名时的 $R$，横坐标自然等于 $r$。

小曲线上验证 $(12, 17)$：$w = 17^{-1} = 14$（$17 \times 14 = 238 \equiv 1$），$u_1 = 42 \times 14 = 588 \equiv 35$，$u_2 = 12 \times 14 = 168 \equiv 10$，$X = 35G + 10Q = 35G + 130G = 165G = 7G = (12, 38)$，横坐标 12 等于 $r$。✓

> [!DEEP] 从签名里“找回”公钥
> 由 $s k \equiv z + r d$ 可以推出 $Q = dG = r^{-1}(s R - z G)$。而 $R$ 的横坐标就是 $r$，纵坐标只有两种可能，所以只要多给 1 个“恢复标识”字节，验证者就能从签名和消息里直接算出公钥，不必事先知道它。比特币的“签名消息”功能（`signmessage` / `verifymessage`）用的就是这种 65 字节的紧凑签名：验证者先恢复公钥，再看它对应的地址是否就是声称的那个。

**为什么伪造不出来？**Mallory 想为新的 $z'$ 造签名，就得找到 $(r, s)$，让 $z' s^{-1} G + r s^{-1} Q$ 的横坐标恰好是 $r$。$r$ 同时出现在等式两边，还藏在一个点的坐标里，没有 $d$ 就只能乱猜。在理想化的数学模型里可以证明，伪造 ECDSA 和解离散对数一样难；现实中也从没发现比解离散对数（约 $2^{128}$ 步）更便宜的伪造方法。

### ③ 给 Alice 的真实交易签名

> [!ALICE] 重新签一次，逐字节对上
> Alice 交易的第一个输入花的是 Alice 那枚 80,000 聪的币。按 BIP143 规则，这个输入的签名哈希是
> `z = d83c68611cc4ae0e…7a966492`（[[sighash]] 会讲它是怎么拼出来的）。
> 用 Alice 的教学私钥 $d$ 和 RFC 6979 算出的 $k$ 签名，得到
> `r = b805c2bf11cdb7cc…425370c0`，`s = 3d616e7b048515bf…624a7acd`。
> 编码成 DER 再加上 1 个 SIGHASH_ALL 字节，就是这笔交易见证里的第一项，**72 个字节一字不差**。下面的主演示会把这个过程完整跑一遍，并验证它。

链上每个 SegWit v0 输入的见证，通常就是两项：签名和公钥。节点拿公钥 $Q$ 和自己算出的 $z$ 去核对签名，核对通过，这枚币才算被合法花掉。

### ④ 随机数 $k$：一次都不能重复

设同一把私钥 $d$、同一个 $k$ 签了两个不同的哈希 $z_1, z_2$。两个签名的 $r$ 相同（因为 $R = kG$ 相同），而

$$
\begin{aligned}
s_1 - s_2 &= k^{-1}(z_1 + r d) - k^{-1}(z_2 + r d) = k^{-1}(z_1 - z_2) \\
\Rightarrow\quad k &= \frac{z_1 - z_2}{s_1 - s_2} \bmod n, \qquad d = \frac{s_1 k - z_1}{r} \bmod n
\end{aligned}
$$

- $z_1, z_2$：两条消息的哈希，公开；
- $s_1, s_2, r$：两个签名里的数，公开；
- 分数表示乘以模 $n$ 的逆元。

所有输入都是公开的，所以**任何看到这两个签名的人都能算出私钥**。小曲线上验证：Alice 用 $d = 13$、$k = 7$ 又签了 $z_2 = 30$，得到 $s_2 = 4$（$r$ 仍是 12）。攻击者算 $k = (42 - 30)/(17 - 4) = 12 \times 13^{-1} = 12 \times 73 \equiv 7$，再算 $d = (17 \times 7 - 42)/12 = 77 \times 12^{-1} = 77 \times 33 \equiv 13$。私钥到手。

::demo[signatures-nonce-reuse]

> [!HISTORY] 真实世界里的 $k$ 事故
> 2010 年底，fail0verflow 团队在 27C3 大会上公布：索尼 PS3 给游戏签名时每次都用同一个 $k$，于是主签名私钥被算了出来。2013 年 8 月，安卓系统的 `SecureRandom` 随机数发生器出了缺陷，一些安卓比特币钱包在不同签名里生成了重复的 $k$，链上有人扫描到相同的 $r$，把对应地址里的币转走了；bitcoin.org 为此发布了安全警告。之后的研究还表明，$k$ 只要有一点偏差（比如高位总是 0），攻击者收集足够多的签名，就能用格攻击把私钥解出来。

**RFC 6979：确定性的 $k$。**既然随机数这么危险，干脆不用随机数：让 $k$ 由私钥和消息哈希通过 HMAC-SHA256 确定地推导出来。

$$
k = \operatorname{HMAC\text{-}DRBG}\big(d,\ z\big)
$$

- 同一把私钥签同一条消息，永远得到同一个 $k$，签名也相同；
- 消息哪怕差一个比特，$k$ 就完全不同，而且在外人看来和真随机数没有区别；
- 签名时不再依赖设备的随机数发生器，堵住了 2013 年那一类事故。

Bitcoin Core 和 libsecp256k1 默认都这样生成 $k$，Alice 的签名也是这样来的。

> [!WARN] 别自己发明 $k$ 的生成方式
> 用时间戳、计数器、“随机”但熵不足的数当 $k$，都等于把私钥放在链上等人来算。硬件钱包和成熟的库已经处理好了这些细节，也处理了侧信道泄露。自己写签名代码只适合学习，而且只该在测试网上用。

### ⑤ 可延展性、Low-S 规则与 DER 编码

ECDSA 有一个奇怪的对称：如果 $(r, s)$ 有效，那么 $(r,\ n - s)$ 也有效。原因是 $n - s \equiv -s$，验证时 $u_1, u_2$ 都变号，拼出来的点变成 $-R$，而 $-R$ 和 $R$ 的横坐标相同。

$$
(r, s)\ \text{有效} \quad\Longrightarrow\quad (r,\ n - s)\ \text{也有效}
$$

- $n - s$：同一个签名的“镜像”；
- 任何人都能做这个替换，不需要私钥。

在 SegWit 之前，签名算在 txid 里面，于是**任何转发交易的人都能改掉 txid**，而交易内容和效力不变。这叫交易可延展性，它曾让依赖未确认交易 txid 的软件出错，也挡住了闪电网络的路（[[segwit]]）。补救办法是 **Low-S 规则**：只接受 $s \le n/2$ 的那一个。Bitcoin Core 从 2015 年起把高 S 签名视为非标准、不转发（这是政策，不是共识）。Alice 的钱包算出的原始 $s$ 是 `c29e9184…`，大于 $n/2$，所以换成了 $n - s$ = `3d616e7b…`。

签名在交易里用 **DER** 格式编码（BIP66 在 2015 年把严格 DER 写进了共识规则）：

<figure>
<svg viewBox="0 0 690 170" role="img" aria-label="DER 签名的字节布局">
<rect x="10" y="40" width="44" height="40" rx="4" class="fx-purple"/><text x="32" y="65" text-anchor="middle" class="fx-mono">30</text>
<rect x="54" y="40" width="44" height="40" rx="4" class="fx-purple"/><text x="76" y="65" text-anchor="middle" class="fx-mono">45</text>
<rect x="98" y="40" width="40" height="40" rx="4" class="fx-box2"/><text x="118" y="65" text-anchor="middle" class="fx-mono">02</text>
<rect x="138" y="40" width="40" height="40" rx="4" class="fx-box2"/><text x="158" y="65" text-anchor="middle" class="fx-mono">21</text>
<rect x="178" y="40" width="200" height="40" rx="4" class="fx-hl"/><text x="278" y="65" text-anchor="middle" class="fx-mono">00 b805c2bf … 425370c0</text>
<rect x="378" y="40" width="40" height="40" rx="4" class="fx-box2"/><text x="398" y="65" text-anchor="middle" class="fx-mono">02</text>
<rect x="418" y="40" width="40" height="40" rx="4" class="fx-box2"/><text x="438" y="65" text-anchor="middle" class="fx-mono">20</text>
<rect x="458" y="40" width="180" height="40" rx="4" class="fx-blue"/><text x="548" y="65" text-anchor="middle" class="fx-mono">3d616e7b … 624a7acd</text>
<rect x="638" y="40" width="44" height="40" rx="4" class="fx-ok"/><text x="660" y="65" text-anchor="middle" class="fx-mono">01</text>
<text x="54" y="28" text-anchor="middle" class="fx-t-sm">序列 · 长 69</text>
<text x="138" y="28" text-anchor="middle" class="fx-t-sm">整数 · 33 字节</text>
<text x="278" y="100" text-anchor="middle" class="fx-t-hl">r（首字节 ≥ 0x80，前面补 00）</text>
<text x="418" y="28" text-anchor="middle" class="fx-t-sm">整数 · 32 字节</text>
<text x="548" y="100" text-anchor="middle" class="fx-t-blue">s（Low-S，≤ n/2）</text>
<text x="660" y="100" text-anchor="middle" class="fx-t-ok">ALL</text>
<text x="345" y="140" text-anchor="middle" class="fx-t">2 + 69 = 71 字节 DER + 1 字节 SIGHASH = 见证里的 72 字节</text>
</svg>
<figcaption>图 2 · Alice 第一个签名的真实字节。DER 把整数当作有符号数，所以最高位为 1 的 $r$ 要补一个 `00`。第二个签名的 $r$ 以 `7e` 开头，不用补，于是整体是 70 + 1 = 71 字节。</figcaption>
</figure>

所以签名的长度会变：$r$ 占 32 或 33 字节，Low-S 的 $s$ 不超过 32 字节，DER 共 70 或 71 字节（偶尔更短），加上 SIGHASH 字节是 71 或 72 字节。Bitcoin Core 的钱包还会多试几个 $k$，直到 $r$ 的最高位是 0（“low-R”），每个签名省下 1 字节。

### ⑥ 在比特币里的位置，以及下一站

签名是比特币“所有权”的最后一道门：输出里的锁（[[script]]）说“出示对应这个公钥的有效签名”，花币的人在见证里交出签名和公钥，每个节点独立核对。截至 2026 年 9 月，链上大多数输入仍然用 ECDSA（原生 SegWit v0 占主导），Taproot 输入是少数。

验证比签名贵。签名只需要一次点乘 $kG$；验证要算 $u_1 G + u_2 Q$，两次点乘（实现上可以合并成一次“双标量乘法”，共用同一串倍点）。一个区块有几千个输入；截至 2026 年 9 月比特币约有 14.5 亿笔交易，一个从头核对全部历史签名的节点要验证数十亿个签名（Bitcoin Core 默认借助 assumevalid 跳过较早区块的签名检查），所以 libsecp256k1 在验证速度上下了大量功夫：预先算好 $G$ 的倍数表，利用曲线的自同态把标量拆成两半，等等。

ECDSA 能用，但不优雅：$s$ 里有一个求逆，签名不能简单相加，还有可延展性和变长的 DER。2021 年随 Taproot 激活的 **Schnorr 签名**（BIP340）把签名式改成线性的 $s = k + e\,d$，固定 64 字节，支持批量验证和多人合成一个签名（MuSig2）。这是 [[schnorr]] 的主题。

## @analogy
ECDSA 像一枚**会随信件变形的魔法火漆印**。

普通火漆印在每封信上都一样，有心人拓下印痕，就能盖到伪造的信上。国王的魔法印不同：每次盖印时，国王先在心里默选一个一次性的“扭转角度” $k$，印痕的样子由戒指本身 $d$、这封信的内容 $z$ 和这个角度共同决定。王国里人人都有一个公开的“验印器” $Q$，它能判断某个印痕是不是这枚戒指、为这封信盖出来的。把印痕挪到另一封信上，验印器立刻报错。

比喻失灵的地方恰好是 ECDSA 最危险的地方：真实的火漆印，盖一万次也不会泄露戒指的模样；可如果国王对两封不同的信用了**同一个扭转角度**，一个聪明的书记官把两枚印痕放在一起比一比，就能把戒指本身完整复刻出来。数学上，这就是“两个方程、两个未知数”。所以角度必须每次都新鲜，最好像 RFC 6979 那样，由戒指和信件内容自动决定，不给国王“手滑”的机会。

## @misconceptions
- **“签名会把交易加密。”** —— 交易内容完全公开，签名只是附在旁边的一个证明。比特币里没有加密交易这回事。
- **“验证签名需要私钥。”** —— 验证只用公钥 $Q$、消息哈希 $z$ 和 $(r, s)$。这正是人人都能当“验票员”的原因。
- **“每签一次名，私钥就泄露一点。”** —— 只要 $k$ 真正随机或按 RFC 6979 生成，签名多少次都不会泄露 $d$。危险来自重复或有偏差的 $k$，而不是签名次数。
- **“确定性的 $k$ 没有随机的 $k$ 安全。”** —— RFC 6979 的 $k$ 由私钥和消息经 HMAC 推导，外人看来和随机数无异；它还去掉了对随机数发生器的依赖，反而更安全。
- **“签名有效，就没人能改动这笔交易的任何东西。”** —— 旧式交易里，任何人都能把 $s$ 换成 $n - s$，签名仍有效但 txid 变了。SegWit 把签名移出 txid，才彻底解决了这个问题。

## @takeaways
- ECDSA 签名：$R = kG$，$r = R_x \bmod n$，$s = k^{-1}(z + r d) \bmod n$；验证：$u_1 G + u_2 Q$ 的横坐标应等于 $r$。
- 验证成立是因为 $u_1 G + u_2 Q = s^{-1}(z + rd)G = kG = R$；没有已知的伪造方法比解离散对数更便宜。
- 同一把私钥用同一个 $k$ 签两次，任何人都能用 $k = (z_1 - z_2)/(s_1 - s_2)$、$d = (s_1 k - z_1)/r$ 算出私钥；RFC 6979 用确定性的 $k$ 杜绝此事。
- $(r, s)$ 和 $(r, n - s)$ 同时有效，这是可延展性的来源；Low-S 规则只接受 $s \le n/2$。
- DER 编码的签名 70–72 字节，再加 1 个 SIGHASH 字节；Alice 的两个签名分别是 72 和 71 字节，和链上完全一致。

## @quiz
1. 为什么同一把私钥绝不能用同一个 $k$ 签两条不同的消息？
   - [ ] 因为两个签名会完全相同，节点会拒绝重复的签名
   - [x] 因为两个签名给出两个方程，而未知数只有 $k$ 和 $d$ 两个，任何人都能解出私钥
   - [ ] 因为 $k$ 用过一次就会失效
   - [ ] 因为 $r$ 会变成 0
   > 两个签名有相同的 $r$，而 $s_1 - s_2 = k^{-1}(z_1 - z_2)$。$z$、$s$、$r$ 都是公开的，于是 $k = (z_1 - z_2)/(s_1 - s_2)$，再代回去得到 $d$。签名本身不同（$z$ 不同），节点照样接受，这正是它危险的地方。
2. 你在链上发现同一个公钥的两个签名，$r$ 完全相同。最可能说明什么？
   - [ ] 纯属巧合，概率约一半
   - [ ] 这两笔交易的金额相同
   - [x] 签名时重复使用了同一个 $k$，这个地址的私钥可以被算出来
   - [ ] 两笔交易用了同一个 SIGHASH 标志
   > $r$ 是 $kG$ 的横坐标。两个随机 $k$ 撞出同一个 $r$ 的概率约为 $2^{-256}$，所以相同的 $r$ 几乎只能是 $k$ 被重复使用（或者是 $k$ 与 $n - k$）。2013 年安卓钱包事故里，攻击者就是扫描链上重复的 $r$ 来找受害者的。
3. 验证一个 ECDSA 签名，验证者需要哪些东西？
   - [ ] 私钥 $d$ 和消息哈希 $z$
   - [ ] 随机数 $k$ 和公钥 $Q$
   - [x] 公钥 $Q$、消息哈希 $z$ 和签名 $(r, s)$
   - [ ] 只需要签名 $(r, s)$
   > 验证算 $u_1 G + u_2 Q$，只用公开的数据。如果验证需要 $d$ 或 $k$，就没法让全网节点各自独立核对了。只给 $(r, s)$ 也不行：必须知道签的是什么（$z$）、是谁签的（$Q$）。
4. $(r, s)$ 是一个有效签名。不知道私钥的 Mallory 能直接造出下面哪一个同样有效的签名？
   - [ ] $(r, s + 1)$
   - [x] $(r, n - s)$
   - [ ] $(s, r)$
   - [ ] $(n - r, s)$
   > $n - s \equiv -s$，验证时 $u_1, u_2$ 都变号，拼出的点是 $-R$，横坐标不变，所以仍然有效。这就是 ECDSA 的可延展性，Low-S 规则通过“只接受较小的那个 $s$”来消除这种二义性。
5. Alice 交易见证里的第一个签名是 72 字节，第二个是 71 字节。差别来自哪里？
   - [ ] 第二个输入的金额更小
   - [ ] 第二个签名用了不同的 SIGHASH 标志
   - [x] 第一个签名的 $r$ 最高位是 1，DER 要在前面补一个 `00` 字节
   - [ ] 第二个签名没有做 Low-S 处理
   > DER 把整数当作有符号数，首字节 ≥ `0x80` 会被当成负数，所以要补 `00`。第一个 $r$ 以 `b8` 开头，要补；第二个以 `7e` 开头，不用补。两个签名都已是 Low-S，都用 SIGHASH_ALL。
6. RFC 6979 解决了什么问题？
   - [ ] 让签名变短到 64 字节
   - [ ] 让多个签名可以相加
   - [x] 由私钥和消息哈希确定性地推导 $k$，不再依赖签名时的随机数发生器
   - [ ] 让签名可以抵抗量子计算机
   > 历史上的 $k$ 事故大多来自糟糕的随机数发生器。RFC 6979 用 HMAC 从 $(d, z)$ 推导 $k$：同一消息同一 $k$，不同消息的 $k$ 毫不相关。64 字节和可相加是 Schnorr 签名的特点。

## @further
- [RFC 6979：Deterministic Usage of DSA and ECDSA](https://www.rfc-editor.org/rfc/rfc6979) —— 确定性 $k$ 的规范，附测试向量。
- [SEC 1：Elliptic Curve Cryptography](https://www.secg.org/sec1-v2.pdf) —— ECDSA 签名与验证的标准描述（第 4.1 节）。
- [learnmeabitcoin：Digital Signature](https://learnmeabitcoin.com/technical/cryptography/digital-signature/) —— 用真实比特币数据一步步演示签名与 DER。
- [BIP66：Strict DER signatures](https://github.com/bitcoin/bips/blob/master/bip-0066.mediawiki) —— 严格 DER 编码成为共识规则的来龙去脉。
- [BIP146：Dealing with signature encoding malleability](https://github.com/bitcoin/bips/blob/master/bip-0146.mediawiki) —— Low-S 规则的动机与细节。
- [Breitner & Heninger：Biased Nonce Sense（2019）](https://eprint.iacr.org/2019/023) —— 在比特币等区块链上用格攻击找出有偏 $k$ 的真实私钥。

## @next
签名能证明“这笔交易是我批准的”。但区块里有几千笔交易，手机钱包不可能全部下载下来一一核对。怎样只下载几百个字节，就确信 Alice 的付款确实被写进了某个区块？下一课 [[merkle-trees]] 用一棵哈希树回答这个问题。
