// Main demo · contribute — a concept → Bitcoin Core source map.
// Search or filter a concept, see the file and function that implement it (with a GitHub link), and — where
// possible — run a "JS twin": the same rule re-computed live with the shared engine _btc.js on real data
// (genesis header, Alice's transaction, the subsidy schedule…).
import * as B from "./_btc.js";
import { seg, onSeg, slider, tex, typeset, esc, texNum } from "./_viz.js";
import { ALICE_TX, ALICE_UTXOS, GENESIS } from "./_cast.js";

const GH = "https://github.com/bitcoin/bitcoin/blob/master/";

// [id, cat, concept zh, concept en, file, function/constant, lesson zh, lesson en, what zh, what en]
const MAP = [
  ["subsidy", "inc", "区块补贴与减半", "Block subsidy and halving", "src/validation.cpp", "GetBlockSubsidy", "2100 万与减半", "21 million and the halvings", "把 50 BTC 右移“减半次数”位；减半 64 次后返回 0。", "Shifts 50 BTC right by the number of halvings; returns 0 after 64 halvings."],
  ["money", "inc", "金额范围检查", "Amount range check", "src/consensus/amount.h", "MAX_MONEY · COIN · MoneyRange", "2100 万与减半", "21 million and the halvings", "任何单个金额或总额都不能超出 [0, 2100 万 BTC]；它不是总供应量规则。", "No single amount or total may leave [0, 21 M BTC]; it is not the supply rule."],
  ["pow", "ord", "工作量检查", "Proof-of-work check", "src/pow.cpp", "CheckProofOfWork", "目标值与难度", "Target and difficulty", "把 nBits 展开成目标值，检查范围，再检查 哈希 ≤ 目标值。", "Expands nBits into a target, range-checks it, then checks hash ≤ target."],
  ["retarget", "ord", "难度调整", "Difficulty retarget", "src/pow.cpp", "CalculateNextWorkRequired", "目标值与难度", "Target and difficulty", "每 2016 块按实际用时缩放目标值，限制在 ×4 / ×¼ 之内。", "Every 2016 blocks, scales the target by the actual timespan, clamped to ×4 / ×¼."],
  ["work", "ord", "累计工作量", "Chainwork", "src/chain.cpp", "GetBlockProof", "共识", "Consensus", "每块工作量 = 2²⁵⁶ / (T + 1)，用 ~T / (T + 1) + 1 计算。", "Work per block = 2²⁵⁶ / (T + 1), computed as ~T / (T + 1) + 1."],
  ["merkle", "ord", "默克尔根", "Merkle root", "src/consensus/merkle.cpp", "BlockMerkleRoot", "默克尔树", "Merkle trees", "把区块里所有 txid 两两哈希成一个根，写进区块头。", "Hashes all txids in a block pairwise into one root that goes in the header."],
  ["limits", "rul", "重量上限与币基成熟期", "Weight limit and coinbase maturity", "src/consensus/consensus.h", "MAX_BLOCK_WEIGHT · WITNESS_SCALE_FACTOR · COINBASE_MATURITY", "隔离见证", "SegWit", "4,000,000 WU、见证折扣系数 4、币基 100 块后才能花。", "4,000,000 WU, a witness scale factor of 4, coinbase spendable after 100 blocks."],
  ["checktx", "rul", "交易基本检查", "Basic transaction checks", "src/consensus/tx_check.cpp", "CheckTransaction", "UTXO 模型", "The UTXO model", "不看上下文：有输入有输出、金额在范围内、没有重复输入。", "Context-free: has inputs and outputs, amounts in range, no duplicate inputs."],
  ["inputs", "rul", "输入 ≥ 输出", "Inputs ≥ outputs", "src/consensus/tx_verify.cpp", "Consensus::CheckTxInputs", "UTXO 模型", "The UTXO model", "查到被花的旧输出，检查金额守恒和币基成熟期。", "Looks up the spent outputs; checks amounts balance and coinbase maturity."],
  ["script", "own", "脚本解释器", "Script interpreter", "src/script/interpreter.cpp", "EvalScript · VerifyScript", "Script", "Script", "逐个执行操作码的栈机器；VerifyScript 把解锁与上锁脚本（或见证）接起来。", "The stack machine that runs opcodes; VerifyScript joins unlocking and locking scripts (or witnesses)."],
  ["sighash", "own", "签名摘要", "Signature digest", "src/script/interpreter.cpp", "SignatureHash", "签名哈希", "Sighash", "按 legacy 或 BIP143 规则算出签名要承诺的 32 字节摘要。", "Computes the 32-byte digest a signature commits to, by the legacy or BIP143 rules."],
  ["verify", "own", "ECDSA / Schnorr 验签", "ECDSA / Schnorr verification", "src/pubkey.cpp", "CPubKey::Verify", "数字签名", "Digital signatures", "把公钥、摘要和签名交给 libsecp256k1 验证。", "Hands the public key, digest and signature to libsecp256k1."],
  ["connect", "rul", "连接区块、选最优链", "Connect blocks, pick the best chain", "src/validation.cpp", "ConnectBlock · ActivateBestChain", "共识", "Consensus", "逐笔验证区块、更新 UTXO 集；在分叉时切到累计工作量最多的有效链。", "Validates every transaction, updates the UTXO set; on forks, switches to the valid chain with most work."],
  ["atmp", "rul", "交易进池", "Mempool acceptance", "src/validation.cpp", "AcceptToMemoryPool", "交易池", "The mempool", "共识检查 + 政策检查都通过，交易才进入本节点的交易池。", "A transaction enters this node's mempool only if both consensus and policy checks pass."],
  ["dust", "rul", "标准性与粉尘", "Standardness and dust", "src/policy/policy.cpp", "IsStandardTx · GetDustThreshold", "政策 ≠ 共识", "Policy ≠ consensus", "本节点愿不愿意转发：标准脚本类型、粉尘门槛、OP_RETURN 大小等。", "Whether this node will relay: standard script types, the dust threshold, OP_RETURN size and more."],
  ["p2p", "rul", "P2P 消息处理", "P2P message handling", "src/net_processing.cpp", "PeerManagerImpl::ProcessMessage", "P2P 网络", "The P2P network", "处理 inv、getdata、tx、headers、cmpctblock 等消息。", "Handles inv, getdata, tx, headers, cmpctblock and other messages."],
  ["miner", "inc", "组装区块模板", "Building a block template", "src/node/miner.cpp", "BlockAssembler::CreateNewBlock", "交易池", "The mempool", "按费率从交易池挑交易，填满区块并写币基。", "Picks mempool transactions by fee rate, fills the block, writes the coinbase."],
  ["coinsel", "own", "钱包选币", "Wallet coin selection", "src/wallet/coinselection.cpp", "SelectCoinsBnB", "手续费", "Fees", "Branch-and-Bound：寻找不需要找零、浪费最小的币组合。", "Branch-and-Bound: searches for a coin set that needs no change and wastes least."],
  ["genesis", "ord", "创世区块与主网参数", "Genesis block and mainnet parameters", "src/kernel/chainparams.cpp", "CreateGenesisBlock", "白皮书", "The whitepaper", "硬编码的创世区块（含《泰晤士报》标题）和主网共识参数。", "The hard-coded genesis block (with The Times headline) and mainnet consensus parameters."],
];
const CATS = [["all", "全部", "All"], ["own", "① 所有权", "① Ownership"], ["ord", "② 顺序", "② Order"], ["rul", "③ 规则", "③ Rules"], ["inc", "④ 激励", "④ Incentives"]];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const nf = (n) => Number(n).toLocaleString("en-US");
  const { tx } = B.parseTx(ALICE_TX.hex);

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🗺️ ${T("概念 → Bitcoin Core 源码", "Concept → Bitcoin Core source")} <small>${T("点一个概念，看文件、函数，并运行它的 JS 双胞胎", "pick a concept, see the file and function, and run its JS twin")}</small></div>
    <div class="demo-row">${seg("ct-cat", CATS.map(([v, zh, e]) => [v, T(zh, e)]), "all")}
      <input class="demo-inp" id="ct-q" placeholder="${T("搜索：减半、dust、sighash…", "search: halving, dust, sighash…")}" style="max-width:240px"></div>
    <div id="ct-list" class="coins"></div>
    <div id="ct-card" class="detail"></div>
    <p class="demo-tip">${T("先点“区块补贴与减半”，把高度拖到 13,440,000 附近；再点“工作量检查”，把创世区块的 nonce 加 1，看同一条规则怎样立刻拒绝它。然后点 GitHub 链接去读真正的 C++。", "Start with “Block subsidy and halving” and drag the height toward 13,440,000; then open “Proof-of-work check” and add 1 to the genesis nonce to see the same rule reject it at once. Then follow the GitHub link and read the real C++.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let cat = "all", cur = "subsidy";

  function list() {
    const q = $("#ct-q").value.trim().toLowerCase();
    const rows = MAP.filter((m) => (cat === "all" || m[1] === cat) && (!q || m.join(" ").toLowerCase().includes(q)));
    $("#ct-list").innerHTML = rows.length
      ? rows.map((m) => `<button type="button" class="coin${m[0] === cur ? " sel" : ""}" data-id="${m[0]}">${esc(T(m[2], m[3]))}</button>`).join("")
      : `<span class="demo-meta">${T("没有匹配的概念。", "No matching concept.")}</span>`;
  }
  $("#ct-list").addEventListener("click", (e) => { const b = e.target.closest("[data-id]"); if (!b) return; cur = b.dataset.id; list(); card(); });
  $("#ct-q").addEventListener("input", list);
  onSeg(root, "ct-cat", (v) => { cat = v; list(); });

  // ---------- JS twins: the same rule, recomputed with _btc.js ----------
  const TW = {
    subsidy: () => ({
      html: slider("tw-h", T("区块高度 h", "Block height h"), 0, 14000000, 10000, 960000) + `<div id="tw-o"></div>`,
      wire: () => {
        const run = () => {
          const h = +$("#tw-h").value, hv = Math.floor(h / 210000), s = B.subsidy(h);
          $("#tw-h-v").textContent = nf(h);
          $("#tw-o").innerHTML = tex(`\\text{halvings} = \\lfloor ${h} / 210000 \\rfloor = ${hv},\\quad \\text{subsidy} = ${hv >= 64 ? "0\\ (\\text{halvings} \\ge 64)" : `5 \\times 10^{9} \\gg ${hv} = ${nf(s).replace(/,/g, "{,}")}\\ \\text{sat}`}`, true) +
            `<div class="demo-meta">= ${(s / 1e8).toFixed(8).replace(/0+$/, "").replace(/\.$/, "")} BTC${hv >= 33 && hv < 64 ? T(" · 第 33 次减半后，补贴已被右移成 0 聪", " · after the 33rd halving the shift has already reached 0 sats") : ""}</div>`;
          typeset($("#tw-o"));
        };
        $("#tw-h").addEventListener("input", run); run();
      },
    }),
    money: () => {
      const cap = 21000000n * 100000000n, diff = cap - B.MAX_SUPPLY_SATS;
      return { html: `<div class="kv"><span class="k">MAX_MONEY</span><span class="v">${nf(cap)} sat</span><span class="k">${T("全部补贴之和", "Sum of all subsidies")}</span><span class="v hl">${nf(B.MAX_SUPPLY_SATS)} sat</span><span class="k">${T("差额", "Difference")}</span><span class="v">${nf(diff)} sat = ${(Number(diff) / 1e8).toFixed(4)} BTC</span></div><div class="demo-meta">${T("总量上限是 GetBlockSubsidy 涌现出来的；MAX_MONEY 只是一个范围检查。", "The supply cap emerges from GetBlockSubsidy; MAX_MONEY is only a range check.")}</div>` };
    },
    pow: () => ({
      html: `<label class="demo-check"><input type="checkbox" id="tw-n"> ${T("把创世区块的 nonce 加 1", "Add 1 to the genesis nonce")}</label><div id="tw-o"></div>`,
      wire: () => {
        const run = () => {
          const hd = { ...GENESIS.header, nonce: GENESIS.header.nonce + ($("#tw-n").checked ? 1 : 0) };
          const h = B.headerHash(hd), tgt = B.bitsToTarget(hd.bits), good = BigInt("0x" + h) <= tgt;
          $("#tw-o").innerHTML = `<div class="kv"><span class="k">nonce</span><span class="v">${nf(hd.nonce)}</span><span class="k">SHA256d(header)</span><span class="v ${good ? "hl" : ""}">${h}</span><span class="k">target (bits 0x${hd.bits.toString(16)})</span><span class="v">${tgt.toString(16).padStart(64, "0")}</span></div><div class="demo-log"><div class="${good ? "ok" : "bad"}">${good ? "✓ hash ≤ target" : "✗ hash > target"}</div></div>`;
        };
        $("#tw-n").addEventListener("change", run); $("#tw-n").addEventListener("click", run); run();
      },
    }),
    retarget: () => ({
      html: slider("tw-d", T("2016 块实际用时（天）", "Actual time for 2016 blocks (days)"), 1, 70, 0.5, 14.5) + `<div id="tw-o"></div>`,
      wire: () => {
        const run = () => {
          const d = +$("#tw-d").value, S = 1209600, t = d * 86400, tc = Math.min(Math.max(t, S / 4), 4 * S);
          const told = B.bitsToTarget(0x17021ec1), tnew = B.retarget(told, t);
          const Dold = B.difficultyFromTarget(told), Dnew = B.difficultyFromTarget(tnew);
          $("#tw-d-v").textContent = d;
          $("#tw-o").innerHTML = tex(`\\frac{T_{\\text{new}}}{T_{\\text{old}}} = \\frac{${nf(Math.round(tc)).replace(/,/g, "{,}")}}{1{,}209{,}600} = ${(tc / S).toFixed(3)}${t !== tc ? "\\ (\\text{clamped})" : ""}`, true) +
            `<div class="demo-meta">${T("难度", "Difficulty")}: ${texNumPlain(Dold)} → ${texNumPlain(Dnew)} (${((Dnew / Dold - 1) * 100).toFixed(1)}%)</div>`;
          typeset($("#tw-o"));
        };
        $("#tw-d").addEventListener("input", run); run();
      },
    }),
    work: () => {
      const two256 = 1n << 256n, mask = two256 - 1n;
      const rows = [[T("创世（难度 1）", "Genesis (difficulty 1)"), 0x1d00ffff], [T("2026 年 9 月附近", "Around Sept 2026"), 0x17021ec1]].map(([k, bits]) => {
        const Tg = B.bitsToTarget(bits), w1 = ((mask ^ Tg) / (Tg + 1n)) + 1n, w2 = two256 / (Tg + 1n);
        return `<span class="k">${k} · 0x${bits.toString(16)}</span><span class="v">~T/(T+1)+1 = ${Number(w1).toExponential(4)} ${w1 === w2 ? "✓ = 2²⁵⁶/(T+1)" : "✗"}</span>`;
      });
      return { html: `<div class="kv">${rows.join("")}</div><div class="demo-meta">${T("两种算法结果完全相同；而且每块工作量 ≈ 难度 × 2³²。", "Both ways give exactly the same number, and work per block ≈ difficulty × 2³².")}</div>` };
    },
    merkle: () => {
      const cb = B.parseTx(GENESIS.coinbaseHex).tx, id = B.txid(cb), r = B.merkleRoot([id]);
      return { html: `<div class="kv"><span class="k">${T("创世币基 txid", "Genesis coinbase txid")}</span><span class="v">${id}</span><span class="k">merkleRoot([txid])</span><span class="v hl">${r}</span><span class="k">${T("区块头里的默克尔根", "Merkle root in the header")}</span><span class="v">${GENESIS.header.merkleRoot} ${r === GENESIS.header.merkleRoot ? "✓" : "✗"}</span></div><div class="demo-meta">${T("创世区块只有一笔交易，所以默克尔根就是它的 txid。", "The genesis block has one transaction, so the Merkle root is just its txid.")}</div>` };
    },
    limits: () => {
      const W = B.txWeight(tx);
      return { html: `<div class="kv"><span class="k">MAX_BLOCK_WEIGHT</span><span class="v">4,000,000 WU</span><span class="k">WITNESS_SCALE_FACTOR</span><span class="v">4</span><span class="k">COINBASE_MATURITY</span><span class="v">100</span><span class="k">${T("Alice 的交易", "Alice's transaction")}</span><span class="v hl">${W.weight} WU = 3 × ${W.base} + ${W.total} · ${((W.weight / 4e6) * 100).toFixed(4)}%</span></div>` };
    },
    checktx: () => {
      const ids = tx.inputs.map((i) => i.txid + ":" + i.vout), dup = new Set(ids).size !== ids.length;
      const maxM = 21000000 * 1e8, inRange = tx.outputs.every((o) => o.value >= 0 && o.value <= maxM);
      return { html: `<div class="demo-log"><div class="ok">✓ vin ${tx.inputs.length} · vout ${tx.outputs.length}</div><div class="${inRange ? "ok" : "bad"}">${inRange ? "✓" : "✗"} ${T("每个输出都在 [0, MAX_MONEY] 内", "every output within [0, MAX_MONEY]")}</div><div class="${dup ? "bad" : "ok"}">${dup ? "✗" : "✓"} ${T("没有重复输入", "no duplicate inputs")} (${ids.map((x) => B.short(x, 4)).join(", ")})</div></div><div class="demo-meta">${T("CVE-2018-17144 正是某次重构让“重复输入”检查被跳过。", "CVE-2018-17144 was a refactor that let the duplicate-input check be skipped.")}</div>` };
    },
    inputs: () => {
      const si = ALICE_UTXOS.reduce((a, u) => a + u.value, 0), so = tx.outputs.reduce((a, o) => a + o.value, 0);
      return { html: tex(`\\sum \\text{in} = ${nf(si).replace(/,/g, "{,}")} \\ge \\sum \\text{out} = ${nf(so).replace(/,/g, "{,}")}\\quad\\Rightarrow\\quad \\text{fee} = ${nf(si - so).replace(/,/g, "{,}")}`, true) + `<div class="demo-meta">${T("否则拒绝理由为 bad-txns-in-belowout。", "Otherwise the reject reason is bad-txns-in-belowout.")}</div>` };
    },
    script: () => {
      const res = B.runScript(B.assemble("2 3 OP_ADD 5 OP_EQUAL"));
      return { html: `<div class="kv"><span class="k">script</span><span class="v">2 3 OP_ADD 5 OP_EQUAL</span>${res.steps.map((s, i) => `<span class="k">${i + 1}. ${esc(s.op)}</span><span class="v">[${s.stack.join(", ") || "∅"}]</span>`).join("")}<span class="k">${T("结果", "result")}</span><span class="v hl">${res.ok ? "✓ true" : "✗ " + esc(res.error || "")}</span></div>` };
    },
    sighash: () => {
      const pk = tx.inputs[0].witness[1];
      const z = B.sighashSegwitV0(tx, 0, B.p2wpkhScriptCode(B.hash160(pk)), ALICE_UTXOS[0].value, 1).hash;
      return { html: `<div class="kv"><span class="k">${T("Alice 输入 0 的 BIP143 摘要", "BIP143 digest of Alice's input 0")}</span><span class="v hl">${B.hex(z)} ${B.hex(z) === ALICE_TX.sighashes[0] ? "✓" : "✗"}</span></div>` };
    },
    verify: () => {
      const w = tx.inputs[0].witness, pk = w[1], z = B.unhex(ALICE_TX.sighashes[0]);
      const good = B.ecdsaVerify(z, B.derDecode(w[0].slice(0, -1)), B.parsePubkey(pk));
      return { html: `<div class="demo-log"><div class="${good ? "ok" : "bad"}">${good ? "✓" : "✗"} ecdsaVerify(z, sig, Q) · Q = ${B.hex(pk).slice(0, 16)}…</div></div>` };
    },
    dust: () => ({
      html: slider("tw-r", "dustRelayFee (sat/vB)", 1, 10, 1, 3) + `<div id="tw-o"></div>`,
      wire: () => {
        const run = () => {
          const r = +$("#tw-r").value, wit = 32 + 4 + 1 + Math.floor(107 / 4) + 4;
          $("#tw-r-v").textContent = r;
          $("#tw-o").innerHTML = `<div class="kv"><span class="k">P2PKH</span><span class="v">(34 + 148) × ${r} = ${182 * r} sat</span><span class="k">P2WPKH</span><span class="v hl">(31 + ${wit}) × ${r} = ${(31 + wit) * r} sat</span><span class="k">P2TR</span><span class="v">(43 + ${wit}) × ${r} = ${(43 + wit) * r} sat</span></div>`;
        };
        $("#tw-r").addEventListener("input", run); run();
      },
    }),
    genesis: () => {
      const ss = B.parseTx(GENESIS.coinbaseHex).tx.inputs[0].scriptSig, pushes = B.parseScript(ss).filter((t) => t.data);
      const text = B.fromUtf8(pushes[pushes.length - 1].data);
      return { html: `<div class="kv"><span class="k">${T("创世区块哈希", "Genesis hash")}</span><span class="v">${B.headerHash(GENESIS.header)}</span><span class="k">${T("币基里的文字", "Text in the coinbase")}</span><span class="v hl">${esc(text)}</span></div>` };
    },
  };
  const texNumPlain = (v) => (v >= 1e6 ? v.toExponential(3) : v.toFixed(2));

  function card() {
    const m = MAP.find((x) => x[0] === cur);
    const tw = TW[cur] ? TW[cur]() : null;
    $("#ct-card").innerHTML = `<div class="demo-row"><b>${esc(T(m[2], m[3]))}</b><span class="tag hl">${CATS.find((c) => c[0] === m[1])[en ? 2 : 1]}</span></div>
      <div class="kv"><span class="k">${T("文件", "File")}</span><span class="v"><a href="${GH}${m[4]}" target="_blank" rel="noopener">${m[4]}</a></span>
      <span class="k">${T("函数 / 常量", "Function / constant")}</span><span class="v hl">${esc(m[5])}</span>
      <span class="k">${T("做什么", "What it does")}</span><span class="v">${esc(T(m[8], m[9]))}</span>
      <span class="k">${T("对应课程", "Lesson")}</span><span class="v">${esc(T(m[6], m[7]))}</span></div>
      <div class="demo-label">${tw ? T("JS 双胞胎：用 _btc.js 现场重算同一条规则", "JS twin: the same rule recomputed live with _btc.js") : T("这一项没有 JS 双胞胎：直接去读源码吧。", "No JS twin for this one: go read the source.")}</div>
      <div id="ct-twin">${tw ? tw.html : ""}</div>
      <div class="demo-meta">${T("路径以 2026 年 9 月的 master 分支为准；函数偶尔会被重构或改名，找不到时在仓库里搜索函数名。", "Paths follow the master branch as of Sept 2026; functions are occasionally refactored or renamed, so search the repository for the name if a link moves.")}</div>`;
    if (tw && tw.wire) tw.wire();
    typeset($("#ct-card"));
  }
  list(); card();
}
