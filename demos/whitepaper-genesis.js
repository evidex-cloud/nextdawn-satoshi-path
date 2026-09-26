// Inline demo · whitepaper-genesis — read the Times headline straight out of the genesis block's real bytes.
// Steps: raw coinbase hex → fields (parseTx) → scriptSig pushes (parseScript) → ASCII → hashes that tie it all together.
import { GENESIS } from "./_cast.js";
import { parseTx, parseScript, unhex, hex, fromUtf8, txid, headerHash, bitsToTarget } from "./_btc.js";
import { hexView, esc } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);

  const bytes = unhex(GENESIS.coinbaseHex);
  const parsed = parseTx(bytes);
  const fields = parsed.fields.map((f) => ({ ...f, hex: hex(bytes.slice(f.start, f.end)) }));
  const ssig = parseScript(parsed.tx.inputs[0].scriptSig);
  const text = fromUtf8(ssig[2].data);
  const id = txid(parsed.tx);
  const hh = headerHash(GENESIS.header);

  const MEAN = {
    "version": T("交易版本号 1（小端序 4 字节）", "transaction version 1 (4 bytes, little-endian)"),
    "input count": T("1 个输入", "1 input"),
    "in[0] prev txid": T("全是 0：币基交易没有“上一笔交易”，新币凭空产生", "all zeros: a coinbase has no previous transaction; the coins are new"),
    "in[0] prev vout": T("0xffffffff：同样表示“没有来源”", "0xffffffff: again meaning “no source”"),
    "in[0] scriptSig length": T("接下来的 scriptSig 有 77 字节", "the scriptSig that follows is 77 bytes"),
    "in[0] scriptSig": T("币基的“签名脚本”可以放任意数据：头条就藏在这里", "a coinbase's scriptSig can hold arbitrary data: the headline hides here"),
    "in[0] sequence": T("0xffffffff", "0xffffffff"),
    "output count": T("1 个输出", "1 output"),
    "out[0] value": T("00f2052a01000000 小端序 = 5,000,000,000 聪 = 50 BTC", "00f2052a01000000 little-endian = 5,000,000,000 sats = 50 BTC"),
    "out[0] script length": T("锁定脚本 67 字节", "locking script is 67 bytes"),
    "out[0] scriptPubKey": T("P2PK：65 字节未压缩公钥 + OP_CHECKSIG。这 50 BTC 因代码的一个特点从未进入可花费的集合", "P2PK: a 65-byte uncompressed public key + OP_CHECKSIG. These 50 BTC never entered the spendable set, due to a quirk of the code"),
    "locktime": T("0：没有时间锁", "0: no timelock"),
  };

  const STEPS = [T("原始字节", "Raw bytes"), T("拆成字段", "Split into fields"), T("拆开 scriptSig", "Open the scriptSig"), T("按 ASCII 读出", "Read as ASCII"), T("用哈希核对", "Check with hashes")];

  root.innerHTML = `<div class="demo">
    <div class="demo-head">📰 ${T("从创世区块的字节里读出报纸头条", "Read the newspaper headline from the genesis block's bytes")}</div>
    <div class="coins" id="wg-steps"></div>
    <div id="wg-body"></div>
    <div class="demo-btns"><button class="demo-btn" id="wg-next">${T("下一步", "Next step")} →</button><button class="demo-btn" id="wg-reset">↺ ${T("重来", "Start over")}</button></div>
    <p class="demo-tip">${T("走完五步：头条就是 scriptSig 里第三段数据的 69 个字节，按 ASCII 编码直接读出来；最后一步用这些字节重新算出交易 ID，它正好等于创世区块头里的默克尔根。", "Walk all five steps: the headline is the 69 bytes of the scriptSig's third push, read directly as ASCII. The last step recomputes the transaction ID from these bytes, and it equals the Merkle root in the genesis header.")}</p>
  </div>`;

  const $ = (s) => root.querySelector(s);
  let k = 0, pick = 5;

  function paint() {
    $("#wg-steps").innerHTML = STEPS.map((s, i) => `<button class="coin${i === k ? " sel" : ""}" data-k="${i}">${i + 1} · ${s}</button>`).join("");
    let h = "";
    if (k === 0) {
      h = `<div class="demo-meta">${T(`创世区块唯一的一笔交易（币基交易），共 ${bytes.length} 字节：`, `The genesis block's only transaction (its coinbase), ${bytes.length} bytes:`)}</div><div class="demo-out demo-out-sm">${GENESIS.coinbaseHex}</div>`;
    } else if (k === 1) {
      h = `<div class="demo-meta">${T("同样的字节，按交易格式切开。点任意一段看它是什么：", "The same bytes, cut along the transaction format. Click any segment to see what it is:")}</div>${hexView(fields.map((f, i) => ({ hex: f.hex, name: f.name, cls: i % 6 })))}
        <div class="kv" id="wg-f"></div>`;
    } else if (k === 2) {
      h = `<div class="demo-meta">${T("scriptSig 里是三段“推入数据”：", "The scriptSig consists of three data pushes:")}</div>
        <div class="kv">
          <span class="k">${T("第 1 段（4 字节）", "Push 1 (4 bytes)")}</span><span class="v">${hex(ssig[0].data)} → ${T("小端序读作", "read little-endian as")} 0x${hex(ssig[0].data.slice().reverse())}${T("，和区块头的 bits 字段一样", ", the same as the header's bits field")}</span>
          <span class="k">${T("第 2 段（1 字节）", "Push 2 (1 byte)")}</span><span class="v">${hex(ssig[1].data)}</span>
          <span class="k">${T(`第 3 段（${ssig[2].data.length} 字节）`, `Push 3 (${ssig[2].data.length} bytes)`)}</span><span class="v hl">${hex(ssig[2].data)}</span>
        </div>`;
    } else if (k === 3) {
      const chars = Array.from(ssig[2].data).slice(0, 12).map((b) => `<span class="tag">${b.toString(16)} → ${esc(String.fromCharCode(b)).replace(" ", "␣")}</span>`).join(" ");
      h = `<div class="demo-meta">${T("每个字节对应一个 ASCII 字符（前 12 个）：", "Each byte is one ASCII character (first 12 shown):")}</div><div style="margin:6px 0">${chars} …</div>
        <div class="detail" style="font-size:17px"><b>${esc(text)}</b></div>
        <div class="demo-meta">${T("《泰晤士报》2009 年 1 月 3 日头版标题。这个区块不可能在这一天之前被挖出。", "The front-page headline of The Times on 3 January 2009. This block can't have been mined before that day.")}</div>`;
    } else {
      h = `<div class="kv">
          <span class="k">${T("用这些字节算出的交易 ID", "Transaction ID computed from these bytes")}</span><span class="v">${id}</span>
          <span class="k">${T("区块头里的默克尔根", "Merkle root in the block header")}</span><span class="v">${GENESIS.header.merkleRoot} ${id === GENESIS.header.merkleRoot ? `<span class="tag ok">${T("一致", "match")}</span>` : `<span class="tag bad">≠</span>`}</span>
          <span class="k">${T("区块头的时间戳", "Header timestamp")}</span><span class="v">${GENESIS.header.time} → ${new Date(GENESIS.header.time * 1000).toISOString().replace(".000Z", " UTC").replace("T", " ")}</span>
          <span class="k">${T("区块头哈希（SHA256d）", "Header hash (SHA256d)")}</span><span class="v hl">${hh} ${hh === GENESIS.hash ? `<span class="tag ok">${T("与已知值一致", "matches the known value")}</span>` : ""}</span>
          <span class="k">${T("目标值前导零", "Target's leading zeros")}</span><span class="v">${bitsToTarget(GENESIS.header.bits).toString(16).padStart(64, "0").match(/^0*/)[0].length} ${T("个十六进制 0（难度 1）", "hex zeros (difficulty 1)")}</span>
        </div>
        <div class="demo-meta">${T("只有一笔交易时，默克尔根就是它的交易 ID。改动头条里的任何一个字母，交易 ID、默克尔根和区块哈希都会全部改变。", "With a single transaction, the Merkle root is simply its transaction ID. Change any letter of the headline and the transaction ID, the Merkle root and the block hash all change.")}</div>`;
    }
    $("#wg-body").innerHTML = h;
    $("#wg-next").disabled = k === STEPS.length - 1;
    if (k === 1) showField();
  }
  function showField() {
    const f = fields[pick];
    root.querySelectorAll(".hexview .hx").forEach((el) => el.classList.toggle("on", +el.dataset.i === pick));
    const box = $("#wg-f");
    if (box) box.innerHTML = `<span class="k">${T("字段", "Field")}</span><span class="v hl">${esc(f.name)}</span><span class="k">${T("字节", "Bytes")}</span><span class="v">${f.start}–${f.end - 1}</span><span class="k">${T("含义", "Meaning")}</span><span class="v" style="font-family:inherit">${esc(MEAN[f.name] || f.value)}</span>`;
  }

  $("#wg-steps").addEventListener("click", (e) => { const b = e.target.closest("button[data-k]"); if (b) { k = +b.dataset.k; paint(); } });
  $("#wg-body").addEventListener("click", (e) => { const s = e.target.closest(".hx"); if (s) { pick = +s.dataset.i; showField(); } });
  $("#wg-next").addEventListener("click", () => { if (k < STEPS.length - 1) { k++; paint(); } });
  $("#wg-reset").addEventListener("click", () => { k = 0; paint(); });
  paint();
}
