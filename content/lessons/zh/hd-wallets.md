---
id: hd-wallets
prereqs: bip39, elliptic-curves
demo: hd-wallets
---

# HD 钱包：一颗种子长出一棵钥匙树（BIP32）

## @hook
早年的比特币钱包每多用 100 个地址，就得重新备份一次；今天，一张纸上的 12 个词就备份了你将来会用到的每一个地址。秘密在 BIP32：一次 HMAC-SHA512 加一次椭圆曲线加法，就能从一把钥匙派生出下一把；公钥一侧也能跟着派生，却推不出任何私钥。只有一个特定的错误会打破这道墙。

## @bridge
[[bip39]] 把 12 个词变成了一颗 512 位的种子。可钱包需要的不是一把钥匙，而是成千上万把：每次收款最好换一个新地址，每次找零也要一个新地址。这一课讲 BIP32 怎样从一颗种子确定性地长出整棵钥匙树，要用到 [[elliptic-curves]] 里的点加法和标量乘法。它继续打磨第 ① 把钥匙“所有权”，而且做了一件以前做不到的事：把“看得见”和“花得了”分开。树上每个位置怎样编号，留给下一课 [[derivation-paths]]。

## @intuition
### 一次备份，永远够用

最早的比特币钱包是“一袋随机钥匙”：每需要一个新地址，就重新抽一个独立的随机私钥。钥匙之间毫无关系，所以备份文件只包含**备份那一刻**已有的钥匙。

> [!HISTORY] 过期的备份
> 早期的 Bitcoin-Qt 会预先生成 100 把随机钥匙作为“钥匙池”。用掉之后再补新的。于是一个坑出现了：你上个月做的备份，不包含这个月新生成的钥匙；如果电脑坏了，你用旧备份恢复，最近收到的币就找不回来了。“每隔一阵子重新备份一次”是当年的标准建议，也是许多人丢币的原因。

解决办法是**确定性**：不再每次抽新的随机数，而是用一个固定的配方，从同一颗种子算出第 0 把、第 1 把、第 2 把……钥匙。配方公开，种子保密。同一颗种子永远算出同一串钥匙，所以**只需要备份一次种子**，将来要用的每一把钥匙都已经“在里面”了。

BIP32（Pieter Wuille 在 2012 年提出）把这个想法做成了一棵**树**，名字叫“分层确定性钱包”（Hierarchical Deterministic wallet，简称 HD 钱包）：

- **确定性**：同一颗种子，永远长出完全相同的树；
- **分层**：每个节点都能继续往下长子节点，形成“用途 → 币种 → 账户 → 收款/找零 → 地址”这样的层级。

### 一台“钥匙复印机”：链码 + HMAC

树上的每个节点都有两样东西：一把**私钥** $k$（它对应的公钥是 $K = k \cdot G$），以及一个 32 字节的随机串，叫**链码** $c$。

要生成第 $i$ 个孩子，就把“父钥匙 + 序号 $i$”放进 HMAC-SHA512，用父链码当 HMAC 的钥匙。机器吐出 64 字节，劈成两半：

- 左半 $I_L$：一个 256 位的数，把它**加到**父私钥上，得到子私钥；
- 右半 $I_R$：直接成为孩子的链码，供孩子再往下生孩子。

每个孩子又有自己的私钥和链码，于是可以无限地往下长。整个过程没有任何新的随机数：只要种子不变，树的每一片叶子都不变。

<figure>
<svg viewBox="0 0 700 300" role="img" aria-label="Alice 的钥匙树：硬化边与普通边，zpub 所在的位置">
<rect x="20" y="130" width="80" height="32" rx="8" class="fx-hl"/><text x="60" y="151" text-anchor="middle" class="fx-t-b">m</text><text x="60" y="180" text-anchor="middle" class="fx-t-sm">主密钥</text>
<rect x="125" y="130" width="80" height="32" rx="8" class="fx-box"/><text x="165" y="151" text-anchor="middle" class="fx-t-b">84'</text><text x="165" y="180" text-anchor="middle" class="fx-t-sm">用途</text>
<rect x="230" y="130" width="80" height="32" rx="8" class="fx-box"/><text x="270" y="151" text-anchor="middle" class="fx-t-b">0'</text><text x="270" y="180" text-anchor="middle" class="fx-t-sm">币种</text>
<rect x="335" y="130" width="80" height="32" rx="8" class="fx-blue"/><text x="375" y="151" text-anchor="middle" class="fx-t-b">0'</text><text x="375" y="180" text-anchor="middle" class="fx-t-sm">账户 · zpub</text>
<line x1="100" y1="146" x2="125" y2="146" class="fx-line-hl"/><line x1="205" y1="146" x2="230" y2="146" class="fx-line-hl"/><line x1="310" y1="146" x2="335" y2="146" class="fx-line-hl"/>
<rect x="455" y="62" width="80" height="32" rx="8" class="fx-box"/><text x="495" y="83" text-anchor="middle" class="fx-t-b">0 收款</text>
<rect x="455" y="208" width="80" height="32" rx="8" class="fx-box"/><text x="495" y="229" text-anchor="middle" class="fx-t-b">1 找零</text>
<path d="M415,146 C435,146 435,78 455,78" class="fx-line-blue"/><path d="M415,146 C435,146 435,224 455,224" class="fx-line-blue"/>
<rect x="562" y="20" width="126" height="30" rx="6" class="fx-ok"/><text x="625" y="40" text-anchor="middle" class="fx-mono">0 · bc1qt4ym…</text>
<rect x="562" y="63" width="126" height="30" rx="6" class="fx-ok"/><text x="625" y="83" text-anchor="middle" class="fx-mono">1 · bc1q2ahc…</text>
<rect x="562" y="106" width="126" height="30" rx="6" class="fx-box2"/><text x="625" y="126" text-anchor="middle" class="fx-mono">2 · bc1qv3n0…</text>
<rect x="562" y="208" width="126" height="30" rx="6" class="fx-box2"/><text x="625" y="228" text-anchor="middle" class="fx-mono">0 · bc1qnrg5…</text>
<path d="M535,78 C548,78 548,35 562,35" class="fx-line-blue"/><line x1="535" y1="78" x2="562" y2="78" class="fx-line-blue"/><path d="M535,78 C548,78 548,121 562,121" class="fx-line-blue"/><line x1="535" y1="224" x2="562" y2="223" class="fx-line-blue"/>
<line x1="437" y1="12" x2="437" y2="262" class="fx-line fx-dash"/>
<text x="228" y="30" text-anchor="middle" class="fx-t-hl">橙线 = 硬化：只有私钥能派生</text>
<text x="228" y="50" text-anchor="middle" class="fx-t-blue">蓝线 = 普通：公钥也能派生</text>
<text x="445" y="286" class="fx-t-sm">虚线之后的一切：只拿 zpub 就能算出</text>
</svg>
<figcaption>图 1 · Alice 的钥匙树（真实地址）。Alice 的两枚币在收款链的第 0、1 号地址上（80,000 聪和 45,000 聪），付款后的找零会落在找零链第 0 号。账户节点往上全是硬化边，往下全是普通边。</figcaption>
</figure>

### 最妙的一点：公钥一侧也能跟着长

子私钥是父私钥加上一个数：$k_i = k_{\text{par}} + I_L$。两边同时乘以生成元 $G$，就得到子公钥：$K_i = K_{\text{par}} + I_L \cdot G$。

关键在于：对**普通**孩子来说，算 $I_L$ 用的是父**公钥**和父链码，都不是秘密。所以只要手里有“父公钥 + 父链码”这一对，就能算出每一个孩子的公钥和地址，却算不出任何一把私钥。这一对东西打包起来，叫**扩展公钥**（extended public key，常写成 xpub；Alice 的钱包导出的版本叫 zpub）。

这让钱包可以拆成两半：

- **花钱的一半**（私钥）放在离线的硬件钱包里；
- **看账的一半**（扩展公钥）放在手机、记账软件或网店服务器上，它能给每位顾客生成一个新地址、看到每一笔入账，却动不了一分钱。

> [!THINK] Alice 把自己的 zpub 交给一个记账软件。这个软件能做什么，不能做什么？
> 分别想想：看余额、生成新收款地址、签名付款、派生一个带 ' 的硬化子钥。
> ---
> 它**能**算出 Alice 这个账户过去和将来的每一个收款地址和找零地址，所以能看到那两枚 80,000 聪和 45,000 聪的币，也能替 Alice 生成新的收款地址。它**不能**签名，因为它没有任何私钥；它也**不能**派生硬化子钥，因为硬化派生要把父私钥喂进 HMAC。代价是隐私：这个软件从此知道 Alice 这个账户的全部往来。

## @mechanics
### ① 从种子到主密钥

BIP32 的第一步，是把 BIP39 给出的种子变成树根：

$$
\begin{gathered}
I = \text{HMAC-SHA512}\big(\text{key} = \text{“Bitcoin seed”},\ \text{data} = \text{seed}\big), \\
k_m = I_L,\quad c_m = I_R
\end{gathered}
$$

- $\text{“Bitcoin seed”}$：一个固定的 ASCII 字符串，作 HMAC 的钥匙，起“领域分隔”的作用；
- $\text{seed}$：BIP39 算出的 64 字节种子（BIP32 本身允许 16 到 64 字节）；
- $I_L$、$I_R$：64 字节输出的左、右各 32 字节；
- $k_m$：主私钥；$c_m$：主链码。

> [!EXAMPLE] Alice 的树根
> seed = `3c15244f…628ee299`。HMAC-SHA512 的左半 $I_L$ = `063638d5…8b66268a`，这就是主私钥 $k_m$；右半 $c_m$ = `146baab3…09762dce`。
> 主公钥 $K_m = k_m \cdot G$ = `03126dcf…fb65ad5b`，它的 HASH160 前 4 字节是 `0f8847fa`，这就是 Alice 的**主密钥指纹**，在 [[bip39]] 的演示里你已经见过它。

如果 $I_L = 0$ 或 $I_L \ge n$（$n$ 是曲线的阶），这颗种子作废。$n$ 与 $2^{256}$ 只差约 $4.3 \times 10^{38}$，所以这种情况的概率小于 $2^{-127}$，现实中从未发生过。

### ② 子私钥派生（CKDpriv）：普通与硬化

每个孩子由一个 32 位的**序号** $i$ 标识。序号空间被一分为二：$0$ 到 $2^{31}-1$ 是**普通**孩子；$2^{31}$ 到 $2^{32}-1$ 是**硬化**孩子，习惯写成 $i'$，表示 $i + 2^{31}$。两者只差在喂给 HMAC 的数据：

$$
\begin{gathered}
I = \text{HMAC-SHA512}\big(c_{\text{par}},\ \text{data}\big), \\
\text{data} = \begin{cases} \texttt{0x00} \,\|\, k_{\text{par}} \,\|\, \text{ser}_{32}(i) & i \ge 2^{31}\ \text{（硬化）} \\ K_{\text{par}} \,\|\, \text{ser}_{32}(i) & i < 2^{31}\ \text{（普通）} \end{cases}
\end{gathered}
$$

$$
k_i = (I_L + k_{\text{par}}) \bmod n, \qquad c_i = I_R
$$

- $c_{\text{par}}$：父链码，作 HMAC 的钥匙；
- $k_{\text{par}}$：父私钥（32 字节），前面补一个 `0x00` 凑成 33 字节；
- $K_{\text{par}}$：父公钥的压缩形式（33 字节，`02`/`03` 开头）；
- $\text{ser}_{32}(i)$：序号写成 4 字节大端序；
- $n$：secp256k1 群的阶，约 $1.16 \times 10^{77}$；
- $k_i$、$c_i$：子私钥和子链码。

<figure>
<svg viewBox="0 0 700 240" role="img" aria-label="一次子密钥派生：输入、HMAC-SHA512、输出">
<defs><marker id="hd-wallets-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="20" width="180" height="48" rx="8" class="fx-purple"/><text x="110" y="41" text-anchor="middle" class="fx-t-b">父链码 c_par</text><text x="110" y="59" text-anchor="middle" class="fx-t-sm">作 HMAC 的钥匙</text>
<rect x="20" y="88" width="180" height="48" rx="8" class="fx-blue"/><text x="110" y="109" text-anchor="middle" class="fx-t-b">硬化：0x00 ‖ k_par</text><text x="110" y="127" text-anchor="middle" class="fx-t-sm">普通：K_par（公钥）</text>
<rect x="20" y="156" width="180" height="48" rx="8" class="fx-box"/><text x="110" y="177" text-anchor="middle" class="fx-t-b">序号 i（4 字节）</text><text x="110" y="195" text-anchor="middle" class="fx-t-sm">硬化时 i ≥ 2³¹</text>
<rect x="265" y="72" width="150" height="80" rx="10" class="fx-hl"/><text x="340" y="106" text-anchor="middle" class="fx-t-b">HMAC-SHA512</text><text x="340" y="128" text-anchor="middle" class="fx-t-sm">输出 64 字节</text>
<line x1="200" y1="44" x2="262" y2="92" class="fx-line" marker-end="url(#hd-wallets-ah2)"/>
<line x1="200" y1="112" x2="262" y2="112" class="fx-line" marker-end="url(#hd-wallets-ah2)"/>
<line x1="200" y1="180" x2="262" y2="134" class="fx-line" marker-end="url(#hd-wallets-ah2)"/>
<rect x="480" y="30" width="200" height="54" rx="8" class="fx-ok"/><text x="580" y="53" text-anchor="middle" class="fx-t-b">I_L：左 32 字节</text><text x="580" y="73" text-anchor="middle" class="fx-t-sm">k_i = (I_L + k_par) mod n</text>
<rect x="480" y="140" width="200" height="54" rx="8" class="fx-purple"/><text x="580" y="163" text-anchor="middle" class="fx-t-b">I_R：右 32 字节</text><text x="580" y="183" text-anchor="middle" class="fx-t-sm">= 子链码 c_i</text>
<line x1="415" y1="100" x2="477" y2="62" class="fx-line" marker-end="url(#hd-wallets-ah2)"/>
<line x1="415" y1="124" x2="477" y2="162" class="fx-line" marker-end="url(#hd-wallets-ah2)"/>
<text x="350" y="228" text-anchor="middle" class="fx-t-sm">公钥一侧：K_i = I_L·G + K_par（只对普通子钥成立，因为只有它的输入全是公开的）</text>
</svg>
<figcaption>图 2 · 一次 CKD。硬化与普通只差中间那一格：硬化把父私钥喂进 HMAC，普通只喂父公钥。</figcaption>
</figure>

> [!EXAMPLE] 算出 Alice 那枚 80,000 聪硬币的私钥
> 父节点是收款链 `m/84'/0'/0'/0`：$k_{\text{par}}$ = `6e924f81…52de32d6`，$K_{\text{par}}$ = `022234fa…4363d0f5`。
> 求第 $i = 0$ 个普通孩子：data = $K_{\text{par}} \,\|$ `00000000`，HMAC 得到 $I_L$ = `a0d4068a…36a4252e`。
> 两数相加超过了 $n$，于是 $\bmod n$ 把它“绕回”一圈：$k_0$ = `0f66560b…b94c16c3`。
> 它的公钥 `02945066…5415665e` 对应的地址正是 `bc1qt4ymv86vm3ufpx4k2awuepeav2tx3fhkt4awv7`。

::demo[hd-wallets-ckd]

万一某个序号算出的 $I_L \ge n$ 或 $k_i = 0$，这个孩子无效，钱包跳到 $i+1$。概率同样小于 $2^{-127}$。每一步的代价只是一次 HMAC 和一次标量乘法，本页的 JavaScript 里大约 2 毫秒。

### ③ 公钥派生（CKDpub）与扩展公钥

对普通孩子，不知道任何私钥也能算出子公钥：

$$
K_i = I_L \cdot G + K_{\text{par}} \qquad (i < 2^{31})
$$

- $I_L$：用 $c_{\text{par}}$ 和 $K_{\text{par}}$ 算出的 HMAC 左半，全是公开数据；
- $G$：secp256k1 的生成元；
- $K_{\text{par}}$、$K_i$：父、子公钥。

它为什么和私钥一侧的结果一致？因为标量乘法对加法是线性的（[[elliptic-curves]]）：

$$
k_i \cdot G = (I_L + k_{\text{par}}) \cdot G = I_L \cdot G + k_{\text{par}} \cdot G = I_L \cdot G + K_{\text{par}}
$$

$\bmod n$ 不影响结果，因为 $n \cdot G$ 是无穷远点，多绕几圈回到同一个点。

> [!EXAMPLE] 只用 zpub 找到 Alice 的硬币
> 从 Alice 的 zpub 里取出账户公钥 `025e6626…0e90cd235` 和链码 `29272570…07415828`。先派生普通孩子 `0`（收款链），再派生它的孩子 `0`，得到公钥 `02945066…5415665e`，和上一节私钥一侧算出的一模一样，地址还是 `bc1qt4ym…awv7`。整个过程没有碰到任何私钥。

所以扩展公钥 $(K, c)$ 能派生它下面**所有普通后代**，但：

- 派生不了**硬化**孩子，因为那需要 $k_{\text{par}}$；
- 签不了名，因为它不含私钥。

它的典型用途：观察钱包（watch-only）；网店服务器给每张发票生成新地址；硬件钱包配套的手机或电脑软件，负责显示余额、构造交易，再把交易交给设备签名（[[psbt]]）；多签钱包的协调软件收集每个人的扩展公钥（[[multisig]]）。

> [!WARN] 扩展公钥不能随手发
> 它不能花钱，却能看穿一切：拿到 Alice 账户 zpub 的人，能列出这个账户过去和将来的**每一个**地址，看到其中全部的余额和交易往来。把它当作隐私敏感信息来保管；而且下一节会看到，它一旦和某一把子私钥同时泄露，就不只是隐私问题了。

### ④ 一个危险的组合：xpub + 一把普通子私钥

> [!THINK] Mallory 手里有 Alice 账户的 zpub，又从一个不小心导出的备份里拿到了 `…/0/0` 这一把子私钥。Mallory 还能算出什么？
> 回头看 $k_i = (I_L + k_{\text{par}}) \bmod n$：等式里哪些量是 Mallory 知道的？
> ---
> 全都知道，除了 $k_{\text{par}}$。$I_L$ 只依赖公开的 $c_{\text{par}}$、$K_{\text{par}}$ 和 $i$，可以从 zpub 算出来；$k_i$ 已经泄露。于是一次减法就得到父私钥。再往上重复一次，就得到整个账户的私钥。

把 CKDpriv 的等式移项：

$$
k_{\text{par}} = (k_i - I_L) \bmod n
$$

- $k_i$：泄露的那把普通子私钥；
- $I_L$：用扩展公钥里的 $c_{\text{par}}$、$K_{\text{par}}$ 和序号 $i$ 重新算出的 HMAC 左半；
- $k_{\text{par}}$：被反推出来的父私钥。

> [!EXAMPLE] 两次减法，攻陷整个账户
> 第 1 次：$k_{/0} = k_{/0/0} - I_L$ = `0f66560b…` − `a0d4068a…` (mod $n$) = `6e924f81…52de32d6`，正是收款链的私钥（验证：乘以 $G$ 等于 zpub 派生出的 `022234fa…`）。
> 第 2 次：用账户链码和账户公钥算出孩子 `0` 的 $I_L$ = `b0a5ce72…d72fc8ad`，于是账户私钥 = `bdec810e…4be4ab6a`。
> 现在 Mallory 能算出这个账户里的每一把私钥：`…/0/1` 上的 45,000 聪、将来的找零，全都暴露了。

::demo[hd-wallets-leak]

但 Mallory 在账户这一层停住了。账户序号是 $0'$，它的 $I_L$ 来自 $\text{HMAC}(c, \texttt{0x00} \,\|\, k \,\|\, \ldots)$：要算它，得先知道上一层的私钥，这是个死循环。所以：

- **硬化派生是一道防火墙。**标准路径把“用途、币种、账户”三层都设成硬化，泄露最多烧掉一个账户，主密钥和其他账户安然无恙；
- **普通派生是为了能看账。**最下面两层（收款/找零、地址序号）必须是普通的，账户级 zpub 才能生成地址；
- **实用规则**：一个钱包的扩展公钥已经交出去时，永远不要单独导出其中任何一把子私钥。顺带一提，Bitcoin Core 从 30.0 起随着旧式钱包一起移除了 `dumpprivkey` 这类导出单把私钥的命令。

### ⑤ 指纹与 78 字节的扩展密钥格式

每个节点都有一个 4 字节的**指纹**：公钥的 HASH160 的前 4 字节。它是一个便宜的“名牌”：PSBT 和描述符用 `[0f8847fa/84h/0h/0h]` 这样的写法标明“这把钥匙来自指纹为 0f8847fa 的主密钥、沿这条路径派生”，硬件钱包据此认出哪些输入归自己签（见 [[psbt]] 和 [[descriptors]]）。指纹只有 32 位，不同钥匙撞上同一个指纹的概率是 $2^{-32}$，所以它只是提示，不是证明。

扩展密钥的序列化格式固定为 78 字节：

$$
\underbrace{4}_{\text{版本}} + \underbrace{1}_{\text{深度}} + \underbrace{4}_{\text{父指纹}} + \underbrace{4}_{\text{序号}} + \underbrace{32}_{\text{链码}} + \underbrace{33}_{\text{密钥}} = 78\ \text{字节}
$$

- 版本：决定 Base58 编码后的前缀，例如 xpub 是 `0x0488B21E`，xprv 是 `0x0488ADE4`；
- 深度：离主密钥几层（主密钥为 0）；
- 父指纹：父节点的指纹（主密钥为 `00000000`）；
- 序号：这个节点是父节点的第几个孩子，硬化的最高位为 1；
- 链码：32 字节；
- 密钥：公钥 33 字节，或者 `0x00` 加 32 字节私钥。

最后再加 4 字节 SHA256d 校验，用 Base58 编码，得到 111 个字符。

<figure>
<svg viewBox="0 0 700 190" role="img" aria-label="Alice 的 zpub 解码后的各个字段">
<text x="45" y="40" text-anchor="middle" class="fx-t-sm">版本</text><text x="100" y="40" text-anchor="middle" class="fx-t-sm">深度</text><text x="155" y="40" text-anchor="middle" class="fx-t-sm">父指纹</text><text x="225" y="40" text-anchor="middle" class="fx-t-sm">序号</text><text x="350" y="40" text-anchor="middle" class="fx-t-sm">链码（32）</text><text x="535" y="40" text-anchor="middle" class="fx-t-sm">公钥（33）</text><text x="660" y="40" text-anchor="middle" class="fx-t-sm">校验</text>
<rect x="10" y="50" width="70" height="36" rx="4" class="fx-hl"/><text x="45" y="73" text-anchor="middle" class="fx-mono">04b24746</text>
<rect x="80" y="50" width="40" height="36" rx="4" class="fx-box"/><text x="100" y="73" text-anchor="middle" class="fx-mono">03</text>
<rect x="120" y="50" width="70" height="36" rx="4" class="fx-box2"/><text x="155" y="73" text-anchor="middle" class="fx-mono">89c3e12f</text>
<rect x="190" y="50" width="70" height="36" rx="4" class="fx-box"/><text x="225" y="73" text-anchor="middle" class="fx-mono">80000000</text>
<rect x="260" y="50" width="180" height="36" rx="4" class="fx-purple"/><text x="350" y="73" text-anchor="middle" class="fx-mono">29272570…07415828</text>
<rect x="440" y="50" width="190" height="36" rx="4" class="fx-blue"/><text x="535" y="73" text-anchor="middle" class="fx-mono">025e6626…0e90cd235</text>
<rect x="630" y="50" width="60" height="36" rx="4" class="fx-box2"/><text x="660" y="73" text-anchor="middle" class="fx-mono">d4c0…</text>
<text x="45" y="104" text-anchor="middle" class="fx-t-sm">4</text><text x="100" y="104" text-anchor="middle" class="fx-t-sm">1</text><text x="155" y="104" text-anchor="middle" class="fx-t-sm">4</text><text x="225" y="104" text-anchor="middle" class="fx-t-sm">4</text><text x="350" y="104" text-anchor="middle" class="fx-t-sm">32</text><text x="535" y="104" text-anchor="middle" class="fx-t-sm">33</text><text x="660" y="104" text-anchor="middle" class="fx-t-sm">4</text>
<text x="20" y="136" class="fx-t">版本 04b24746 → 前缀 “zpub”；深度 3 = m/84'/0'/0'；序号 0x80000000 = 0'（硬化）</text>
<text x="20" y="162" class="fx-t">父指纹 89c3e12f = m/84'/0' 的指纹；78 + 4 字节 → Base58 → 111 个字符</text>
<text x="20" y="182" class="fx-t-sm">zpub6rL2YEWrrbKrYUwKRcM4EfhRxN148rYyjhNu6BRe7HTxqLMF8QQ8KwjQ4YcE…h12Ay</text>
</svg>
<figcaption>图 3 · 把 Alice 的 zpub 拆开：前 4 字节的版本号决定了它以 “zpub” 开头；后面的密钥数据和同一节点的 xpub 完全相同。</figcaption>
</figure>

xpub、ypub、zpub 的区别**只在版本号**，里面的钥匙数据一模一样。ypub 和 zpub 是后来的惯例（SLIP-132），用前缀暗示“请生成 P2SH-P2WPKH / P2WPKH 地址”。Alice 账户节点的 xpub 形式是 `xpub6CfVvuB2…`，和 zpub 解码后只差前 4 个字节。这种“用前缀表示脚本类型”的做法越来越少见：描述符（[[descriptors]]）直接写明脚本类型和路径，只用普通的 xpub；Taproot 的 BIP86 也用普通 xpub。

还要注意，扩展公钥**不记录完整路径**：它只知道自己在第几层、是父节点的第几个孩子、父指纹是什么。拿着一个 xpub 去恢复钱包，还得知道它来自哪条路径、该生成哪种地址，这正是下一课 [[derivation-paths]] 的主题。

### ⑥ 为什么这一设计撑起了今天的钱包

回头看，BIP32 用两个小技巧解决了三个大问题：

| 问题 | BIP32 的答案 |
|---|---|
| 备份会过期 | 确定性：一颗种子推出全部钥匙，只备份一次 |
| 看账也得拿私钥 | 普通派生的线性：$K_i = I_L G + K_{\text{par}}$，扩展公钥只能看不能花 |
| 一把钥匙泄露，全部完蛋 | 硬化派生：泄露被关在一个账户（或一棵子树）里 |

今天几乎所有比特币钱包都建立在 BIP32 上：硬件钱包只导出账户级扩展公钥，手机和电脑软件据此管理地址；Bitcoin Core 的描述符钱包在内部保存扩展私钥，按描述符里的路径派生；多签和 Taproot 钱包也用同一棵树组织各自的钥匙。

它也有明确的边界：扩展密钥本身不说明脚本类型；扩展公钥泄露会暴露整个账户的隐私；普通子私钥和扩展公钥同时泄露会丢掉整个账户。理解了这三条，你就理解了钱包软件里大部分“为什么要这样设计”。

## @analogy
把扩展公钥想成一台**挂锁工厂**。

Alice 的钥匙圈（私钥一侧）能开 Alice 名下的任何一把锁。Alice 可以把一台挂锁工厂（zpub）交给自己的网店：每来一位顾客，工厂就按编号造一把新的、打开着的挂锁（收款地址），顾客用它把币锁上。工厂能造出无穷多把锁，但造不出任何一把钥匙；网店老板能数出锁里一共锁了多少币，却一枚也取不出来。而钥匙圈和工厂按同一张图纸运转，所以第 37 号锁一定能被第 37 号钥匙打开，谁都不用事先登记。

工厂之上还有更高层的车间（用途、币种、账户），它们之间隔着防火门（硬化派生）：工厂的图纸只能往下看，看不到上面的车间。

这个比喻有一处要改。真实世界里，拿到一把钥匙再加上工厂图纸，也没法倒推出所有钥匙；BIP32 里却可以：普通子私钥加扩展公钥，一次减法就能反推出上一层的私钥。这就是为什么防火门必须装在账户这一层，也是为什么“交出了 xpub 的钱包里，一把钥匙都不能单独外泄”。

## @misconceptions
- **“每个地址的私钥都要单独备份。”** —— 不需要。HD 钱包的每一把私钥都能从种子重新算出来，备份种子（助记词）就够了，这正是 BIP32 取代“钥匙池”的原因。
- **“扩展公钥泄露只是隐私问题，币绝对安全。”** —— 单独泄露时是这样。可一旦同一账户里任何一把普通子私钥也泄露，一次减法就能反推出父私钥，整个账户都会被掏空。
- **“硬化更安全，那就把每一层都设成硬化。”** —— 那样扩展公钥就派生不出任何地址，观察钱包、网店服务器、硬件钱包配套软件全都无法工作。标准做法是上层硬化、下层普通，各取所长。
- **“链码只是可有可无的随机填充。”** —— 链码正是扩展公钥和普通公钥的区别。没有它，任何见过你某个公钥的人都能派生出它的所有孩子。
- **“xpub 就是加密过的私钥。”** —— 不是。xpub 是公钥加链码，里面没有任何私钥信息；xprv 才包含私钥。
- **“HD 钱包的地址总有一天会用完。”** —— 每条链有 $2^{31} \approx 21$ 亿个普通序号，账户也有 $2^{31}$ 个。用完是不可能的事。

## @takeaways
- HD 钱包从一颗种子确定性地派生出整棵钥匙树：主密钥由 $\text{HMAC-SHA512}(\text{“Bitcoin seed”}, \text{seed})$ 得到，只需备份一次。
- 每一步派生：$I = \text{HMAC-SHA512}(c_{\text{par}}, \text{data})$，$k_i = (I_L + k_{\text{par}}) \bmod n$，$c_i = I_R$。
- 普通孩子可以只用公钥派生：$K_i = I_L \cdot G + K_{\text{par}}$。扩展公钥（公钥 + 链码）能看到全部地址，不能花钱，也派生不了硬化孩子。
- 扩展公钥 + 任一普通子私钥 ⇒ 父私钥：$k_{\text{par}} = k_i - I_L$。硬化层把损失关在一个账户里。
- 扩展密钥是 78 字节：版本、深度、父指纹、序号、链码、密钥；xpub/ypub/zpub 只差版本号，指纹是钥匙的 4 字节名牌。

## @quiz
1. 从种子生成主密钥时，HMAC-SHA512 输出的 64 字节分别用来做什么？
   - [ ] 前 32 字节是主公钥，后 32 字节是主私钥
   - [x] 前 32 字节是主私钥，后 32 字节是主链码
   - [ ] 两半异或得到主私钥
   - [ ] 前 32 字节是第一个地址，后 32 字节是校验和
   > $k_m = I_L$，$c_m = I_R$。主公钥不在输出里，而是由 $k_m \cdot G$ 算出来的。
2. 一个记账软件只拿到了 Alice 账户的 zpub。下面哪件事它做得到？
   - [ ] 签名一笔付款给 Bob 的交易
   - [ ] 派生出硬化子钥 `…/0'`
   - [x] 算出 Alice 这个账户将来的第 50 个收款地址
   - [ ] 反推出 Alice 的主私钥
   > 普通派生只需要公钥和链码，所以它能算出任意序号的收款地址。签名需要私钥；硬化派生需要父私钥；从 zpub 往上推更是不可能。
3. Mallory 拿到了 Alice 账户的 zpub，以及 `…/0/5` 这一把子私钥。最坏的结果是什么？
   - [ ] 只有 `…/0/5` 这一个地址上的币有危险
   - [x] 这个账户里所有地址的币都有危险，但主密钥和其他账户仍然安全
   - [ ] Alice 的主密钥和所有账户都被攻破
   - [ ] 什么也不会发生，因为 zpub 不含私钥
   > 两次 $k_{\text{par}} = k_i - I_L$ 就能从 `…/0/5` 爬到账户私钥，于是整个账户暴露。账户那一层是硬化的 $0'$，再往上需要上一层的私钥，爬不上去。
4. 为什么普通子钥满足 $K_i = I_L \cdot G + K_{\text{par}}$？
   - [ ] 因为 HMAC-SHA512 的输出本身就是椭圆曲线上的点
   - [x] 因为 $k_i = I_L + k_{\text{par}}$，而标量乘法对加法是线性的：$(a+b)G = aG + bG$
   - [ ] 因为链码在两边互相抵消
   - [ ] 这只是一个近似，偶尔会不相等
   > 两边乘以 $G$：$k_i G = I_L G + k_{\text{par}} G = I_L G + K_{\text{par}}$。这是精确的等式，$\bmod n$ 也不影响它，因为 $nG$ 是无穷远点。
5. 为什么标准路径把“账户”这一层设成硬化，而把地址序号设成普通？
   - [ ] 硬化派生计算更快
   - [ ] 普通派生生成的地址更短
   - [x] 硬化层挡住“扩展公钥 + 子私钥”的反推，普通层让账户级扩展公钥能生成地址
   - [ ] 这只是历史习惯，没有安全上的原因
   > 两种派生各有代价：硬化能隔离泄露，但只有私钥能派生；普通能让观察钱包工作，但会带来反推风险。标准路径把两者放在各自最合适的位置。
6. Alice 的 zpub 和同一节点的 xpub 相比，差别在哪里？
   - [ ] zpub 里多存了私钥
   - [ ] zpub 用的是另一条椭圆曲线
   - [x] 只有开头 4 字节的版本号不同，钥匙数据完全相同
   - [ ] zpub 是 xpub 再做一次哈希得到的
   > 版本号只改变 Base58 前缀，用来暗示“生成 P2WPKH 地址”。深度、父指纹、序号、链码和公钥都一模一样。

## @further
- [BIP32 原文](https://github.com/bitcoin/bips/blob/master/bip-0032.mediawiki) —— CKD 公式、序列化格式、安全性讨论和测试向量。
- [learnmeabitcoin：Extended Keys](https://learnmeabitcoin.com/technical/keys/hd-wallets/extended-keys/) —— 带图解和计算器的 xpub/xprv 讲解。
- [Bitcoin Wiki：Deterministic wallet](https://en.bitcoin.it/wiki/Deterministic_wallet) —— 从早期确定性钱包到 BIP32 的演变。
- [SLIP-132：扩展密钥的版本号](https://github.com/satoshilabs/slips/blob/master/slip-0132.md) —— ypub、zpub 等前缀的登记表。
- [《精通比特币》第 3 版](https://github.com/bitcoinbook/bitcoinbook) —— 钱包一章把 BIP32/39/44 放在一起讲，开源免费。

## @next
Alice 的币在 `m/84'/0'/0'/0/0` 上。可为什么是 84'？为什么有人恢复助记词后看到余额是 0，币却一枚没丢？下一课 [[derivation-paths]] 逐段读懂这串路径。
