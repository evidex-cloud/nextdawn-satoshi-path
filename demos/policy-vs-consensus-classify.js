// Inline demo · policy-vs-consensus-classify — sort ten example transactions into
// "invalid" (breaks consensus) / "valid but non-standard" (breaks only Bitcoin Core's default policy) / "standard".
// Verdicts follow Bitcoin Core 31 defaults (Sept 2026); the dust numbers are computed with Core's real formula
// (output size + size of the input that will spend it) × 3 sat/vB.

const DUST_RELAY = 3; // sat/vB, Core's DUST_RELAY_TX_FEE
const dust = (outBytes, spendVb) => (outBytes + spendVb) * DUST_RELAY;
const D_WPKH = dust(31, 67); // 294
const MINRELAY = 0.1; // sat/vB since Core 29.1

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const minFee = Math.ceil(MINRELAY * 209);

  const CASES = [
    { a: "std", q: T("Alice 付给 Bob：209 vB，费率 5 sat/vB，两个 P2WPKH 输出（100,000 聪和 23,955 聪）。", "Alice pays Bob: 209 vB at 5 sat/vB, two P2WPKH outputs (100,000 and 23,955 sats)."),
      why: T("所有共识规则都满足，费率高于 0.1 sat/vB，输出远高于粉尘门槛。每个默认节点都会转发它。", "Every consensus rule holds, the fee rate is above 0.1 sat/vB and both outputs are far above the dust line. Every default node relays it.") },
    { a: "inv", q: T("一笔交易的输入合计 125,000 聪，输出合计却是 126,000 聪。", "A transaction whose inputs total 125,000 sats but whose outputs total 126,000 sats."),
      why: T("共识规则要求输入 ≥ 输出：它凭空造出 1,000 聪。包含它的区块会被所有节点拒绝。", "Consensus requires inputs ≥ outputs; this one creates 1,000 sats from nothing. Any block containing it is rejected by every node.") },
    { a: "non", q: T(`同一笔付款，但手续费只有 11 聪（约 0.05 sat/vB）。`, `The same payment, but with a fee of only 11 sats (about 0.05 sat/vB).`),
      why: T(`低于最低转发费率 ${MINRELAY} sat/vB（这笔至少要 ${minFee} 聪）。这是政策：矿工若打包它，区块完全有效。`, `Below the ${MINRELAY} sat/vB minimum relay fee (this one needs at least ${minFee} sats). That is policy: if a miner includes it, the block is perfectly valid.`) },
    { a: "std", q: T("一个 OP_RETURN 输出携带 4,000 字节数据，费率 5 sat/vB（按 Core 31 默认设置判断）。", "An OP_RETURN output carrying 4,000 bytes at 5 sat/vB (judged by Core 31 default settings)."),
      why: T("自 Core 30.0 起，默认 -datacarriersize 是 100,000 字节，所以它是标准的。Core 29 及更早的默认（83 字节）和 Knots 式的严格设置会把它当作非标准。无论哪种，它都共识有效。", "Since Core 30.0 the default -datacarriersize is 100,000 bytes, so it is standard. Core 29 and earlier defaults (83 bytes) and Knots-style strict settings treat it as non-standard. Either way it is consensus-valid.") },
    { a: "inv", q: T("花费一个 50 个区块前刚挖出的币基输出。", "Spending a coinbase output that was mined only 50 blocks ago."),
      why: T("币基输出必须等 100 个区块才能花（成熟期），这是共识规则。", "Coinbase outputs can only be spent after 100 blocks (maturity). That is a consensus rule.") },
    { a: "non", q: T("给 Bob 的 P2WPKH 地址发 200 聪。", "Sending 200 sats to Bob's P2WPKH address."),
      why: T(`粉尘门槛 = (31 + 67) × ${DUST_RELAY} = ${D_WPKH} 聪，200 < ${D_WPKH}，所以非标准。共识允许任何 ≥ 0 的金额。`, `Dust threshold = (31 + 67) × ${DUST_RELAY} = ${D_WPKH} sats; 200 < ${D_WPKH}, so it is non-standard. Consensus allows any amount ≥ 0.`) },
    { a: "non", q: T("花费一个见证版本 2 的输出（bc1z… 地址，今天还没有定义任何规则）。", "Spending a witness version 2 output (a bc1z… address, for which no rules are defined yet)."),
      why: T("按今天的共识，未知见证版本“任何人都能花”，所以它有效；但默认政策不鼓励经由升级槽位花费，为将来的软分叉留出安全空间。", "Under today's consensus unknown witness versions are anyone-can-spend, so it is valid; default policy discourages spending through upgrade slots to keep future soft forks safe.") },
    { a: "non", q: T("一笔 500,000 WU（125 kvB）的大交易，其他一切正常。", "A 500,000 WU (125 kvB) transaction that is otherwise normal."),
      why: T("标准交易上限是 400,000 WU；共识只要求整个区块 ≤ 4,000,000 WU。矿工可以直接打包它。", "The standard limit is 400,000 WU; consensus only requires the whole block to be ≤ 4,000,000 WU. A miner can include it directly.") },
    { a: "inv", q: T("Mallory 再次花费 Alice 那枚 80,000 聪的币，而它已经在一个确认区块里被花掉了。", "Mallory spends Alice's 80,000-sat coin again, though it was already spent in a confirmed block."),
      why: T("输入必须是未花费的输出。双花违反共识，含有它的区块无效。", "Inputs must be unspent outputs. A double spend breaks consensus; a block containing it is invalid.") },
    { a: "non", q: T("一笔版本号为 4 的交易，其他一切正常。", "A version-4 transaction that is otherwise normal."),
      why: T("标准版本号是 1、2、3（3 = TRUC）。版本号也是留给将来升级的槽位；共识允许任何版本号。", "Standard versions are 1, 2 and 3 (3 = TRUC). The version field is another slot kept free for future upgrades; consensus accepts any version.") },
  ];
  const LBL = { inv: T("无效", "Invalid"), non: T("有效但非标准", "Valid, non-standard"), std: T("标准", "Standard") };
  const LAYER = { inv: T("共识层：每个节点都拒绝，永远进不了有效区块。", "Consensus layer: every node rejects it; it can never be in a valid block."), non: T("政策层：默认节点不转发，但矿工可以打包。", "Policy layer: default nodes won't relay it, but a miner may include it."), std: T("两层都通过：默认会在网络里传播。", "Passes both layers: it travels the network by default.") };

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🗂️ ${T("分类练习：无效、非标准，还是标准？", "Sort them: invalid, non-standard, or standard?")} <small>${T("按 Bitcoin Core 31 默认政策（2026 年 9 月）", "by Bitcoin Core 31 default policy (Sept 2026)")}</small></div>
    <div class="stat-row">
      <div class="stat"><div class="k">${T("已作答", "Answered")}</div><div class="v" id="pc-n">0 / ${CASES.length}</div></div>
      <div class="stat"><div class="k">${T("第一次就答对", "Right first time")}</div><div class="v acc" id="pc-ok">0</div></div>
    </div>
    <div id="pc-list"></div>
    <div class="demo-btns"><button type="button" class="demo-btn" id="pc-reset">↺ ${T("重新开始", "Start over")}</button></div>
    <p class="demo-tip">${T("看什么：大多数被节点“拒绝”的交易其实落在中间那一格——有效但非标准。真正的“无效”只有违反共识的那几类：造币、双花、提前花费币基。", "What to notice: most transactions a node \"rejects\" land in the middle box — valid but non-standard. Truly invalid ones are the few that break consensus: creating coins, double spends, spending an immature coinbase.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let first = {};

  function render() {
    $("#pc-list").innerHTML = CASES.map((c, i) => `<div class="scn" data-i="${i}">
      <div class="scn-q"><b>${i + 1}.</b> ${c.q}</div>
      <div class="demo-btns">${["inv", "non", "std"].map((a) => `<button type="button" class="demo-btn" data-a="${a}" data-i="${i}">${LBL[a]}</button>`).join("")}</div>
      <div class="scn-meta" id="pc-m${i}"></div></div>`).join("");
    score();
  }
  function score() {
    const keys = Object.keys(first);
    $("#pc-n").textContent = `${keys.length} / ${CASES.length}`;
    $("#pc-ok").textContent = String(keys.filter((k) => first[k]).length);
  }
  $("#pc-list").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-a]");
    if (!b) return;
    const i = +b.dataset.i, c = CASES[i], right = b.dataset.a === c.a;
    if (!(i in first)) first[i] = right;
    $(`#pc-m${i}`).innerHTML = `<span class="tag ${right ? "ok" : "bad"}">${right ? T("对", "Correct") : T("再想想", "Not quite")}</span> <b>${LBL[c.a]}</b> · ${LAYER[c.a]}<br>${c.why}`;
    score();
  });
  $("#pc-reset").addEventListener("click", () => { first = {}; render(); });
  render();
}
