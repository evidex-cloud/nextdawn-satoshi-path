// Main demo · welcome — a clickable journey map of Alice's payment.
// Seven stations (keys → build & sign → broadcast → mempool → mining → validation → confirmations).
// Each station shows the real data of Alice's transaction at that point (from _cast.js / _btc.js),
// the question it raises, which of the four keys answers it, and which lessons cover it (titles from the manifest).
import { ALICE, BOB, ALICE_UTXOS, PAYMENT, ALICE_TX, NET_2026, PRICE_USD } from "./_cast.js";
import { parseTx, txWeight, short, subsidy } from "./_btc.js";
import { seg, onSeg, esc } from "./_viz.js";
import { COURSE } from "../content/manifest.js";

const LESSONS = {};
COURSE.stages.forEach((s) => s.lessons.forEach((l, i) => { LESSONS[l.id] = { num: `${s.n}.${i + 1}`, zh: l.title, en: l.titleEn }; }));

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const n = (v) => Number(v).toLocaleString("en-US");

  // real numbers, recomputed from the signed transaction rather than typed in
  const parsed = parseTx(ALICE_TX.hex).tx;
  const w = txWeight(parsed);
  const inSum = ALICE_UTXOS.reduce((a, u) => a + u.value, 0);
  const outSum = parsed.outputs.reduce((a, o) => a + Number(o.value), 0);
  const fee = inSum - outSum;
  const reward = subsidy(NET_2026.height) / 1e8;

  const KEYS = {
    1: [T("① 所有权", "① Ownership"), "hl"],
    2: [T("② 顺序", "② Order"), ""],
    3: [T("③ 规则", "③ Rules"), "ok"],
    4: [T("④ 激励", "④ Incentives"), ""],
  };

  const S = [
    {
      name: T("钥匙", "Keys"), keys: [1],
      what: T(`Alice 的钱包里有两枚币（UTXO）：<b>${n(ALICE_UTXOS[0].value)}</b> 聪锁在 <code>${short(ALICE.receive[0], 10)}</code>，<b>${n(ALICE_UTXOS[1].value)}</b> 聪锁在 <code>${short(ALICE.receive[1], 10)}</code>，合计 ${n(inSum)} 聪。只有握着对应私钥的人才能动它们。`,
        `Alice's wallet holds two coins (UTXOs): <b>${n(ALICE_UTXOS[0].value)}</b> sats locked to <code>${short(ALICE.receive[0], 10)}</code> and <b>${n(ALICE_UTXOS[1].value)}</b> sats locked to <code>${short(ALICE.receive[1], 10)}</code>, ${n(inSum)} sats in total. Only whoever holds the matching private keys can move them.`),
      q: T("什么让这些币属于 Alice？私钥被偷了会怎样？", "What makes these coins Alice's? What if Alice's private key is stolen?"),
      risk: T("私钥丢失 = 币永久丢失；私钥泄露 = 币被别人拿走。", "Lose the key and the coins are gone for good; leak it and someone else takes them."),
      lessons: ["keys-addresses", "wallets", "elliptic-curves", "bip39", "security"],
    },
    {
      name: T("构造并签名", "Build and sign"), keys: [1],
      what: T(`钱包花掉两枚币（${n(inSum)} 聪），造出两个新输出：<b>${n(PAYMENT.amount)}</b> 聪给 Bob，<b>${n(PAYMENT.change)}</b> 聪找零回 Alice。差额 <b>${n(fee)}</b> 聪是手续费 = ${PAYMENT.feerate} sat/vB × ${w.vsize} vB。然后用两把私钥各签一个输入。`,
        `The wallet spends both coins (${n(inSum)} sats) and creates two new outputs: <b>${n(PAYMENT.amount)}</b> sats to Bob and <b>${n(PAYMENT.change)}</b> sats of change back to Alice. The <b>${n(fee)}</b>-sat difference is the fee = ${PAYMENT.feerate} sat/vB × ${w.vsize} vB. Then each input is signed with its own private key.`),
      q: T("一笔交易里到底写了什么？签名签的是哪些字节？", "What exactly is written in a transaction, and which bytes does the signature cover?"),
      risk: T("手续费给低了会久等；签名只证明授权，挡不住把同一枚币再签给别人。", "Too low a fee means a long wait; a signature proves authorization but cannot stop the same coin being signed to someone else."),
      lessons: ["utxo", "script", "signatures", "raw-transaction", "fees"],
    },
    {
      name: T("广播", "Broadcast"), keys: [3],
      what: T(`钱包把 <b>${w.total}</b> 字节的交易（txid <code>${short(ALICE_TX.txid, 8)}</code>）发给几个邻居节点，邻居再转告邻居。没有中心服务器，几秒钟内全网大部分节点都收到了。`,
        `The wallet sends the <b>${w.total}</b>-byte transaction (txid <code>${short(ALICE_TX.txid, 8)}</code>) to a few neighboring nodes, which pass it to theirs. There is no central server; within seconds most of the network has it.`),
      q: T("没有服务器，消息怎么传开？有人故意把 Alice 包围起来怎么办？", "With no server, how does news spread? What if someone surrounds Alice's node on purpose?"),
      risk: T("被恶意节点包围（日蚀攻击）的节点可能看到一个假的世界。", "A node surrounded by malicious peers (an eclipse attack) may see a fake view of the world."),
      lessons: ["p2p", "tx-journey", "privacy"],
    },
    {
      name: T("交易池", "Mempool"), keys: [3, 4],
      what: T(`每个节点先检查：签名对吗？这两枚币还没被花过吗？输入 ≥ 输出吗？通过后，交易进入这个节点自己的交易池排队，按手续费率（这里是 ${PAYMENT.feerate} sat/vB）等候矿工挑选。`,
        `Each node first checks: are the signatures valid? Are both coins still unspent? Do inputs cover outputs? If so, the transaction joins that node's own mempool and waits, ranked by fee rate (${PAYMENT.feerate} sat/vB here), for a miner to pick it.`),
      q: T("全网有统一的交易池吗？谁决定哪笔交易先上车？", "Is there one global mempool? Who decides which transaction boards first?"),
      risk: T("拥堵时低费率的交易可能等很久；可以用 RBF 或 CPFP 加速。", "When blocks are full, low-fee transactions can wait a long time; RBF or CPFP can speed them up."),
      lessons: ["mempool", "policy-vs-consensus", "fees"],
    },
    {
      name: T("挖矿", "Mining"), keys: [2, 4],
      what: T(`Carol 的矿池把 Alice 的交易放进候选区块，然后反复改 nonce 做哈希，直到区块头哈希小于目标值。平均约 10 分钟有人中奖。中奖者可以领 ${reward} BTC 的新币补贴，再加上块内所有手续费（包括 Alice 的 ${n(fee)} 聪）。`,
        `Carol's pool puts Alice's transaction into a candidate block and hashes the header over and over, changing the nonce, until the hash is below the target. Somebody wins about every 10 minutes on average. The winner collects a ${reward} BTC subsidy of new coins plus every fee in the block (Alice's ${n(fee)} sats included).`),
      q: T("谁有权写下一页？为什么写起来必须很贵？", "Who gets to write the next page, and why must writing it be expensive?"),
      risk: T("两个矿工几乎同时出块时会有短暂分叉，其中一个区块最终被放弃。", "When two miners find blocks almost at once there is a brief fork, and one of the blocks is eventually abandoned."),
      lessons: ["mining", "block-header", "difficulty", "block-timing", "mining-pools"],
    },
    {
      name: T("验证", "Validation"), keys: [3],
      what: T(`新区块传到 Dave 家里的全节点。它不相信任何人，逐条检查：工作量够不够、每笔交易的签名、有没有双花、补贴有没有多拿。全部通过才接上自己的链；不合规的区块，工作量再多也扔掉。`,
        `The new block reaches Dave's full node at home. It trusts nobody and checks everything: enough work, every signature, no double-spends, no extra subsidy. Only if it all passes does the block extend Dave's chain; a rule-breaking block is discarded however much work it carries.`),
      q: T("规则由谁执行？矿工能不能改规则？", "Who enforces the rules? Can miners change them?"),
      risk: T("只信任别人的节点（轻钱包）要相信服务器没骗它。", "A wallet that relies on someone else's node has to trust that server not to lie."),
      lessons: ["consensus", "node-types", "forks", "governance"],
    },
    {
      name: T("确认", "Confirmations"), keys: [2, 4],
      what: T(`Bob 的钱包在地址 <code>${short(BOB.receive[0], 10)}</code> 上看到 ${n(PAYMENT.amount)} 聪（按课程假设价格约 ${PAYMENT.amount * PRICE_USD / 1e8} 美元）。交易所在的区块算 1 个确认，之后每多一个区块再 +1。确认越多，推翻它需要的算力和时间越多。`,
        `Bob's wallet sees ${n(PAYMENT.amount)} sats arrive at <code>${short(BOB.receive[0], 10)}</code> (about USD ${PAYMENT.amount * PRICE_USD / 1e8} at the course's illustrative price). The block containing the transaction counts as 1 confirmation, and every later block adds one more. The more confirmations, the more hashpower and time it takes to reverse.`),
      q: T("等几个确认才算安全？51% 的算力能做什么、不能做什么？", "How many confirmations are enough? What can 51% of the hashpower do, and what can't it?"),
      risk: T("0 确认的交易还可能被替换；大额付款应多等几个确认。", "A 0-confirmation payment can still be replaced; large payments deserve more confirmations."),
      lessons: ["send-receive", "fifty-one", "game-theory"],
    },
  ];

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🗺️ ${T("Alice 付款地图", "Alice's payment, station by station")} <small>${T("点一个站点，看真实数据、它引出的问题和对应的课", "click a station: real data, the question it raises, and where it's answered")}</small></div>
    <div class="demo-block">
      <div class="demo-label">${T("按钥匙高亮", "Highlight by key")}</div>
      ${seg("wk", [["0", T("全部", "All")], ["1", "①"], ["2", "②"], ["3", "③"], ["4", "④"]], "0")}
    </div>
    <div class="coins" id="wl-st"></div>
    <div class="demo-bar"><span id="wl-bar"></span></div>
    <div class="detail" id="wl-detail"></div>
    <div class="demo-btns" style="margin-top:10px">
      <button class="demo-btn" id="wl-prev">← ${T("上一站", "Previous")}</button>
      <button class="demo-btn" id="wl-next">${T("下一站", "Next")} →</button>
    </div>
    <p class="demo-tip">${T("从第 1 站走到第 7 站，留意每一站的问题都由后面某一段课程回答；再切到 ②，看看哪些站点靠“顺序”这把钥匙撑着。", "Step from station 1 to 7 and notice that each question is answered by a later part of the course; then switch to ② to see which stations lean on the order key.")}</p>
  </div>`;

  const $ = (s) => root.querySelector(s);
  let cur = 0, keyFilter = 0;

  function paint() {
    $("#wl-st").innerHTML = S.map((s, i) => {
      const dim = keyFilter && !s.keys.includes(keyFilter);
      return `<button class="coin${i === cur ? " sel" : ""}" data-i="${i}" style="${dim ? "opacity:.35" : ""}">${i + 1} · ${esc(s.name)}</button>`;
    }).join("");
    $("#wl-bar").style.width = `${((cur + 1) / S.length) * 100}%`;
    const s = S[cur];
    const tags = s.keys.map((k) => `<span class="tag ${KEYS[k][1]}">${KEYS[k][0]}</span>`).join(" ");
    const links = s.lessons.map((id) => {
      const L = LESSONS[id];
      return L ? `<li><a href="#lesson/${id}">${L.num} · ${esc(en ? L.en : L.zh)}</a></li>` : "";
    }).join("");
    $("#wl-detail").innerHTML = `
      <div class="dk">${T(`第 ${cur + 1} 站 / 共 7 站`, `Station ${cur + 1} of 7`)} · ${tags}</div>
      <div style="font-size:17px;font-weight:700;margin:4px 0 6px">${esc(s.name)}</div>
      <div>${s.what}</div>
      <div style="margin-top:10px"><span class="dk">${T("它引出的问题", "The question it raises")}</span><br><b>${esc(s.q)}</b></div>
      <div style="margin-top:8px"><span class="dk">${T("这里可能出什么错", "What can go wrong here")}</span><br>${esc(s.risk)}</div>
      <div style="margin-top:8px"><span class="dk">${T("在哪几课回答", "Answered in")}</span><ul style="margin:4px 0 0 18px;padding:0">${links}</ul></div>`;
    $("#wl-prev").disabled = cur === 0;
    $("#wl-next").disabled = cur === S.length - 1;
  }

  $("#wl-st").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-i]");
    if (!b) return;
    cur = +b.dataset.i; paint();
  });
  $("#wl-prev").addEventListener("click", () => { if (cur > 0) { cur--; paint(); } });
  $("#wl-next").addEventListener("click", () => { if (cur < S.length - 1) { cur++; paint(); } });
  onSeg(root, "wk", (v) => {
    keyFilter = +v;
    if (keyFilter && !S[cur].keys.includes(keyFilter)) cur = S.findIndex((s) => s.keys.includes(keyFilter));
    paint();
  });
  paint();
}
