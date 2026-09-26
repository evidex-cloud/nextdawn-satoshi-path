// Main demo · run-node — a node setup planner.
// Pick a goal, network, hardware and privacy options; get a commented bitcoin.conf, a storage plan (full vs pruned),
// headroom on your disk at the Sept 2026 growth rate, and the download floor for the first sync (IBD ≥ data / bandwidth).
// Numbers: raw block data ≈ 771 GB, growing ≈ 7 GB/month (facts.md, Sept 2026). The 10 % allowance for undo data,
// the UTXO database and indexes is a stated rough assumption, not a measurement.
import { seg, onSeg, tex, typeset, esc } from "./_viz.js";
import { NET_2026 } from "./_cast.js";

const CHAIN_GB = NET_2026.chainGB; // 771
const GROWTH_GB_MONTH = 7;
const EXTRA = 0.10; // rough allowance for rev files, chainstate, indexes

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const st = { goal: "wallet", net: "main", disk: "2000", kind: "ssd", ram: "16", bw: "100", tor: true };

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🖥️ ${T("节点规划器", "Node planner")} <small>${T("选你的目标和硬件，得到一份 bitcoin.conf", "pick your goal and hardware, get a bitcoin.conf")}</small></div>
    <div class="demo-block"><div class="demo-label">${T("你想用节点做什么？", "What is the node for?")}</div>
      ${seg("rn-goal", [["wallet", T("给自己的钱包当后端", "Back my own wallet")], ["lightning", T("跑闪电节点", "Run Lightning")], ["explorer", T("Electrum 服务器 / 浏览器", "Electrum server / explorer")], ["learn", T("学习与开发", "Learn and develop")]], st.goal)}</div>
    <div class="demo-block"><div class="demo-label">${T("网络", "Network")}</div>
      ${seg("rn-net", [["main", T("主网", "mainnet")], ["signet", "signet"], ["regtest", "regtest"]], st.net)}</div>
    <div class="demo-grid">
      <div class="demo-block"><div class="demo-label">${T("磁盘容量", "Disk size")}</div>
        ${seg("rn-disk", [["512", "512 GB"], ["1000", "1 TB"], ["2000", "2 TB"], ["4000", "4 TB"]], st.disk)}</div>
      <div class="demo-block"><div class="demo-label">${T("磁盘类型", "Disk type")}</div>
        ${seg("rn-kind", [["ssd", T("固态 SSD", "SSD")], ["hdd", T("机械硬盘 HDD", "HDD")]], st.kind)}</div>
      <div class="demo-block"><div class="demo-label">${T("内存", "RAM")}</div>
        ${seg("rn-ram", [["4", "4 GB"], ["8", "8 GB"], ["16", "16 GB"], ["32", "32 GB"]], st.ram)}</div>
      <div class="demo-block"><div class="demo-label">${T("下行带宽", "Download bandwidth")}</div>
        ${seg("rn-bw", [["20", "20 Mbit/s"], ["100", "100 Mbit/s"], ["500", "500 Mbit/s"]], st.bw)}</div>
    </div>
    <label class="demo-check"><input type="checkbox" id="rn-tor" checked> ${T("走 Tor 保护隐私（需要本机运行 Tor）", "Use Tor for privacy (needs Tor running locally)")}</label>
    <div class="stat-row" id="rn-stats"></div>
    <div id="rn-math"></div>
    <div class="demo-label" style="margin-top:10px">bitcoin.conf</div>
    <pre class="demo-out demo-out-sm" id="rn-conf" style="white-space:pre-wrap"></pre>
    <div class="demo-log" id="rn-notes"></div>
    <p class="demo-tip">${T("试试把磁盘换成 1 TB：主网全量节点剩不到两年余量，规划器会改成剪枝。再选“Electrum 服务器”，它会提醒你剪枝和 txindex 不能同时开。最后把磁盘换成机械硬盘，看瓶颈从网速变成了磁盘。", "Try a 1 TB disk: a full mainnet node would have under two years of headroom, so the planner switches to pruning. Then pick “Electrum server” and it warns that pruning and txindex can't coexist. Finally switch to an HDD and watch the bottleneck move from the network to the disk.")}</p>
  </div>`;

  const $ = (s) => root.querySelector(s);
  for (const k of ["goal", "net", "disk", "kind", "ram", "bw"]) onSeg(root, "rn-" + k, (v) => { st[k] = v; run(); });
  $("#rn-tor").addEventListener("change", () => { st.tor = $("#rn-tor").checked; run(); });

  function run() {
    const disk = +st.disk, ram = +st.ram, bw = +st.bw, main = st.net === "main";
    const notes = []; // [cls, text]
    const conf = [];
    const c = (line, zh, e) => conf.push(line + (zh ? "   # " + T(zh, e) : ""));

    // ---- storage plan ----
    const fullNeed = CHAIN_GB * (1 + EXTRA);
    const headroomMonths = main ? (disk - fullNeed) / GROWTH_GB_MONTH : Infinity;
    const wantsFull = st.goal === "explorer" || st.goal === "lightning";
    let prune = 0;
    if (main && (headroomMonths < 24)) {
      if (st.goal === "explorer") notes.push(["bad", T("Electrum 服务器和区块浏览器通常需要全量节点加 txindex，而这块盘装不下完整的链（还要留出增长空间）。请换至少 2 TB 的盘。", "Electrum servers and block explorers usually need an unpruned node with txindex, and this disk can't hold the full chain with room to grow. Get at least 2 TB.")]);
      const keepGB = Math.floor((disk * 0.25) / 10) * 10; // keep ~¼ of the disk as recent blocks (for rescans)
      prune = Math.max(550, Math.round((keepGB * 1000) / 1.048576 / 1000) * 1000);
      if (disk < fullNeed) notes.push(["warn", T(`主网区块约 ${CHAIN_GB} GB，加上约 10% 的撤销数据、UTXO 库和索引，超过了这块 ${disk} GB 的盘，所以改用剪枝。`, `Mainnet blocks are ~${CHAIN_GB} GB; with ~10% extra for undo data, the UTXO database and indexes, that exceeds this ${disk} GB disk, so the plan uses pruning.`)]);
      else notes.push(["warn", T(`全量节点装得下，但按每月约 ${GROWTH_GB_MONTH} GB 的增速只剩约 ${Math.floor(headroomMonths)} 个月余量，所以改用剪枝。`, `A full node fits, but at ~${GROWTH_GB_MONTH} GB/month it would have only ~${Math.floor(headroomMonths)} months of headroom, so the plan uses pruning.`)]);
      if (st.goal === "lightning") notes.push(["warn", T("闪电节点软件大多更喜欢不剪枝的后端；剪枝也能用，但有额外限制，请查所用实现的文档。", "Most Lightning software prefers an unpruned backend; pruned works with caveats — check your implementation's docs.")]);
    }
    const pruned = prune > 0;
    const usedGB = !main ? null : pruned ? prune * 1.048576 / 1000 + 12 : fullNeed;

    // ---- network ----
    if (st.net !== "main") c(st.net + "=1", st.net === "signet" ? "练习用的测试网：出块稳定，币没有价值" : "只在本机的私有链：想出几个块就出几个", st.net === "signet" ? "practice network: steady blocks, worthless coins" : "private chain on this machine: mine blocks on demand");
    c("server=1", "接受 RPC 命令（bitcoin-cli、钱包软件）", "accept RPC commands (bitcoin-cli, wallet software)");

    // ---- dbcache ----
    const dbc = Math.min(Math.round((ram * 1024) / 4), 8192);
    if (ram <= 4) notes.push(["warn", T("4 GB 内存可以跑，但初次同步会频繁写盘，明显变慢。Core 31.0 起，内存充足时 dbcache 默认 1024 MiB。", "4 GB of RAM works, but the first sync flushes to disk often and slows down. Since Core 31.0 the default dbcache is 1024 MiB when RAM allows.")]);
    else c(`dbcache=${dbc}`, "初次同步期间用约四分之一内存做 UTXO 缓存；同步完可以删掉这行", "~¼ of RAM as UTXO cache during the first sync; remove this line afterwards");

    // ---- storage ----
    if (pruned) c(`prune=${prune}`, `验证后删除旧区块，保留最近约 ${Math.round(prune * 1.048576 / 1000)} GB（最小值 550）`, `delete old blocks after validation; keep the newest ~${Math.round(prune * 1.048576 / 1000)} GB (minimum 550)`);
    if (pruned) notes.push(["ok", T(`剪枝目标约 ${Math.round(prune * 1.048576 / 1000)} GB，大约是最近 ${Math.round(prune * 1.048576 / 1000 / GROWTH_GB_MONTH)} 个月的区块：钱包在这段时间内的交易还能重新扫描。设成 550 最省空间。`, `A prune target of ~${Math.round(prune * 1.048576 / 1000)} GB keeps roughly the last ${Math.round(prune * 1.048576 / 1000 / GROWTH_GB_MONTH)} months of blocks, so wallet rescans within that window still work. 550 is the most frugal setting.`)]);
    if (st.goal === "explorer" || (st.goal === "learn" && st.net !== "main")) {
      if (pruned) notes.push(["bad", T("txindex 与剪枝互斥：索引要指向旧区块文件，而剪枝会删掉它们。", "txindex and pruning are mutually exclusive: the index points into old block files, which pruning deletes.")]);
      else c("txindex=1", "给每笔历史交易建索引（Fulcrum 和多数浏览器需要；electrs 不需要）", "index every past transaction (Fulcrum and most explorers need it; electrs does not)");
    }
    if (st.goal === "wallet") c("blockfilterindex=1", "BIP158 过滤器：钱包重新扫描更快", "BIP158 filters: faster wallet rescans");
    if (st.goal === "lightning") {
      c("zmqpubrawblock=tcp://127.0.0.1:28332", "新区块推送给闪电节点", "push new blocks to the Lightning node");
      c("zmqpubrawtx=tcp://127.0.0.1:28333", "新交易推送给闪电节点", "push new transactions to the Lightning node");
    }
    if (st.net === "regtest") c("fallbackfee=0.00005", "regtest 没有费率历史；让钱包默认用 5 sat/vB", "regtest has no fee history; let the wallet default to 5 sat/vB");

    // ---- privacy ----
    if (st.tor && st.net !== "regtest") {
      c("proxy=127.0.0.1:9050", "出站连接走本机 Tor", "outbound connections through local Tor");
      c("listen=1", "", "");
      c("listenonion=1", "通过洋葱服务接受入站连接", "accept inbound connections via an onion service");
      if (main) c("privatebroadcast=1", "只经 Tor/I2P 广播自己的交易（Core 31.0 起；请用 31.1+）", "broadcast own txs only via Tor/I2P (since Core 31.0; use 31.1+)");
    } else if (st.net === "regtest") {
      c("listen=0", "regtest 不需要对外连接", "regtest needs no outside connections");
    }
    c("#rpcauth=…", "给长期运行的服务配一组凭据：用 share/rpcauth/rpcauth.py 生成", "credentials for long-running services: generate with share/rpcauth/rpcauth.py");

    // ---- IBD estimate & bottleneck ----
    const ibdH = main ? (CHAIN_GB * 8e9) / (bw * 1e6) / 3600 : 0;
    let bottleneck;
    if (!main) bottleneck = T("几乎没有：链很小", "almost none: the chain is small");
    else if (st.kind === "hdd") bottleneck = T("磁盘：UTXO 随机读写", "disk: random UTXO reads/writes");
    else if (ram <= 4) bottleneck = T("内存：缓存太小，频繁写盘", "memory: small cache, frequent flushes");
    else if (bw <= 20) bottleneck = T("网速", "network speed");
    else bottleneck = T("CPU 与磁盘（验证）", "CPU and disk (validation)");
    if (st.kind === "hdd") notes.push(["bad", T("机械硬盘的随机读写比固态慢上百倍。初次同步会被磁盘卡住，远慢于下载下限。强烈建议换 SSD。", "An HDD is hundreds of times slower at random access than an SSD. The first sync will be disk-bound, far slower than the download floor. Strongly consider an SSD.")]);
    if (!main) notes.push(["ok", st.net === "signet" ? T("signet 的链比主网小得多，磁盘不是问题。去水龙头领一点测试币就能开始练习。", "The signet chain is far smaller than mainnet, so disk isn't a concern. Grab test coins from a faucet and start practicing.") : T("regtest 从空链开始：用 generatetoaddress 自己出块，下一课 RPC 会完整演示。", "regtest starts empty: mine your own blocks with generatetoaddress — the RPC lesson walks through it.")]);
    if (main && !pruned) notes.push(["ok", T(`全量节点：按每月约 ${GROWTH_GB_MONTH} GB 计，这块盘还有约 ${Math.floor(headroomMonths / 12)} 年余量。`, `Full node: at ~${GROWTH_GB_MONTH} GB/month this disk has about ${Math.floor(headroomMonths / 12)} years of headroom.`)]);
    if (st.goal === "wallet") notes.push(["ok", T("接钱包：Sparrow 可以直接连 Core 的 RPC；手机钱包需要再装一个 Electrum 服务器。", "Wallet hookup: Sparrow can talk to Core's RPC directly; phone wallets need an Electrum server on top.")]);

    // ---- render ----
    $("#rn-stats").innerHTML = `
      <div class="stat"><div class="k">${T("存储方式", "Storage")}</div><div class="v ${pruned ? "acc" : "pos"}">${!main ? "—" : pruned ? T("剪枝", "pruned") : T("全量", "full")}</div><div class="s">${T("验证强度相同", "same validation")}</div></div>
      <div class="stat"><div class="k">${T("预计占用", "Disk used")}</div><div class="v">${main ? Math.round(usedGB) + " GB" : T("很小", "small")}</div><div class="s">${main ? (pruned ? T("含约 12 GB UTXO 库", "incl. ~12 GB UTXO DB") : T("含 10% 额外空间", "incl. 10% allowance")) : ""}</div></div>
      <div class="stat"><div class="k">${T("同步下载下限", "Sync download floor")}</div><div class="v">${main ? (ibdH < 48 ? ibdH.toFixed(0) + T(" 小时", " h") : (ibdH / 24).toFixed(1) + T(" 天", " days")) : "—"}</div><div class="s">${T("数据量 ÷ 带宽", "data ÷ bandwidth")}</div></div>
      <div class="stat"><div class="k">${T("可能的瓶颈", "Likely bottleneck")}</div><div class="v acc" style="font-size:15px">${bottleneck}</div></div>`;
    $("#rn-math").innerHTML = main ? tex(`t_{\\text{IBD}} \\gtrsim \\frac{${CHAIN_GB}\\ \\text{GB} \\times 8}{${bw}\\ \\text{Mbit/s}} \\approx ${ibdH < 48 ? ibdH.toFixed(1) + "\\ \\text{h}" : (ibdH / 24).toFixed(1) + "\\ \\text{d}"}`, true) : "";
    typeset($("#rn-math"));
    const header = T(`# bitcoin.conf — 由规划器生成（${st.net}）`, `# bitcoin.conf — generated by the planner (${st.net})`);
    $("#rn-conf").textContent = [header, ...conf].join("\n");
    $("#rn-notes").innerHTML = notes.map(([cls, t]) => `<div class="${cls}">${cls === "ok" ? "✓" : cls === "bad" ? "✗" : "!"} ${esc(t)}</div>`).join("");
  }
  run();
}
