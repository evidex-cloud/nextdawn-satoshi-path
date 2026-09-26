// Main demo · whitepaper — (1) a clickable map of the whitepaper's 12 sections → which key, what it says,
// what changed since, and which lessons cover it; (2) a mini §11 calculator using attackerSuccess(q, z)
// (the paper's Poisson-weighted formula, which reproduces its tables) next to the simple (q/p)^z.
import { attackerSuccess, catchUpProb } from "./_btc.js";
import { seg, onSeg, slider, lineChart, tex, typeset, texNum, esc } from "./_viz.js";
import { COURSE } from "../content/manifest.js";

const LESSONS = {};
COURSE.stages.forEach((s) => s.lessons.forEach((l, i) => { LESSONS[l.id] = { num: `${s.n}.${i + 1}`, zh: l.title, en: l.titleEn }; }));

const SECTIONS = [
  { t: "Introduction", zh: "引言", key: 0, lessons: ["digital-cash", "fiat"],
    g: ["基于信任的网上支付可以被撤销，于是需要调解，商家要收集更多个人信息，小额支付变得不划算。论文提出用密码学证明代替信任。", "Trust-based online payments are reversible, so they need mediation, merchants collect more personal data, and small payments stop making sense. The paper proposes cryptographic proof instead of trust."],
    now: ["这个动机至今没变：比特币交易一旦深埋在链上，就无法被任何第三方撤销。", "The motive still holds: once a bitcoin transaction is buried in the chain, no third party can reverse it."] },
  { t: "Transactions", zh: "交易", key: 1, lessons: ["signatures", "utxo", "script"],
    g: ["一枚币是一串数字签名：主人对“上一笔交易 + 下一位主人的公钥”签名，把币转出去。但收款人自己无法确认没有双花。", "A coin is a chain of digital signatures: an owner signs “previous transaction + next owner's public key” to pass it on. But the payee can't rule out a double-spend alone."],
    now: ["今天用 UTXO 加可编程的锁（Script）实现，思路相同；签名算法从 ECDSA 扩展到了 Schnorr。", "Implemented today as UTXOs with programmable locks (Script); same idea, and signatures now include Schnorr as well as ECDSA."] },
  { t: "Timestamp Server", zh: "时间戳服务器", key: 2, lessons: ["ledger", "block-header"],
    g: ["把一批数据的哈希公开发布，每个时间戳都包含前一个时间戳的哈希，形成一条后者加固前者的链。", "Publish the hash of a batch of data widely; each timestamp includes the previous one's hash, forming a chain in which each link reinforces those before it."],
    now: ["每个 80 字节的区块头都包含前一个区块的哈希，这就是“链”。", "Every 80-byte block header contains the previous block's hash: that is the “chain”."] },
  { t: "Proof-of-Work", zh: "工作量证明", key: 2, lessons: ["mining", "difficulty", "consensus"],
    g: ["类似 Hashcash：改变 nonce 直到哈希满足条件。一 CPU 一票，多数由投入工作量最多的链代表。难度按出块速度的移动平均调整。", "Hashcash-style: vary a nonce until the hash qualifies. One CPU, one vote; the majority is the chain with the most work. Difficulty follows a moving average of the block rate."],
    now: ["实际代码每 2016 块调整一次难度；节点比较累计工作量，而不是区块个数。算力从一台 CPU 长到了 ZH/s 量级。", "The code retargets every 2016 blocks; nodes compare accumulated work, not block counts. Hashpower grew from one CPU to the ZH/s scale."] },
  { t: "Network", zh: "网络", key: 3, lessons: ["tx-journey", "p2p", "consensus"],
    g: ["六步：广播新交易；节点把交易收进区块；找工作量证明；广播区块；区块内交易都有效且未花过才接受；在它后面继续挖。", "Six steps: broadcast new transactions; nodes collect them into a block; find a proof of work; broadcast the block; accept it only if all its transactions are valid and unspent; build on it."],
    now: ["几乎原样沿用。后来加入了交易池政策、紧凑区块、加密传输等改进。", "Still followed almost verbatim, with later additions such as mempool policy, compact blocks and encrypted transport."] },
  { t: "Incentive", zh: "激励", key: 4, lessons: ["coinbase", "supply", "game-theory"],
    g: ["区块的第一笔交易给创建者新币；也可以用手续费激励。拥有大量算力的攻击者会发现，诚实挖矿比破坏系统更赚钱。", "The first transaction in a block pays its creator new coins; fees can also serve as an incentive. An attacker with lots of hashpower finds honest mining more profitable than undermining the system."],
    now: ["补贴目前每块 3.125 BTC，手续费约占矿工收入的 1% 以下（截至 2026 年 9 月）。补贴减少后的安全预算是公开讨论的话题。", "The subsidy is now 3.125 BTC per block and fees are under 1% of miner revenue (as of Sept 2026). Security once the subsidy fades is an open debate."] },
  { t: "Reclaiming Disk Space", zh: "回收磁盘空间", key: 3, lessons: ["merkle-trees", "node-types"],
    g: ["把交易放进默克尔树，区块头只存根；花掉的交易可以删掉。只存区块头的话每年约 4.2 MB。", "Put transactions in a Merkle tree and keep only its root in the header; spent transactions can be pruned. Headers alone take about 4.2 MB a year."],
    now: ["剪枝节点可以只保留约 550 MB 的区块数据；完整区块数据约 770 GB（截至 2026 年 9 月）。", "Pruned nodes can keep as little as about 550 MB of block data; the full block data is about 770 GB (as of Sept 2026)."] },
  { t: "Simplified Payment Verification", zh: "简化支付验证", key: 3, lessons: ["node-types", "merkle-trees"],
    g: ["只存最长链的区块头，用默克尔分支证明交易已被打包。攻击者算力占优时 SPV 可能被骗。", "Keep only the headers of the longest chain and use a Merkle branch to show a transaction was included. If an attacker overpowers the network, SPV can be fooled."],
    now: ["轻钱包今天多用紧凑区块过滤器（BIP157/158）或 Electrum 服务器；论文设想的“警报”机制从未实现。", "Light wallets today mostly use compact block filters (BIP157/158) or Electrum servers; the paper's idea of fraud alerts was never implemented."] },
  { t: "Combining and Splitting Value", zh: "合并与拆分价值", key: 1, lessons: ["utxo", "fees"],
    g: ["一笔交易可以有多个输入和输出，通常是一个付款输出，加上一个找零输出。", "A transaction can have multiple inputs and outputs, normally one payment output plus one change output."],
    now: ["Alice 的交易就是这样：2 个输入（80,000 + 45,000 聪），2 个输出（100,000 给 Bob，23,955 找零）。", "Alice's transaction is exactly this: 2 inputs (80,000 + 45,000 sats), 2 outputs (100,000 to Bob, 23,955 change)."] },
  { t: "Privacy", zh: "隐私", key: 5, lessons: ["privacy", "privacy-tools"],
    g: ["交易公开，但公钥可以匿名；每笔交易用新密钥。论文也承认：多输入交易会暴露这些输入属于同一个人。", "Transactions are public but public keys can stay anonymous; use a new key per transaction. The paper admits that multi-input transactions reveal a common owner."],
    now: ["“共同输入所有权”正是链上分析的头号启发式；CoinJoin、PayJoin、静默支付等工具都在回应它。", "The common-input heuristic is exactly chain analysis's top rule; CoinJoin, PayJoin and silent payments all respond to it."] },
  { t: "Calculations", zh: "计算", key: 2, lessons: ["fifty-one", "block-timing"],
    g: ["攻击者追赶诚实链是赌徒破产问题：落后 z 块时追上的概率是 (q/p)^z，再按泊松分布修正攻击者在等待期间的进度。", "An attacker chasing the honest chain is a gambler's-ruin problem: from z blocks behind the chance is (q/p)^z, corrected with a Poisson distribution for the attacker's progress while the payee waits."],
    now: ["切到“§11 计算器”，用和论文相同的公式重算它的表格。", "Switch to the “§11 calculator” tab to recompute the paper's table with the same formula."] },
  { t: "Conclusion", zh: "结论", key: 3, lessons: ["consensus", "governance"],
    g: ["一个不依赖信任的电子交易系统：结构简单却稳健，节点可以随时离开和加入，用 CPU 算力投票决定接受哪些区块。", "A system for electronic transactions without relying on trust: simple yet hard to break, nodes can leave and rejoin at will, and they vote with CPU power on which blocks to accept."],
    now: ["截至 2026 年 9 月约有 25,000 个可直接连接的节点，规则由它们各自执行。", "As of Sept 2026 there are about 25,000 reachable nodes, each enforcing the rules independently."] },
];
const KEY = [["", "", ""], ["① 所有权", "① Ownership", "hl"], ["② 顺序", "② Order", ""], ["③ 规则", "③ Rules", "ok"], ["④ 激励", "④ Incentives", ""], ["隐私", "Privacy", ""]];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);

  root.innerHTML = `<div class="demo">
    <div class="demo-head">📜 ${T("白皮书地图与 §11 计算器", "Whitepaper map and §11 calculator")}</div>
    ${seg("wpm", [["map", T("十二节地图", "Section map")], ["calc", T("§11 计算器", "§11 calculator")]], "map")}
    <div id="wp-map">
      <div class="coins" id="wp-secs"></div>
      <div class="detail" id="wp-detail"></div>
    </div>
    <div id="wp-calc" style="display:none">
      <div class="demo-grid">
        <div class="demo-block">${slider("wp-q", T("攻击者算力占比 q", "Attacker's hashpower share q"), 0.01, 0.49, 0.01, 0.1)}</div>
        <div class="demo-block">${slider("wp-z", T("收款人等待的确认数 z", "Confirmations the payee waits for z"), 0, 30, 1, 6)}</div>
      </div>
      <div class="stat-row" id="wp-stats"></div>
      <div id="wp-f"></div>
      <div id="wp-chart"></div>
      <div style="overflow-x:auto"><table class="sc" id="wp-tab"></table></div>
    </div>
    <p class="demo-tip">${T("在地图里点 §2 和 §11，看“签名”和“顺序”怎样分工；在计算器里把 q 拉到 0.3，看需要多少确认才能把攻击成功率压到 0.1% 以下，并和论文的表格对照。", "In the map, click §2 and §11 to see how signatures and ordering split the work. In the calculator, drag q to 0.3 and see how many confirmations push the attack below 0.1%, then compare with the paper's table.")}</p>
  </div>`;

  const $ = (s) => root.querySelector(s);
  let cur = 1;

  function paintMap() {
    $("#wp-secs").innerHTML = SECTIONS.map((s, i) => `<button class="coin${i === cur ? " sel" : ""}" data-i="${i}">§${i + 1} ${esc(en ? s.t : s.zh)}</button>`).join("");
    const s = SECTIONS[cur], k = KEY[s.key];
    const links = s.lessons.map((id) => LESSONS[id] ? `<li><a href="#lesson/${id}">${LESSONS[id].num} · ${esc(en ? LESSONS[id].en : LESSONS[id].zh)}</a></li>` : "").join("");
    $("#wp-detail").innerHTML = `
      <div class="dk">§${cur + 1} · ${esc(s.t)}${en ? "" : ` · ${esc(s.zh)}`} ${s.key ? `<span class="tag ${k[2]}">${en ? k[1] : k[0]}</span>` : ""}</div>
      <div style="margin-top:6px">${esc(en ? s.g[1] : s.g[0])}</div>
      <div style="margin-top:10px"><span class="dk">${T("十七年后", "Seventeen years later")}</span><br>${esc(en ? s.now[1] : s.now[0])}</div>
      <div style="margin-top:8px"><span class="dk">${T("详见", "Covered in")}</span><ul style="margin:4px 0 0 18px;padding:0">${links}</ul></div>`;
  }

  function zNeeded(q) { for (let z = 0; z <= 2000; z++) if (attackerSuccess(q, z) < 0.001) return z; return Infinity; }

  function paintCalc() {
    const q = +$("#wp-q").value, z = +$("#wp-z").value, p = 1 - q;
    $("#wp-q-v").textContent = q.toFixed(2);
    $("#wp-z-v").textContent = z;
    const P = attackerSuccess(q, z), simple = catchUpProb(q, z), need = zNeeded(q);
    const pct = (v) => (v >= 0.001 ? (v * 100).toPrecision(3) + "%" : v.toExponential(2));
    $("#wp-stats").innerHTML = `
      <div class="stat"><div class="k">${T("简单公式 (q/p)ᶻ", "Simple (q/p)ᶻ")}</div><div class="v">${pct(simple)}</div><div class="s">${T("从落后 z 块开始追", "starting z blocks behind")}</div></div>
      <div class="stat"><div class="k">${T("论文的完整公式", "The paper's full formula")}</div><div class="v ${P < 0.001 ? "pos" : "neg"}">${pct(P)}</div><div class="s">${T("含泊松修正", "with the Poisson correction")}</div></div>
      <div class="stat"><div class="k">${T("压到 0.1% 以下需要", "Needed for < 0.1%")}</div><div class="v acc">${isFinite(need) ? need : "∞"} ${T("个确认", "conf.")}</div></div>`;
    $("#wp-f").innerHTML = tex(`\\left(\\frac{q}{p}\\right)^{z} = \\left(\\frac{${q.toFixed(2)}}{${p.toFixed(2)}}\\right)^{${z}} \\approx ${texNum(simple)}`, true);
    typeset($("#wp-f"));
    const pts = (f) => Array.from({ length: 31 }, (_, i) => [i, Math.max(f(q, i), 1e-12)]);
    $("#wp-chart").innerHTML = lineChart({
      series: [
        { points: pts(attackerSuccess), cls: 0, dots: true, label: T("论文的完整公式（含泊松修正）", "Paper's full formula (Poisson-corrected)") },
        { points: pts(catchUpProb), cls: 1, dashed: true, label: T("简单公式 (q/p)^z", "Simple (q/p)^z") },
      ],
      hlines: [{ y: 0.001, label: "0.1%" }], markers: [{ x: z, label: `z = ${z}` }],
      xmin: 0, xmax: 30, logY: true, ymin: 1e-12, ymax: 1, H: 230,
      xlabel: T("确认数 z（纵轴：攻击成功概率，对数刻度）", "confirmations z (y: attack success probability, log scale)"),
      xfmt: (v) => String(Math.round(v)), yfmt: (v) => v.toExponential(0),
    });
    const qs = [0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45];
    $("#wp-tab").innerHTML = `<thead><tr><th>q</th>${qs.map((x) => `<th style="${Math.abs(x - q) < 0.001 ? "color:var(--orange-ink)" : ""}">${x.toFixed(2)}</th>`).join("")}</tr></thead>
      <tbody><tr><td>${T("P < 0.1% 所需 z", "z for P < 0.1%")}</td>${qs.map((x) => `<td>${zNeeded(x)}</td>`).join("")}</tr></tbody>`;
  }

  onSeg(root, "wpm", (v) => {
    $("#wp-map").style.display = v === "map" ? "" : "none";
    $("#wp-calc").style.display = v === "calc" ? "" : "none";
    v === "map" ? paintMap() : paintCalc();
  });
  $("#wp-secs").addEventListener("click", (e) => { const b = e.target.closest("button[data-i]"); if (b) { cur = +b.dataset.i; paintMap(); } });
  ["#wp-q", "#wp-z"].forEach((s) => $(s).addEventListener("input", paintCalc));
  paintMap();
  paintCalc();
}
