// Inline demo · address-types-anatomy — "one key, four locks".
// Alice's real public key (the one in the witness of Alice's transaction) is turned into a P2PKH, P2SH-P2WPKH, P2WPKH and
// P2TR address step by step with _btc.js, showing every intermediate value; then compares what each costs to spend.
import * as B from "./_btc.js";
import { seg, onSeg, slider, esc } from "./_viz.js";

const PK = "02945066885dffd573b10f4f272f66b5172acb5c443a0cddc7357213375415665e";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const pk = B.unhex(PK);
  const h160 = B.hash160(pk), s256 = B.sha256(pk);

  function steps(type) {
    if (type === "p2pkh") {
      const payload = B.concat(Uint8Array.of(0x00), h160), chk = B.hash256(payload).slice(0, 4);
      return [
        [T("公钥（33 字节，压缩格式）", "Public key (33 bytes, compressed)"), PK],
        ["SHA-256", B.hex(s256)],
        [T("RIPEMD-160 → HASH160 指纹（20 字节）", "RIPEMD-160 → HASH160 fingerprint (20 bytes)"), B.hex(h160)],
        [T("前面加版本字节 0x00（主网 P2PKH）", "Prepend version byte 0x00 (mainnet P2PKH)"), B.hex(payload)],
        [T("校验和 = SHA256d(上一行) 的前 4 字节", "Checksum = first 4 bytes of SHA256d(line above)"), B.hex(chk)],
        [T("Base58 编码 25 字节 → 地址", "Base58-encode the 25 bytes → address"), B.p2pkhAddress(pk)],
        [T("它代表的锁定脚本（25 字节）", "The locking script it stands for (25 bytes)"), B.disasm(B.p2pkhScript(h160))],
      ];
    }
    if (type === "p2sh") {
      const redeem = B.p2wpkhScript(h160), rh = B.hash160(redeem);
      const payload = B.concat(Uint8Array.of(0x05), rh), chk = B.hash256(payload).slice(0, 4);
      return [
        [T("HASH160(公钥)", "HASH160(pubkey)"), B.hex(h160)],
        [T("赎回脚本 = OP_0 <20 字节哈希>（22 字节）", "Redeem script = OP_0 <20-byte hash> (22 bytes)"), B.hex(redeem)],
        [T("HASH160(赎回脚本)", "HASH160(redeem script)"), B.hex(rh)],
        [T("前面加版本字节 0x05（主网 P2SH）", "Prepend version byte 0x05 (mainnet P2SH)"), B.hex(payload)],
        [T("校验和（SHA256d 前 4 字节）", "Checksum (first 4 bytes of SHA256d)"), B.hex(chk)],
        [T("Base58 → 地址（3 开头）", "Base58 → address (starts with 3)"), B.p2shP2wpkhAddress(pk)],
        [T("它代表的锁定脚本（23 字节）", "The locking script it stands for (23 bytes)"), B.disasm(B.p2shScript(rh))],
      ];
    }
    if (type === "p2wpkh") {
      const five = B.convertBits(h160, 8, 5);
      const addr = B.p2wpkhAddress(pk);
      return [
        [T("HASH160(公钥) = 见证程序（20 字节）", "HASH160(pubkey) = witness program (20 bytes)"), B.hex(h160)],
        [T("按 5 比特一组切开（160 ÷ 5 = 32 组）", "Cut into 5-bit groups (160 ÷ 5 = 32 groups)"), five.join(" ")],
        [T("前面加见证版本 0；每组查表成一个字符", "Prepend witness version 0; map each group to a character"), "q" + five.map((v) => "qpzry9x8gf2tvdw0s3jn54khce6mua7l"[v]).join("")],
        [T("用 “bc” + 数据算 Bech32 校验和（6 字符）", "Bech32 checksum over “bc” + data (6 characters)"), addr.slice(-6)],
        [T("拼起来 → 地址（42 字符）", "Join → address (42 characters)"), addr],
        [T("它代表的锁定脚本（22 字节）", "The locking script it stands for (22 bytes)"), B.disasm(B.p2wpkhScript(h160))],
      ];
    }
    const xo = pk.slice(1), tw = B.taprootTweak(xo), addr = B.p2trAddress(tw.output32);
    return [
      [T("x-only 内部公钥 P（32 字节，丢掉 02/03 前缀）", "x-only internal key P (32 bytes, drop the 02/03 prefix)"), B.hex(xo)],
      [T("调整值 t = H_TapTweak(P)（没有脚本树时）", "Tweak t = H_TapTweak(P) (no script tree)"), tw.t.toString(16).padStart(64, "0")],
      [T("输出公钥 Q = P + t·G，取 x 坐标", "Output key Q = P + t·G, take its x"), B.hex(tw.output32)],
      [T("见证版本 1 + Q → Bech32m 编码", "Witness version 1 + Q → Bech32m"), addr],
      [T("它代表的锁定脚本（34 字节）", "The locking script it stands for (34 bytes)"), B.disasm(B.p2trScript(tw.output32))],
    ];
  }
  const COST = { p2pkh: ["P2PKH", 148, 34, T("公钥 + 签名放在 scriptSig，全价计费", "key + signature in scriptSig, full price")], p2sh: ["P2SH-P2WPKH", 91, 32, T("赎回脚本全价，签名在见证区打折", "redeem script at full price, signature discounted in the witness")], p2wpkh: ["P2WPKH", 68, 31, T("签名和公钥都在见证区，按 ¼ 计", "signature and key both in the witness, counted at ¼")], p2tr: ["P2TR", 57.5, 43, T("只有一个 64 字节 Schnorr 签名", "just one 64-byte Schnorr signature")] };

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🔑 ${T("同一把钥匙，四把锁", "One key, four locks")} <small>${T("Alice 真实交易里的公钥", "the public key from Alice's real transaction")}</small></div>
    <div class="demo-block">${seg("aty", [["p2pkh", "P2PKH · 1…"], ["p2sh", "P2SH-P2WPKH · 3…"], ["p2wpkh", "P2WPKH · bc1q…"], ["p2tr", "P2TR · bc1p…"]], "p2wpkh")}</div>
    <div class="stepper" id="at-steps"></div>
    <div class="demo-block">${slider("at-rate", T("费率（聪/vB）", "Fee rate (sat/vB)"), 1, 100, 1, 5)}</div>
    <div id="at-bars"></div>
    <p class="demo-tip">${T("四个地址长得毫无关系，却都来自同一个公钥；区别在于锁的样式，以及花的时候要往链上写多少字节。把费率拉到 50，看 1… 地址比 bc1p… 每个输入多付多少。", "The four addresses look unrelated, yet all come from the same public key; what differs is the style of lock and how many bytes spending it puts on chain. Drag the fee rate to 50 and see how much more a 1… input pays than a bc1p… one.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let cur = "p2wpkh";

  function draw() {
    $("#at-steps").innerHTML = steps(cur).map(([t, v], i) => `<div class="step done"><div class="sn">${i + 1}</div><div style="min-width:0"><div class="st">${esc(t)}</div><div class="sd" style="font-family:var(--mono);word-break:break-all">${esc(v)}</div></div></div>`).join("");
    const r = +$("#at-rate").value;
    $("#at-rate-v").textContent = r;
    const max = 148 * r;
    $("#at-bars").innerHTML = `<div class="demo-label">${T("花掉一枚这种币（一个输入）要付的手续费", "Fee to spend one such coin (one input)")}</div>` +
      Object.entries(COST).map(([k, [name, vin, , why]]) => `<div class="bar2"><span class="lab" style="${k === cur ? "color:var(--orange-ink);font-weight:700" : ""}">${name}</span><span class="track"><span class="fill" style="display:block;width:${((vin * r) / max) * 100}%;background:var(${k === cur ? "--orange" : "--blue"})"></span></span><span class="val">${Math.round(vin * r).toLocaleString("en-US")}</span></div><div class="demo-meta" style="margin:-4px 0 6px 98px">${vin} vB · ${esc(why)}</div>`).join("");
  }
  onSeg(root, "aty", (v) => { cur = v; draw(); });
  $("#at-rate").addEventListener("input", draw);
  draw();
}
