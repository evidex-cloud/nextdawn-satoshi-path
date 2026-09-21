export default {
  id: "l2-trust-spectrum",
  stage: 8,
  order: 4,
  title: "二层信任光谱：闪电只是其中一档",
  difficulty: "core",
  prereqs: ["lightning"],

  oneLiner:
    "“L2”不是闪电的同义词。闪电是可单方面关闭的支付通道（有代价）；Liquid 是联盟侧链；Cashu 是单铸币厂；Fedimint 是联邦托管；Ark / Spark / RGB / BitVM 各有自己的信任模型。Drivechains 不在比特币上。不要把公开容量教成 Visa 规模。",

  intuition: `
上一课把闪电的 HTLC 与惩罚讲清楚了。这一课把镜头拉远：**人们口头上的“比特币二层”其实是一整条信任光谱**，有的能单方面退出到 L1，有的是联邦，有的是一个铸币厂就能卷款。右边复用闪电通道滑条——请记住那一课的提示：滑条**不是**安全模型，更不是这条光谱。

**课程一句：** 闪电、Liquid、Cashu、Fedimint 是用户今天就能打开的东西。Ark / Spark / BitVM 桥在出货但还年轻。RGB 是客户端验证的资产层，不是支付 L2。Drivechains 不是比特币。

**这一节拆成四块：**

- **① 先问退出权——谁能把你卡住**
- **② 光谱上的产品（用条目，不用表格）**
- **③ 不要混淆的东西——Drivechains、BTCFi、公开容量**
- **④ 怎么选一档信任，而不是背品牌**
`,

  mechanics: `
### ① 先问退出权

每看一个“L2”，先问三句：

- **对方能偷吗？** 还是只能把你卡住（活性 / 审查）？
- **你能不能不经对方同意、回到比特币 L1？** 代价是什么（等待、链上费、观察塔）？
- **验证负担在谁？** 全节点、客户端验证、还是“信联盟的签名”？

闪电的答案是：对手方偷不到已承诺的余额（惩罚路径管撤销状态）；**强制关闭 ≠ 惩罚**；入站流动性 ≠ 通道里有币（上一课）。别的系统答案不同。

### ② 光谱上的产品（2026-08-31）

- **闪电网络。** 支付通道。信任：可单方面关闭（有代价：\`to_self_delay\`、链上费、高费环境可能亏钱）。**真实产品**，生产八年。公开容量 Spark 引用 mempool.space **2026-05 快照约 4898 BTC**（ATH 约 5637，2025-12；低谷约 4200，2025-08）——**这是快照，不是 TVL，更不是 Visa 吞吐**。[Spark LN 2026](https://www.spark.money/research/lightning-network-2026-state) · 直播图：[mempool.space](https://mempool.space/graphs/lightning/capacity)

- **Liquid。** Blockstream + functionaries 的**联邦侧链**。信任：m-of-n 联盟；**没有单方面 L1 退出**。真实产品（2018 起）。机密交易、发行资产、L-BTC。教成联邦，不要教成“比特币 L2 级安全”。

- **Cashu。** 单铸币厂 Chaumian 电子现金。信任：**一个 mint 就能卷款**。真实产品（Cashu.me、Minibits、CDK 等）。铸币厂之间常走闪电。适合零找零、强隐私的小额——代价是铸币厂对手方。

- **Fedimint。** 联邦 Chaumian 电子现金。信任：m-of-n **监护人托管** BTC。真实产品（Fedi 应用；闪电网关）。这是社区托管，不是自托管。

- **Ark / Arkade。** 共享 UTXO + VTXO；ASP 管活性。信任：到期前退出则不能被偷；活性依赖 ASP。**早期主网 / beta**（Ark Labs Arkade 报道于 2025 末）。不是规模上的闪电替代。

- **Spark（Lightspark）。** 类 statechain；FROST；1-of-n 运营方。信任：可单方面退出；转移期间 1-of-n 诚实。**真实产品（2025–26）**，相对闪电仍年轻。**不是**以太坊上的 Spark Protocol。

- **RGB。** 客户端验证；比特币只承载承诺。信任：承诺靠比特币共识；客户必须自己验证历史。协议 + SDK 存在（rgb-lib；rgb.info）。Tether **宣布**经 RGB 在比特币上发 USDT（2025-08）——当作**待核实的产品声明**，不要教成“RGB 就是以太坊”。rgb-lib 仍警告 0.x / testing。

- **BitVM 桥 / rollup。** 用现有 Script 做乐观挑战。信任：1-of-N 诚实验证者；长挑战窗。**Citrea** 声称首个生产 BitVM2 ZK-rollup 主网 **2026-01-27**（Clementine 桥）。早期；这里不用博客 TVL。教信任模型，不要排 DeFi 名次。BitVM **不是**共识变更。

### ③ 不要混淆

- **Drivechains（BIP300/301）。** **不在比特币上。** 矿工投票挂钩。LayerTwo Labs 的 CUSF/enforcer 不是 Core。2026 年另有 **ECX / “eCash” 硬分叉币**（不是比特币）——教成**另一条链**，不是比特币 L2。
- **Stacks / RSK / 许多 “BTCFi”。** 别的链锚定或挂钩。不要叫它们“Bitcoin Script L2”。
- **公开闪电容量 ≠ Visa 规模，≠ “几乎零用户费”。** LSP、入站、强制关闭费是 2026 的产品现实。Phoenix **2024-05 从美国商店下架**，Spark 称至 2026 中尚未回归。

### ④ 怎么选一档，而不是背品牌

- 要**可单方面退出到 BTC**、能接受通道运维：闪电（或年轻的 Spark/Ark，明白活性假设）。
- 要发行资产、接受联邦：Liquid。
- 要 Chaumian 隐私小额、接受铸币厂/监护人：Cashu 或 Fedimint。
- 要客户端资产层：RGB（自己验证；声明当声明）。
- 不要把“桥”“侧链”“电子现金”“通道”五个词说成同一个 L2。
`,

  demo: "lightning-channel",

  analogy: `
把“二层”想成交通工具而不是一个品牌。闪电像你自己的自行车道：你可以随时把车推回主路（付钱、等灯）。Liquid 像封闭园区班车：司机是联邦，你不能把班车开上公路。Cashu 像一张食堂饭卡：食堂倒了卡就废。Fedimint 像几位邻居共管的储物柜。Drivechains 则是一张还没铺到这座城市的规划图。
`,

  misconceptions: [
    "“二层 = 闪电。” —— 光谱上还有联邦、单铸币厂、客户端验证、乐观桥。",
    "“Cashu 和闪电一样无需信任。” —— 一个 mint 可以卷款。",
    "“Liquid 能单方面退回比特币 L1。” —— 不能。m-of-n 联盟。",
    "“Drivechains 已经是比特币的侧链。” —— BIP300/301 不在比特币上。",
  ],

  quiz: [
    {
      q: "Cashu 的信任模型最接近？",
      options: ["和闪电一样可单方面关闭", "一个铸币厂可以卷款的 Chaumian 电子现金", "比特币共识本身", "矿工投票挂钩"],
      answer: 1,
      explain: "单 mint 对手方。不要和闪电混为一谈。",
    },
    {
      q: "关于 Drivechains，正确的是？",
      options: ["已在比特币主网激活", "不在比特币上（BIP300/301 草案；CUSF 不是 Core）", "就是 Liquid 的另一个名字", "Core 31 已嵌入"],
      answer: 1,
      explain: "教成另一条链/草案，不是比特币 L2。",
    },
    {
      q: "Liquid 是？",
      options: ["无需信任的比特币 L2，可单方面退出", "联邦侧链：m-of-n functionaries，没有单方面 L1 退出", "单铸币厂电子现金", "Core 默认的支付通道"],
      answer: 1,
      explain: "真实产品，联邦安全模型。",
    },
    {
      q: "公开闪电容量（例如 2026-05 约 4898 BTC）应当怎么读？",
      options: ["Visa 级吞吐已经完成", "带日期的快照、公开通道的下限，不是 TVL 也不是 Visa", "闪电里所有钱的精确 TVL", "ETF 的 AUM"],
      answer: 1,
      explain: "私有通道不在数字里。不要说 Visa 规模。",
    },
  ],

  further: [
    { label: "Spark：2026 闪电状态（容量快照）", url: "https://www.spark.money/research/lightning-network-2026-state" },
    { label: "mempool.space 闪电容量图", url: "https://mempool.space/graphs/lightning/capacity" },
    { label: "BIP300 Drivechains（草案，不在比特币上）", url: "https://bips.dev/300/" },
  ],
};
