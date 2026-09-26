// Main demo · coinbase — (1) decode the real genesis coinbase byte by byte, (2) build a real coinbase for a block
// at any height with any fees (BIP34 height push, extranonce, tag, SegWit witness commitment over Alice's real wtxid)
// and check it against the consensus value rule, (3) the 100-block maturity countdown.
import * as B from "./_btc.js";
import { seg, onSeg, slider, hexView, esc, fmt } from "./_viz.js";
import { GENESIS, ALICE_TX } from "./_cast.js";

const CAROL_SPK = B.p2wpkhScript(B.hash160(B.utf8("Carol mining pool payout key (teaching)")));

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🪙 ${T("币基交易实验台", "Coinbase workbench")} <small>${T("真实字节 · 真实共识检查", "real bytes · real consensus checks")}</small></div>
    <div class="demo-block">${seg("cb-tab", [["gen", T("解码创世币基", "Decode the genesis coinbase")], ["build", T("自己造一个", "Build one")], ["mature", T("成熟倒计时", "Maturity countdown")]], "gen")}</div>
    <div id="cb-gen"></div>
    <div id="cb-build" hidden>
      <div class="demo-grid">
        <div><label class="demo-label" for="cb-h">${T("区块高度 h", "Block height h")}</label><input class="demo-inp mono" id="cb-h" value="968645" inputmode="numeric"></div>
        <div><label class="demo-label" for="cb-fees">${T("块内其他交易的手续费合计（聪）", "Total fees of the other transactions (sat)")}</label><input class="demo-inp mono" id="cb-fees" value="2200000" inputmode="numeric"></div>
        <div><label class="demo-label" for="cb-tag">${T("矿池标签（写进币基字段）", "Pool tag (written into the coinbase field)")}</label><input class="demo-inp" id="cb-tag" value="/Carol's pool/"></div>
        <div><label class="demo-label" for="cb-xn">extranonce</label><input class="demo-inp mono" id="cb-xn" value="1" inputmode="numeric"></div>
        <div><label class="demo-label" for="cb-pay">${T("付给自己的金额（聪）", "Amount paid to yourself (sat)")}</label><input class="demo-inp mono" id="cb-pay" value="314700000" inputmode="numeric"></div>
        <div style="display:flex;flex-direction:column;justify-content:flex-end;gap:6px">
          <label class="demo-check"><input type="checkbox" id="cb-alice" checked> ${T("区块里包含 Alice 的 SegWit 交易（需要见证承诺）", "Block includes Alice's SegWit transaction (needs a witness commitment)")}</label>
        </div>
      </div>
      <div class="demo-btns" style="margin-top:10px">
        <button class="demo-btn" id="cb-max">💰 ${T("领取上限", "Claim the maximum")}</button>
        <button class="demo-btn" id="cb-greedy">😈 ${T("多领 1 聪", "Claim 1 sat too many")}</button>
        <button class="demo-btn" id="cb-roll">🔁 extranonce + 1</button>
      </div>
      <div id="cb-bout"></div>
    </div>
    <div id="cb-mature" hidden>
      ${slider("cb-k", T("币基所在区块之后，又出了多少个块", "Blocks mined on top of the coinbase's block"), 0, 120, 1, 20)}
      <div id="cb-mout"></div>
    </div>
    <p class="demo-tip">${T("先在“解码创世币基”里悬停每一段字节，找到那句《泰晤士报》标题。再到“自己造一个”：点“多领 1 聪”，整个区块立刻无效；改 extranonce，币基 txid 和默克尔根全变，这正是矿工刷新区块头的办法。", "Start by hovering over each byte group in “Decode the genesis coinbase” and find the Times headline. Then go to “Build one”: press “Claim 1 sat too many” and the whole block becomes invalid; bump the extranonce and the coinbase txid and Merkle root change completely, which is exactly how miners refresh the header.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  // ---------- field names ----------
  const nameOf = (n) => {
    if (en) return n;
    return n.replace("version", "版本").replace("marker+flag", "SegWit 标记").replace("input count", "输入个数").replace("output count", "输出个数")
      .replace(/in\[(\d+)\] prev txid/, "输入$1 前序 txid").replace(/in\[(\d+)\] prev vout/, "输入$1 前序输出序号").replace(/in\[(\d+)\] scriptSig length/, "输入$1 币基字段长度")
      .replace(/in\[(\d+)\] scriptSig/, "输入$1 币基字段（scriptSig）").replace(/in\[(\d+)\] sequence/, "输入$1 sequence").replace(/out\[(\d+)\] value/, "输出$1 金额")
      .replace(/out\[(\d+)\] script length/, "输出$1 脚本长度").replace(/out\[(\d+)\] scriptPubKey/, "输出$1 锁定脚本").replace(/in\[(\d+)\] witness item count/, "输入$1 见证项个数")
      .replace(/in\[(\d+)\] witness\[(\d+)\] length/, "输入$1 见证项$2 长度").replace(/in\[(\d+)\] witness\[(\d+)\]/, "输入$1 见证项$2（保留值）").replace("locktime", "锁定时间");
  };
  const clsOf = (n) => /scriptSig$/.test(n) ? 0 : /^in\[/.test(n) && /witness/.test(n) ? 3 : /^in\[/.test(n) ? 1 : /^out\[/.test(n) ? 2 : /count|marker/.test(n) ? 5 : 4;
  const fieldTable = (fields, bytes) => hexView(fields.map((f) => ({ hex: B.hex(bytes.slice(f.start, f.end)), name: `${nameOf(f.name)} · ${T("字节", "bytes")} ${f.start}–${f.end - 1}`, cls: clsOf(f.name) })));

  // ---------- tab 1: genesis ----------
  function genesis() {
    const bytes = B.unhex(GENESIS.coinbaseHex);
    const { tx, fields } = B.parseTx(bytes);
    const pushes = B.parseScript(tx.inputs[0].scriptSig);
    const pub = tx.outputs[0].script.slice(1, 66);
    const txid = B.txid(tx);
    $("#cb-gen").innerHTML = `
      <div class="demo-label">${T(`创世区块的币基交易，共 ${bytes.length} 字节（悬停查看字段）`, `The genesis block's coinbase, ${bytes.length} bytes (hover to see each field)`)}</div>
      ${fieldTable(fields, bytes)}
      <div class="demo-meta">${T("颜色：", "Colours: ")}<b style="color:var(--blue)">${T("输入", "input")}</b> · <b style="color:var(--orange-ink)">${T("币基字段", "coinbase field")}</b> · <b style="color:var(--green)">${T("输出", "output")}</b> · <b style="color:var(--purple)">${T("见证", "witness")}</b> · <b style="color:var(--teal)">${T("版本/锁定时间", "version/locktime")}</b> · <b style="color:var(--red)">${T("个数", "counts")}</b></div>
      <div class="demo-label" style="margin-top:14px">${T("币基字段里的三次压栈", "The three pushes inside the coinbase field")}</div>
      <div class="kv">
        <span class="k">① 04 ${B.hex(pushes[0].data)}</span><span class="v">${T("4 字节，按小端序读是", "4 bytes; read little-endian:")} 0x${B.hex(B.reverse(pushes[0].data))} = ${T("本区块的 bits", "this block's bits")}</span>
        <span class="k">② 01 ${B.hex(pushes[1].data)}</span><span class="v">${T("1 字节 0x04：早期软件的类 extranonce 计数器", "1 byte 0x04: an extranonce-like counter in early software")}</span>
        <span class="k">③ 45 ${B.hex(pushes[2].data).slice(0, 16)}…</span><span class="v hl">“${esc(B.fromUtf8(pushes[2].data))}”</span>
      </div>
      <div class="kv">
        <span class="k">${T("前序输出", "Previous outpoint")}</span><span class="v">${tx.inputs[0].txid.slice(0, 16)}… : 0x${tx.inputs[0].vout.toString(16)} ${T("（空：不花任何币）", "(null: spends nothing)")}</span>
        <span class="k">${T("输出金额", "Output value")}</span><span class="v">${tx.outputs[0].value.toLocaleString("en-US")} sat = ${B.fmtBTC(tx.outputs[0].value, 0)}</span>
        <span class="k">${T("锁定脚本", "Locking script")}</span><span class="v">&lt;${T("65 字节公钥", "65-byte pubkey")} ${B.hex(pub).slice(0, 12)}…&gt; OP_CHECKSIG (P2PK)</span>
        <span class="k">${T("该公钥对应的地址", "That key's address")}</span><span class="v">${B.p2pkhAddress(pub)}</span>
        <span class="k">txid</span><span class="v">${txid}</span>
        <span class="k">${T("创世区块头里的默克尔根", "Merkle root in the genesis header")}</span><span class="v hl">${GENESIS.header.merkleRoot} ${txid === GENESIS.header.merkleRoot ? "✓" : "✗"}</span>
      </div>
      <div class="demo-meta">${T("只有一笔交易的区块，默克尔根就等于那笔交易的 txid。这 50 BTC 从未被写入可花费输出的数据库，所以永远花不掉。", "A block with a single transaction has a Merkle root equal to that transaction's txid. These 50 BTC were never added to the database of spendable outputs, so they can never be spent.")}</div>`;
  }

  // ---------- tab 2: builder ----------
  const num = (id) => { const v = Number(String($(id).value).replace(/[,_\s]/g, "")); return Number.isFinite(v) && v >= 0 ? Math.floor(v) : NaN; };
  function limits() {
    const h = num("#cb-h"), fees = num("#cb-fees");
    const sub = Number.isNaN(h) ? NaN : B.subsidy(h);
    return { h, fees, sub, max: sub + fees };
  }
  function build() {
    const { h, fees, sub, max } = limits();
    const pay = num("#cb-pay"), xn = num("#cb-xn"), tag = $("#cb-tag").value, alice = $("#cb-alice").checked;
    if ([h, fees, pay, xn].some(Number.isNaN) || h > 0x7fffffff || pay > 21e14 || xn > Number.MAX_SAFE_INTEGER) { $("#cb-bout").innerHTML = `<div class="demo-warn">${T("请输入非负整数。", "Please enter non-negative whole numbers.")}</div>`; return; }
    const hPush = B.pushData(B.scriptNum(h)), xPush = B.pushData(B.u64le(xn)), tPush = B.pushData(B.utf8(tag));
    const scriptSig = B.concat(hPush, xPush, tPush);
    const outputs = [{ value: pay, script: CAROL_SPK }];
    let commitHex = null, wroot = null;
    if (alice) {
      wroot = B.merkleRoot(["00".repeat(32), ALICE_TX.wtxid]);
      const commit = B.hash256(B.concat(B.reverse(B.unhex(wroot)), new Uint8Array(32)));
      commitHex = B.hex(commit);
      outputs.push({ value: 0, script: B.concat(Uint8Array.of(0x6a, 0x24, 0xaa, 0x21, 0xa9, 0xed), commit) });
    }
    const tx = { version: 2, inputs: [{ txid: "00".repeat(32), vout: 0xffffffff, scriptSig, sequence: 0xffffffff, witness: alice ? [new Uint8Array(32)] : [] }], outputs, locktime: 0 };
    const bytes = B.serializeTx(tx, true);
    const { fields } = B.parseTx(bytes);
    const cbTxid = B.txid(tx);
    const mroot = alice ? B.merkleRoot([cbTxid, ALICE_TX.txid]) : cbTxid;
    const lenOk = scriptSig.length >= 2 && scriptSig.length <= 100;
    const amtOk = pay <= max;
    const valid = lenOk && amtOk;
    const diff = max - pay;
    $("#cb-bout").innerHTML = `
      <div class="stat-row">
        <div class="stat"><div class="k">subsidy(${h.toLocaleString("en-US")})</div><div class="v">${+(sub / 1e8).toFixed(8)} BTC</div><div class="s">${Math.floor(h / 210000)} ${T("次减半", "halvings")}</div></div>
        <div class="stat"><div class="k">${T("上限 = 补贴 + 手续费", "Limit = subsidy + fees")}</div><div class="v acc">${max.toLocaleString("en-US")} sat</div><div class="s">${T("手续费占", "fees are")} ${max ? ((100 * fees) / max).toFixed(2) : "0"}%</div></div>
        <div class="stat"><div class="k">${T("你领取的", "You claim")}</div><div class="v ${amtOk ? "pos" : "neg"}">${pay.toLocaleString("en-US")} sat</div><div class="s">${diff > 0 ? T(`少领 ${diff.toLocaleString("en-US")} 聪：永远不会被创造`, `${diff.toLocaleString("en-US")} sat under: never created`) : diff < 0 ? T(`超出 ${(-diff).toLocaleString("en-US")} 聪`, `${(-diff).toLocaleString("en-US")} sat over`) : T("正好等于上限", "exactly the limit")}</div></div>
      </div>
      <div class="demo-row"><span class="pill ${valid ? "ok" : "bad"}">${valid ? T("✓ 区块的币基合法", "✓ coinbase is valid") : T("✗ 整个区块无效", "✗ the whole block is invalid")}</span>
        <span class="demo-meta">${!amtOk ? "bad-cb-amount: " + T("输出超过补贴 + 手续费", "outputs exceed subsidy + fees") : ""}${!lenOk ? " bad-cb-length: " + T(`币基字段 ${scriptSig.length} 字节，必须在 2–100 之间`, `coinbase field is ${scriptSig.length} bytes; must be 2–100`) : ""}${valid ? T(`币基字段 ${scriptSig.length} 字节（2–100 ✓）`, `coinbase field ${scriptSig.length} bytes (2–100 ✓)`) : ""}</span></div>
      <div class="demo-label" style="margin-top:12px">${T("币基字段（scriptSig）拆解", "The coinbase field (scriptSig), decoded")}</div>
      <div class="kv">
        <span class="k">BIP34 ${T("高度", "height")}</span><span class="v hl">${B.hex(hPush)} → ${h.toLocaleString("en-US")}</span>
        <span class="k">extranonce</span><span class="v">${B.hex(xPush)}</span>
        <span class="k">${T("标签", "tag")}</span><span class="v">${B.hex(tPush).slice(0, 40)}${tPush.length > 20 ? "…" : ""} → “${esc(tag)}”</span>
      </div>
      <div class="demo-label">${T(`序列化后的币基交易（${bytes.length} 字节，含见证；悬停查看字段）`, `The serialized coinbase (${bytes.length} bytes incl. witness; hover for fields)`)}</div>
      ${fieldTable(fields, bytes)}
      <div class="kv">
        <span class="k">${T("币基 txid", "Coinbase txid")}</span><span class="v">${cbTxid}</span>
        ${alice ? `<span class="k">${T("见证树的根（wtxid）", "Witness root (wtxids)")}</span><span class="v">${wroot}</span>
        <span class="k">${T("见证承诺", "Witness commitment")}</span><span class="v hl">6a24aa21a9ed${commitHex}</span>` : ""}
        <span class="k">${T("区块头里的默克尔根", "Merkle root for the header")}</span><span class="v hl">${mroot}</span>
      </div>
      <div class="demo-meta">${alice ? T("区块 = 币基 + Alice 的交易（txid b8f86e…a99b）。默克尔根由两个 txid 算出；见证树里币基的 wtxid 按规定记为 32 个 0 字节。", "Block = coinbase + Alice's transaction (txid b8f86e…a99b). The Merkle root is built from the two txids; in the witness tree, the coinbase's wtxid is defined as 32 zero bytes.") : T("区块里只有币基一笔交易，所以默克尔根就是它的 txid；没有见证数据，也就不需要见证承诺。", "The block holds only the coinbase, so the Merkle root is its txid; with no witness data, no witness commitment is needed.")} ${T("付款对象是一个教学用的 P2WPKH 输出（Carol 的矿池，示意）。", "The payout goes to an illustrative P2WPKH output (Carol's pool).")}</div>`;
  }
  ["#cb-h", "#cb-fees", "#cb-tag", "#cb-xn", "#cb-pay"].forEach((s) => $(s).addEventListener("input", () => { build(); mature(); }));
  $("#cb-alice").addEventListener("change", build);
  $("#cb-alice").addEventListener("click", () => setTimeout(build));
  $("#cb-max").addEventListener("click", () => { const { max } = limits(); if (!Number.isNaN(max)) $("#cb-pay").value = String(max); build(); });
  $("#cb-greedy").addEventListener("click", () => { const { max } = limits(); if (!Number.isNaN(max)) $("#cb-pay").value = String(max + 1); build(); });
  $("#cb-roll").addEventListener("click", () => { const x = num("#cb-xn"); $("#cb-xn").value = String((Number.isNaN(x) ? 0 : x) + 1); build(); });

  // ---------- tab 3: maturity ----------
  function mature() {
    const h = Number.isNaN(num("#cb-h")) ? 968645 : num("#cb-h");
    const k = +$("#cb-k").value;
    $("#cb-k-v").textContent = k;
    const tip = h + k, next = tip + 1, age = next - h, ok = age >= 100, left = Math.max(0, 100 - age);
    $("#cb-mout").innerHTML = `
      <div class="demo-bar"><span style="width:${Math.min(100, age)}%;background:${ok ? "var(--green)" : "var(--orange)"}"></span></div>
      <div class="kv">
        <span class="k">${T("币基所在高度", "Coinbase mined at height")}</span><span class="v">${h.toLocaleString("en-US")}</span>
        <span class="k">${T("当前链头", "Current tip")}</span><span class="v">${tip.toLocaleString("en-US")} (${k + 1} ${T("个确认", "confirmations")})</span>
        <span class="k">${T("下一个区块能否花这笔币基？", "Can the next block spend it?")}</span><span class="v ${ok ? "hl" : ""}">${T("下一块高度", "next block height")} ${next.toLocaleString("en-US")} − ${h.toLocaleString("en-US")} = ${age} ${ok ? "≥ 100 ✓" : "< 100 ✗"}</span>
      </div>
      <div class="demo-row"><span class="pill ${ok ? "ok" : "bad"}">${ok ? T("已成熟：可以花了", "Mature: spendable") : T(`未成熟：还差 ${left} 个块（约 ${fmt(left * 10 / 60)} 小时）`, `Immature: ${left} more blocks (about ${fmt(left * 10 / 60)} h)`)}</span></div>
      <div class="demo-meta">${k < 3 ? T("此时发生一两个块深的重组并不罕见。如果这个区块被替换，这笔币基连同它的币会一起消失，所以协议不许任何人这么早就花它。", "A one- or two-block reorg at this depth is not unusual. If this block were replaced, the coinbase and its coins would vanish together, which is why nobody may spend it this early.") : T("自然发生的重组通常只有一两个块深；等满 100 个块，币基所在的区块几乎不可能再被替换。", "Natural reorgs are usually one or two blocks deep; after 100 blocks, the coinbase's block is practically never replaced.")}</div>`;
  }
  $("#cb-k").addEventListener("input", mature);

  onSeg(root, "cb-tab", (v) => { $("#cb-gen").hidden = v !== "gen"; $("#cb-build").hidden = v !== "build"; $("#cb-mature").hidden = v !== "mature"; });
  genesis(); build(); mature();
}
