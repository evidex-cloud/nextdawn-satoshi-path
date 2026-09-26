// Inline demo · data-on-chain-envelope — build a real inscription tapscript and its commit address.
// Script = <32-byte x-only key> OP_CHECKSIG OP_FALSE OP_IF "ord" 01 <content type> OP_0 <body, ≤ 520-byte pushes> OP_ENDIF.
// The OP_FALSE OP_IF … OP_ENDIF block never executes, so the data is inert. The script becomes a single Taproot leaf;
// taprootTweak gives the commit output (bc1p…), and the reveal spends it by putting the script + control block in the witness.
// The internal key is a public teaching key (sha256 of a fixed string): never send coins to the address.
import * as B from "./_btc.js";
import { seg, onSeg, hexView } from "./_viz.js";

const KEY = B.mod(B.bytesToBig(B.sha256(B.utf8("satoshi path · inscription demo key"))), B.CURVE.n);

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const TYPES = { text: "text/plain;charset=utf-8", json: "application/json" };
  root.innerHTML = `<div class="demo">
    <div class="demo-head">✉️ ${T("亲手封一个铭文信封", "Seal an inscription envelope yourself")} <small>${T("真实的 tapscript 字节与提交地址", "real tapscript bytes and commit address")}</small></div>
    ${seg("ie-ex", [["text", T("一段文字", "Some text")], ["json", T("BRC-20 风格的 JSON", "BRC-20-style JSON")]], "text")}
    <textarea class="demo-ta mono" id="ie-body" rows="2" spellcheck="false" style="margin-top:8px" aria-label="${T("铭文内容", "inscription content")}">Hello, Bob! Thanks for the camera.</textarea>
    <div class="demo-label">${T("揭示交易见证里的脚本（悬停看字段）", "The script inside the reveal witness (hover for fields)")}</div>
    <div id="ie-hex"></div>
    <div class="kv" id="ie-kv"></div>
    <p class="demo-tip">${T("改一个字母，提交地址整个都变了：地址承诺的是整段脚本的哈希。橙色之外的字节都是“信封”开销；OP_FALSE OP_IF 让这段数据永远不会被执行，节点只是把它当作见证字节存下来，每字节计 1 WU。", "Change one letter and the whole commit address changes: the address commits to a hash of the entire script. Everything except the body is envelope overhead; OP_FALSE OP_IF means the data is never executed, so nodes just store it as witness bytes at 1 WU each.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let type = "text";
  const internal = B.xonly(B.pointMul(KEY));

  function run() {
    const body = B.utf8($("#ie-body").value);
    const ct = B.utf8(TYPES[type]);
    const fields = [
      { hex: B.hex(B.pushData(internal)), name: T("32 字节 x-only 公钥", "32-byte x-only public key"), cls: 1 },
      { hex: "ac", name: "OP_CHECKSIG", cls: 1 },
      { hex: "0063", name: "OP_FALSE OP_IF", cls: 4 },
      { hex: B.hex(B.pushData(B.utf8("ord"))), name: T("协议标识 \"ord\"", "protocol id \"ord\""), cls: 4 },
      { hex: B.hex(B.pushData(Uint8Array.of(1))), name: T("标签 1 = 内容类型", "tag 1 = content type"), cls: 5 },
      { hex: B.hex(B.pushData(ct)), name: T("内容类型 ", "content type ") + TYPES[type], cls: 5 },
      { hex: "00", name: T("OP_0：正文开始", "OP_0: body starts"), cls: 4 },
    ];
    const chunks = [];
    for (let i = 0; i < body.length; i += 520) chunks.push(body.slice(i, i + 520));
    chunks.forEach((c, i) => {
      const h = B.hex(B.pushData(c));
      fields.push({ hex: h.length > 200 ? h.slice(0, 96) + "…" + h.slice(-24) : h, name: T(`正文第 ${i + 1} 段（${c.length} 字节）`, `body chunk ${i + 1} (${c.length} bytes)`), cls: 0 });
    });
    fields.push({ hex: "68", name: "OP_ENDIF", cls: 4 });
    const script = B.concat(B.pushData(internal), Uint8Array.of(0xac, 0x00, 0x63), B.pushData(B.utf8("ord")), B.pushData(Uint8Array.of(1)), B.pushData(ct), Uint8Array.of(0x00), ...chunks.map((c) => B.pushData(c)), Uint8Array.of(0x68));
    const leaf = B.tapLeafHash(script);
    const tw = B.taprootTweak(internal, leaf);
    const control = B.concat(Uint8Array.of(0xc0 | tw.parity), internal);
    const witBytes = 1 + (1 + 64) + B.varint(script.length).length + script.length + (1 + control.length);
    $("#ie-hex").innerHTML = hexView(fields);
    $("#ie-kv").innerHTML = `
      <span class="k">${T("正文 / 脚本大小", "body / script size")}</span><span class="v">${body.length} B / ${script.length} B</span>
      <span class="k">${T("反汇编（前 6 项）", "disassembly (first 6 items)")}</span><span class="v">${B.disasm(script).split(" ").slice(0, 6).join(" ")} …</span>
      <span class="k">${T("叶子哈希 TapLeaf", "TapLeaf hash")}</span><span class="v">${B.short(B.hex(leaf), 12)}</span>
      <span class="k">${T("提交输出地址（先付到这里）", "commit output address (fund this first)")}</span><span class="v hl">${B.p2trAddress(tw.output32)}</span>
      <span class="k">${T("揭示时的见证", "reveal witness")}</span><span class="v">[${T("签名", "signature")} 64 B, ${T("脚本", "script")} ${script.length} B, ${T("控制块", "control block")} ${control.length} B]</span>
      <span class="k">${T("这些见证字节的重量", "weight of those witness bytes")}</span><span class="v">${witBytes.toLocaleString("en-US")} WU ≈ ${(witBytes / 4).toFixed(1)} vB ${T(`（同样字节放在非见证区要 ${witBytes.toLocaleString("en-US")} vB）`, `(the same bytes outside the witness: ${witBytes.toLocaleString("en-US")} vB)`)}</span>
      <span class="k">${T("单次推送上限", "per-push limit")}</span><span class="v">${T(`520 字节 → 正文被切成 ${chunks.length} 段`, `520 bytes → body split into ${chunks.length} push(es)`)}</span>`;
  }
  onSeg(root, "ie-ex", (v) => {
    type = v;
    $("#ie-body").value = v === "json" ? '{"p":"brc-20","op":"mint","tick":"ordi","amt":"1000"}' : "Hello, Bob! Thanks for the camera.";
    run();
  });
  $("#ie-body").addEventListener("input", run);
  run();
}
