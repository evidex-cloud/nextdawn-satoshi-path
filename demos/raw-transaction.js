// Main demo · raw-transaction — an interactive hex viewer for real transactions.
// Loads Alice's signed SegWit payment (or block 170's 2009 legacy transaction, or any pasted hex), splits it with
// parseTx(...).fields, colours each field, and links bytes ↔ meaning both ways (hover/click a byte run or a field chip).
// Sizes, weight, vsize, txid and wtxid are recomputed from the bytes.
import * as B from "./_btc.js";
import { ALICE_TX, BLOCK170_TX, ALICE_UTXOS } from "./_cast.js";
import { esc } from "./_viz.js";

const PRESETS = {
  alice: { hex: ALICE_TX.hex, inputs: ALICE_UTXOS.map((u) => u.value) },
  b170: { hex: BLOCK170_TX.hex, inputs: [5000000000] }, // it spends the 50 BTC coinbase of block 9
};

function cls(name) {
  if (name === "marker+flag") return 5;
  if (/count|length/.test(name)) return 4;
  if (/witness/.test(name)) return 3;
  if (/^out/.test(name)) return 2;
  if (/^in/.test(name)) return 1;
  return 0; // version, locktime
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🔬 ${T("交易显微镜", "Transaction microscope")} <small>${T("悬停或点击字节 ↔ 字段", "hover or tap bytes ↔ fields")}</small></div>
    <div class="demo-btns">
      <button class="demo-btn" data-pre="alice">🧾 ${T("Alice 付给 Bob（SegWit，2 进 2 出）", "Alice pays Bob (SegWit, 2 in 2 out)")}</button>
      <button class="demo-btn" data-pre="b170">📜 ${T("区块 170：中本聪 → Hal Finney（2009，传统格式）", "Block 170: Satoshi → Hal Finney (2009, legacy)")}</button>
    </div>
    <textarea class="demo-ta mono" id="rt-in" rows="3" spellcheck="false" aria-label="${T("原始交易十六进制", "raw transaction hex")}"></textarea>
    <div class="demo-btns"><button class="demo-btn" id="rt-go">▶ ${T("解析粘贴的十六进制", "Decode pasted hex")}</button><span class="demo-meta" id="rt-err"></span></div>
    <div class="demo-meta" id="rt-legend"></div>
    <div id="rt-hex"></div>
    <div class="demo-block" id="rt-detail"></div>
    <div class="demo-label">${T("字段清单（点一下定位到字节）", "Field list (tap one to find its bytes)")}</div>
    <div id="rt-list" style="display:flex;flex-wrap:wrap;gap:5px"></div>
    <div class="stat-row" id="rt-stats"></div>
    <div id="rt-bars"></div>
    <div class="kv" id="rt-ids"></div>
    <p class="demo-tip">${T("把鼠标移到 a086010000000000 上：这 8 个字节倒过来读是 0x0186a0 = 100,000 聪，也就是 Bob 收到的相机钱。再切到区块 170 比较：没有 marker/flag，签名塞在 scriptSig 里，所以每个字节都按 4 倍计重。", "Hover over a086010000000000: read those 8 bytes backwards and you get 0x0186a0 = 100,000 sats, Bob's camera money. Then switch to block 170: no marker/flag, the signature sits inside scriptSig, so every byte is weighed ×4.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let cur = null, sel = -1, known = PRESETS.alice.inputs;

  const COLORS = ["var(--orange-ink)", "var(--blue)", "var(--green)", "var(--purple)", "var(--teal)", "var(--red)"];
  const LEG = [[0, T("版本 / 锁定时间", "version / locktime")], [5, "marker + flag"], [4, T("计数与长度（compactSize）", "counts & lengths (compactSize)")], [1, T("输入", "inputs")], [2, T("输出", "outputs")], [3, T("见证", "witness")]];
  $("#rt-legend").innerHTML = LEG.map(([c, l]) => `<span style="color:${COLORS[c]};font-weight:600;margin-right:12px">■ ${l}</span>`).join("");

  const fmtN = (n) => Number(n).toLocaleString("en-US");
  const spaced = (h) => (h.match(/../g) || []).join(" ");
  const cut = (t, n = 80) => esc(t.length > n ? t.slice(0, n) + "…" : t);
  const tErr = (m) => (en ? m : m.replace("invalid hex", "不是合法的十六进制").replace("odd-length hex", "十六进制位数是奇数").replace(/unexpected end of data at byte (\d+)/, "数据在第 $1 字节意外结束").replace("trailing bytes after locktime", "locktime 之后还有多余字节"));

  function label(name) {
    if (en) return name;
    return name.replace("version", "版本").replace("marker+flag", "marker + flag").replace("input count", "输入个数").replace("output count", "输出个数")
      .replace(/^in\[(\d+)\] /, "输入 $1 · ").replace(/^out\[(\d+)\] /, "输出 $1 · ").replace("prev txid", "上一笔交易的 txid").replace("prev vout", "输出序号 vout")
      .replace("scriptSig length", "scriptSig 长度").replace("script length", "脚本长度").replace("witness item count", "见证项个数")
      .replace(/witness\[(\d+)\] length/, "见证项 $1 的长度").replace(/witness\[(\d+)\]/, "见证项 $1").replace("value", "金额").replace("locktime", "锁定时间 nLockTime").replace("sequence", "nSequence");
  }

  function scriptType(s) {
    const h = B.hex(s);
    if (/^0014[0-9a-f]{40}$/.test(h)) return ["P2WPKH", B.segwitAddress(s.slice(2), 0)];
    if (/^0020[0-9a-f]{64}$/.test(h)) return ["P2WSH", B.segwitAddress(s.slice(2), 0)];
    if (/^5120[0-9a-f]{64}$/.test(h)) return ["P2TR", B.segwitAddress(s.slice(2), 1)];
    if (/^76a914[0-9a-f]{40}88ac$/.test(h)) return ["P2PKH", B.base58checkEncode(B.concat(Uint8Array.of(0), s.slice(3, 23)))];
    if (/^a914[0-9a-f]{40}87$/.test(h)) return ["P2SH", B.base58checkEncode(B.concat(Uint8Array.of(5), s.slice(2, 22)))];
    if (/^(41[0-9a-f]{130}|21[0-9a-f]{66})ac$/.test(h)) return ["P2PK", T("没有地址：锁直接写着公钥", "no address: the lock names the public key itself")];
    if (/^6a/.test(h)) return ["OP_RETURN", T("数据输出，不可花费", "data output, unspendable")];
    return [T("其他", "other"), "—"];
  }

  function explain(f, bytes) {
    const n = f.name, h = B.hex(bytes);
    if (n === "version") return T(`4 字节小端整数 ${spaced(h)} → ${f.value}。版本 2 才允许 BIP68 相对时间锁（见“时间锁”一课）；版本 3 是 2024 年起的 TRUC 中继规则。`, `A 4-byte little-endian integer: ${spaced(h)} → ${f.value}. Version 2 enables BIP68 relative timelocks; version 3 is the TRUC relay policy (2024+).`);
    if (n === "marker+flag") return T("00 01：旧格式里这里应该是“输入个数”，而输入个数不可能是 0，于是 00 成了“后面有见证数据”的暗号。计算 txid 时这 2 个字节会被去掉。", "00 01: in the old format this spot holds the input count, which can never be 0, so a 00 here is the signal “witness data follows”. These 2 bytes are stripped when computing the txid.");
    if (/count$|length$/.test(n)) return T(`compactSize 变长整数：${spaced(h)} → ${f.value}。小于 253 的数只占 1 个字节；更大的数前面加 fd / fe / ff 前缀。`, `A compactSize varint: ${spaced(h)} → ${f.value}. Numbers below 253 take a single byte; larger ones get an fd / fe / ff prefix.`);
    if (/prev txid$/.test(n)) return T(`要花的那枚币所在交易的 txid。字节在交易里是倒着存的：原始 ${h.slice(0, 8)}…，浏览器显示为 ${f.value.slice(0, 8)}…${f.value.slice(-8)}。`, `The txid of the transaction that created the coin being spent. Its bytes are stored reversed: raw ${h.slice(0, 8)}…, shown by explorers as ${f.value.slice(0, 8)}…${f.value.slice(-8)}.`);
    if (/prev vout$/.test(n)) return T(`那笔交易的第几个输出（从 0 数）：${spaced(h)} → ${f.value}。txid + vout 合起来叫“outpoint”，唯一指向一枚 UTXO。`, `Which output of that transaction (counting from 0): ${spaced(h)} → ${f.value}. txid + vout together form the “outpoint” that names exactly one UTXO.`);
    if (/scriptSig$/.test(n)) return bytes.length ? T(`解锁脚本：${cut(B.disasm(bytes))}。传统交易把签名放在这里，所以签名也算进 txid。`, `Unlocking script: ${cut(B.disasm(bytes))}. Legacy transactions put the signature here, so the signature is part of the txid.`) : T("空。SegWit 输入把签名移到了见证区。", "Empty. SegWit inputs moved the signature to the witness.");
    if (/sequence$/.test(n)) {
      const v = parseInt(f.value, 16) >>> 0;
      const bits = [];
      if (v === 0xffffffff) bits.push(T("“最终”值：关闭 nLockTime（若所有输入都如此）、不发 RBF 信号", "the “final” value: disables nLockTime (if every input has it) and signals no RBF"));
      else {
        if (v < 0xfffffffe) bits.push(T("小于 0xfffffffe → BIP125 RBF 信号", "below 0xfffffffe → BIP125 RBF signal"));
        bits.push(T("不是 0xffffffff → nLockTime 生效", "not 0xffffffff → nLockTime is enforced"));
        bits.push(v & 0x80000000 ? T("第 31 位为 1 → 没有相对时间锁", "bit 31 set → no relative timelock") : T(`第 31 位为 0 → BIP68 相对锁 ${v & 0xffff} ${v & 0x400000 ? "× 512 秒" : "块"}（交易 version ≥ 2 时生效）`, `bit 31 clear → BIP68 relative lock of ${v & 0xffff} ${v & 0x400000 ? "× 512 s" : "blocks"} (if the tx version is ≥ 2)`));
      }
      return T(`${spaced(h)} → ${f.value}：`, `${spaced(h)} → ${f.value}: `) + bits.join(T("；", "; "));
    }
    if (/value$/.test(n)) { const s = parseInt(f.value, 10); return T(`8 字节小端整数：${spaced(h)}，倒过来读是 0x${s.toString(16)} = ${fmtN(s)} 聪 = ${(s / 1e8).toFixed(8)} BTC。`, `An 8-byte little-endian integer: ${spaced(h)}; read backwards it is 0x${s.toString(16)} = ${fmtN(s)} sats = ${(s / 1e8).toFixed(8)} BTC.`); }
    if (/scriptPubKey$/.test(n)) { const [ty, addr] = scriptType(bytes); return T(`锁定脚本 ${cut(B.disasm(bytes))} → 类型 ${ty}，地址 ${esc(addr)}。`, `Locking script ${cut(B.disasm(bytes))} → type ${ty}, address ${esc(addr)}.`); }
    if (/witness\[\d+\]$/.test(n)) {
      if (bytes[0] === 0x30 && bytes.length >= 9 && bytes.length <= 73) {
        const rl = bytes[3];
        return T(`DER 编码的 ECDSA 签名 + 1 字节 sighash 类型（${spaced(h.slice(-2))} = ${bytes[bytes.length - 1] === 1 ? "SIGHASH_ALL" : "0x" + h.slice(-2)}）。共 ${bytes.length} 字节；r 部分占 ${rl} 字节${rl === 33 ? "（r 的最高位是 1，前面补了一个 00）" : ""}。`, `A DER-encoded ECDSA signature + a 1-byte sighash type (${h.slice(-2)} = ${bytes[bytes.length - 1] === 1 ? "SIGHASH_ALL" : "0x" + h.slice(-2)}). ${bytes.length} bytes in total; r takes ${rl} bytes${rl === 33 ? " (r's top bit was 1, so a 00 byte was prepended)" : ""}.`);
      }
      if (bytes.length === 33 && (bytes[0] === 2 || bytes[0] === 3)) return T(`33 字节压缩公钥。它的 HASH160 就是被花费那枚币的 20 字节程序，对应地址 ${B.p2wpkhAddress(bytes)}。节点先核对这一点，再验证签名。`, `A 33-byte compressed public key. Its HASH160 is the 20-byte program of the coin being spent, i.e. address ${B.p2wpkhAddress(bytes)}. Nodes check that first, then verify the signature.`);
      if (bytes.length === 64 || bytes.length === 65) return T("64/65 字节：很可能是 Taproot 的 Schnorr 签名（BIP340）。", "64/65 bytes: most likely a Taproot Schnorr signature (BIP340).");
      return T(`${bytes.length} 字节的见证数据（可能是脚本、原像或其他数据）。`, `${bytes.length} bytes of witness data (a script, a preimage or something else).`);
    }
    if (n === "locktime") { const v = +f.value; return T(`4 字节小端整数 → ${fmtN(v)}。${v === 0 ? "0 表示没有绝对时间锁，随时可以上链。" : v < 500000000 ? `小于 5 亿 → 区块高度：最早进入第 ${fmtN(v + 1)} 块。` : "≥ 5 亿 → Unix 时间戳。"}`, `A 4-byte little-endian integer → ${fmtN(v)}. ${v === 0 ? "Zero means no absolute timelock: it can be mined any time." : v < 500000000 ? `Below 500 million → a block height: the earliest block is ${fmtN(v + 1)}.` : "≥ 500 million → a Unix timestamp."}`); }
    return f.value;
  }

  function select(i) {
    sel = i;
    root.querySelectorAll(".hx").forEach((el) => el.classList.toggle("on", +el.dataset.i === i));
    root.querySelectorAll("#rt-list button").forEach((el) => { const on = +el.dataset.i === i; el.style.background = on ? "var(--orange-soft)" : "var(--surface)"; el.style.borderColor = on ? "var(--orange-line)" : "var(--line)"; });
    if (!cur || i < 0 || !cur.fields[i]) { $("#rt-detail").innerHTML = ""; return; }
    const f = cur.fields[i], bytes = cur.bytes.slice(f.start, f.end);
    const wit = cur.segwit && (f.name === "marker+flag" || /witness/.test(f.name));
    $("#rt-detail").innerHTML = `<div class="kv" style="margin:0">
      <span class="k">${T("字段", "Field")}</span><span class="v hl">${esc(label(f.name))}</span>
      <span class="k">${T("位置", "Position")}</span><span class="v">${f.end === f.start ? T(`第 ${f.start} 字节之前，长度 0`, `before byte ${f.start}, zero length`) : f.end - f.start === 1 ? T(`第 ${f.start} 字节，共 1 字节`, `byte ${f.start}, 1 byte`) : T(`第 ${f.start}–${f.end - 1} 字节，共 ${f.end - f.start} 字节`, `bytes ${f.start}–${f.end - 1}, ${f.end - f.start} bytes`)} · ${wit ? T("见证区：每字节计 1 WU", "witness area: 1 WU per byte") : T("基础区：每字节计 4 WU", "base area: 4 WU per byte")}</span>
      <span class="k">${T("含义", "Meaning")}</span><span class="v" style="font-family:var(--sans);font-size:13.5px">${explain(f, bytes)}</span></div>`;
  }

  function load(hex, inputs) {
    let parsed;
    try { parsed = B.parseTx(hex); } catch (e) { $("#rt-err").innerHTML = `<span class="pill bad">${T("解析失败", "Parse failed")}</span> ${esc(tErr(e.message))}`; return; }
    $("#rt-err").textContent = "";
    const bytes = B.unhex(hex);
    cur = { ...parsed, bytes, segwit: parsed.tx.segwit };
    known = inputs;
    const F = parsed.fields;
    $("#rt-hex").innerHTML = `<div class="hexview">${F.map((f, i) => (f.end > f.start ? `<span class="hx c${cls(f.name)}" data-i="${i}" title="${esc(label(f.name))}">${B.hex(bytes.slice(f.start, f.end))}</span>` : "")).join("")}</div>`;
    $("#rt-list").innerHTML = F.map((f, i) => `<button type="button" data-i="${i}" style="font-size:12px;padding:3px 8px;border-radius:6px;border:1px solid var(--line);background:var(--surface);color:${COLORS[cls(f.name)]};cursor:pointer">${esc(label(f.name))}${f.end === f.start ? T("（空）", " (empty)") : ""}</button>`).join("");
    root.querySelectorAll(".hx").forEach((el) => { el.addEventListener("mouseenter", () => select(+el.dataset.i)); el.addEventListener("click", () => select(+el.dataset.i)); });
    root.querySelectorAll("#rt-list button").forEach((el) => el.addEventListener("click", () => select(+el.dataset.i)));

    const w = B.txWeight(parsed.tx), wit = w.total - w.base;
    const outSum = parsed.tx.outputs.reduce((a, o) => a + o.value, 0);
    const inSum = inputs ? inputs.reduce((a, b) => a + b, 0) : null;
    const fee = inSum != null ? inSum - outSum : null;
    $("#rt-stats").innerHTML = `
      <div class="stat"><div class="k">${T("格式", "Format")}</div><div class="v">${cur.segwit ? "SegWit" : T("传统", "Legacy")}</div><div class="s">version ${parsed.tx.version} · ${parsed.tx.inputs.length} ${T("进", "in")} ${parsed.tx.outputs.length} ${T("出", "out")}</div></div>
      <div class="stat"><div class="k">${T("基础字节 / 总字节", "Base / total bytes")}</div><div class="v">${w.base} / ${w.total}</div><div class="s">${T("见证", "witness")} ${wit} ${T("字节", "bytes")}</div></div>
      <div class="stat"><div class="k">${T("重量", "Weight")}</div><div class="v acc">${fmtN(w.weight)} WU</div><div class="s">3 × ${w.base} + ${w.total}</div></div>
      <div class="stat"><div class="k">vsize</div><div class="v">${w.vsize} vB</div><div class="s">⌈${fmtN(w.weight)} / 4⌉</div></div>
      <div class="stat"><div class="k">${T("手续费", "Fee")}</div><div class="v">${fee != null ? fmtN(fee) + T(" 聪", " sat") : "?"}</div><div class="s">${fee != null ? (fee ? (fee / w.vsize).toFixed(2) + " sat/vB" : T("2009 年不需要手续费", "no fee needed in 2009")) : T("字节里没有输入金额", "input values aren't in the bytes")}</div></div>`;
    const pb = (w.base * 4) / w.weight * 100;
    $("#rt-bars").innerHTML = `<div class="bar2"><span class="lab">${T("重量构成", "Weight split")}</span><span class="track" style="display:flex"><span class="fill" style="width:${pb.toFixed(1)}%;background:var(--blue);border-radius:6px 0 0 6px"></span><span class="fill" style="width:${(100 - pb).toFixed(1)}%;background:var(--purple);border-radius:0 6px 6px 0"></span></span><span class="val">${pb.toFixed(0)}% / ${(100 - pb).toFixed(0)}%</span></div>
      <div class="demo-meta">${T(`蓝：基础区 ${w.base} 字节 × 4 = ${fmtN(w.base * 4)} WU；紫：见证区 ${wit} 字节 × 1 = ${wit} WU。`, `Blue: base ${w.base} bytes × 4 = ${fmtN(w.base * 4)} WU; purple: witness ${wit} bytes × 1 = ${wit} WU.`)}</div>`;
    const id = B.txid(parsed.tx), wid = B.wtxid(parsed.tx);
    $("#rt-ids").innerHTML = `<span class="k">txid</span><span class="v hl">${id}</span>
      <span class="k">wtxid</span><span class="v">${cur.segwit ? wid : T("= txid（没有见证）", "= txid (no witness)")}</span>
      <span class="k">${T("怎么算", "How")}</span><span class="v">${T("txid = 倒序( SHA256d( 去掉 marker/flag 和见证后的字节 ) )", "txid = reverse( SHA256d( bytes without marker/flag and witness ) )")}</span>`;
    select(F.findIndex((f) => /out\[0\] value/.test(f.name)));
  }

  root.querySelectorAll("[data-pre]").forEach((b) => b.addEventListener("click", () => { const p = PRESETS[b.dataset.pre]; $("#rt-in").value = p.hex; load(p.hex, p.inputs); }));
  $("#rt-go").addEventListener("click", () => {
    const h = $("#rt-in").value.replace(/\s+/g, "").toLowerCase();
    const p = Object.values(PRESETS).find((x) => x.hex === h);
    load(h, p ? p.inputs : null);
  });
  $("#rt-in").value = PRESETS.alice.hex;
  load(PRESETS.alice.hex, PRESETS.alice.inputs);
}
