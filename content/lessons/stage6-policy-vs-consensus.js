export default {
  id: "policy-vs-consensus",
  stage: 6,
  order: 5,
  title: "政策 ≠ 共识：谁在决定一笔交易能不能进块",
  difficulty: "core",
  prereqs: ["mempool-propagation", "forks-bips"],

  oneLiner:
    "共识是全网节点强制执行的有效性规则；mempool 政策、矿池模板、带外通道只是本地选择。矿工信令是信号，不是投票。2026 年 8 月的 BIP-110 用户激活软分叉只出了两个块就停了——比特币没有分叉。",

  intuition: `
节点软件里其实叠了**好几层规则**，学生最容易把它们揉成一句“网络不允许”。右边复用分叉演示，只用来对照“规则收紧 vs 链是否分裂”，**不是**在模拟 BIP-110 的实时账本。

**这一节把“政策 ≠ 共识”拆成四块：**

- **① 共识——节点强制执行的有效性**
- **② 政策光谱——Core mempool → Knots / Libre Relay → 矿池模板 → 带外 Slipstream**
- **③ 矿工 bit 是信号，不是投票**
- **④ BIP-110（2026-08）——没有算力的 UASF 会死在少数账本上**
`,

  mechanics: `
### ① 共识：节点强制执行

**共识规则**决定一笔交易、一个区块**是否有效**。全节点各自独立验证：非法的东西一律丢弃、绝不转发（回扣阶段 2.4、6.2）。最后一次**共识**变更仍是 **Taproot，2021-11-14**（区块 709,632）。Core 28–31 没有激活任何新操作码。

政策（policy）是另一层：一个节点**愿不愿意把一笔仍然有效的交易放进自己的 mempool、帮你转发**。政策是**本地的**。你的节点可以拒绝一笔 OP_RETURN 很大的交易；隔壁节点可以接受；矿工可以把它写进块——只要它**共识有效**。

### ② 政策光谱（用文字画一张图）

从“公共默认”到“绕过公共 mempool”，大致是这条线：

- **Bitcoin Core mempool 政策（默认大多数可达节点）。** 全量 RBF、集群 mempool（31.0）、TRUC/P2A、minrelay 0.1 sat/vB、datacarriersize 默认 100000（Core 30）。这是**默认过滤器**，不是法律，也不是共识。
- **Bitcoin Knots。** 更紧的默认（历史上更小的 datacarriersize、\`rejectparasites\` / \`rejecttokens\` 一类开关），**没有**跟着 Core 30 把 datacarrier 默认放开。可达节点份额是**有意义的少数**——Spark 二次来源约 22.7% Knots / 77.2% Core，**方法未标注，当数量级，不要当普查**。
- **Libre Relay。** 更宽松的政策/对等网络，用来把对 Core 来说“非标准”但仍有效的交易送到愿意收的矿工。历史类比：Todd 在 Core 默认全量 RBF 之前搭的 RBF 对等网。政策少数可以改变矿工行为。
- **矿池模板。** 矿工（或矿池）决定**这个块里装什么**。OCEAN 可以过滤铭文；另一家矿池可以全收。模板权才是审查面，不是“节点政策投票”。
- **带外（OOB）：MARA Slipstream。** 交易直接交给矿池、绕过公共 mempool。2024-02-22 为大型/非标准交易上线；**2026-08-03 起对公众无许可开放**（MARA 声明，经新闻转述）。这是比特币真实的“私有收录”面，不是 Uniswap 式三明治。

一句话：**Core 过滤 ≠ 矿工必须过滤；矿工过滤 ≠ 交易非法。**

### ③ 矿工 bit 是信号

BIP9 / Speedy Trial 里矿工在版本位上翻的 bit，是**协调信号**：“我准备好挖符合新规则的块了”。**节点才执行规则。** 算力多数信号有助于平滑激活，但它不能把非法块变合法，也不能强迫经济多数的节点接受一条他们拒绝的链（回扣 6.4）。

### ④ BIP-110（2026-08）：失败的 UASF，不是比特币分叉

**不要发明“比特币分叉了”。** 经济相关链没有停。

据同期报道（非 Core 发布说明）：BIP-110 是一次**用户激活**、试图限制非金融数据的尝试。强制信令从 **2026-08-08 区块 961,632** 打开。执行 RDTS 规则的节点拒绝了一个未信令的 AntPool 块、跟上 Roughnecks/OCEAN 的块。执行链**产出两个块后停滞**。矿工支持峰值报道约 **2.53%**，远低于 55% 门槛。之后若有人另起 **BLAKE2b PoW**，那是**山寨币**，不是比特币。

来源：[Simple Mining](https://www.simplemining.io/insights/post/bip-110) · [The Defiant](https://thedefiant.io/news/blockchains/bip-110-bitcoin-fork-stalls-at-two-blocks-as-its-only-miner-quits)

**教法：** 2017 的 BIP148 UASF 有足够的经济与算力协调；2026 的数据过滤 UASF **没有**。没有算力的用户激活软分叉，会停在少数账本上。
`,

  demo: "fork-sim",

  analogy: `
共识像交通法：红灯不能过，全国一样。政策像一家商店的“谢绝赤膊入内”——隔壁店可以不谢绝，警察也不会因为你进了隔壁店就罚你违法。矿池模板是这家店今天进什么货；Slipstream 是走员工通道送货，不经过店门口的排队。
`,

  misconceptions: [
    "“Core 拒绝转发 = 这笔交易非法。” —— 不一定。可能只是政策。共识有效的交易仍可被其他节点或矿工收录。",
    "“矿工在版本位上投票，票多的改共识。” —— bit 是信号。节点执行。",
    "“BIP-110 让比特币分叉了。” —— 执行链两个块后停滞。经济相关链没停。",
    "“所有节点跑同一套 mempool 政策。” —— Knots、Libre Relay、各矿池模板、带外通道同时存在。",
  ],

  quiz: [
    {
      q: "mempool 政策与共识的关系是？",
      options: ["政策就是共识，Core 拒绝的交易不能上链", "政策是本地的；共识有效的交易仍可被其他节点或矿工收录", "矿工政策覆盖节点共识", "Knots 的政策是全网法律"],
      answer: 1,
      explain: "政策 ≠ 共识。节点强制执行有效性；过滤是本地选择。",
    },
    {
      q: "2026 年 8 月的 BIP-110 说明了什么？",
      options: ["比特币已经分叉成两条经济链", "没有足够算力的 UASF 会停在少数账本上；矿工信令，节点执行", "Core 发布说明宣布了新共识", "数据过滤已经激活"],
      answer: 1,
      explain: "执行链两个块后停滞。不要说比特币分叉了。",
    },
    {
      q: "MARA Slipstream 属于哪一层？",
      options: ["共识规则", "Core 默认 mempool 政策", "把交易直接交给矿池、绕过公共 mempool 的带外收录", "软分叉激活客户端"],
      answer: 2,
      explain: "OOB 私有收录。交易仍须共识有效。",
    },
    {
      q: "谁最终强制执行“什么是比特币”？",
      options: ["算力最大的矿池", "运行节点、拒绝非法块的验证者", "BIP 编号最大的作者", "交易所公告"],
      answer: 1,
      explain: "节点执行；矿工 bit 是信号。",
    },
  ],

  further: [
    { label: "Bitcoin Core 31.0（集群 mempool 是政策，不是共识）", url: "https://bitcoincore.org/en/releases/31.0/" },
    { label: "BIP-110 失败 UASF（Simple Mining）", url: "https://www.simplemining.io/insights/post/bip-110" },
    { label: "Core 30.0 datacarriersize 默认", url: "https://bitcoincore.org/en/releases/30.0/" },
  ],
};
