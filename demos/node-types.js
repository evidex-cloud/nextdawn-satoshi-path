// Main demo · node-types — "What does my node verify, and what does it take on trust?"
// ① A verify/trust matrix for seven ways of touching the chain; click a column or a row for the reasoning.
// ② Attack scenarios: pick one and see which setups are safe, fooled, or at someone else's mercy.
// ③ Storage: disk each setup needs today and N years from now (raw-block growth ≈ 7 GB/month, from facts.md).
import { seg, onSeg, slider, fmt } from "./_viz.js";
import { NET_2026 } from "./_cast.js";

const COLS = [
  { k: "full", zh: "归档全节点", en: "Archival full node" },
  { k: "pruned", zh: "剪枝全节点", en: "Pruned full node" },
  { k: "autxo", zh: "assumeUTXO（后台补验中）", en: "assumeUTXO (back-filling)" },
  { k: "cbf", zh: "致密过滤器客户端", en: "Compact-filter client" },
  { k: "spv", zh: "BIP37 SPV 钱包", en: "BIP37 SPV wallet" },
  { k: "elec", zh: "Electrum 类客户端", en: "Electrum-style client" },
  { k: "cust", zh: "交易所账户", en: "Exchange account" },
];
const R = (zh, en, m) => ({ zh, en, m: Object.fromEntries(COLS.map((c, i) => [c.k, m[i]])) });
const ROWS = [
  R("区块头链与工作量证明", "Header chain and proof of work", "yyyyypn"),
  R("每笔交易的签名与脚本", "Every transaction's signatures and scripts", "yypnnnn"),
  R("没有超发（币基 ≤ 补贴 + 手续费）", "No inflation (coinbase ≤ subsidy + fees)", "yypnnnn"),
  R("没有双花（输入都来自未花费输出）", "No double-spends (inputs spend unspent outputs)", "yypnnnn"),
  R("我的交易确实在某个区块里", "My transaction really is in a block", "yyyyypn"),
  R("没人能对我隐瞒收款", "Nobody can hide a payment from me", "yyypnnn"),
  R("不向别人泄露我的地址", "My addresses stay private", "yyyynnn"),
  R("能向新节点提供全部历史区块", "Serves the full history to new nodes", "ynpnnnn"),
];
const COL_NOTE = {
  full: ["从创世块起下载并验证每一个区块，全部保存在硬盘上。不需要相信任何人对链的描述，还能帮新节点同步。代价：约 770 GB 的区块数据，外加索引。", "Downloads and checks every block since genesis and keeps them all on disk. It believes no one's account of the chain, and it helps new nodes sync. Cost: ~770 GB of block data, plus indexes."],
  pruned: ["验证强度和归档节点完全一样：每个区块都下载、都验证。区别只是验证完就删掉旧区块，只留最近一段和完整的 UTXO 集。它不能再给别人提供老区块。", "Verifies exactly as much as an archival node: every block is downloaded and checked. It just deletes old blocks afterwards, keeping a recent window and the full UTXO set. It can no longer serve old blocks to others."],
  autxo: ["先加载一份 UTXO 快照，几小时内就能验证新区块；同时在后台从创世块补验历史，补完后核对快照哈希。补验完成前，快照之前的历史是“暂时假定正确”的。", "Loads a UTXO snapshot and validates new blocks within hours, while re-validating history from genesis in the background and finally checking the snapshot's hash. Until that finishes, the history before the snapshot is provisionally assumed."],
  cbf: ["只存区块头和过滤器头。每个区块下载一个小过滤器，在本地判断“有没有我的地址”，有才下载整个区块。隐私好，但不检查交易是否合规。", "Keeps only headers and filter headers. It downloads a small filter per block, checks locally whether any of its scripts match, and fetches the whole block only on a match. Good privacy, but it does not check whether transactions follow the rules."],
  spv: ["只存区块头，把自己关心的地址做成布隆过滤器交给全节点，由对方挑出相关交易并附上默克尔证明。对方看得出你的地址，也可以故意漏报。", "Keeps only headers and hands a Bloom filter of its addresses to a full node, which picks out matching transactions with Merkle proofs. The server can infer your addresses and can simply leave payments out."],
  elec: ["把地址（脚本哈希）发给一台 Electrum 服务器，由服务器查余额和历史。好的客户端会用区块头和默克尔证明核对“交易在块里”，但服务器知道你的全部地址，也可以隐瞒。连自己的服务器就没有这些问题。", "Sends its addresses (script hashes) to an Electrum server, which looks up balances and history. Good clients check inclusion with headers and Merkle proofs, but the server learns every address and can withhold data. Pointing it at your own server removes both problems."],
  cust: ["你看到的余额只是交易所数据库里的一个数字，是一张欠条。验证、隐私、能否提现，全看对方。", "The balance you see is a number in the exchange's database — an IOU. Verification, privacy and whether you can withdraw all depend on them."],
};
const ROW_NOTE = [
  ["检查每个区块头的哈希低于目标值，并跟随累计工作量最多的链。连 SPV 都做得到，因为区块头只有 80 字节。", "Checks that every header hashes below its target and follows the chain with the most accumulated work. Even SPV can do this: headers are only 80 bytes."],
  ["逐笔运行脚本、检查签名。这需要完整的交易数据和 UTXO 集，只有全节点有。（默认的 assumevalid 会跳过很早以前区块的签名检查，但其他规则照查。）", "Runs every script and checks every signature. That needs full transaction data and the UTXO set, which only full nodes have. (By default, assumevalid skips signature checks deep in the past, but every other rule is still enforced.)"],
  ["把区块里所有手续费加起来，确认币基交易没有多拿。轻客户端看不到其他交易，所以无从检查。", "Adds up every fee in the block and confirms the coinbase takes no more than allowed. Light clients can't see the other transactions, so they can't check this."],
  ["对照 UTXO 集，确认每个输入都存在且未被花过。只有维护完整 UTXO 集的节点才能做。", "Looks every input up in the UTXO set to confirm it exists and is unspent. Only nodes that maintain the whole UTXO set can do this."],
  ["默克尔证明能证明一笔交易在某个区块里，但证明不了这个区块是合规的。", "A Merkle proof shows a transaction sits inside a block, but not that the block is valid."],
  ["全节点自己看每一个区块，漏不掉。过滤器客户端在过滤器头上交叉比对多个邻居，只要有一个诚实邻居就能发现。依赖服务器的方式只能相信服务器。", "Full nodes read every block, so nothing can be hidden. Filter clients cross-check filter headers from several peers and only need one honest one. Server-based setups just have to trust the server."],
  ["全节点和过滤器客户端从不告诉别人自己关心哪些地址。布隆过滤器和 Electrum 查询会把地址直接暴露给对方。", "Full nodes and filter clients never tell anyone which addresses they care about. Bloom filters and Electrum queries reveal them to the server."],
  ["只有保留全部历史区块的节点才能帮新节点完成初始同步。", "Only nodes that keep every historical block can help new nodes through initial sync."],
];
const SCN = {
  inflate: { zh: "Carol 的矿池挖出一个工作量合格、却给自己发了 100 BTC 的区块", en: "Carol's pool mines a block with valid proof of work that pays itself 100 BTC",
    out: "sssffdd",
    note: ["全节点逐条检查规则，这个区块当场作废，不管它的工作量多漂亮。轻客户端只看区块头，会把它当成有效区块。依赖服务器的方式取决于服务器背后的全节点。", "Full nodes check every rule and throw the block out, however good its proof of work. Light clients only see headers and accept it. Server-based setups are as safe as the full node behind the server."] },
  hide: { zh: "你连接的服务器故意不告诉你 Bob 付给你的那笔钱", en: "The server you use deliberately withholds a payment Bob sent you",
    out: "ssssfff",
    note: ["全节点自己读每个区块。过滤器客户端的过滤器头来自多个邻居，只要有一个诚实邻居，谎言就会暴露。BIP37 和 Electrum 服务器可以悄悄漏报，你无从察觉。", "Full nodes read every block themselves. A filter client compares filter headers from several peers, so one honest peer exposes the lie. A BIP37 or Electrum server can silently omit the payment and you'd never know."] },
  spy: { zh: "Eve 运营你连接的服务器，记录你查询了哪些地址", en: "Eve runs the server you connect to and logs which addresses you ask about",
    out: "ssssfff",
    note: ["全节点和过滤器客户端在本地做匹配，不交出地址清单（过滤器客户端下载哪些区块会泄露一点点信息）。布隆过滤器被研究证明几乎挡不住推断，Electrum 查询更是直接把地址交了出去。", "Full nodes and filter clients match locally and never hand over an address list (which blocks a filter client downloads leaks a little). Research showed Bloom filters barely hide anything, and Electrum queries hand the addresses over directly."] },
  eclipse: { zh: "日蚀攻击：你所有的邻居都是 Mallory", en: "Eclipse attack: every one of your peers is Mallory",
    out: "dddffdd",
    note: ["全节点不会被喂进无效区块，但可以被隔离在一条过时的链上，看不到别人的交易；要伪造新区块，Mallory 还得真的付出挖矿成本。轻客户端连无效数据都挡不住。防御靠多样化的连接，见 P2P 一课。", "Full nodes can't be fed invalid blocks, but they can be kept on a stale chain and shown only what Mallory likes; forging new blocks would still cost Mallory real mining work. Light clients can't even reject invalid data. The defense is diverse connections (see the P2P lesson)."] },
  reorg: { zh: "拥有多数算力的人按规则挖出一条更长的链，撤销一笔付款", en: "A majority-hashrate miner follows every rule but builds a longer chain that undoes a payment",
    out: "fffffff",
    note: ["这条链完全合规，所有节点都会切换过去——验证挡不住“合法的重组”。对付它靠的是等待足够的确认数，以及攻击的高昂成本（见 51% 攻击一课）。", "That chain is fully valid, so every node switches to it: validation cannot stop a legal reorg. The defenses are waiting for enough confirmations and the sheer cost of the attack (see the 51% lesson)."] },
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const L = (o) => (en ? o.en : o.zh);
  const mark = { y: ["✓", "ok", T("自己验证", "verifies itself")], p: ["~", "hl", T("部分 / 视情况", "partly / it depends")], n: ["✗", "bad", T("相信别人", "trusts someone")] };
  const out = { s: ["ok", T("安全", "safe")], f: ["bad", T("被骗", "fooled")], d: ["", T("看情况", "depends")] };

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🛡️ ${T("我的节点到底验证了什么？", "What does my node actually verify?")} <small>${T("点列名或行名看理由", "click a column or a row for the reasoning")}</small></div>
    <div class="demo-block"><div class="demo-label">${T("用一个攻击场景检验一下", "Test them against an attack")}</div>
      ${seg("nt-scn", [["none", T("不选", "None")], ["inflate", T("超发区块", "Inflating block")], ["hide", T("隐瞒收款", "Hidden payment")], ["spy", T("窥探地址", "Address spying")], ["eclipse", T("日蚀", "Eclipse")], ["reorg", T("合规重组", "Valid reorg")]], "none")}</div>
    <div class="demo-meta" id="nt-scn-t"></div>
    <div class="table-wrap"><table id="nt-tab"></table></div>
    <div class="demo-out" id="nt-note"></div>
    <div class="demo-block" style="margin-top:14px">
      <div class="demo-label">${T("③ 各要占多少硬盘", "③ How much disk each one needs")}</div>
      <div class="demo-grid">
        <div>${slider("nt-y", T("几年之后", "Years from now"), 0, 10, 1, 0)}</div>
        <div>${slider("nt-p", T("剪枝目标（GB）", "Prune target (GB)"), 0.55, 100, 0.05, 2)}</div>
      </div>
      <div class="table-wrap"><table id="nt-disk"></table></div>
      <div class="demo-meta" id="nt-disk-n"></div>
    </div>
    <p class="demo-tip">${T("选“超发区块”：只有前三列安然无恙。再选“合规重组”：全部中招——验证管的是“合不合规”，管不了“合规但被改写”，那要靠确认数。最后看硬盘表：剪枝节点省的是存储，不是下载量。", "Pick “Inflating block”: only the first three columns come through. Then pick “Valid reorg”: every column is hit — validation decides what is valid, not whether valid history gets rewritten; confirmations handle that. Finally, the disk table: pruning saves storage, not download.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let scn = "none";
  let note = { kind: "col", i: 0 };

  function table() {
    const sc = SCN[scn];
    let h = `<thead><tr><th></th>${COLS.map((c, i) => `<th><button type="button" class="demo-btn" data-col="${i}" style="padding:3px 8px;font-size:12px">${L(c)}</button>${sc ? `<div style="margin-top:4px"><span class="pill ${out[sc.out[i]][0]}">${out[sc.out[i]][1]}</span></div>` : ""}</th>`).join("")}</tr></thead><tbody>`;
    ROWS.forEach((r, ri) => {
      h += `<tr><td><button type="button" class="demo-btn" data-row="${ri}" style="padding:3px 8px;font-size:12px;text-align:left">${L(r)}</button></td>`;
      COLS.forEach((c) => { const [s, cls, t] = mark[r.m[c.k]]; h += `<td style="text-align:center"><span class="tag ${cls}" title="${t}">${s}</span></td>`; });
      h += `</tr>`;
    });
    $("#nt-tab").innerHTML = h + `</tbody>`;
    $("#nt-scn-t").innerHTML = sc ? `<b>${L(sc)}</b>` : T("✓ = 自己验证　~ = 部分 / 视情况　✗ = 只能相信别人", "✓ = verifies itself · ~ = partly / it depends · ✗ = has to trust someone");
    root.querySelectorAll("[data-col]").forEach((b) => b.addEventListener("click", () => { note = { kind: "col", i: +b.dataset.col }; showNote(); }));
    root.querySelectorAll("[data-row]").forEach((b) => b.addEventListener("click", () => { note = { kind: "row", i: +b.dataset.row }; showNote(); }));
    showNote();
  }
  function showNote() {
    const sc = SCN[scn];
    let h = "";
    if (note.kind === "col") { const c = COLS[note.i]; h = `<b>${L(c)}</b> — ${COL_NOTE[c.k][en ? 1 : 0]}`; }
    else h = `<b>${L(ROWS[note.i])}</b> — ${ROW_NOTE[note.i][en ? 1 : 0]}`;
    if (sc) h += `<br><br><b>${T("这个场景：", "This scenario: ")}</b>${sc.note[en ? 1 : 0]}`;
    $("#nt-note").innerHTML = h;
  }
  onSeg(root, "nt-scn", (v) => { scn = v; table(); });

  function disk() {
    const y = +$("#nt-y").value, p = +$("#nt-p").value;
    $("#nt-y-v").textContent = y;
    $("#nt-p-v").textContent = p < 1 ? `${Math.round(p * 1000)} MB` : `${p} GB`;
    const h = NET_2026.height + 52560 * y;
    const blocks = NET_2026.chainGB + 84 * y;        // ~7 GB of raw blocks per month
    const cs = 11;                                      // chainstate (UTXO set) on disk, rough
    const gb = (v) => (v >= 1 ? `${fmt(v)} GB` : `${fmt(v * 1000)} MB`);
    const rows = [
      [COLS[0], gb(blocks + cs), gb(blocks), T("全部区块 + UTXO 集（索引另计）", "all blocks + UTXO set (indexes extra)")],
      [COLS[1], gb(p + cs), gb(blocks), T("最近的区块 + 完整 UTXO 集", "recent blocks + the full UTXO set")],
      [COLS[3], gb((112 * h) / 1e9), T("区块头 + 过滤器 + 命中的区块", "headers + filters + matching blocks"), T("区块头 80 B + 过滤器头 32 B / 块", "80 B header + 32 B filter header per block")],
      [COLS[4], gb((80 * h) / 1e9), gb((80 * h) / 1e9), T("只有区块头：80 B × 高度", "headers only: 80 B × height")],
      [COLS[5], T("几乎为零", "almost nothing"), T("几乎为零", "almost nothing"), T("数据在服务器上", "the data lives on the server")],
    ];
    $("#nt-disk").innerHTML = `<thead><tr><th>${T("类型", "Setup")}</th><th>${T("占用硬盘", "Disk used")}</th><th>${T("首次同步要下载", "Downloaded to set up")}</th><th>${T("存的是什么", "What is stored")}</th></tr></thead><tbody>${rows.map((r) => `<tr><td>${L(r[0])}</td><td><b>${r[1]}</b></td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join("")}</tbody>`;
    $("#nt-disk-n").innerHTML = T(`高度约 ${h.toLocaleString("en-US")}；原始区块约 ${fmt(blocks)} GB（2026 年 9 月约 771 GB，每月约增 7 GB）；UTXO 集按约 11 GB 粗估。`, `Height ≈ ${h.toLocaleString("en-US")}; raw blocks ≈ ${fmt(blocks)} GB (≈ 771 GB in Sept 2026, growing ≈ 7 GB a month); the UTXO set is taken as ≈ 11 GB (rough).`);
  }
  ["#nt-y", "#nt-p"].forEach((s) => $(s).addEventListener("input", disk));
  table();
  disk();
}
