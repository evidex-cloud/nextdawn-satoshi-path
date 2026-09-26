---
id: descriptors
prereqs: script, address-types, timelocks, hd-wallets, derivation-paths
demo: descriptors
---

# 输出描述符与 Miniscript：把钱包写成一行字

## @hook
12 个单词能还原你的钥匙，却还原不了你的钱包：同一把钥匙至少能用四种方式锁住币，钱包猜错一种，余额就显示为 0。**输出描述符**用一行文字写清楚“哪些脚本是你的”，末尾再加 8 个字符的校验和。**Miniscript** 把这行字扩展成完整的花费策略，比如“Alice 随时可花，或者继承人一年后可花”。

## @bridge
在 [[hd-wallets]] 里，一颗种子长出了一棵钥匙树；[[derivation-paths]] 给每根树枝起了名字。可钥匙不等于锁。[[script]] 讲过，锁是一段小程序；[[address-types]] 讲过，同一把公钥可以包进好几种锁。这一课把“钥匙、路径、脚本”写进同一行字：软件能读，人也能备份。它打磨的是第 ① 把钥匙：所有权。只有准确说出“哪些锁是我的”，钱包才能找到、证明并花掉这些币。它也为接下来的 [[psbt]] 和 [[multisig]] 铺好了路。

## @intuition
### 12 个单词没说出口的事

Alice 装了一个新的钱包 App，输入那 12 个教学单词，然后盯着屏幕上的余额：0。币一分没少，只是 App 找错了地方。

Alice 的种子在 `m/84'/0'/0'/0/0` 派生出一把公钥 `02945066…665e`。这一把钥匙可以放进好几种不同的锁，每种锁都有自己的地址：

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="同一把公钥包进四种脚本模板，得到四个不同地址">
<defs><marker id="descriptors-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="95" width="170" height="60" rx="10" class="fx-hl"/>
<text x="105" y="120" text-anchor="middle" class="fx-t-b">同一把公钥</text>
<text x="105" y="140" text-anchor="middle" class="fx-mono">02945066…665e</text>
<line x1="190" y1="125" x2="268" y2="37" class="fx-line" marker-end="url(#descriptors-ah1)"/>
<line x1="190" y1="125" x2="268" y2="97" class="fx-line" marker-end="url(#descriptors-ah1)"/>
<line x1="190" y1="125" x2="268" y2="157" class="fx-line-ok" marker-end="url(#descriptors-ah1)"/>
<line x1="190" y1="125" x2="268" y2="217" class="fx-line" marker-end="url(#descriptors-ah1)"/>
<rect x="270" y="15" width="390" height="44" rx="8" class="fx-box"/><text x="282" y="34" class="fx-t-b">pkh(…)</text><text x="282" y="51" class="fx-mono">19WG9Q9hViXnGqqDUMtQFdNKoSY5XzYFYs</text>
<rect x="270" y="75" width="390" height="44" rx="8" class="fx-box"/><text x="282" y="94" class="fx-t-b">sh(wpkh(…))</text><text x="282" y="111" class="fx-mono">396SScuYcmkVqWkmXLbo9S3PrYnhnKGdp8</text>
<rect x="270" y="135" width="390" height="44" rx="8" class="fx-ok"/><text x="282" y="154" class="fx-t-b">wpkh(…) ← 币在这里</text><text x="282" y="171" class="fx-mono">bc1qt4ymv86vm3ufpx4k2awuepeav2tx3fhkt4awv7</text>
<rect x="270" y="195" width="390" height="44" rx="8" class="fx-box"/><text x="282" y="214" class="fx-t-b">tr(…)</text><text x="282" y="231" class="fx-mono">bc1pvs82c8d92nvwytztpzv2k7yhtswtzxc9vrjf5r7dgv99…</text>
</svg>
<figcaption>图 1 · 同一把公钥放进四种脚本模板。只有 wpkh 这把锁收到过 Alice 的 80,000 聪；只扫描另外三种的 App 什么也看不到。图中每个地址都是用 Alice 的真实教学密钥算出来的。</figcaption>
</figure>

要找到 Alice 的币，钱包需要知道三件事：**用哪些钥匙**（账户 xpub 以及它的来历）、**哪条分支、哪段编号**（收款 `/0/*`，找零 `/1/*`）、**哪种脚本模板**（这里是 `wpkh`，原生隔离见证）。很多年里，钱包靠不成文的约定传递这些信息：“purpose 是 84 就代表 bc1q”“zpub 就代表原生隔离见证”。一旦你同时用两个约定不一致的钱包，或者用到单签以外的东西，约定就失灵了。

### Alice 的整个钱包，写成一行

输出描述符（output descriptor）把这三件事明明白白写下来。下面是 Alice 的收款链，用真实密钥算出：

`wpkh([0f8847fa/84h/0h/0h]xpub6CfVvuB2ZE…Svy83cvXvUcCfhafi/0/*)#8nfus8x2`

<figure>
<svg viewBox="0 0 700 190" role="img" aria-label="描述符的结构">
<rect x="10" y="30" width="70" height="44" rx="6" class="fx-hl"/><text x="45" y="58" text-anchor="middle" class="fx-mono">wpkh(</text>
<rect x="80" y="30" width="210" height="44" rx="6" class="fx-blue"/><text x="185" y="58" text-anchor="middle" class="fx-mono">[0f8847fa/84h/0h/0h]</text>
<rect x="290" y="30" width="190" height="44" rx="6" class="fx-box2"/><text x="385" y="58" text-anchor="middle" class="fx-mono">xpub6CfV…hafi</text>
<rect x="480" y="30" width="70" height="44" rx="6" class="fx-purple"/><text x="515" y="58" text-anchor="middle" class="fx-mono">/0/*</text>
<rect x="550" y="30" width="20" height="44" rx="6" class="fx-hl"/><text x="560" y="58" text-anchor="middle" class="fx-mono">)</text>
<rect x="575" y="30" width="115" height="44" rx="6" class="fx-ok"/><text x="632" y="58" text-anchor="middle" class="fx-mono">#8nfus8x2</text>
<text x="45" y="98" text-anchor="middle" class="fx-t-hl">脚本</text>
<text x="45" y="116" text-anchor="middle" class="fx-t-sm">模板</text>
<text x="185" y="98" text-anchor="middle" class="fx-t-blue">密钥来源</text>
<text x="185" y="116" text-anchor="middle" class="fx-t-sm">主指纹 + 路径</text>
<text x="385" y="98" text-anchor="middle" class="fx-t">账户公钥</text>
<text x="385" y="116" text-anchor="middle" class="fx-t-sm">能派生，不能花</text>
<text x="515" y="98" text-anchor="middle" class="fx-t">子钥匙</text>
<text x="515" y="116" text-anchor="middle" class="fx-t-sm">收款分支，所有编号</text>
<text x="632" y="98" text-anchor="middle" class="fx-t-ok">校验和</text>
<text x="632" y="116" text-anchor="middle" class="fx-t-sm">专抓抄写错误</text>
<text x="350" y="160" text-anchor="middle" class="fx-t-sm">从里往外读：取 xpub，派生 /0/i，把每把子公钥包进 wpkh() → 锁定脚本 → 地址</text>
</svg>
<figcaption>图 2 · 描述符由五部分组成。脚本函数说明锁怎么造，来源说明钥匙从哪来，xpub 提供钥匙，后缀选定分支，校验和保护整行字。</figcaption>
</figure>

从里往外读：拿到扩展公钥，对每个编号 $i$ 派生子钥匙 `0/i`，把每把子公钥包进 `wpkh` 模板，就得到这个钱包拥有的全部锁定脚本（以及地址）。方括号里的部分叫**密钥来源**（key origin），计算地址时根本用不到它。它是写给签名设备看的：“这个 xpub 是指纹为 `0f8847fa` 的主钥匙在 `84h/0h/0h` 处的孩子”。硬件钱包正是靠这条信息找到自己的私钥（在 PSBT 里你还会再见到这些字节）。

注意，这里的钥匙写成 `xpub`，而 Alice 的钱包 App 显示的是 `zpub`。两者编码的是同一把公钥和同一个链码，只有开头 4 个字节的版本前缀不同。zpub 前缀是一种约定（SLIP-132），把脚本类型偷偷塞进钥匙字符串里。描述符把脚本类型放回它该在的位置，也就是函数名里，所以普通的 `xpub` 就够了。

::demo[descriptors-checksum]

> [!THINK] 一位朋友建了一个 2-of-3 多签，只备份了三颗种子，没有描述符，也没记 xpub。两颗种子完好，第三颗在水灾里毁了。三把里有两把，按说够了。这位朋友能花钱吗？
> 先预测，再打开答案。
> ---
> 只有在能重建第三把**公钥**的情况下才行。锁是一段列出全部三把公钥的脚本，花费时必须把这段脚本原样亮出来。两颗种子能做出两个签名，可没有第三个 xpub，就还原不出链上那个哈希所对应的脚本。描述符里装着三个 xpub 和确切的模板，所以**每位共同签名人都应该备份描述符**，而不只是自己的种子。[[multisig]] 会再回到这条规则。

## @mechanics
### ① 语法：脚本表达式与密钥表达式

描述符是一门小语言。**脚本表达式**说明锁定脚本怎么搭；**密钥表达式**说明公钥从哪来。脚本函数分散在一组 BIP 里：

| 函数 | 生成 | 规范 |
|---|---|---|
| `pk(K)`、`pkh(K)`、`sh(S)` | 裸公钥、P2PKH、P2SH | BIP381 |
| `wpkh(K)`、`wsh(S)` | P2WPKH、P2WSH | BIP382 |
| `multi(k,K1,…)`、`sortedmulti(k,K1,…)` | CHECKMULTISIG 脚本 | BIP383 |
| `raw(HEX)`、`addr(ADDR)` | 直接给出脚本或地址 | BIP385 |
| `tr(K)` 或 `tr(K,TREE)` | P2TR 密钥路径，可附脚本叶子 | BIP386 |
| `multi_a`、`sortedmulti_a` | Tapscript 多签（OP_CHECKSIGADD） | BIP387 |

BIP380 规定共同的规则：密钥表达式、`#` 校验和、以及嵌套方式。嵌套和真实的脚本结构一一对应：`sh(wpkh(K))` 就是在 P2WPKH 程序外面再套一层 P2SH，正是图 1 里那个“3…”地址。

密钥表达式可以是一把十六进制公钥、一把 WIF 私钥，或者一个扩展密钥后面跟着派生步骤。`/*` 表示“所有编号”；写成 `84h`（或 `84'`）的一步是硬化派生。可选的来源 `[指纹/路径]` 记录钥匙的家谱。指纹是主公钥 HASH160 的前 4 个字节：

$$
\text{fp} = \HASHONE\big(K_{\text{master}}\big)_{[0..3]}
$$

- $K_{\text{master}}$：33 字节的压缩主公钥（见 [[hd-wallets]]）；
- $\HASHONE$：先 SHA-256 再 RIPEMD-160，也就是地址里用的那个 20 字节哈希；
- $[0..3]$：只保留前 4 个字节。

> [!EXAMPLE] Alice 的指纹
> Alice 的主公钥是 `03126dcf…ad5b`，它的 HASH160 以 `0f8847fa…` 开头，所以指纹是 `0f8847fa`。4 个字节一共有 $2^{32} \approx 43$ 亿种取值，你自己的几台设备几乎不可能撞车。指纹只是方便找钥匙的标签，不是安全机制。

由此得出两条实用规则。第一，**只含 xpub 的描述符什么也花不了**，但它会暴露这个钱包将来用到的每一个地址，要像银行流水一样私密保管。第二，描述符里也可以放 `xprv` 私钥，这样一行字就和种子一样敏感。

### ② 校验和：专抓抄写错误的 8 个字符

xpub 自带 Base58Check 校验和，可这一行里的其他部分没有任何保护。把 `84h` 写成 `48h`，或者把 `wpkh` 写成 `pkh`，得到的是一个完全合法、却完全**不同**的钱包，而且悄无声息地显示为空。所以 BIP380 在末尾加上 `#` 和 8 个字符，覆盖整行文本。

算法借用了 Bech32 地址的那套机器（见 [[address-types]]）：

1. 每个允许的字符在一张固定的 95 字符表里有一个位置 $v$。它贡献一个 5 比特的符号 $v \bmod 32$，同时记下组号 $\lfloor v/32 \rfloor$（0、1 或 2）。每攒够 3 个组号 $g_1, g_2, g_3$，就合成一个额外的符号 $9g_1 + 3g_2 + g_3$。
2. 这些符号送进有限域 GF(32) 上的 BCH 码多项式求余，得到一个 40 比特的数。
3. 把这个数切成 8 段 5 比特，用 Bech32 字母表 `qpzry9x8…` 写出来。

$$
c = \operatorname{polymod}\big(s_1, s_2, \dots, s_L, \underbrace{0, \dots, 0}_{8}\big) \oplus 1
$$

- $s_1, \dots, s_L$：描述符文本展开后的 5 比特符号；
- 8 个 0：给 8 个校验字符预留位置；
- $\operatorname{polymod}$：除以一个固定的 8 次生成多项式（在 GF(32) 上）后的余数；
- $\oplus 1$：最后异或 1，免得空输入或全零输入得到全零校验和；
- $c$：一个 40 比特的值，按 $8 \times 5$ 比特写出。

> [!EXAMPLE] Alice 描述符的前 5 个字符
> `w`、`p`、`k`、`h`、`(` 在字符表里的位置是 78、71、66、25、10。它们的符号依次是 $78 \bmod 32 = 14$，然后是 7、2、25、10。前三个字符都属于第 2 组，所以在 `k` 之后插入一个额外符号 $9 \cdot 2 + 3 \cdot 2 + 2 = 26$。于是 `wpkh(` 开头的符号流是 14、7、2、26、25、10……Alice 完整的 141 个字符展开成 188 个符号，结尾是 `#8nfus8x2`。把 `84h` 改成 `48h`，校验和变成 `#d6nqd6mj`：导入它的钱包会直接拒绝。

它有多强？一段被随机破坏的文本逃过检查的概率是

$$
P(\text{漏检}) = 2^{-40} \approx 9.1 \times 10^{-13}
$$

- $40$：校验和的比特数（$8$ 个字符 $\times$ $5$ 比特）；
- 这个公式假设被破坏的文本相当于随机。

少量的抄写错误表现更好：这种编码的设计保证，在正常长度的描述符里，它们**一定**会被抓到。上面的内嵌演示把 Alice 描述符的每一种单字符替换都试了一遍，一共 $141 \times 94 = 13{,}254$ 种，没有一种能保住原来的校验和。算法自带的测试向量 `raw(deadbeef)#89f8spxm` 也能分毫不差地复现。

> [!WARN] 校验和不是签名
> 任何人都能算校验和，包括篡改你描述符的恶意软件。校验和防的是意外（备份纸被蹭花、抄错一个字符），防不了攻击者。要确认描述符没被篡改，就在每台硬件设备自己的屏幕上核对指纹和 xpub。

### ③ 从一行字到一个会“盯盘”的钱包

带 `*` 的描述符是一张能生成无穷多个脚本的配方。钱包逐个编号展开，在最后一个用过的地址后面预留一段未使用的地址（也就是 [[derivation-paths]] 里讲的间隔上限），然后在链上盯住这些锁定脚本。一个完整的单签钱包通常是两行描述符：收款 `/0/*` 和找零 `/1/*`。BIP389 还允许把两行合写成一行：`/<0;1>/*`。

同一套写法可以直接扩展到多人共管。Alice 计划中的储蓄金库是三台设备组成的 2-of-3，每台都用 BIP48 路径 `48h/0h/0h/2h`（`2h` 表示原生 P2WSH）：

`wsh(sortedmulti(2,[0f8847fa/48h/0h/0h/2h]xpub6E62…/0/*,[fccc06e7/48h/0h/0h/2h]xpub6DXz…/0/*,[33c04ae3/48h/0h/0h/2h]xpub6Ejv…/0/*))#ry9w68s6`

对每个编号，钱包派生三把子公钥，按字节排序（`sortedmulti`，所以备份里钥匙的先后顺序无所谓），拼出 `OP_2 <K1> <K2> <K3> OP_3 OP_CHECKMULTISIG`，用 SHA-256 哈希，得到一个 62 个字符的 `bc1q…` P2WSH 地址。这段见证脚本的大小由模板决定：

$$
\text{size}(\text{m-of-n}) = \underbrace{1}_{\texttt{OP\_m}} + \underbrace{34\,n}_{\text{push} + \text{33-byte key}} + \underbrace{1}_{\texttt{OP\_n}} + \underbrace{1}_{\texttt{CHECKMULTISIG}}\ \text{字节}
$$

- $n$：公钥个数；每把公钥占 1 字节的压栈操作码加 33 字节；
- 另外三个单字节：两个小整数操作码和最后的 CHECKMULTISIG。

> [!EXAMPLE] Alice 的 2-of-3
> $1 + 34 \times 3 + 1 + 1 = 105$ 字节，和演示里算出的一致。花费时这段脚本放在见证里，每字节只算 1 个重量单位而不是 4 个。这是 P2WSH 多签比老式 P2SH 多签便宜得多的原因之一。

| 模板 | 锁定脚本 | 地址 | 输入成本（典型） |
|---|---|---|---|
| `pkh` | `OP_DUP OP_HASH160 <20> OP_EQUALVERIFY OP_CHECKSIG` | `1…` | ≈ 148 vB |
| `sh(wpkh)` | `OP_HASH160 <20> OP_EQUAL` | `3…` | ≈ 91 vB |
| `wpkh` | `OP_0 <20>` | `bc1q…`（42 字符） | ≈ 68 vB |
| `tr` | `OP_1 <32>` | `bc1p…`（62 字符） | ≈ 57.5 vB |
| `wsh(sortedmulti(2,…三把钥匙))` | `OP_0 <32>` | `bc1q…`（62 字符） | ≈ 104.5 vB |

> [!FACT] 截至 2026 年 9 月
> Bitcoin Core 的钱包只剩描述符钱包一种。从 30.0（2025 年 10 月）起，旧的 Berkeley DB 钱包既不能新建也不能加载；`migratewallet` 负责转换，`dumpprivkey`、`dumpwallet`、`addmultisigaddress` 等旧 RPC 已被移除。`getdescriptorinfo` 给一行描述符补上校验和，`deriveaddresses` 把它展开成地址，`listdescriptors` 和 `importdescriptors` 用来整体搬运钱包。提醒一句：30.0 和 30.1 有一个迁移 bug，在一种少见的配置下（未命名的旧钱包、自定义钱包目录、开启了剪枝）可能删掉钱包目录；30.2 在 2026 年 1 月修复了它。迁移之前先备份。

### ④ Miniscript：能被推理的花费策略

描述符覆盖了常见模板。那“Alice 随时能花，或者 Alice 的哥哥一年后能花”呢？原始 Script 写得出来，可手写脚本很危险：每个分支真的都有办法满足吗？第三方能不能在传播途中改动见证？花费时最多需要多大的见证，手续费才估得准？对任意 Script，这些问题都很难回答。

**Miniscript**（Wuille、Poelstra 和 Kanjalkar，2019 年）的办法是给 Script 立规矩：只允许一组可以拼装的片段，每个片段对应一段固定的操作码，每个片段都有软件能检查的类型。它分三层：

<figure>
<svg viewBox="0 0 680 270" role="img" aria-label="继承示例的策略、Miniscript 树与 Script">
<defs><marker id="descriptors-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="12" width="660" height="36" rx="8" class="fx-box2"/>
<text x="22" y="35" class="fx-t-b">策略</text><text x="120" y="35" class="fx-mono">or(99@pk(A), 1@and(pk(H), older(52560)))</text>
<rect x="290" y="70" width="100" height="34" rx="8" class="fx-hl"/><text x="340" y="92" text-anchor="middle" class="fx-mono">or_d</text>
<rect x="150" y="130" width="110" height="34" rx="8" class="fx-blue"/><text x="205" y="152" text-anchor="middle" class="fx-mono">pk(A)</text>
<rect x="420" y="130" width="110" height="34" rx="8" class="fx-hl"/><text x="475" y="152" text-anchor="middle" class="fx-mono">and_v</text>
<rect x="340" y="188" width="110" height="34" rx="8" class="fx-purple"/><text x="395" y="210" text-anchor="middle" class="fx-mono">v:pk(H)</text>
<rect x="500" y="188" width="140" height="34" rx="8" class="fx-teal"/><text x="570" y="210" text-anchor="middle" class="fx-mono">older(52560)</text>
<line x1="320" y1="104" x2="215" y2="128" class="fx-line" marker-end="url(#descriptors-ah3)"/>
<line x1="360" y1="104" x2="465" y2="128" class="fx-line" marker-end="url(#descriptors-ah3)"/>
<line x1="455" y1="164" x2="405" y2="186" class="fx-line" marker-end="url(#descriptors-ah3)"/>
<line x1="495" y1="164" x2="560" y2="186" class="fx-line" marker-end="url(#descriptors-ah3)"/>
<text x="20" y="100" class="fx-t-sm">Miniscript 树</text>
<text x="20" y="252" class="fx-t-sm">Script：</text><text x="80" y="252" class="fx-mono">&lt;A&gt; CHECKSIG IFDUP NOTIF &lt;H&gt; CHECKSIGVERIFY &lt;52560&gt; CSV ENDIF</text>
</svg>
<figcaption>图 3 · 三个层次。人写策略（99@ 和 1@ 这两个权重告诉编译器哪条分支常用）；编译器选出一棵 Miniscript 树，每个节点都是一个有固定 Script 译法的片段；最终的 Script 共 78 字节，哈希后放进一个 P2WSH 输出。</figcaption>
</figure>

这里用到的片段：

| 片段 | Script | 含义 |
|---|---|---|
| `pk(K)` | `<K> OP_CHECKSIG` | 给了 K 的有效签名，就留下“真” |
| `v:pk(K)` | `<K> OP_CHECKSIGVERIFY` | 同上，但不成立就直接中止脚本 |
| `older(n)` | `<n> OP_CHECKSEQUENCEVERIFY` | 这枚币至少已经确认了 $n$ 个区块（[[timelocks]]） |
| `after(n)` | `<n> OP_CHECKLOCKTIMEVERIFY` | 必须过了某个绝对高度或时间 |
| `and_v(X,Y)` | `[X] [Y]` | 先 X（负责校验），再 Y |
| `or_d(X,Z)` | `[X] OP_IFDUP OP_NOTIF [Z] OP_ENDIF` | 先试 X；X 留下“假”，就转去 Z |
| `multi(k,…)` | `<k> <K1> … <Kn> <n> OP_CHECKMULTISIG` | n 把里的 k 个签名 |

时间锁的单位是区块。一年大约是

$$
n = 144\ \tfrac{\text{块}}{\text{天}} \times 365\ \text{天} = 52{,}560\ \text{块}
$$

- $144$：按平均 10 分钟一块，每天的区块数（见 [[difficulty]]）；
- $365$：Alice 想要的延迟天数。

按区块计的相对时间锁只有 16 比特，上限是 65,535 块，约 455 天；52,560 在范围内。出块时间是随机的，所以“一年”的意思是“大约一年”。

**类型**承担了安全检查。每个片段都有类型，比如“成功时压入非零值”（B）或者“只做校验、不压入任何东西”（V）。`or_d` 要求它的第一个分支能被干净地**否定**，也就是留下一个确切的 0。这就是继承人的见证写成 `<sig_H> <>` 的原因：那个空元素是给 Alice 的 `CHECKSIG` 一个刻意的、格式正确的“不”，让 `OP_IFDUP OP_NOTIF` 把执行引向时间锁分支。软件还能从类型推出每条路径最坏情况下的见证大小：签名按最大 73 字节算，Alice 的路径是 154 个重量单位，继承人的路径是 155 个。币还没锁进去，手续费就已经能精确估出来。

::demo[descriptors-policy]

> [!ALICE] Alice 草拟继承方案
> Alice 希望储蓄平时只有自己能动，但万一出了意外，钱也不会永远锁死。策略 `or(99@pk(A),1@and(pk(H),older(52560)))` 说的正是这个。钱包把它存成描述符 `wsh(or_d(pk(A),and_v(v:pk(H),older(52560))))`，A 和 H 换成真实的 xpub。有个细节：时钟从**每一枚币**被确认时开始走，所以 Alice 至少每年要把币挪动（刷新）一次，才能让哥哥那条分支一直锁着。[[multisig]] 会把它扩展成一套完整的托管设计。

Taproot 还提供了第二种形状。`tr(K,{leaf1,leaf2})` 把密钥路径放在外面，把 Miniscript 叶子藏进一棵树里，花费时只暴露真正用到的那片叶子。Tapscript 还用 `multi_a`（基于 OP_CHECKSIGADD）取代了 CHECKMULTISIG。[[taproot]] 会亲手搭这样的树。

### ⑤ 为什么重要，以及现状（2026 年 9 月）

- **备份。**种子加描述符才是完整的备份：钥匙，加上锁的确切形状。对遵循标准路径的单签钱包，描述符主要是省去猜测；对多签和 Miniscript 钱包，它必不可少。
- **硬件钱包。**签名设备越来越多地**注册**描述符（BIP388 的“钱包策略”是一种为小屏幕设计的紧凑写法）。注册过的设备能证明某个找零输出确实属于同一个策略，你会在 [[psbt]] 里看到这项检查。
- **互通。**描述符是标准文本，所以在一个程序里建的钱包，可以在另一个程序里观察，再用第三家厂商的硬件签名。
- **新语法还在陆续出现。**BIP390 为 MuSig2 聚合公钥定义了 `musig()` 密钥表达式，BIP392 提议用 `sp()` 表示静默支付（草案状态）。各钱包的支持程度不一，用之前先确认。

## @analogy
种子像一台**配钥匙的机器**：给它一个编号，它就配出一把钥匙。可一堆钥匙不会告诉你，它们开的是哪栋楼、哪一层、哪扇门。

描述符是和机器放在一起的那张**索引卡**：“用 84/0/0 这个模子配出的钥匙，开的是收款街上的 bc1q 门，从 0 号往后排；找零放在找零街。”有了这张卡，你信任的人即使从没来过你家，也能找到每一扇门。卡片末尾还有一个**校验码**，像银行账号里的校验位：抄错一个字符，校验码就对不上，谁也不会走错街。

Miniscript 则是这栋楼的**门禁规则**，而且是按严格的法律模板写的，不是随手写的大白话：“Alice 的钥匙随时能开金库；哥哥的钥匙要等一年没有动静之后才能开。”模板严格，检查员（钱包软件）就能证明规则里没有漏洞，还能提前知道每扇门要填多少文书（见证字节）。

这个比喻有一处不准。真正的索引卡被小偷看到也无妨。描述符不是钥匙，小偷拿着它花不了钱，但它列出了你将来会用到的每一个地址。它落到陌生人手里，你损失的是隐私，不是币。

## @misconceptions
- **“我的 12 个单词就是完整备份。”** —— 它们能还原钥匙，还原不了锁。标准单签钱包通常可以挨个试常见路径找回来；多签、Miniscript、非标准路径和带密码短语的钱包，没有描述符（或者全部 xpub 加上确切模板）就重建不出来。
- **“描述符和种子一样机密。”** —— 普通描述符里只有公钥，谁也没法用它花钱。但它暴露你所有的地址和余额，所以要私密保管。例外是含 `xprv` 私钥的描述符，那种要当作种子对待。
- **“有了校验和，描述符就不怕篡改了。”** —— 校验和只检测意外错误。任何人（包括恶意软件）都能给改过的内容算出一个有效的校验和。要在设备屏幕上核对 xpub 和指纹。
- **“zpub 和 xpub 是两把不同的钥匙。”** —— 它们是同一把公钥和同一个链码，只是 4 字节前缀不同。描述符用普通 xpub，脚本类型写在函数名里。
- **“Miniscript 需要软分叉。”** —— Miniscript 是一种有纪律地书写**现有** Script 的方法，每个片段都编译成今天就有效的操作码。继承、衰减多签这些策略现在就能在主网上用。

## @takeaways
- 种子给你钥匙；描述符给你**钥匙 + 来源 + 分支 + 脚本模板**，这正是钱包找到并花掉自己的币所需的全部信息。
- 密钥来源 `[指纹/路径]` 不改变任何地址，它告诉签名设备该用哪把私钥。
- BIP380 的 8 字符校验和能抓住少量抄写错误，随机破坏漏检的概率约为 $2^{-40}$；它是查错，不是认证。
- Miniscript 把人写的策略变成可分析的 Script：类型保证每条分支都能被满足，币锁进去之前就知道最坏情况的见证大小。
- 截至 2026 年 9 月，Bitcoin Core 的钱包只有描述符钱包；把描述符和种子放在一起备份，多签尤其如此。

## @quiz
1. Alice 在新 App 里恢复了 12 个单词，余额显示为 0，而币其实在 `bc1q…` 地址上。最可能的原因是什么？
   - [ ] 恢复过程中币被偷了
   - [x] App 用了别的脚本模板或路径（比如 `m/44'/…` 下的 `pkh`），盯的是从没收过币的地址
   - [ ] 校验和错了，所以种子派生出了别的钥匙
   - [ ] App 必须先下载完整个区块链，钥匙才能用
   > 种子给出的钥匙是对的，但同一把钥匙换一个模板（或换一条路径）就得到完全不同的地址。选回 `84h/0h/0h` 下的 `wpkh`，余额就回来了，什么也没丢。
2. 在 `wpkh([0f8847fa/84h/0h/0h]xpub…/0/*)#8nfus8x2` 里，哪一部分让硬件钱包找到该用哪把私钥签名？
   - [ ] 校验和 `#8nfus8x2`
   - [ ] 函数名 `wpkh`
   - [x] 密钥来源 `[0f8847fa/84h/0h/0h]`
   - [ ] 通配符 `/*`
   > 来源说的是“这个 xpub 是指纹为 0f8847fa 的主钥匙在 84h/0h/0h 处的孩子”。设备拿指纹和自己的主钥匙比对，再沿路径派生。来源完全不影响地址。
3. 有人照着纸上的备份重新输入描述符，把 `84h` 打成了 `48h`。导入时会怎样？
   - [ ] 钱包照样导入，悄悄显示一组不同的空地址
   - [x] 校验和对不上，钱包拒绝这一行
   - [ ] xpub 自带的 Base58Check 校验和会发现它
   - [ ] 没影响，因为路径只是注释
   > xpub 的校验和只覆盖 xpub 本身。描述符的校验和覆盖每一个字符，改动后的文本算出的是 `#d6nqd6mj` 而不是 `#8nfus8x2`，所以导入会失败，而不是悄无声息地建出一个错的钱包。
4. Alice 手里有一个 2-of-3 多签的两颗种子。描述符从没保存过，第三位共同签名人的 xpub 也找不到了。Alice 能花钱吗？
   - [ ] 能：两个签名满足 2-of-3，别的都不需要
   - [ ] 能，但要等某个时间锁到期
   - [x] 不能：花费时必须亮出见证脚本，而脚本里包含全部三把公钥，Alice 重建不出来
   - [ ] 不能，因为多签总是需要全部种子
   > P2WSH 承诺的是完整脚本的哈希。要花钱，Alice 必须拿出这段脚本原文，再加两个签名。缺了第三把公钥，脚本就还原不了。这就是每位共同签名人都该保存描述符的原因。
5. Alice 的策略编译成 `or_d(pk(ALICE),and_v(v:pk(HEIR),older(52560)))`。下面哪种说法正确？
   - [ ] 继承人随时能花，Alice 要等 52,560 块之后
   - [x] Alice 随时能花；继承人要等这枚币至少确认了 52,560 块（约一年）才能单独花
   - [ ] 一年后需要 Alice 和继承人一起签名
   - [ ] 一年后这枚币变成任何人都能花
   > `or_d` 先检查 Alice 的 `CHECKSIG`。Alice 的签名缺席（给一个空元素）时，执行转入第二个分支：需要继承人的签名，并且只有当这枚币的相对年龄至少 52,560 块时，`OP_CHECKSEQUENCEVERIFY` 才放行。

## @further
- [BIP380：输出脚本描述符的通用规则](https://github.com/bitcoin/bips/blob/master/bip-0380.mediawiki) —— 密钥表达式、校验和算法及其测试向量。
- [Bitcoin Core：descriptors.md](https://github.com/bitcoin/bitcoin/blob/master/doc/descriptors.md) —— 带大量实例的参考文档。
- [Pieter Wuille 的 Miniscript 页面](https://bitcoin.sipa.be/miniscript/) —— 片段表、类型系统，以及一个在线策略编译器。
- [Bitcoin Optech：输出脚本描述符](https://bitcoinops.org/en/topics/output-script-descriptors/) —— 历史和周报报道汇总。
- [Bitcoin Optech：Miniscript](https://bitcoinops.org/en/topics/miniscript/) —— 各钱包如何采用它。
- [BIP388：描述符钱包的钱包策略](https://github.com/bitcoin/bips/blob/master/bip-0388.mediawiki) —— 硬件钱包注册用的紧凑写法。
- [Bitcoin Core 30.0 发布说明](https://bitcoincore.org/en/releases/30.0/) —— 旧钱包的终结与 `migratewallet`。

## @next
描述符告诉联网电脑：哪些币是 Alice 的、该怎么解锁。可私钥绝不该碰那台电脑。一笔未签名的交易怎样走到离线的硬件钱包、被核对、被签名，再走回来？[[psbt]] 会逐字节跟着 Alice 的付款走完这条流水线。
