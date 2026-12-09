// Course map (bilingual). The roadmap, sidebar, numbering and [[id]] links all read this file.
// Lesson bodies: content/lessons/zh/<id>.md and content/lessons/en/<id>.md (see AUTHORING.md).
// difficulty: 1 basic / 2 intermediate / 3 advanced. personas: which learning goals the lesson matters for.

const ALL = ["curious", "investor", "selfcustody", "developer"];

export const COURSE = {
  title: "Droplet Labs · 聪之路",
  titleEn: "Droplet Labs · Satoshi Path",
  subtitle: "从零到专家，一步步真正理解比特币：为什么需要它、它怎样运转、怎样安全地用它、以及它的前沿在哪里。",
  subtitleEn: "From zero to expert: why Bitcoin exists, how it really works, how to use it safely, and where its frontier is — one connected path.",
  thesis: "数字现金只有一个根本难题：**没有中间人时，怎么防止同一笔钱被花两次？**比特币把它拆成四个小问题，用四把钥匙分别解决。整门课就是把这四把钥匙一把把打磨清楚，最后再看它们怎样咬合成一个整体。",
  thesisEn: "Digital cash has one root problem: **without a middleman, how do you stop the same money being spent twice?** Bitcoin splits it into four smaller questions and answers each with a different key. This course forges those four keys one at a time — then shows how they lock together into one system.",

  threads: [
    { icon: "🔑", title: "① 所有权：谁能花这笔钱？", titleEn: "① Ownership: who may spend it?",
      text: "私钥与数字签名。掌握一个秘密数字，就能证明“这笔币归我”，不需要任何人批准。", textEn: "Private keys and digital signatures. Knowing a secret number proves “this coin is mine” — no one's permission needed." },
    { icon: "⛏️", title: "② 顺序：哪笔先发生？", titleEn: "② Order: which came first?",
      text: "工作量证明把能量变成一条难以改写的历史，让全世界对交易顺序达成一致。", textEn: "Proof of work turns energy into a history that is costly to rewrite, so the whole world agrees on the order of transactions." },
    { icon: "✅", title: "③ 规则：什么算有效？", titleEn: "③ Rules: what counts as valid?",
      text: "每个节点独立验证每条规则。不信任，去验证——规则由用户执行，而不是由矿工或开发者说了算。", textEn: "Every node checks every rule on its own. Don't trust, verify — the rules are enforced by users, not dictated by miners or developers." },
    { icon: "⚖️", title: "④ 激励：凭什么大家守规矩？", titleEn: "④ Incentives: why does everyone play fair?",
      text: "区块奖励、手续费与博弈论，让诚实比作弊更赚钱；固定的供应让规则值得守护。", textEn: "Block rewards, fees and game theory make honesty pay better than cheating; a fixed supply makes the rules worth defending." },
  ],

  tiers: [
    { id: "intro",   label: "入门层", labelEn: "Beginner",   blurb: "为什么需要它 · 怎么用 · 大图景", blurbEn: "Why it exists · How to use it · The big picture", color: "#eb9a3f" },
    { id: "core",    label: "原理层", labelEn: "Principles", blurb: "数学与密码学 · 交易 · 工作量证明", blurbEn: "Math & crypto · Transactions · Proof of work", color: "#f7931a" },
    { id: "systems", label: "系统层", labelEn: "Systems",    blurb: "网络 · 钱包工程 · 协议升级 · 二层", blurbEn: "Network · Wallet engineering · Upgrades · Layer 2", color: "#d97c0a" },
    { id: "mastery", label: "精通层", labelEn: "Mastery",    blurb: "博弈与经济 · 前沿 · 亲手构建", blurbEn: "Incentives · The frontier · Build it yourself", color: "#b3620a" },
  ],

  goals: [
    { id: "curious",     label: "好奇者",   labelEn: "Curious" },
    { id: "investor",    label: "投资者",   labelEn: "Investor" },
    { id: "selfcustody", label: "自托管者", labelEn: "Self-custodian" },
    { id: "developer",   label: "开发者",   labelEn: "Developer" },
  ],

  stages: [
    {
      n: 0, tier: "intro", title: "为什么需要比特币", titleEn: "Why Bitcoin Exists",
      blurb: "货币 · 法币 · 数字现金难题 · 白皮书", blurbEn: "Money · Fiat · The digital-cash problem · The whitepaper",
      question: "好的货币需要什么？为什么在互联网上造一种现金这么难？", questionEn: "What makes good money — and why was digital cash so hard to build?",
      lessons: [
        { id: "welcome", title: "一页看懂比特币：这门课的地图", titleEn: "Bitcoin on One Page: The Map of This Course", difficulty: 1, personas: ALL },
        { id: "money", title: "货币是什么：从贝壳、黄金到账本", titleEn: "What Money Is: From Shells and Gold to Ledgers", difficulty: 1, personas: ALL },
        { id: "fiat", title: "法币：谁在印钱，代价由谁承担", titleEn: "Fiat Money: Who Prints It, and Who Pays", difficulty: 1, personas: ["curious", "investor", "selfcustody"] },
        { id: "digital-cash", title: "数字现金的难题：复制、双花与中间人", titleEn: "The Digital-Cash Problem: Copies, Double-Spends and Middlemen", difficulty: 1, personas: ALL },
        { id: "whitepaper", title: "中本聪的答案：九页白皮书", titleEn: "Satoshi's Answer: The Nine-Page Whitepaper", difficulty: 1, personas: ALL },
      ],
    },
    {
      n: 1, tier: "intro", title: "上手使用", titleEn: "Using Bitcoin",
      blurb: "钥匙与地址 · 钱包 · 收付款 · 托管 · 安全", blurbEn: "Keys & addresses · Wallets · Paying · Custody · Security",
      question: "作为普通用户，怎样安全地收、付、存比特币？", questionEn: "As an ordinary user, how do I receive, send and store bitcoin safely?",
      lessons: [
        { id: "keys-addresses", title: "私钥、公钥与地址：你的币凭什么是你的", titleEn: "Keys and Addresses: Why Your Coins Are Yours", difficulty: 1, personas: ALL },
        { id: "wallets", title: "钱包不装钱，它管钥匙", titleEn: "A Wallet Holds Keys, Not Coins", difficulty: 1, personas: ["curious", "investor", "selfcustody"] },
        { id: "send-receive", title: "Alice 付款给 Bob：地址、手续费与确认", titleEn: "Alice Pays Bob: Addresses, Fees and Confirmations", difficulty: 1, personas: ALL },
        { id: "custody", title: "三种持有方式：交易所、ETF 与自托管", titleEn: "Three Ways to Hold: Exchange, ETF, or Self-Custody", difficulty: 1, personas: ["curious", "investor", "selfcustody"] },
        { id: "security", title: "守住你的币：备份、防骗与继承", titleEn: "Keeping Your Coins: Backups, Scams and Inheritance", difficulty: 1, personas: ["curious", "investor", "selfcustody"] },
      ],
    },
    {
      n: 2, tier: "intro", title: "运作全景", titleEn: "The Big Picture",
      blurb: "账本 · 交易旅程 · 挖矿 · 共识 · 供应", blurbEn: "Ledger · A transaction's journey · Mining · Consensus · Supply",
      question: "没有老板，成千上万台电脑怎样维护同一本账？", questionEn: "With no boss, how do thousands of computers keep one shared ledger?",
      lessons: [
        { id: "ledger", title: "区块链：一本人人可查、却难以改写的账本", titleEn: "The Blockchain: A Ledger Anyone Can Read but No One Can Rewrite", difficulty: 1, personas: ALL },
        { id: "tx-journey", title: "一笔交易的旅程：从“发送”到“六个确认”", titleEn: "A Transaction's Journey: From “Send” to Six Confirmations", difficulty: 1, personas: ALL },
        { id: "mining", title: "挖矿：一场用算力买彩票的比赛", titleEn: "Mining: A Lottery You Enter with Computation", difficulty: 1, personas: ["curious", "investor", "developer"] },
        { id: "consensus", title: "共识：没有老板，怎么对同一本账达成一致", titleEn: "Consensus: Agreeing on One Ledger Without a Boss", difficulty: 2, personas: ALL },
        { id: "supply", title: "2100 万与减半：写进代码的货币政策", titleEn: "21 Million and the Halvings: Monetary Policy in Code", difficulty: 1, personas: ["curious", "investor", "selfcustody"] },
      ],
    },
    {
      n: 3, tier: "core", title: "数学与密码学", titleEn: "Math & Cryptography",
      blurb: "大数与模运算 · 哈希 · 椭圆曲线 · 签名 · 默克尔树", blurbEn: "Big numbers & modular math · Hashing · Elliptic curves · Signatures · Merkle trees",
      question: "哪些数学让“只有你能花、谁都能验证”成为可能？", questionEn: "What math makes “only you can spend, anyone can verify” possible?",
      lessons: [
        { id: "math-toolkit", title: "数学工具箱：大数、十六进制与模运算", titleEn: "The Math Toolkit: Big Numbers, Hex and Modular Arithmetic", difficulty: 2, personas: ["curious", "developer"] },
        { id: "hashing", title: "哈希函数：比特币的指纹机器", titleEn: "Hash Functions: Bitcoin's Fingerprint Machine", difficulty: 2, personas: ["curious", "developer"] },
        { id: "elliptic-curves", title: "椭圆曲线：从私钥到公钥的单行道", titleEn: "Elliptic Curves: The One-Way Street from Private to Public Key", difficulty: 3, personas: ["developer"] },
        { id: "signatures", title: "数字签名：ECDSA 怎样证明“是我签的”", titleEn: "Digital Signatures: How ECDSA Proves “I Signed This”", difficulty: 3, personas: ["curious", "developer"] },
        { id: "merkle-trees", title: "默克尔树：把几千笔交易压成一个指纹", titleEn: "Merkle Trees: Thousands of Transactions in One Fingerprint", difficulty: 2, personas: ["developer"] },
      ],
    },
    {
      n: 4, tier: "core", title: "交易", titleEn: "Transactions",
      blurb: "UTXO · Script · 地址类型 · 签名哈希 · 时间锁 · 原始字节 · 手续费", blurbEn: "UTXOs · Script · Address types · Sighash · Timelocks · Raw bytes · Fees",
      question: "一笔交易里到底写了什么？锁是怎样上、又怎样开的？", questionEn: "What exactly is inside a transaction — and how are its locks set and opened?",
      lessons: [
        { id: "utxo", title: "UTXO 模型：没有余额，只有一张张“数字现金”", titleEn: "The UTXO Model: No Balances, Only Digital Banknotes", difficulty: 2, personas: ["curious", "selfcustody", "developer"] },
        { id: "script", title: "Script：每个输出都是一把可编程的锁", titleEn: "Script: Every Output Is a Programmable Lock", difficulty: 2, personas: ["developer"] },
        { id: "address-types", title: "地址类型：从 1… 到 bc1p…", titleEn: "Address Types: From 1… to bc1p…", difficulty: 2, personas: ["selfcustody", "developer"] },
        { id: "sighash", title: "签名到底签了什么：签名哈希与 SIGHASH 标志", titleEn: "What a Signature Actually Signs: Sighash and Its Flags", difficulty: 3, personas: ["developer"] },
        { id: "timelocks", title: "时间锁：让币“到点才能花”", titleEn: "Timelocks: Coins That Can Only Move Later", difficulty: 3, personas: ["selfcustody", "developer"] },
        { id: "raw-transaction", title: "逐字节读懂一笔交易", titleEn: "Reading a Transaction Byte by Byte", difficulty: 3, personas: ["developer"] },
        { id: "fees", title: "手续费：重量单位、vByte 与选币", titleEn: "Fees: Weight Units, vBytes and Coin Selection", difficulty: 2, personas: ["investor", "selfcustody", "developer"] },
      ],
    },
    {
      n: 5, tier: "core", title: "挖矿与工作量证明", titleEn: "Mining & Proof of Work",
      blurb: "区块头 · 难度 · 出块时间 · 币基 · 矿池 · 矿业经济 · 51%", blurbEn: "Headers · Difficulty · Block timing · Coinbase · Pools · Mining economics · 51%",
      question: "工作量证明怎样把电力变成一条几乎改不动的历史？", questionEn: "How does proof of work turn electricity into a history that is nearly impossible to rewrite?",
      lessons: [
        { id: "block-header", title: "区块头：被反复哈希的 80 个字节", titleEn: "The Block Header: 80 Bytes Hashed Over and Over", difficulty: 2, personas: ["developer"] },
        { id: "difficulty", title: "目标值与难度：每 2016 块一次的自动校准", titleEn: "Target and Difficulty: The Self-Correcting Clock", difficulty: 2, personas: ["curious", "developer"] },
        { id: "block-timing", title: "出块的随机性：为什么“10 分钟”只是平均数", titleEn: "The Randomness of Blocks: Why “10 Minutes” Is Only an Average", difficulty: 3, personas: ["curious", "developer"] },
        { id: "coinbase", title: "币基交易：新币如何诞生", titleEn: "The Coinbase Transaction: How New Coins Are Born", difficulty: 2, personas: ["curious", "developer"] },
        { id: "mining-pools", title: "矿池：把彩票变成工资", titleEn: "Mining Pools: Turning Lottery Tickets into a Salary", difficulty: 2, personas: ["curious", "investor", "developer"] },
        { id: "mining-economics", title: "矿业经济：矿机、电价与算力价格", titleEn: "Mining Economics: Machines, Power Prices and Hashprice", difficulty: 2, personas: ["curious", "investor"] },
        { id: "fifty-one", title: "最长链、重组与 51% 攻击", titleEn: "Most Work Wins: Reorgs and the 51% Attack", difficulty: 3, personas: ["curious", "investor", "developer"] },
      ],
    },
    {
      n: 6, tier: "systems", title: "网络与节点", titleEn: "Network & Nodes",
      blurb: "P2P · 节点类型 · 交易池 · 政策 vs 共识 · 分叉 · 治理", blurbEn: "P2P · Node types · Mempool · Policy vs consensus · Forks · Governance",
      question: "谁在传递、检查、保存这本账？规则又是怎样改变的？", questionEn: "Who relays, checks and stores the ledger — and how do its rules ever change?",
      lessons: [
        { id: "p2p", title: "P2P 网络：没有服务器的传话网", titleEn: "The P2P Network: A Gossip Net with No Server", difficulty: 2, personas: ["curious", "developer"] },
        { id: "node-types", title: "节点类型：全节点、剪枝节点与轻客户端", titleEn: "Node Types: Full, Pruned and Light", difficulty: 2, personas: ["selfcustody", "developer"] },
        { id: "mempool", title: "交易池：候车室、插队与打包", titleEn: "The Mempool: Waiting Room, Fee Bumping and Block Building", difficulty: 2, personas: ["investor", "selfcustody", "developer"] },
        { id: "policy-vs-consensus", title: "政策 ≠ 共识：谁决定一笔交易能不能进块", titleEn: "Policy ≠ Consensus: Who Decides What Gets into a Block", difficulty: 3, personas: ["curious", "investor", "developer"] },
        { id: "forks", title: "软分叉与硬分叉：规则怎样升级", titleEn: "Soft Forks and Hard Forks: How the Rules Upgrade", difficulty: 2, personas: ["curious", "investor", "developer"] },
        { id: "governance", title: "谁控制比特币？开发者、矿工、节点与用户", titleEn: "Who Controls Bitcoin? Developers, Miners, Nodes and Users", difficulty: 2, personas: ALL },
      ],
    },
    {
      n: 7, tier: "systems", title: "钱包工程", titleEn: "Wallet Engineering",
      blurb: "助记词 · HD 钱包 · 派生路径 · 描述符 · PSBT · 多签", blurbEn: "Mnemonics · HD wallets · Paths · Descriptors · PSBT · Multisig",
      question: "12 个单词怎样变成一整棵钥匙树？专业的托管方案长什么样？", questionEn: "How do 12 words become a whole tree of keys — and what does serious custody look like?",
      lessons: [
        { id: "bip39", title: "助记词：12 个单词背后的标准（BIP39）", titleEn: "Mnemonics: The Standard Behind 12 Words (BIP39)", difficulty: 2, personas: ["selfcustody", "developer"] },
        { id: "hd-wallets", title: "HD 钱包：一颗种子长出一棵钥匙树（BIP32）", titleEn: "HD Wallets: One Seed Grows a Tree of Keys (BIP32)", difficulty: 3, personas: ["selfcustody", "developer"] },
        { id: "derivation-paths", title: "派生路径：m/84'/0'/0'/0/0 的每一段", titleEn: "Derivation Paths: Every Part of m/84'/0'/0'/0/0", difficulty: 2, personas: ["selfcustody", "developer"] },
        { id: "descriptors", title: "输出描述符与 Miniscript：把钱包写成一行字", titleEn: "Descriptors and Miniscript: A Wallet in One Line", difficulty: 3, personas: ["selfcustody", "developer"] },
        { id: "psbt", title: "PSBT 与硬件钱包：离线签名的流水线", titleEn: "PSBTs and Hardware Wallets: The Offline-Signing Pipeline", difficulty: 2, personas: ["selfcustody", "developer"] },
        { id: "multisig", title: "多签与托管设计：别把鸡蛋放进一把锁", titleEn: "Multisig and Custody Design: Don't Trust a Single Lock", difficulty: 3, personas: ["selfcustody", "investor", "developer"] },
      ],
    },
    {
      n: 8, tier: "systems", title: "协议升级", titleEn: "Protocol Upgrades",
      blurb: "区块大小之争 · SegWit · Schnorr · Taproot", blurbEn: "The block-size war · SegWit · Schnorr · Taproot",
      question: "一个不能随便改的系统，是怎样完成重大升级的？", questionEn: "How does a system that is hard to change pull off major upgrades?",
      lessons: [
        { id: "block-size-war", title: "区块大小之争：一场决定方向的内战", titleEn: "The Block-Size War: The Fight That Set the Direction", difficulty: 2, personas: ["curious", "investor", "developer"] },
        { id: "segwit", title: "隔离见证：把签名搬出去", titleEn: "SegWit: Moving Signatures Out", difficulty: 3, personas: ["developer"] },
        { id: "schnorr", title: "Schnorr 签名：可以相加的签名", titleEn: "Schnorr Signatures: Signatures That Add Up", difficulty: 3, personas: ["developer"] },
        { id: "taproot", title: "Taproot：一把钥匙，背后藏一棵脚本树", titleEn: "Taproot: One Key, a Hidden Tree of Scripts", difficulty: 3, personas: ["selfcustody", "developer"] },
      ],
    },
    {
      n: 9, tier: "systems", title: "二层网络", titleEn: "Layer 2",
      blurb: "支付通道 · 闪电网络 · 二层信任光谱", blurbEn: "Payment channels · Lightning · The L2 trust spectrum",
      question: "怎样在不牺牲安全的前提下，让比特币支付又快又便宜？", questionEn: "How can bitcoin payments be fast and cheap without giving up security?",
      lessons: [
        { id: "payment-channels", title: "支付通道：两个人的私人账本", titleEn: "Payment Channels: A Private Ledger for Two", difficulty: 3, personas: ["curious", "developer"] },
        { id: "lightning", title: "闪电网络：多跳路由、HTLC 与流动性", titleEn: "The Lightning Network: Multi-Hop Routing, HTLCs and Liquidity", difficulty: 3, personas: ["curious", "investor", "developer"] },
        { id: "l2-spectrum", title: "二层信任光谱：侧链、Ark、ecash 与 BitVM", titleEn: "The L2 Trust Spectrum: Sidechains, Ark, Ecash and BitVM", difficulty: 2, personas: ["curious", "investor", "developer"] },
      ],
    },
    {
      n: 10, tier: "mastery", title: "博弈与经济", titleEn: "Incentives & Economics",
      blurb: "博弈论 · 矿工策略攻击 · 安全预算 · 现实世界中的比特币", blurbEn: "Game theory · Miner strategies · The security budget · Bitcoin in the world",
      question: "让陌生人彼此合作的激励，能撑多久？", questionEn: "How robust are the incentives that make strangers cooperate — and for how long?",
      lessons: [
        { id: "game-theory", title: "博弈论：为什么诚实是最好的策略", titleEn: "Game Theory: Why Honesty Is the Best Strategy", difficulty: 2, personas: ["curious", "investor", "developer"] },
        { id: "mining-attacks", title: "矿工的小算盘：自私挖矿、费用狙击与时间扭曲", titleEn: "Miner Games: Selfish Mining, Fee Sniping and Time Warps", difficulty: 3, personas: ["investor", "developer"] },
        { id: "security-budget", title: "安全预算：补贴归零后，手续费撑得住吗？", titleEn: "The Security Budget: When the Subsidy Fades, Can Fees Pay?", difficulty: 3, personas: ["curious", "investor", "developer"] },
        { id: "bitcoin-world", title: "现实世界里的比特币：ETF、公司、国家与监管", titleEn: "Bitcoin in the World: ETFs, Companies, Nations and Regulation", difficulty: 2, personas: ["curious", "investor"] },
      ],
    },
    {
      n: 11, tier: "mastery", title: "前沿", titleEn: "The Frontier",
      blurb: "链上隐私 · 隐私工具 · 链上数据之争 · 契约 · 量子五课", blurbEn: "On-chain privacy · Privacy tools · The data debate · Covenants · Quantum (five lessons)",
      question: "今天最尖锐的开放问题是什么？各方的最强论证是什么？", questionEn: "What are today's sharpest open questions — and the strongest arguments on each side?",
      lessons: [
        { id: "privacy", title: "链上隐私：比特币是“假名”，不是匿名", titleEn: "On-Chain Privacy: Pseudonymous, Not Anonymous", difficulty: 2, personas: ["curious", "selfcustody", "developer"] },
        { id: "privacy-tools", title: "隐私工具：CoinJoin、PayJoin 与静默支付", titleEn: "Privacy Tools: CoinJoin, PayJoin and Silent Payments", difficulty: 3, personas: ["selfcustody", "developer"] },
        { id: "data-on-chain", title: "链上数据之争：铭文、Runes 与 OP_RETURN", titleEn: "The Data Debate: Inscriptions, Runes and OP_RETURN", difficulty: 2, personas: ["curious", "investor", "developer"] },
        { id: "covenants", title: "契约与下一次软分叉：CTV、OP_CAT 与 BitVM", titleEn: "Covenants and the Next Soft Fork: CTV, OP_CAT and BitVM", difficulty: 3, personas: ["developer"] },
        { id: "quantum", title: "量子计算到底威胁什么：Shor、Grover 与真实的时间表", titleEn: "What Quantum Computers Actually Threaten: Shor, Grover and a Realistic Timeline", difficulty: 3, personas: ["curious", "investor", "developer"] },
        { id: "quantum-exposure", title: "量子暴露地图：哪些币最先有危险", titleEn: "The Quantum Exposure Map: Which Coins Are at Risk First", difficulty: 2, personas: ALL },
        { id: "quantum-hype", title: "量子恐慌、AI 破解传闻与骗局：怎样分辨", titleEn: "Quantum Panic, AI-Break Rumors and Scams: How to Tell", difficulty: 2, personas: ALL },
        { id: "quantum-upgrades", title: "抗量子升级提案：P2MR、SHRINCS 与 P-521", titleEn: "Quantum-Resistant Upgrade Proposals: P2MR, SHRINCS and P-521", difficulty: 3, personas: ["curious", "investor", "developer"] },
        { id: "quantum-holder", title: "持币人今天该做什么：一份不慌张的清单", titleEn: "What a Holder Should Do Today: A Calm Checklist", difficulty: 1, personas: ["curious", "investor", "selfcustody"] },
      ],
    },
    {
      n: 12, tier: "mastery", title: "亲手构建", titleEn: "Build It Yourself",
      blurb: "跑节点 · RPC · 用代码造交易 · 全景复盘 · 参与开发 · 速查", blurbEn: "Run a node · RPC · Build a transaction in code · The full picture · Contribute · Cheat sheet",
      question: "怎样从“看懂”走到“亲手做”？", questionEn: "How do you go from understanding to doing?",
      lessons: [
        { id: "run-node", title: "跑你自己的全节点", titleEn: "Run Your Own Full Node", difficulty: 2, personas: ["selfcustody", "developer"] },
        { id: "rpc", title: "RPC：用命令行和节点对话", titleEn: "RPC: Talking to Your Node from the Command Line", difficulty: 2, personas: ["developer"] },
        { id: "build-tx", title: "用代码构造并签名一笔交易", titleEn: "Build and Sign a Transaction in Code", difficulty: 3, personas: ["developer"] },
        { id: "capstone", title: "全景复盘：Alice 的付款穿过每一层", titleEn: "The Full Picture: Alice's Payment Through Every Layer", difficulty: 2, personas: ALL },
        { id: "contribute", title: "读源码、做贡献，以及从这里继续", titleEn: "Read the Source, Contribute, and Keep Going", difficulty: 2, personas: ["developer"] },
        { id: "cheat-sheet", title: "附录：关键数字与公式速查", titleEn: "Appendix: Key Numbers and Formulas", difficulty: 1, personas: ALL },
      ],
    },
  ],
};
