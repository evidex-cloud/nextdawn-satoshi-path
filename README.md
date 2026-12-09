# Droplet Labs · 聪之路 · Satoshi Path

一个**本地优先、中英双语**的比特币课程：从零基础一路走到专家——能讲清比特币为什么存在、安全地持有它、逐字节读懂一笔交易、看懂 BIP 讨论，并亲手用代码构造和签名一笔交易。

> 🔗 **在线体验**：<https://evidex-cloud.github.io/nextdawn-satoshi-path/>

> **2026 年 9 月全面重制（v3）**：课程结构、正文、演示、渲染器全部重写。详见下方「v3 重制说明」。

## 特性

- **一条故事线，13 个阶段，72 节课**，分 4 个深度层（入门 → 原理 → 系统 → 精通）。全程跟着同一笔真实交易——Alice 付给 Bob 的 10 万聪——每一课解锁它的一层。
- **四把钥匙**贯穿全课：① 所有权（钥匙与签名）② 顺序（工作量证明）③ 规则（人人验证）④ 激励（博弈与稀缺）。每节课开头的「我们走到哪了」说明它接在哪、打磨哪把钥匙，结尾的「下一课」说明为什么要接着学。
- **真正的公式**：所有公式用 KaTeX 排版成数学式，每个公式都配符号说明和代入真实数字的算例。
- **真算的演示**：浏览器里运行经官方测试向量验证的 SHA-256、RIPEMD-160、secp256k1、ECDSA（RFC 6979）、BIP340 Schnorr、Taproot、BIP32/39/84/86、Bech32/Bech32m、交易序列化与 BIP143/BIP341 签名哈希、脚本解释器——和比特币节点用同一套数学。
- **每节课**：直觉 → 深入原理（可折叠）→ 图示 → 课中小演示 → 主演示 → 类比 → 常见误解 → 要点 → 自测（选项自动打乱）→ 延伸阅读 → 下一课。
- **Droplet Labs 品牌界面（UI v4）**：与「新金融之路」同一套设计语言——品牌纸白底、Outfit 字体、黑色悬浮胶囊导航、深色收尾区、三栏课程页（左目录抽屉 / 正文 / 本页目录）；本课点缀色为比特币橙。
- **中英双语、手机可用**（`?lang=en` / `?lang=zh` 可直接指定语言）；进度只存在你自己浏览器的 `localStorage`。
- **纯静态、无构建**：原生 HTML/CSS/JS（ES modules）。KaTeX 0.16.11 打包在 `vendor/katex`，公式离线也能显示；唯一的外部资源是 Google 字体。

## 本地运行

```bash
python -m http.server 8777
# 然后打开 http://localhost:8777/
```

或双击 `launch.bat`。请勿直接双击 `index.html`（课程按需 `fetch` / `import`，需要一个本地服务器）。

## 目录结构

```
satoshi-path-2026/
├─ index.html                 外壳
├─ styles.css                 设计系统 v4（Droplet Labs 品牌语言，全部颜色走 CSS 变量）
├─ app.js                     渲染器：导航 / 路线图 / 三栏课程页 / Markdown / 术语卡 / [[课程链接]] / 自测 / 进度
├─ math.js                    公式排版（本地 KaTeX）：课文、演示与校验工具共用
├─ vendor/katex/              KaTeX 0.16.11（离线可用）
├─ AUTHORING.md               写课指南 + 72 节课的蓝图（写新课、改课之前先读）
├─ content/
│  ├─ manifest.js             课程地图（阶段、标题、难度、persona、四把钥匙）
│  ├─ glossary.js             术语卡词库（由 tools/merge_glossary.mjs 生成）
│  ├─ glossary-proposals/     各阶段的术语提案（JSON）
│  └─ lessons/
│     ├─ zh/<id>.md           中文课文（Markdown）
│     └─ en/<id>.md           英文课文（同名）
├─ demos/
│  ├─ _btc.js                 共享比特币引擎（纯 JS、同步、经测试向量验证）
│  ├─ _viz.js                 图表与控件助手
│  ├─ _cast.js                贯穿全课的真实示例：Alice 的钱包与已签名交易、创世区块、区块 170
│  ├─ _wordlist.js            BIP39 英文词表（2048 词，已校验官方哈希）
│  └─ <lesson-id>(-*).js      每节课的主演示与课中小演示
├─ tools/
│  ├─ check.mjs               课文 + 演示校验（结构、链接、长度、公式、演示）
│  ├─ smoke.mjs               演示无头冒烟测试（中英各挂载一次、点击所有按钮）
│  ├─ test_btc.mjs            引擎测试向量（BIP32/39/84/86/143/340、创世区块、区块 170 等）
│  └─ merge_glossary.mjs      合并术语提案
└─ _research/facts.md         2026-09 现状事实表（仅本地、不发布；课文中所有“截至 2026 年 9 月”的数字都出自这里）
```

## 写课 / 改课

读 `AUTHORING.md`。一节课 = `content/lessons/zh/<id>.md` + `content/lessons/en/<id>.md` + `demos/<id>.js`，在 `content/manifest.js` 登记。然后：

```bash
node tools/check.mjs <id>          # 结构、链接、长度、演示，并用本地 KaTeX 校验每个公式
node tools/smoke.mjs <demo>        # 演示冒烟测试（需要 linkedom）
node tools/test_btc.mjs            # 引擎自测
```

改了课文或演示后把 `app.js` 里的 `const V` +1；改了 `app.js`/`styles.css` 把 `index.html` 的 `?v=` +1；改了 `manifest.js`/`glossary.js` 把 `app.js` 顶部对应 `?v=` 与 `index.html` 的 `app.js?v=` 一起 +1。

## 路线图（13 阶段 · 72 节）

| 层 | 阶段 |
|---|---|
| 入门 | 0 为什么需要比特币 · 1 上手使用 · 2 运作全景 |
| 原理 | 3 数学与密码学 · 4 交易 · 5 挖矿与工作量证明 |
| 系统 | 6 网络与节点 · 7 钱包工程 · 8 协议升级 · 9 二层网络 |
| 精通 | 10 博弈与经济 · 11 前沿 · 12 亲手构建 |

## v3 重制说明（2026-09）

- **结构**：11 阶段 54 节 → 13 阶段 68 节。新增：数学工具箱、椭圆曲线、签名哈希（SIGHASH）、时间锁、出块随机性、矿业经济、治理、PSBT、Schnorr（从 Taproot 中拆出）、支付通道、矿工策略攻击、现实世界里的比特币、隐私工具、全景复盘等；ETF 并入托管课，区块浏览器并入全景复盘。
- **连贯性**：统一的故事线（Alice → Bob 的真实交易，txid `b8f86e…a99b`）、四把钥匙、每课的「我们走到哪了」与「下一课」、自动编号的 `[[课程链接]]`。
- **可读性**：Markdown 课文，KaTeX 公式，内联 SVG 图示，callout（核心结论 / 算一算 / 想一想 / 注意 / 深挖一层 / 最新现状）。
- **交互**：主演示 + 课中小演示，全部基于共享引擎真实计算。
- **准确性**：现状数字统一来自 `_research/facts.md`（2026-09-26 采集并核验），修正了旧版中的一批过时或错误数字。

## 量子章更新（2026-12-09）

- 第 11 阶段的量子课从 1 节扩成 5 节：威胁与时间表 → 暴露地图 → 恐慌、AI 破解传闻与骗局 → 抗量子升级提案（P2MR、SHRINCS、P-521）→ 持币人清单。
- 新引擎 `demos/_quantum.js`（`node tools/test_quantum.mjs` 测试），新增 5 个演示；现状数字见 `_research/facts.md` §G2（2026-12-09 采集，区分已核实与未核实）。

---

Developed by **Droplet Labs**
