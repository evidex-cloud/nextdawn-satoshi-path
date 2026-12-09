---
id: run-node
prereqs: node-types, p2p, policy-vs-consensus, governance
demo: run-node
---

# 跑你自己的全节点

## @hook
你的钱包每天都在问一台电脑：“哪些币是我的？这笔付款是真的吗？”跑一个全节点，就是让这台电脑变成你自己的。它从创世区块开始逐条检查每一条规则，没亲自验证过的东西一概不信。截至 2026 年 9 月，这大约需要一块 2 TB 的固态硬盘（剪枝模式下十几 GB 就够）、一到两天同步时间，外加一台闲置电脑。

## @bridge
上一阶段以量子五课收尾（最后一课是 [[quantum-holder]]），梳理了比特币仍在争论的开放问题；这一阶段从“看懂”转向“动手”。在 [[node-types]] 里，我们在纸面上比较了全节点、剪枝节点和轻客户端；在 [[p2p]] 里，我们看到节点怎样互相传话。这一课真的动手装一个。它打磨的是第 ③ 把钥匙“规则”：一条规则只对亲自检查它的人有效，跑节点就是加入检查者的行列（这也是 [[governance]] 里“经济多数”的实际含义）。它也顺带加固第 ① 把钥匙“所有权”：你的钱包从此只听你自己节点的话。

## @intuition
### 你的钱包到底相信谁？

先看一个具体场景。Alice 把 100,000 聪付给 Bob。几分钟后，Bob 的手机钱包弹出：“收到 100,000 聪，1 个确认”。

这行字是从哪儿来的？大多数手机钱包自己不下载区块，它们去问钱包公司架设的服务器。于是 Bob 其实在同时相信三件事：

1. 这笔交易真的存在，而且确实在某个区块里；
2. Alice 花掉的那两枚币（80,000 聪和 45,000 聪）真实存在，而且没有被花过；
3. 包含它的那个区块遵守全部规则，比如矿工没有多发币，签名全部有效。

服务器说什么，Bob 就只能信什么。它还顺便知道了 Bob 的全部地址和 IP 地址。

> [!ALICE] Dave 的节点看到了什么
> Dave 在家里跑着一个全节点。Alice 的交易（txid `b8f86e95…a99b`）传到 Dave 的节点时，节点做了这些事：在自己的 UTXO 集合里找到 Alice 那两枚币，确认它们还没被花；用 BIP143 算出两个签名哈希，逐个验证两个 ECDSA 签名；核对 80,000 + 45,000 = 100,000 + 23,955 + 1,045；再检查手续费率 5 sat/vB 高于自己的最低转发费率。全部通过，它才把交易放进交易池并转发给邻居。没有任何一步需要问别人。

**全节点**就是这样一台“什么都自己核对”的电脑。它下载每一个区块，用和所有人相同的共识规则逐一验证，维护一份完整的 UTXO 集合（截至 2026 年 9 月约 1.66 亿个未花费输出），并把验证过的数据转发给邻居。

<figure>
<svg viewBox="0 0 680 300" role="img" aria-label="家庭全节点与钱包的架构">
<defs><marker id="run-node-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="30" width="140" height="240" rx="12" class="fx-box2"/>
<text x="90" y="56" text-anchor="middle" class="fx-t-b">P2P 网络</text>
<text x="90" y="84" text-anchor="middle" class="fx-t-sm">约 25,000 个可达节点</text>
<circle cx="60" cy="130" r="14" class="fx-blue"/><circle cx="118" cy="120" r="14" class="fx-blue"/><circle cx="72" cy="190" r="14" class="fx-blue"/><circle cx="122" cy="206" r="14" class="fx-blue"/>
<text x="90" y="250" text-anchor="middle" class="fx-t-sm">区块、交易、地址</text>
<rect x="215" y="30" width="250" height="240" rx="12" class="fx-hl"/>
<text x="340" y="56" text-anchor="middle" class="fx-t-b">你的 bitcoind</text>
<rect x="232" y="72" width="216" height="34" rx="6" class="fx-box"/><text x="340" y="94" text-anchor="middle" class="fx-t">验证引擎：每条共识规则</text>
<rect x="232" y="114" width="104" height="44" rx="6" class="fx-box"/><text x="284" y="134" text-anchor="middle" class="fx-t">UTXO 集合</text><text x="284" y="150" text-anchor="middle" class="fx-t-sm">约 1.66 亿条</text>
<rect x="344" y="114" width="104" height="44" rx="6" class="fx-box"/><text x="396" y="134" text-anchor="middle" class="fx-t">交易池</text><text x="396" y="150" text-anchor="middle" class="fx-t-sm">默认 300 MB</text>
<rect x="232" y="166" width="216" height="44" rx="6" class="fx-box"/><text x="340" y="186" text-anchor="middle" class="fx-t">区块文件（约 770 GB）</text><text x="340" y="202" text-anchor="middle" class="fx-t-sm">剪枝后只留最近约 550 MiB</text>
<text x="340" y="240" text-anchor="middle" class="fx-t-sm">可选：钱包、交易索引、过滤器索引</text>
<rect x="520" y="30" width="140" height="64" rx="10" class="fx-ok"/><text x="590" y="58" text-anchor="middle" class="fx-t-b">Sparrow 等</text><text x="590" y="78" text-anchor="middle" class="fx-t-sm">桌面钱包</text>
<rect x="520" y="118" width="140" height="64" rx="10" class="fx-teal"/><text x="590" y="146" text-anchor="middle" class="fx-t-b">Electrum 服务器</text><text x="590" y="166" text-anchor="middle" class="fx-t-sm">→ 手机钱包</text>
<rect x="520" y="206" width="140" height="64" rx="10" class="fx-purple"/><text x="590" y="234" text-anchor="middle" class="fx-t-b">闪电节点</text><text x="590" y="254" text-anchor="middle" class="fx-t-sm">RPC + ZMQ</text>
<line x1="160" y1="150" x2="212" y2="150" class="fx-line" marker-start="url(#run-node-ah1)" marker-end="url(#run-node-ah1)"/>
<line x1="465" y1="62" x2="517" y2="62" class="fx-line-ok" marker-start="url(#run-node-ah1)" marker-end="url(#run-node-ah1)"/>
<line x1="465" y1="150" x2="517" y2="150" class="fx-line-ok" marker-start="url(#run-node-ah1)" marker-end="url(#run-node-ah1)"/>
<line x1="465" y1="238" x2="517" y2="238" class="fx-line-ok" marker-start="url(#run-node-ah1)" marker-end="url(#run-node-ah1)"/>
<text x="491" y="290" text-anchor="middle" class="fx-t-sm">只在本机或局域网</text>
</svg>
<figcaption>图 1 · 图的一头是陌生人组成的网络，另一头是你信任的软件。中间的节点是唯一的“海关”：外面进来的每个区块都要过它的检查，你的钱包只听它的话。</figcaption>
</figure>

跑了节点以后，Bob 的钱包改成问 Bob 自己的节点。上面三件事不再需要相信任何人，因为答案来自一台亲自检查过全部历史的机器。地址也不再外泄给钱包公司的服务器。

### 全节点不是矿机

很多人以为跑节点就是挖矿，其实两者做的事正好相反。矿工**提出**下一个区块（花电费去撞哈希）；节点**审查**每一个区块（用很少的电去核对规则）。一台节点一天的计算量，比一台矿机一秒钟的哈希量还少得多。节点既不赚区块奖励，也不收手续费。它换来的是三样买不到的东西：

- **自己验证**：余额、确认数、规则是否被遵守，全由你自己的软件回答；
- **隐私**：查询地址时不再把地址清单交给别人的服务器；
- **规则的一票**：你的节点只接受你选择执行的规则。这一票不是“投票”，而是“拒收”：不合规则的区块，不管背后有多少算力，你的节点都不认。

> [!THINK] 剪枝节点只保留最近约 550 MiB 的区块。现在来了一个新区块，里面有一笔交易花掉了一枚 2012 年产生的币。剪枝节点还能判断这个区块是否有效吗？
> 先想一想：验证一笔交易需要的是旧区块，还是别的东西？
> ---
> 能。验证只需要**当前的 UTXO 集合**：节点在集合里找到那枚 2012 年的币，读出它的金额和锁定脚本，再检查签名即可。旧区块早在同步时就验证过、用完了。剪枝节点做不到的是另外几件事：把旧区块发给正在同步的新节点、为很久以前的交易建立完整索引、给一个老钱包重新扫描它已删掉的那段历史。

## @mechanics
### ① 硬件与增长：磁盘、内存、带宽

**磁盘是第一道门槛。**截至 2026 年 9 月，原始区块数据约 771 GB，每月约增长 7 GB。它随时间近似线性增长：

$$
S(t) \approx S_0 + g \times t
$$

- $S(t)$：$t$ 个月后区块数据的大小；
- $S_0$：现在的大小，约 771 GB（2026 年 9 月）；
- $g$：每月增量，约 7 GB；
- $t$：从现在起的月数。

> [!EXAMPLE] 1 TB 的硬盘够用几年？
> 只算原始区块：$1000 = 771 + 7t$，解得 $t \approx 33$ 个月，还不到三年。撤销数据（rev 文件）、UTXO 数据库和可选索引还要再占几十 GB，所以实际会更早装满。换成 2 TB：$(2000 - 771)/7 \approx 176$ 个月，约 14 年。这就是 2026 年常见建议“买 2 TB 固态硬盘”的来历。

增长速度有一个硬上限。一个区块最多 4,000,000 重量单位，全部是见证数据时约 4 MB。一年约 52,560 个区块，所以

$$
g_{\max} \approx 4\ \text{MB} \times 52{,}560 \approx 210\ \text{GB/年}
$$

而现在的实际增速是 $7 \times 12 = 84$ GB/年，平均每块约 $84\ \text{GB} / 52{,}560 \approx 1.6$ MB。即使每个区块从明天起都塞满，2 TB 也还能撑大约 $(2000 - 771)/210 \approx 5.9$ 年。

::demo[run-node-growth]

**内存决定同步速度。**节点把 UTXO 集合的一部分缓存在内存里，大小由 `dbcache` 设定（单位 MiB）。截至 Core 31.0，内存充足时默认值从 450 MiB 提高到 1024 MiB。初次同步时把它调大（例如有 16 GB 内存时设 `dbcache=4096`），能明显减少写盘次数；同步完再调回默认。

**固态硬盘几乎是必需品。**验证每个输入都要随机读取 UTXO 数据库，机械硬盘的随机读写慢上百倍，同步时间会从一两天拖到很久。树莓派这类小电脑配上固态硬盘可以跑，只是同步会慢不少。

**带宽。**初次同步要把整条链下载一遍。同步完成后，节点每天大致把每个区块的数据再下载一次（大部分以“先到的交易”形式到达），外加协议开销；上传量取决于有多少别的节点从你这里同步，可以用 `maxuploadtarget` 封顶。

### ② 安装：先验证你下载的软件

“不信任，去验证”要从软件本身开始。从 bitcoincore.org 下载安装包时，同时下载 `SHA256SUMS` 和 `SHA256SUMS.asc`：

```bash
# 1) 核对安装包的哈希是否在清单里
sha256sum --ignore-missing --check SHA256SUMS
# 2) 核对清单是否由多位独立构建者签名（需先导入他们的公钥，见 guix.sigs 仓库的 builder-keys）
gpg --verify SHA256SUMS.asc
```

Bitcoin Core 用 Guix 做**可复现构建**：多位开发者各自从源码编译，得到逐字节相同的安装包，再分别签名。你信任的不是某一个人，而是“好几个人独立得出同一个结果”。

> [!FACT] 截至 2026 年 9 月的版本
> 最新正式版是 **Bitcoin Core 31.1**（2026-07-08）；**32.0 正处于候选版（RC）测试阶段**，rc1 于 2026-09-14 打标签，尚未正式发布。Core 大约每半年发一个大版本，同时维护最近三个大版本（现在是 31、30、29）。30.0 起新增了一个 `bitcoin` 包装命令（如 `bitcoin node`、`bitcoin rpc`）。约六分之一的可达节点运行 Bitcoin Knots，它是 Core 的一个分支，主要区别在默认的转发政策。

启动方式有两种：后台守护进程 `bitcoind -daemon`，或带图形界面的 `bitcoin-qt`。数据默认放在 Linux 的 `~/.bitcoin/`、macOS 的 `~/Library/Application Support/Bitcoin/`。

> [!WARN] 升级前读发布说明
> 2026 年 1 月，Core 团队公告：30.0 和 30.1 在一种特定组合下（自定义钱包目录 + 开启剪枝 + 迁移未命名的旧钱包）可能删除钱包目录。安装包被撤下，30.2 修复了问题。节点软件管的是你的钱，升级前花五分钟读发布说明，并先备份钱包。

### ③ 初次同步（IBD）：把历史亲自走一遍

第一次启动时，节点进入**初次区块下载**（Initial Block Download，IBD）。它不接受任何人给的“现成状态”，而是从创世区块开始重放整部历史：

<figure>
<svg viewBox="0 0 680 210" role="img" aria-label="初次同步的流程">
<defs><marker id="run-node-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="40" width="140" height="70" rx="10" class="fx-blue"/><text x="80" y="68" text-anchor="middle" class="fx-t-b">① 先下载区块头</text><text x="80" y="90" text-anchor="middle" class="fx-t-sm">约 96.9 万 × 80 字节</text>
<rect x="180" y="40" width="140" height="70" rx="10" class="fx-box"/><text x="250" y="68" text-anchor="middle" class="fx-t-b">② 选工作量最大的链</text><text x="250" y="90" text-anchor="middle" class="fx-t-sm">只看区块头就能算</text>
<rect x="350" y="40" width="140" height="70" rx="10" class="fx-box"/><text x="420" y="68" text-anchor="middle" class="fx-t-b">③ 并行下载区块</text><text x="420" y="90" text-anchor="middle" class="fx-t-sm">从多个对等节点</text>
<rect x="520" y="40" width="150" height="70" rx="10" class="fx-hl"/><text x="595" y="68" text-anchor="middle" class="fx-t-b">④ 逐块验证</text><text x="595" y="90" text-anchor="middle" class="fx-t-sm">更新 UTXO 集合</text>
<line x1="150" y1="75" x2="177" y2="75" class="fx-line" marker-end="url(#run-node-ah2)"/>
<line x1="320" y1="75" x2="347" y2="75" class="fx-line" marker-end="url(#run-node-ah2)"/>
<line x1="490" y1="75" x2="517" y2="75" class="fx-line" marker-end="url(#run-node-ah2)"/>
<line x1="40" y1="160" x2="640" y2="160" class="fx-axis"/>
<rect x="40" y="148" width="430" height="24" rx="4" class="fx-box2"/>
<rect x="470" y="148" width="170" height="24" rx="4" class="fx-ok"/>
<text x="255" y="165" text-anchor="middle" class="fx-t-sm">assumevalid 块之前：跳过脚本签名检查，其余照查</text>
<text x="555" y="165" text-anchor="middle" class="fx-t-sm">之后：全部检查</text>
<text x="40" y="195" class="fx-t-sm">创世区块</text>
<text x="470" y="195" text-anchor="middle" class="fx-t-sm">发布时写入的区块</text>
<text x="640" y="195" text-anchor="end" class="fx-t-sm">链顶</text>
</svg>
<figcaption>图 2 · “区块头优先”的同步：先用约 78 MB 的区块头确定哪条链的累计工作量最大，再去下载区块本身。下方的条带说明 assumevalid 只跳过一件事：老区块里的签名检查。</figcaption>
</figure>

**assumevalid 是什么？**每个 Core 版本都写死一个已被大量工作量埋住的区块哈希。如果你下载的链确实包含这个区块，那么它之前的区块只跳过**脚本和签名检查**；金额是否守恒、有没有双花、工作量是否达标、UTXO 集合怎样变化，仍然逐一检查。签名验证是同步中最耗 CPU 的部分，所以这一步能省下大量时间。不想用它，就设 `assumevalid=0`，节点会检查每一个签名。

**assumeUTXO** 更进一步：用 `loadtxoutset` 命令载入某个高度的 UTXO 快照（Core 28.0 加入了高度 840,000 的主网参数，之后又加入了 880,000），节点很快就能在快照之上工作；同时它在后台从创世区块重新验证，最后核对快照哈希是否一致。你暂时相信了快照，但这份信任会在后台被兑现或推翻。

同步至少要把全部数据下载一遍，所以网速给出了一个下限：

$$
t_{\text{IBD}} \gtrsim \frac{S}{B}
$$

- $t_{\text{IBD}}$：初次同步所需时间；
- $S$：要下载的数据量（约 771 GB）；
- $B$：你的下行带宽。

> [!EXAMPLE] 100 Mbit/s 的家庭宽带
> $$t \gtrsim \frac{771 \times 10^9 \times 8\ \text{bit}}{100 \times 10^6\ \text{bit/s}} \approx 61{,}700\ \text{s} \approx 17\ \text{小时}$$
> 20 Mbit/s 则需要约 3.6 天。这只是下载的下限；如果磁盘或 CPU 更慢，瓶颈就变成验证本身。同步进度可以用 `bitcoin-cli getblockchaininfo` 查看：`verificationprogress` 接近 1、`initialblockdownload` 变成 `false`，就说明追上了链顶。

### ④ bitcoin.conf：剪枝、索引与隐私

节点的全部设置写在数据目录下的 `bitcoin.conf` 里。下面是一个“给自己的桌面钱包当后端”的例子：

```ini
# ~/.bitcoin/bitcoin.conf
server=1              # 接受 RPC 命令（bitcoin-cli、钱包软件）
dbcache=4096          # 同步期间用 4 GiB 内存做 UTXO 缓存，同步完可删掉这行
blockfilterindex=1    # 建立 BIP158 过滤器索引，钱包重新扫描更快
# 隐私：出站连接走 Tor，并通过洋葱服务接受入站连接
proxy=127.0.0.1:9050
listen=1
listenonion=1
```

几个常用选项的取舍：

| 选项 | 作用 | 代价或限制 |
|---|---|---|
| `prune=550` | 验证后删除旧区块，只保留最近约 550 MiB（最小值） | 不能给别人提供旧区块；不能和 `txindex` 同时开 |
| `txindex=1` | 为每一笔历史交易建索引，任意 txid 都能查 | 多占几十 GB；只有全量节点能开 |
| `blockfilterindex=1` | BIP158 紧凑区块过滤器，加快钱包扫描 | 额外磁盘；配合 `peerblockfilters=1` 还能服务轻客户端 |
| `proxy=` / `onlynet=onion` | 经 Tor 连接，隐藏你的 IP | 连接更慢；只走 Tor 时对等节点来源更单一 |
| `privatebroadcast=1` | 只通过 Tor/I2P 广播你自己的交易（Core 31.0 起） | 需要 Tor 或 I2P；31.1 修复了它的一处 IP 泄露 |
| `maxuploadtarget=` | 限制每 24 小时的上传量（MiB） | 达到上限后少为别人服务历史区块 |
| `blocksonly=1` | 不转发交易，只收区块 | 本地交易池几乎是空的，手续费估算失灵 |

**剪枝节点的验证强度和全量节点完全相同。**它们执行同一套共识规则，走过同一部历史；差别只在于验证完以后留不留旧数据。

<figure>
<svg viewBox="0 0 680 200" role="img" aria-label="全量节点与剪枝节点的磁盘占用对比">
<rect x="140" y="30" width="480" height="40" rx="6" class="fx-hl"/><text x="380" y="55" text-anchor="middle" class="fx-t">区块文件约 771 GB（全部历史）</text>
<rect x="140" y="74" width="60" height="30" rx="6" class="fx-blue"/><text x="210" y="94" class="fx-t-sm">UTXO 数据库、撤销数据、索引：再加几十 GB</text>
<text x="130" y="72" text-anchor="end" class="fx-t-b">全量节点</text>
<rect x="140" y="130" width="6" height="40" rx="2" class="fx-hl"/><text x="154" y="148" class="fx-t-sm">最近约 550 MiB 区块</text>
<rect x="140" y="174" width="60" height="22" rx="6" class="fx-blue"/><text x="210" y="190" class="fx-t-sm">UTXO 数据库（约 10 GB 量级）</text>
<text x="130" y="160" text-anchor="end" class="fx-t-b">剪枝节点</text>
<text x="640" y="160" text-anchor="end" class="fx-t-ok">验证：完全相同</text>
</svg>
<figcaption>图 3 · 两种节点都从创世区块验证到链顶，也都必须保存完整的 UTXO 集合。剪枝删掉的只是“已经用完的证据”，不是验证能力。</figcaption>
</figure>

### ⑤ 接上钱包，以及练手用的测试网

节点跑起来以后，要让钱包真的用它，否则前面的好处都落空。常见接法有四种：

1. **Core 自带钱包**：截至 30.0，Core 只支持描述符钱包，旧的 BDB 钱包只能用 `migratewallet` 迁移（见 [[descriptors]]）。
2. **桌面钱包直连 Core**：比如 Sparrow 可以通过 RPC 直接连到你的 Core，在节点里建一个只读钱包来跟踪你的地址。
3. **Electrum 服务器**：Fulcrum、electrs 这类软件给你的节点建一份“地址 → 交易”的索引，手机和桌面上的 Electrum 协议钱包就能连过来。Umbrel、Start9、RaspiBlitz 这类“节点套装”通常把节点、Electrum 服务器和闪电节点打包在一起，点几下就能装好。
4. **闪电节点**：LND、Core Lightning 等通过 RPC 和 ZMQ 通知跟你的节点协作（见 [[lightning]]）。

[[privacy]] 讲过：链上分析最想做的，就是把一个人的所有地址串起来。连到公共 Electrum 服务器时，你恰好把自己的全部地址和 IP 一起交了出去。连到自己的节点，这份清单就留在家里；剩下的泄露点是广播交易时暴露的 IP，所以才有 Tor 和 `privatebroadcast`。

动手练习不要用真钱。Bitcoin Core 内置几条测试网络，只要一个启动参数：

| 网络 | 启动参数 | 特点 |
|---|---|---|
| signet | `-signet` | 出块由签名者控制，节奏稳定，最适合练手 |
| testnet4 | `-testnet4` | Core 28.0 加入（BIP94），替代老旧的 testnet3 |
| regtest | `-regtest` | 只在你电脑上的私有链，想出几个块就出几个，适合自动化测试 |

下一课 [[rpc]] 会在 regtest 上完整走一遍“挖币—等成熟—发交易”，之后 [[build-tx]] 用代码构造交易，再交给节点检查。

### ⑥ 为什么值得：你执行的规则（2026 年的现状）

截至 2026 年 9 月，全球约有 **25,500 个可达节点**（接受入站连接的节点），其中约一半只通过 Tor 可达；不接受入站连接的节点还要多得多，但无法精确统计。可达节点中约 83% 运行 Bitcoin Core，约 17% 运行 Knots（这个比例一直在波动）。

节点数本身不是投票。有人可以用一台服务器开一万个节点，这种“数人头”毫无意义（女巫攻击，见 [[digital-cash]]）。真正起作用的是**经济权重**：交易所、商家、托管方和普通用户收款时，由各自的节点判断“这笔钱算不算数”。一条新规则只有被足够多的收款方执行，才真正成为比特币的规则。

2026 年 8 月的 BIP-110 是一个现成的例子。这是一次用户激活的软分叉（UASF）尝试，想临时收紧链上数据的规则，并要求区块 961,632–963,647 必须发出支持信号。2026 年 8 月 8 日，第 961,632 块由不发信号的矿池挖出，运行 BIP-110 的节点拒绝了它，跟着另一条链走。那条链只出了两个区块（961,632 和 961,633）就停住了；支持信号最高只有 2.53%，约 99.85% 的算力留在原链上。支持者的出发点是：节点运营者应当能够自己执行数据限制，而不必等矿工或开发者；反对者认为：缺少经济多数的 UASF 只会把少数节点带上一条孤链。两边都同意一件事：**你的节点执行的，正是你安装的那套规则**。它保护你，也意味着你要为自己的选择负责。

政策层面的选择更日常。比如 Core 30.0 把 `datacarriersize` 的默认值提高到 100,000，放开了 OP_RETURN 的数据量；想保留旧行为的运营者可以设 `datacarriersize=83`。这只影响你的节点转发和打包什么，不影响它接受哪些区块（[[policy-vs-consensus]]、[[data-on-chain]]）。

## @analogy
跑全节点，就像一家小店自己装一台**验钞机**，而且这台验钞机记得有史以来发行过的每一张钞票。

没有验钞机的店，只能问递钱过来的人：“这是真钱吧？”对方说是，你就收下。轻钱包就是这样：它问别人的服务器“这笔钱到了吗”，服务器说到了，你就相信。

装了验钞机，情况就变了。每张钞票都要过机器：防伪特征（签名）对不对，编号是不是真的发行过、有没有被别人先花掉（UTXO 集合），面额加起来对不对（金额守恒）。机器不关心递钱的人有多大排场，只看钞票本身。剪枝模式相当于验钞机只留“现在还在流通的钞票清单”，扔掉了每张钞票的完整流转记录。它照样能验钞，只是不能再把历史记录借给别人查。

这个比喻有两处不准。第一，真正的验钞机由央行定标准、厂商更新；比特币节点的标准由你选择安装哪个软件决定，没人能远程改你的机器。第二，一台验钞机只能保护你自己的店；可当足够多的店都装上同样标准的验钞机，假钞就在整个城市都花不出去了。这正是节点网络执行规则的方式。

## @misconceptions
- **“跑节点就是挖矿，能赚币。”** —— 不是。节点只验证和转发，不参与出块，既没有区块奖励也没有手续费收入。它换来的是自主验证、隐私和对规则的否决权。
- **“剪枝节点是阉割版，安全性更低。”** —— 剪枝节点同样从创世区块验证每一条规则，安全性相同。它只是不再保存旧区块，所以不能给别人提供历史数据、不能开 `txindex`。
- **“节点越多的一方就能改规则。”** —— 节点数可以随意伪造，不构成投票。规则由收款方的节点共同执行，真正起作用的是经济权重；2026 年 BIP-110 的少数节点被留在一条停滞的链上。
- **“只要家里有节点，我的钱包就自动更私密了。”** —— 只有钱包真的连到你的节点才有用；广播交易时仍可能暴露 IP，需要 Tor 或 `privatebroadcast` 这类设置。
- **“assumevalid 等于盲目相信开发者。”** —— 它只跳过被写死区块之前的签名检查；金额、双花、工作量和 UTXO 变化照样全查，那个区块哈希也在公开审阅的代码里。设 `assumevalid=0` 就能全部检查。
- **“同步时节点从开发者服务器下载一份现成账本。”** —— 区块来自网络上随机的对等节点，每一块都在本地重新验证；就算用 assumeUTXO 快照，节点也会在后台从头验证并核对快照。

## @takeaways
- 全节点从创世区块开始亲自验证每条共识规则，并维护完整的 UTXO 集合；你的钱包连上它，就不再需要相信任何服务器。
- 截至 2026 年 9 月，区块数据约 771 GB、每月增长约 7 GB；2 TB 固态硬盘是舒适的选择，剪枝模式能把区块存储压到约 550 MiB，验证强度不变。
- 初次同步的时间下限是“数据量 ÷ 带宽”（100 Mbit/s 约 17 小时）；固态硬盘和更大的 `dbcache` 决定了验证能不能跟上下载。
- 安装包要核对哈希和多位构建者的签名；当前最新版是 Core 31.1，32.0 处于候选版测试。
- 节点不投票，它拒收：你安装哪套规则，你的节点就执行哪套规则，规则的力量来自众多收款方的节点一起执行。

## @quiz
1. 一个设置了 `prune=550` 的节点收到新区块，里面有交易花掉一枚 2012 年产生的币。这个节点能验证吗？
   - [ ] 不能，它必须先从别的节点下载 2012 年的区块
   - [x] 能，验证只需要 UTXO 集合里那枚币的金额和锁定脚本
   - [ ] 能，但只能检查工作量，不能检查签名
   - [ ] 不能，剪枝节点只接受轻客户端的数据
   > 剪枝节点保存完整的 UTXO 集合，那枚未花费的币就在里面。验证新交易从不需要回看旧区块。剪枝节点做不到的是向别人提供旧区块，或为历史交易建索引。
2. 区块数据约 771 GB，每月增长约 7 GB。只算原始区块，一块 1 TB（1,000 GB）的硬盘大约多久会装满？
   - [ ] 约 3 个月
   - [x] 约 33 个月
   - [ ] 约 14 年
   - [ ] 永远不会，因为旧区块会被自动删除
   > $(1000 - 771)/7 \approx 33$ 个月。加上撤销数据、UTXO 数据库和索引会更早装满，所以 2026 年一般建议 2 TB。只有开启剪枝，旧区块才会被删除。
3. 关于 assumevalid，下面哪种说法正确？
   - [ ] 它让节点直接下载开发者提供的 UTXO 集合
   - [ ] 它跳过写死区块之前的全部检查
   - [x] 它只跳过写死区块之前的脚本和签名检查，金额、双花和工作量照查
   - [ ] 它只在剪枝节点上生效
   > assumevalid 的范围很窄：签名验证最耗时，所以只省这一项。金额守恒、双花、工作量和 UTXO 更新全部照常检查；如果你的链不包含那个区块，它就完全不起作用。
4. 下面哪组 `bitcoin.conf` 设置不能同时生效？
   - [ ] `server=1` 和 `blockfilterindex=1`
   - [ ] `proxy=127.0.0.1:9050` 和 `listenonion=1`
   - [x] `prune=550` 和 `txindex=1`
   - [ ] `dbcache=4096` 和 `listen=1`
   > `txindex` 要为每一笔历史交易记下它在哪个区块文件的哪个位置，而剪枝会删掉这些文件，所以两者互斥。其他组合都是常见搭配。
5. 2026 年 8 月，运行 BIP-110 客户端的节点拒绝了一个不发信号的区块（961,632）。它们随后经历了什么？
   - [ ] 全网算力被迫切换过来，BIP-110 成功激活
   - [ ] 这些节点被开发者远程升级回原来的规则
   - [x] 它们跟着一条只出了两个区块就停滞的链，与绝大多数算力和经济活动分开了
   - [ ] 什么也没发生，因为节点的规则不影响它接受哪些区块
   > 节点执行的是它安装的规则。BIP-110 的信号最高只有 2.53%，约 99.85% 的算力留在原链；坚持新规则的节点因此停在一条只有两个新块的链上。这说明规则的力量来自经济多数，而不是节点数或意愿本身。

## @further
- [Bitcoin Core 下载与验证说明](https://bitcoincore.org/en/download/) —— 官方安装包、SHA256SUMS 和签名验证步骤。
- [Bitcoin Core 31.0 发布说明](https://bitcoincore.org/en/releases/31.0/) —— 簇交易池、`privatebroadcast`、`dbcache` 默认值变化的原始出处。
- [Bitcoin Core 文档：Tor 支持](https://github.com/bitcoin/bitcoin/blob/master/doc/tor.md) —— `proxy`、`onlynet`、`listenonion` 的完整说明。
- [Bitcoin Core 文档：减少流量](https://github.com/bitcoin/bitcoin/blob/master/doc/reduce-traffic.md) —— `maxuploadtarget`、`blocksonly` 等选项的取舍。
- [Bitcoin Optech：assumeUTXO](https://bitcoinops.org/en/topics/assumeutxo/) —— 快照同步的设计、后台验证和进展。
- [Bitnodes 节点统计](https://bitnodes.io/) —— 可达节点数量、版本和 Tor 比例的实时数据。

## @next
节点已经在后台安静地验证每一个区块，可它像一个黑盒子。怎样问它“现在链顶在哪”“这笔交易有效吗”“多少手续费能进下一个块”？下一课 [[rpc]] 打开它的控制台。
