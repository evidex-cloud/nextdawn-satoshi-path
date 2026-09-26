---
id: contribute
prereqs: governance, run-node, rpc, build-tx, capstone
demo: contribute
---

# 读源码、做贡献，以及从这里继续

## @hook
你学过的每一条规则，都不在某本“官方规则手册”里，而是写在任何人都能读的 C++ 代码里。这一课给你一张地图：从“减半”“难度”“签名”找到对应的文件和函数；看一个改动怎样进入 Bitcoin Core，以及为什么“代码被合并”不等于“比特币变了”；最后看你可以从哪里继续。

## @bridge
[[capstone]] 把 Alice 的付款从钥匙一路剖到哈希；[[governance]] 讲过开发者只能提议，不能强迫任何人升级；[[run-node]] 和 [[rpc]] 让你把节点跑了起来。这一课打开那个节点的源码。它打磨的是第 ③ 把钥匙“规则”（规则就是每个节点实际运行的代码），也触及第 ④ 把钥匙“激励”：维护这份代码的人靠什么工作，审查为什么是最稀缺的资源。

## @intuition
### 规则写在哪里

比特币没有一份权威的“规格说明书”。白皮书只有 9 页，没写 2100 万上限，也没写 2016 块调整一次难度。事实上的规格，是网络里的节点实际运行的代码。截至 2026 年 9 月，约 83% 的可达节点运行 Bitcoin Core，约 17% 运行 Knots（这个比例一直在波动），而 Knots 本身是 Core 的一个分支。所以想知道“规则到底是什么”，最直接的办法就是读 Core 的源码，它就在 GitHub 上的 `bitcoin/bitcoin` 仓库里。

这份代码很大，但结构清楚。把课程里的概念按四把钥匙分组，每组大致对应几个目录：

<figure>
<svg viewBox="0 0 700 330" role="img" aria-label="Bitcoin Core 源码地图">
<text x="350" y="20" text-anchor="middle" class="fx-t-sm">github.com/bitcoin/bitcoin · src/ 下的主要位置（按四把钥匙分组）</text>
<rect x="10" y="34" width="336" height="130" rx="10" class="fx-blue"/>
<text x="24" y="58" class="fx-t-b">① 所有权：脚本与密码学</text>
<text x="24" y="82" class="fx-mono">script/interpreter.cpp</text><text x="220" y="82" class="fx-t-sm">EvalScript</text>
<text x="24" y="104" class="fx-mono">pubkey.cpp · key.cpp</text><text x="220" y="104" class="fx-t-sm">验签 / 签名</text>
<text x="24" y="126" class="fx-mono">secp256k1/</text><text x="220" y="126" class="fx-t-sm">椭圆曲线库</text>
<text x="24" y="148" class="fx-mono">wallet/ · script/descriptor.cpp</text>
<rect x="354" y="34" width="336" height="130" rx="10" class="fx-purple"/>
<text x="368" y="58" class="fx-t-b">② 顺序：工作量与链</text>
<text x="368" y="82" class="fx-mono">pow.cpp</text><text x="540" y="82" class="fx-t-sm">工作量 / 难度</text>
<text x="368" y="104" class="fx-mono">chain.cpp</text><text x="540" y="104" class="fx-t-sm">累计工作量</text>
<text x="368" y="126" class="fx-mono">consensus/merkle.cpp</text><text x="540" y="126" class="fx-t-sm">默克尔根</text>
<text x="368" y="148" class="fx-mono">primitives/block.h</text><text x="540" y="148" class="fx-t-sm">区块头</text>
<rect x="10" y="172" width="336" height="146" rx="10" class="fx-teal"/>
<text x="24" y="196" class="fx-t-b">③ 规则：验证、政策与网络</text>
<text x="24" y="220" class="fx-mono">validation.cpp</text><text x="220" y="220" class="fx-t-sm">连块 / 进池</text>
<text x="24" y="242" class="fx-mono">consensus/tx_check.cpp</text>
<text x="24" y="264" class="fx-mono">policy/policy.cpp</text><text x="220" y="264" class="fx-t-sm">标准性 / 粉尘</text>
<text x="24" y="286" class="fx-mono">net_processing.cpp</text><text x="220" y="286" class="fx-t-sm">P2P 消息</text>
<text x="24" y="308" class="fx-mono">txmempool.cpp</text><text x="220" y="308" class="fx-t-sm">交易池</text>
<rect x="354" y="172" width="336" height="146" rx="10" class="fx-hl"/>
<text x="368" y="196" class="fx-t-b">④ 激励：发行与费用</text>
<text x="368" y="220" class="fx-mono">validation.cpp</text><text x="540" y="220" class="fx-t-sm">GetBlockSubsidy</text>
<text x="368" y="242" class="fx-mono">consensus/amount.h</text><text x="540" y="242" class="fx-t-sm">COIN, MAX_MONEY</text>
<text x="368" y="264" class="fx-mono">consensus/consensus.h</text><text x="540" y="264" class="fx-t-sm">重量上限</text>
<text x="368" y="286" class="fx-mono">node/miner.cpp</text><text x="540" y="286" class="fx-t-sm">组装区块</text>
<text x="368" y="308" class="fx-mono">kernel/chainparams.cpp</text><text x="540" y="308" class="fx-t-sm">主网参数</text>
</svg>
<figcaption>图 1 · 一张粗略的源码地图。同一个文件可能同时服务几把钥匙（比如 validation.cpp），但按钥匙找，你几乎总能在一两个文件里找到课程里讲过的那条规则。</figcaption>
</figure>

拿“2100 万”举例。你也许以为代码里有一行“总量不得超过 2100 万”。其实没有这样一条总量检查。上限是**涌现**出来的：每个区块最多能领多少补贴，由 `GetBlockSubsidy` 这个十来行的函数决定（把 50 BTC 右移“减半次数”位），把所有区块的补贴加起来，恰好略少于 2100 万。`consensus/amount.h` 里确实有 `MAX_MONEY = 21000000 * COIN`，但它的注释写得很清楚：这只是给单笔金额做范围检查的常数，并不是总供应量。

### 一个改动怎样进入比特币

任何人都可以提议修改代码，但一个改动要真正影响网络，需要走完一条很长的路：

<figure>
<svg viewBox="0 0 700 250" role="img" aria-label="一个改动的生命周期">
<defs><marker id="contribute-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="30" width="120" height="56" rx="10" class="fx-box"/><text x="70" y="54" text-anchor="middle" class="fx-t-b">想法</text><text x="70" y="74" text-anchor="middle" class="fx-t-sm">邮件列表 / Delving</text>
<rect x="150" y="30" width="120" height="56" rx="10" class="fx-box"/><text x="210" y="54" text-anchor="middle" class="fx-t-b">BIP</text><text x="210" y="74" text-anchor="middle" class="fx-t-sm">若涉及共识或标准</text>
<rect x="290" y="30" width="120" height="56" rx="10" class="fx-blue"/><text x="350" y="54" text-anchor="middle" class="fx-t-b">拉取请求 PR</text><text x="350" y="74" text-anchor="middle" class="fx-t-sm">代码 + 测试</text>
<rect x="430" y="30" width="120" height="56" rx="10" class="fx-hl"/><text x="490" y="54" text-anchor="middle" class="fx-t-b">评审</text><text x="490" y="74" text-anchor="middle" class="fx-t-sm">ACK / NACK / nit</text>
<rect x="570" y="30" width="120" height="56" rx="10" class="fx-box"/><text x="630" y="54" text-anchor="middle" class="fx-t-b">合并</text><text x="630" y="74" text-anchor="middle" class="fx-t-sm">维护者按下按钮</text>
<rect x="430" y="150" width="120" height="56" rx="10" class="fx-box"/><text x="490" y="174" text-anchor="middle" class="fx-t-b">发布</text><text x="490" y="194" text-anchor="middle" class="fx-t-sm">约每 6 个月一版</text>
<rect x="250" y="150" width="140" height="56" rx="10" class="fx-ok"/><text x="320" y="174" text-anchor="middle" class="fx-t-b">用户自愿升级</text><text x="320" y="194" text-anchor="middle" class="fx-t-sm">跑不跑由自己决定</text>
<rect x="70" y="150" width="140" height="56" rx="10" class="fx-purple"/><text x="140" y="174" text-anchor="middle" class="fx-t-b">共识改动：激活</text><text x="140" y="194" text-anchor="middle" class="fx-t-sm">软分叉需要广泛支持</text>
<line x1="130" y1="58" x2="148" y2="58" class="fx-line" marker-end="url(#contribute-ah1)"/>
<line x1="270" y1="58" x2="288" y2="58" class="fx-line" marker-end="url(#contribute-ah1)"/>
<line x1="410" y1="58" x2="428" y2="58" class="fx-line" marker-end="url(#contribute-ah1)"/>
<line x1="550" y1="58" x2="568" y2="58" class="fx-line" marker-end="url(#contribute-ah1)"/>
<path d="M630,86 C630,130 560,150 552,170" class="fx-line" marker-end="url(#contribute-ah1)"/>
<line x1="430" y1="178" x2="392" y2="178" class="fx-line" marker-end="url(#contribute-ah1)"/>
<line x1="250" y1="178" x2="212" y2="178" class="fx-line fx-dash" marker-end="url(#contribute-ah1)"/>
<path d="M490,86 C470,110 380,110 360,88" class="fx-line-bad fx-dash" marker-end="url(#contribute-ah1)"/>
<text x="425" y="124" text-anchor="middle" class="fx-t-bad">意见 → 修改 → 再评审</text>
<text x="350" y="236" text-anchor="middle" class="fx-t-sm">真正改变网络的，是最后两步：成千上万的人各自选择运行哪个版本</text>
</svg>
<figcaption>图 2 · 从想法到网络。评审环节来回很多轮是常态；合并只是把代码放进仓库，发布后仍要由每个节点运营者自己决定是否升级，而共识改动还要单独激活。</figcaption>
</figure>

> [!THINK] 某位维护者合并了一个把区块补贴翻倍的 PR。第二天，比特币网络会发生什么？
> 先自己想一想，再看答案。
> ---
> 几乎什么也不会发生。合并只是改了 GitHub 上的 master 分支，还没有任何人运行它。即使有人自己编译运行，这台节点会接受“补贴翻倍”的区块，而绝大多数节点仍按旧规则拒绝这些区块。结果只是那个人被分到了一条没人要的链上，这就是硬分叉（[[forks]]）。现实中，这样的 PR 会在评审阶段就被大量 NACK。它说明：**代码仓库的写权限，不等于改变规则的权力。**

## @mechanics
### ① 源码地图：概念 → 文件 → 函数

下面这张表把课程里的核心规则对应到 Bitcoin Core 的源码位置（路径相对于仓库根目录，截至 2026 年 9 月的 master 分支）：

| 概念 | 文件 | 函数或常量 | 课程 |
|---|---|---|---|
| 区块补贴与减半 | `src/validation.cpp` | `GetBlockSubsidy` | [[supply]] |
| 金额范围检查 | `src/consensus/amount.h` | `MAX_MONEY`、`COIN` | [[supply]] |
| 工作量检查 | `src/pow.cpp` | `CheckProofOfWork` | [[difficulty]] |
| 难度调整 | `src/pow.cpp` | `CalculateNextWorkRequired` | [[difficulty]] |
| 累计工作量 | `src/chain.cpp` | `GetBlockProof` | [[consensus]] |
| 重量上限、币基成熟期 | `src/consensus/consensus.h` | `MAX_BLOCK_WEIGHT`、`COINBASE_MATURITY` | [[segwit]] |
| 默克尔根 | `src/consensus/merkle.cpp` | `BlockMerkleRoot` | [[merkle-trees]] |
| 交易基本检查 | `src/consensus/tx_check.cpp` | `CheckTransaction` | [[utxo]] |
| 输入 ≥ 输出 | `src/consensus/tx_verify.cpp` | `Consensus::CheckTxInputs` | [[utxo]] |
| 脚本解释器 | `src/script/interpreter.cpp` | `EvalScript`、`VerifyScript` | [[script]] |
| 签名摘要 | `src/script/interpreter.cpp` | `SignatureHash` | [[sighash]] |
| 连接区块、选最优链 | `src/validation.cpp` | `ConnectBlock`、`ActivateBestChain` | [[consensus]] |
| 交易进池 | `src/validation.cpp` | `AcceptToMemoryPool` | [[mempool]] |
| 标准性与粉尘 | `src/policy/policy.cpp` | `IsStandardTx`、`GetDustThreshold` | [[policy-vs-consensus]] |
| P2P 消息处理 | `src/net_processing.cpp` | `ProcessMessage` | [[p2p]] |
| 钱包选币 | `src/wallet/coinselection.cpp` | `SelectCoinsBnB` | [[fees]] |
| 创世区块与主网参数 | `src/kernel/chainparams.cpp` | `CreateGenesisBlock` | [[whitepaper]] |

最适合入门的是 `GetBlockSubsidy`。它只有十来行（下面是它的核心逻辑）：

```cpp
CAmount GetBlockSubsidy(int nHeight, const Consensus::Params& consensusParams)
{
    int halvings = nHeight / consensusParams.nSubsidyHalvingInterval;
    // Force block reward to zero when right shift is undefined.
    if (halvings >= 64)
        return 0;

    CAmount nSubsidy = 50 * COIN;
    // Subsidy is cut in half every 210,000 blocks which will occur approximately every 4 years.
    nSubsidy >>= halvings;
    return nSubsidy;
}
```

写成数学就是：

$$
\text{subsidy}(h) = \left\lfloor \frac{50 \times 10^{8}}{2^{\lfloor h / 210000 \rfloor}} \right\rfloor\ \text{聪}\quad\left(\lfloor h/210000 \rfloor \ge 64 \text{ 时为 } 0\right)
$$

- $h$：区块高度；$210000$ 就是主网参数 `nSubsidyHalvingInterval`；
- $50 \times 10^8$：50 BTC 换成聪（`COIN` = 100,000,000）；
- 右移一位等于除以 2 并向下取整，所以用 $\lfloor \cdot \rfloor$。

代入 2026 年 9 月的高度 968,645：$\lfloor 968645 / 210000 \rfloor = 4$，$5{,}000{,}000{,}000 / 2^4 = 312{,}500{,}000$ 聪，也就是 3.125 BTC。到 1,050,000 块，减半次数变成 5，补贴变成 156,250,000 聪。把 64 个时代的补贴全部加起来，得到 2,099,999,997,690,000 聪，比 2100 万 BTC 少约 0.0231 BTC，因为每次右移都舍掉了零头（[[supply]]）。

> [!DEEP] 为什么要写 `if (halvings >= 64) return 0;`？
> 在 C++ 里，把一个 64 位整数右移 64 位或更多是“未定义行为”。在常见的 x86-64 处理器上，移位位数会被悄悄取模 64，于是右移 64 位等于没移。如果没有这一行，到第 13,440,000 块（按 10 分钟一块，大约在 2260 年代），补贴会突然变回 50 BTC。一行看似多余的判断，守住了整个发行曲线。下面的小演示让你亲手“评审”几个改坏了的版本。

::demo[contribute-review]

### ② 工作量的代码：pow.cpp 与 chain.cpp

`CheckProofOfWork` 做的就是 [[difficulty]] 里那条规则：把 `nBits` 展开成目标值，确认它在合法范围内，再比较区块哈希是否不大于目标值。`CalculateNextWorkRequired` 每 2016 块被调用一次，它的逻辑可以写成：

$$
T_{\text{new}} = \min\left(T_{\max},\ T_{\text{old}} \times \frac{\min\left(\max\left(t,\ \tfrac{S}{4}\right),\ 4S\right)}{S}\right), \qquad S = 1{,}209{,}600\ \text{s}
$$

- $t$：这个窗口最后一块与第一块的时间戳之差（`nActualTimespan`）；
- $S$：目标时长 `nPowTargetTimespan`，即 14 天；
- 内层的 $\max$ 和 $\min$ 就是代码里那两个 `if`，把单次调整限制在 4 倍以内；
- 外层的 $\min$ 对应 `if (bnNew > bnPowLimit)`，目标值不能比创世时更宽松。

代入 2026 年 9 月的节奏：平均 621 秒一块，$t = 2016 \times 621 = 1{,}251{,}936$ 秒，目标值乘以 $1{,}251{,}936 / 1{,}209{,}600 \approx 1.035$，难度相应下调约 3%。

“选累计工作量最多的链”（[[consensus]]）要先知道每个区块值多少工作量。`chain.cpp` 里的 `GetBlockProof` 计算：

$$
\text{work}(T) = \frac{2^{256}}{T+1} = \frac{2^{256} - T - 1}{T+1} + 1 = \frac{\lnot T}{T+1} + 1
$$

- $T$：区块的目标值；$\lnot T$：对 256 位的 $T$ 按位取反，恰好等于 $2^{256} - 1 - T$；
- 为什么要绕这一圈？$2^{256}$ 本身装不进 256 位整数，而 $\lnot T$ 装得进。源码注释正是这么解释的。

难度约 $1.33 \times 10^{14}$ 时，一个区块的工作量约为 $D \times 2^{32} \approx 5.7 \times 10^{23}$，和期望哈希次数一样。节点把整条链上每个区块的这个值加起来，就是 `chainwork`。

### ③ Alice 的交易在代码里走过的路

在 [[capstone]] 里，我们从概念上看 Alice 的交易被检查。在代码里，这条路大致是这样的：

<figure>
<svg viewBox="0 0 700 200" role="img" aria-label="交易在 Bitcoin Core 中的处理路径">
<defs><marker id="contribute-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="30" width="150" height="60" rx="10" class="fx-box"/><text x="85" y="55" text-anchor="middle" class="fx-t-b">收到 tx 消息</text><text x="85" y="76" text-anchor="middle" class="fx-mono">ProcessMessage</text>
<rect x="185" y="30" width="150" height="60" rx="10" class="fx-teal"/><text x="260" y="55" text-anchor="middle" class="fx-t-b">进池检查</text><text x="260" y="76" text-anchor="middle" class="fx-mono">AcceptToMemoryPool</text>
<rect x="360" y="30" width="150" height="60" rx="10" class="fx-box"/><text x="435" y="55" text-anchor="middle" class="fx-t-b">基本 + 政策</text><text x="435" y="76" text-anchor="middle" class="fx-mono">CheckTransaction</text>
<rect x="535" y="30" width="155" height="60" rx="10" class="fx-hl"/><text x="612" y="55" text-anchor="middle" class="fx-t-b">金额守恒</text><text x="612" y="76" text-anchor="middle" class="fx-mono">CheckTxInputs</text>
<rect x="360" y="120" width="150" height="60" rx="10" class="fx-blue"/><text x="435" y="145" text-anchor="middle" class="fx-t-b">脚本与签名</text><text x="435" y="166" text-anchor="middle" class="fx-mono">VerifyScript</text>
<rect x="185" y="120" width="150" height="60" rx="10" class="fx-blue"/><text x="260" y="145" text-anchor="middle" class="fx-t-b">BIP143 摘要</text><text x="260" y="166" text-anchor="middle" class="fx-mono">SignatureHash</text>
<rect x="10" y="120" width="150" height="60" rx="10" class="fx-ok"/><text x="85" y="145" text-anchor="middle" class="fx-t-b">椭圆曲线验签</text><text x="85" y="166" text-anchor="middle" class="fx-mono">libsecp256k1</text>
<line x1="160" y1="60" x2="183" y2="60" class="fx-line" marker-end="url(#contribute-ah2)"/>
<line x1="335" y1="60" x2="358" y2="60" class="fx-line" marker-end="url(#contribute-ah2)"/>
<line x1="510" y1="60" x2="533" y2="60" class="fx-line" marker-end="url(#contribute-ah2)"/>
<path d="M612,90 C612,120 560,150 512,150" class="fx-line" marker-end="url(#contribute-ah2)"/>
<line x1="360" y1="150" x2="337" y2="150" class="fx-line" marker-end="url(#contribute-ah2)"/>
<line x1="185" y1="150" x2="162" y2="150" class="fx-line" marker-end="url(#contribute-ah2)"/>
</svg>
<figcaption>图 3 · Alice 的交易在 Dave 节点里的大致旅程（简化，省略了缓存、并行验证等细节）。每一步失败，都会带着一个具体的拒绝理由返回。</figcaption>
</figure>

- `CheckTransaction` 做不依赖上下文的检查：至少一个输入和输出、每个金额和总额都在 $[0, \text{MAX\_MONEY}]$ 之内、没有重复的输入；
- `Consensus::CheckTxInputs` 查到每个输入花的旧输出，确认输入总额不小于输出总额，否则返回 `bad-txns-in-belowout`；它也检查币基输出是否已满 100 块成熟期（[[coinbase]]）；
- `VerifyScript` 看到 `OP_0 ⟨20 字节⟩`，按 P2WPKH 规则处理见证，再交给 `EvalScript` 执行；`OP_CHECKSIG` 调用 `SignatureHash` 按 BIP143 算出摘要，最后由 libsecp256k1 验证 ECDSA 签名。

政策检查在 `src/policy/` 目录里，比如粉尘门槛 `GetDustThreshold`。它的思路是：一个输出如果价值还不够付“花掉它”的手续费，就不值得全网保存：

$$
\text{dust}(\text{输出}) = \big(\underbrace{s_{\text{out}}}_{\text{输出大小}} + \underbrace{s_{\text{in}}}_{\text{将来花它的输入大小}}\big) \times \text{dustRelayFee}
$$

- $s_{\text{out}}$：输出本身的字节数，P2WPKH 是 31；
- $s_{\text{in}}$：花它的输入大小，对见证输出按 $32 + 4 + 1 + \lfloor 107/4 \rfloor + 4 = 67$ vB 估算；
- $\text{dustRelayFee}$：默认 3 聪/vB。

代入：P2WPKH 是 $(31 + 67) \times 3 = 294$ 聪；老式 P2PKH 是 $(34 + 148) \times 3 = 546$ 聪。Alice 的 23,955 聪找零远高于门槛。

> [!HISTORY] 两个与 CheckTransaction 有关的真实漏洞
> 2010 年 8 月 15 日的价值溢出事件（CVE-2010-5139，区块 74,638）里，两个巨大的输出相加溢出，凭空造出约 1844 亿 BTC。修复之后，节点会检查每个输出和总额都在合法范围内。2018 年的 CVE-2018-17144 则是一次重构意外跳过了“重复输入”检查，理论上可能导致增发，在 0.16.3 版本里修复。两次都说明：**共识代码里一行检查的去留，就是整个系统的安全边界**，这也是评审如此严格的原因。

### ④ 编译与测试：在自己电脑上跑起来

从 29.0 起，Bitcoin Core 用 CMake 构建。在 Linux 或 macOS 上装好依赖后，大致流程是：

```bash
git clone https://github.com/bitcoin/bitcoin.git
cd bitcoin
cmake -B build
cmake --build build -j 8
ctest --test-dir build                  # 单元测试（C++）
build/test/functional/test_runner.py    # 功能测试（Python，跑在 regtest 上）
```

测试分几层：

- **单元测试**（`src/test/`）：直接调用 C++ 函数，比如检查 `GetBlockSubsidy` 在每个减半边界的返回值；
- **功能测试**（`test/functional/`）：用 Python 启动几个 regtest 节点，通过 RPC 模拟真实场景，比如挖 101 个块让币基成熟、再花掉它（[[rpc]]）；
- **模糊测试**（`src/test/fuzz/`）：把海量随机输入喂给解析器和验证代码，专门找崩溃和边界错误。

仓库里的 `test/functional/example_test.py` 是专门写给新人看的功能测试样板。发布版本还用 Guix 做可复现构建：不同的人从同一份源码编出逐字节相同的程序，再各自签名，这样你不必信任任何一个编译者。

> [!WARN] 只运行你能验证的程序
> 从 bitcoincore.org 下载安装包后，先核对 `SHA256SUMS` 文件和其上的多个签名，再运行。一个被篡改的钱包或节点程序，比任何协议漏洞都危险。

### ⑤ 评审文化与 BIP 流程

在 Bitcoin Core，**评审比写代码更稀缺**。一个 PR 常常要经过多位贡献者、很多轮意见才能合并。评论里常见的缩写：

- **Concept ACK**：赞成这个方向，还没细看代码；
- **utACK**（untested ACK）：读过代码，认为正确，但没有亲自运行；
- **tACK**（tested ACK）：读过并且亲自测试过；
- **NACK**：反对，必须附上理由；**nit**：无关大局的小建议。

维护者负责在评审足够、意见大体一致时按下合并按钮。他们不决定共识规则：共识改动还要经过更广泛的讨论、单独的激活机制和用户的自愿升级（[[forks]]、[[governance]]）。

新手最好的起点是定期举行的 **Bitcoin Core PR Review Club**：每次挑一个真实的 PR，提前发出问题和背景资料，大家一起读代码、讨论。更大的设计讨论发生在 bitcoindev 邮件列表和 Delving Bitcoin 论坛。

**BIP**（比特币改进提案）是设计文档，不是投票，也不是批准。BIP 仓库用状态标签标记它们的进展，比如 Draft（草案）、Complete（完成）、Deployed（已部署）、Closed（关闭）。拿到编号只说明格式合格，不代表被接受。截至 2026 年 9 月，BIP54（共识清理）状态为 Complete 但没有激活参数；BIP119（CTV）仍是 Draft；BIP-110 在 2026 年 8 月的 UASF 失败后被标为 Closed。

> [!FACT] 截至 2026 年 9 月
> Bitcoin Core 最新正式版是 31.1（2026-07-08 发布）；32.0 处于候选版阶段（rc1 于 2026-09-14 打标签）。主版本大约每 6 个月一版（通常在 4 月和 10 月），同时维护最近的 3 个主版本。帮忙测试候选版本，本身就是一种有价值的贡献。

### ⑥ Core 之外：生态、学习资源与职业

比特币的开源世界远不止一个仓库：

- **基础库**：libsecp256k1（Core 以子树形式放在 `src/secp256k1/`）、rust-bitcoin、BDK（钱包开发套件）、bitcoinjs-lib（[[build-tx]] 里提到过的这些库）；
- **其他全节点实现**：btcd（Go）、Knots（Core 的分支，默认政策不同）、Floresta（基于 utreexo 的轻量全节点）；
- **闪电网络**：LND、Core Lightning、Eclair，以及 LDK（闪电开发套件）（[[lightning]]）；
- **钱包与托管**：Sparrow、Liana（用 Miniscript 实现带时间锁的恢复路径），以及 ecash 项目 Fedimint 和 Cashu（[[l2-spectrum]]）。

贡献不一定要写 C++。评审、测试候选版本、改进文档、翻译图形界面、写模糊测试、在论坛回答问题，都算贡献。Brink、OpenSats、Spiral、Chaincode Labs 等组织都曾以资助或奖学金的方式支持开源比特币开发者；很多人正是从持续、认真的评审开始，走上了全职开发的路。

学习路线可以这样走：先把 *Mastering Bitcoin*（第 3 版开源）和 learnmeabitcoin 当作参考书；再用 *Programming Bitcoin* 从零实现一遍椭圆曲线、交易和脚本；订阅每周的 Bitcoin Optech 周报跟上进展；然后挑一个 PR Review Club 的题目，第一次认真地读一个真实 PR。

## @analogy
比特币的源码像一份**公开的乐谱**，而网络是一个没有指挥的交响乐团。

乐谱放在图书馆里，谁都可以借阅、抄写，也可以在上面提修改意见。图书管理员（维护者）负责把经过多位乐手反复试奏、讨论的修改誊进馆藏的“正本”。可是演出的时候，每位乐手演奏的都是自己手里那一份。管理员改了正本，不会让任何一位乐手的谱子自动变化。只有当几乎所有乐手都换上新谱，音乐才真的变了。要是只有一半人换了谱，台上就会同时响起两首曲子，这就是分叉。

所以，想让音乐更好，最有用的往往不是自己写一段新旋律，而是帮忙试奏别人的修改、指出哪一小节会走音。这就是评审。

比喻也有不准的地方。真正的乐团有指挥，而比特币没有；乐谱里的错音可以随手改掉，可比特币共识代码里的“错音”（比如难度调整的差一错误）一旦被所有节点演奏了十几年，就成了曲子本身，改它反而需要全体重新排练。

## @misconceptions
- **“Core 开发者控制着比特币，他们合并什么，比特币就变成什么。”** —— 合并只改了代码仓库。每个节点运营者自己决定运行哪个版本；共识改动还需要单独激活并被广泛采用。
- **“Core 的源码就是官方规格，发现 bug 直接改掉就行。”** —— 共识代码里的 bug 也是共识的一部分。比如难度调整的差一错误，修掉它就是硬分叉，所以一直保留。
- **“参与比特币开发必须精通 C++。”** —— 评审、测试候选版本、写文档、翻译、模糊测试、教育，都是真实而且紧缺的贡献。
- **“一个提案拿到了 BIP 编号，就说明它被批准了。”** —— 编号只说明文档格式合格。BIP54 已是 Complete 却没有激活；BIP-110 在 2026 年 8 月失败后被关闭。
- **“开源就是谁都能把代码推进比特币。”** —— 谁都能提议；进入仓库要经过评审和维护者合并；进入网络还要用户自愿运行。

## @takeaways
- 比特币事实上的规格是节点运行的代码：减半在 `GetBlockSubsidy`，工作量在 `pow.cpp`，脚本在 `interpreter.cpp`，金额守恒在 `CheckTxInputs`。
- 2100 万上限是涌现的：补贴每 210,000 块右移一位，累加得 20,999,999.9769 BTC；`MAX_MONEY` 只是范围检查。
- 一个改动要经过讨论、PR、多轮评审、合并、发布，最后由用户自愿运行；共识改动还要单独激活。
- 评审是最稀缺的资源；utACK、tACK、NACK 各有含义，PR Review Club 是新人的最佳入口。
- BIP 是设计文档而非批准；截至 2026 年 9 月，Core 最新版是 31.1，32.0 处于候选阶段。

## @quiz
1. 你想亲眼看看“减半”是怎样实现的，应该去读哪个函数？
   - [ ] `consensus/amount.h` 里的 `MAX_MONEY`
   - [x] `validation.cpp` 里的 `GetBlockSubsidy`
   - [ ] `pow.cpp` 里的 `CheckProofOfWork`
   - [ ] `net_processing.cpp` 里的 `ProcessMessage`
   > 减半就是 `GetBlockSubsidy` 里的 `nSubsidy >>= halvings`。`MAX_MONEY` 只是单笔金额的范围检查，不是总量规则；`CheckProofOfWork` 管的是工作量。
2. 某个维护者合并了一个把区块补贴翻倍的 PR，但绝大多数用户没有升级。会怎样？
   - [ ] 所有节点下次重启时自动采用新规则
   - [ ] 矿工必须执行新规则
   - [x] 运行旧版本的节点会拒绝“补贴翻倍”的区块，这个改动在网络上不生效
   - [ ] 比特币总量立刻变成 4200 万
   > 节点不会自动更新规则。按旧规则，币基输出超过“补贴 + 手续费”的区块无效。合并只是改了代码仓库，改变规则需要用户自愿运行。
3. 一位评审者在 PR 下留言“utACK”。这是什么意思？
   - [ ] 评审者反对这个改动
   - [ ] 亲自编译并测试过，一切正常
   - [x] 读过代码并认为正确，但没有亲自运行测试
   - [ ] 只赞成方向，还没看代码
   > utACK 是 untested ACK。亲自测试过的叫 tACK，只赞成方向的叫 Concept ACK，反对是 NACK（并要附理由）。
4. 按 `GetDustThreshold` 的思路、默认 dustRelayFee = 3 聪/vB，P2WPKH 输出的粉尘门槛是多少？
   - [ ] 3 聪
   - [x] 294 聪
   - [ ] 546 聪
   - [ ] 1,000 聪
   > $(31 + 67) \times 3 = 294$ 聪：31 是输出大小，67 vB 是将来花它的见证输入大小。546 聪是老式 P2PKH 的门槛。粉尘是政策，不是共识。
5. `GetBlockSubsidy` 里为什么要有 `if (halvings >= 64) return 0;` 这一行？
   - [ ] 因为 64 次减半后比特币就停止运行
   - [x] 因为把 64 位整数右移 64 位或更多是未定义行为，常见硬件上可能等于不移位，让 50 BTC 的补贴重新出现
   - [ ] 为了让总量正好等于 2100 万
   - [ ] 为了防止时间扭曲攻击
   > 没有这一行，在 x86-64 上移位位数会被取模 64，第 13,440,000 块起补贴可能变回 50 BTC。总量本来就略少于 2100 万，和这一行无关。

## @further
- [Bitcoin Core 源码（GitHub）](https://github.com/bitcoin/bitcoin) —— 从 `src/validation.cpp`、`src/pow.cpp` 开始读。
- [CONTRIBUTING.md](https://github.com/bitcoin/bitcoin/blob/master/CONTRIBUTING.md) —— 官方贡献指南：PR 怎么写、评审怎么做、ACK 的含义。
- [Bitcoin Core PR Review Club](https://bitcoincore.reviews/) —— 定期带读一个真实 PR，附问题和历次讨论记录。
- [BIP 仓库](https://github.com/bitcoin/bips) —— 所有提案的原文和当前状态。
- [Bitcoin Optech 周报](https://bitcoinops.org/en/newsletters/) —— 每周总结协议、Core 和生态的技术进展。
- [Programming Bitcoin（开源）](https://github.com/jimmysong/programmingbitcoin) —— 用 Python 从零实现椭圆曲线、交易和脚本。
- [Mastering Bitcoin（第 3 版，开源）](https://github.com/bitcoinbook/bitcoinbook) —— 系统的参考书。

## @next
最后一课不讲新东西。整门课的关键常数和公式都汇总在一张表里，每一行都链接回讲它的那一课。下一课 [[cheat-sheet]] 就是你以后反复查阅的那一页。
