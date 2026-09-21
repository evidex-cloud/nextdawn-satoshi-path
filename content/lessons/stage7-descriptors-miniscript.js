export default {
  id: "descriptors-miniscript",
  stage: 7,
  order: 5,
  title: "输出描述符与 Miniscript：钱包就是这一串",
  difficulty: "core",
  prereqs: ["hd-wallets", "derivation-paths", "multisig-psbt"],

  oneLiner:
    "从 Bitcoin Core 30.0 起，BDB 遗留钱包不能创建也不能加载：描述符就是钱包。wpkh() 是默认的 P2WPKH（BIP84 / bc1q）；tr() 是可选 Taproot。Liana 一类 Miniscript 政策钱包能在没有契约分叉的情况下做继承和延时。",

  intuition: `
HD 路径（阶段 7.1–7.3）告诉你钥匙长在树上的哪一根枝。**输出描述符**把“这根枝要配哪把锁”写成机器可读的一句话：\`wpkh(xpub…/0/*)\` 是一串 bc1q；\`tr(key)\` 是 bc1p。Core 新钱包默认仍是前者。右边复用派生树演示，只说明钥匙怎么长——**不是**描述符解析器。

**这一节拆成四块：**

- **① 描述符就是钱包——Core 30 杀掉了 BDB**
- **② wpkh() vs tr()——默认 bc1q，不是 bc1p**
- **③ Miniscript 政策——没有 OP_VAULT 也能做金库式流程**
- **④ 迁移、PSBT、以及还没进 Core 的东西**
`,

  mechanics: `
### ① 描述符就是钱包

输出描述符（output descriptor）是一段字符串，完整描述：**用哪把钥匙（或哪组钥匙）、派生到哪、配哪一种脚本模板**。钱包软件拿它来生成地址、认领 UTXO、构造 PSBT。

Bitcoin Core **30.0**（2025-10）起：

- **BDB 遗留钱包不能创建、也不能加载。** 描述符钱包不是“新选项”，是**唯一**的 Core 钱包。
- \`migratewallet\` 是迁出遗留钱包的路径。
- 一批只服务于遗留钱包的 RPC（\`dumpprivkey\`、\`importprivkey\`、\`importmulti\` 等）已移除。

来源：[Core 30.0](https://bitcoincore.org/en/releases/30.0/)

对用户：备份种子仍必要，但**精确恢复“这是什么地址类型”要靠描述符（或至少记下 purpose 路径）**。只拿 12 个词、却用错 \`wpkh\` / \`tr\` / 多签模板，会看到空余额（阶段 7.3 的坑）。

### ② wpkh() vs tr()：默认推荐 bc1q

常见模板（不必背完整语法，抓住默认）：

- **\`wpkh(...)\`** — P2WPKH，地址 \`bc1q…\`，BIP84，\`m/84'/0'/0'\`。**Core 新钱包默认。** P2WPKH 是 2026 年花费的主力（SatoshiBench，2026-08-31 UTC 日：SegWit 输入约 80.3%；P2TR 输入约 7.7%）。
- **\`wsh(miniscript)\`** — P2WSH，复杂脚本进见证脚本哈希。
- **\`tr(key)\` 或 \`tr(key,{tree})\`** — P2TR，地址 \`bc1p…\`，BIP86 路径 \`m/86'/0'/0'\` 是**可选** Taproot 单签，不是 Core 默认。
- **\`musig(...)\`** — BIP390 描述符；Core **能解析** MuSig2 描述符，交互签名仍走外部/PSBT（阶段 8.5 Taproot 课）。
- **\`sp()\`** — BIP392 静默付款描述符。规范在；**Core 未交付**静默付款（BIP352）。

**不要把 bc1p 教成默认推荐。** bc1p 真实存在，但是输入占比少数，Core 不会默认给你。

### ③ Miniscript 政策：没有契约分叉

**Miniscript** 是比特币脚本的一个受限、可分析的子集，让钱包把人类政策（“两把钥匙，或者一把钥匙 + 90 天”）编译成描述符/脚本，并能证明它不会把币锁死。

Taproot 叶子里的 Miniscript 从 Core **26.0** 起可用。政策钱包（**Liana**、Nunchuk 等）已经用它做：

- 继承 / 失踪预案（主钥匙日常花；恢复钥匙在时间锁之后才能动）
- 公司审批流（几把钥匙的组合）

这些是**今天主网就有的脚本能力**，**不需要** OP_VAULT / CTV / CAT。OP_VAULT 已于 2025-05 撤回；CTV 截至 2026-08-31 **未激活**（阶段 9.3）。金库演示是教具，不是主网开关。

### ④ 迁移与边界

- 从 Core 遗留钱包出来：\`migratewallet\`，然后把描述符备份进密码管理器或钢备份旁边。
- 硬件钱包 + 描述符：PSBT 工作流（阶段 7.4）携带 UTXO 与路径；描述符告诉协调者“这是 wpkh 还是 wsh 还是 tr”。
- **静默付款、完整交互 MuSig2 点一点就签**，不是 Core GUI 的 2026 默认。别把规范草案教成已交付产品。
`,

  demo: "derivation-tree",

  analogy: `
种子是树根，派生路径是“第几根枝”，描述符是挂在枝上的**门牌**：这根枝的锁是“单把 SegWit 钥匙”还是“Taproot”还是“两把钥匙加时间锁”。Core 30 之后，没有门牌的旧钱包箱子它不再打开。
`,

  misconceptions: [
    "“Core 新钱包默认 Taproot / bc1p。” —— 默认是 BIP84 P2WPKH / bc1q。tr() 是你显式创建的。",
    "“没有契约分叉就做不了继承钱包。” —— Liana 一类 Miniscript 政策钱包已经在主网跑。",
    "“BDB 钱包还能在 Core 30 里打开。” —— 不能创建也不能加载。",
    "“描述符只是给开发者看的。” —— 它就是 Core 钱包。恢复资金需要它（或等价的模板+路径）。",
  ],

  quiz: [
    {
      q: "Bitcoin Core 30.0 对钱包格式做了什么？",
      options: ["BDB 与描述符并列可选", "BDB 遗留钱包不能创建也不能加载；描述符是唯一 Core 钱包", "强制所有地址变成 bc1p", "删除了助记词"],
      answer: 1,
      explain: "migratewallet 是迁出路径。来源：Core 30.0 发布说明。",
    },
    {
      q: "Core 新钱包默认的描述符模板是？",
      options: ["tr()（P2TR / bc1p / BIP86）", "wpkh()（P2WPKH / bc1q / BIP84）", "sp() 静默付款", "裸 P2PK"],
      answer: 1,
      explain: "主力花费类型是 P2WPKH。bc1p 真实但不是默认。",
    },
    {
      q: "Liana 一类政策钱包需要 OP_VAULT 软分叉吗？",
      options: ["需要，否则时间锁无效", "不需要：Miniscript 政策用现有脚本，没有契约分叉也能做继承/延时", "需要 CTV 已激活", "只在 Inquisition signet 能用"],
      answer: 1,
      explain: "OP_VAULT 已撤回；CTV 未激活。政策钱包是现有脚本。",
    },
    {
      q: "为什么说“描述符就是钱包”？",
      options: ["因为它能代替私钥", "因为它完整描述钥匙+脚本模板，Core 用它生成地址、认领 UTXO、构造 PSBT", "因为交易所要求", "因为 BIP125 需要它"],
      answer: 1,
      explain: "种子不够：还要知道锁的形状。",
    },
  ],

  further: [
    { label: "Bitcoin Core 30.0（BDB 移除）", url: "https://bitcoincore.org/en/releases/30.0/" },
    { label: "Bitcoin Core 26.0（Taproot Miniscript）", url: "https://bitcoincore.org/en/releases/26.0/" },
    { label: "Liana（Miniscript 政策钱包）", url: "https://wizardsardine.com/liana/" },
  ],
};
