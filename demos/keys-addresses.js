// Main demo · keys-addresses — a real private key → public key → address pipeline (secp256k1 + HASH160 + bech32).
// Sources: device randomness, dice rolls (with an entropy meter), Alice's teaching key (derived from the public mnemonic),
// the famous key k = 1, or a pasted hex number. "Flip one bit" shows that a tiny change in the key changes everything downstream.
import * as B from "./_btc.js";
import { seg, onSeg, esc } from "./_viz.js";
import { ALICE } from "./_cast.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const N = B.CURVE.n;

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🔑 ${T("私钥 → 公钥 → 地址", "Private key → public key → address")} <small>${T("真实的 secp256k1、HASH160 与 bech32 计算", "real secp256k1, HASH160 and bech32")}</small></div>
    <div class="demo-block">
      <div class="demo-label">${T("私钥从哪里来？", "Where does the private key come from?")}</div>
      ${seg("src", [["rand", T("🎲 设备随机数", "🎲 Device randomness")], ["dice", T("🎯 掷骰子", "🎯 Dice rolls")], ["alice", T("👩 Alice 的教学钥匙", "👩 Alice's teaching key")], ["one", T("1️⃣ 私钥 = 1", "1️⃣ Key = 1")], ["hex", T("✍️ 自己输入", "✍️ Type your own")]], "rand")}
    </div>
    <div class="demo-block" id="ka-panel"></div>
    <div id="ka-warn"></div>
    <div class="kv" id="ka-kv"></div>
    <div class="demo-btns">
      <button class="demo-btn" id="ka-flip">🔀 ${T("把私钥翻转 1 个比特", "Flip one bit of the private key")}</button>
      <span class="demo-meta" id="ka-time"></span>
    </div>
    <div id="ka-diff"></div>
    <p class="demo-tip">${T("先点几次“设备随机数”，看每次都得到完全不同的地址；再切到“掷骰子”，输入不到 50 个数字时注意熵的警告；最后点“翻转 1 个比特”：私钥只改了 1 个比特，公钥和地址却几乎每个字符都变了，这就是为什么没法“慢慢逼近”别人的私钥。", "Click “Device randomness” a few times and watch every address come out completely different; switch to “Dice rolls” and note the entropy warning below 50 rolls; then “Flip one bit”: the key changes in a single bit, yet almost every character of the public key and address changes — which is why nobody can “home in” on someone else's key.")}</p>
  </div>`;

  const $ = (s) => root.querySelector(s);
  let src = "rand", cur = null, prev = null;

  const dec = (k) => k.toString(10);
  function derive(k) {
    const t0 = performance.now();
    const P = B.pointMul(k);
    const ms = performance.now() - t0;
    const pub = B.pubkeyBytes(P), unc = B.pubkeyBytes(P, false), h = B.hash160(pub);
    return { k, hexk: k.toString(16).padStart(64, "0"), pub: B.hex(pub), unc: B.hex(unc), h160: B.hex(h), addr: B.p2wpkhAddress(pub), wif: B.wif(k), ms };
  }
  function diffHTML(a, b) {
    if (!a || a.length !== b.length) return esc(b);
    let out = "", same = 0;
    for (let i = 0; i < b.length; i++) {
      if (a[i] === b[i]) { out += esc(b[i]); same++; } else out += `<b style="color:var(--orange-ink)">${esc(b[i])}</b>`;
    }
    return out;
  }
  const changed = (a, b) => { let c = 0; for (let i = 0; i < b.length; i++) if (a[i] !== b[i]) c++; return c; };

  function show(k, note = "") {
    if (!B.isValidPrivkey(k)) {
      $("#ka-kv").innerHTML = "";
      $("#ka-diff").innerHTML = "";
      $("#ka-warn").innerHTML = `<div class="demo-warn">${T("这不是合法私钥：必须满足 1 ≤ k ≤ n − 1（n ≈ 1.158 × 10⁷⁷）。", "Not a valid private key: it must satisfy 1 ≤ k ≤ n − 1 (n ≈ 1.158 × 10⁷⁷).")}</div>`;
      return;
    }
    prev = null;
    cur = derive(k);
    render(note);
  }
  function render(note) {
    const c = cur, p = prev;
    const pre = c.pub.slice(0, 2);
    $("#ka-kv").innerHTML = `
      <span class="k">${T("私钥（十六进制）", "Private key (hex)")}</span><span class="v">${diffHTML(p && p.hexk, c.hexk)}</span>
      <span class="k">${T("私钥（十进制位数）", "Private key (decimal digits)")}</span><span class="v">${dec(c.k).length} ${T("位", "digits")}</span>
      <span class="k">WIF</span><span class="v">${esc(c.wif)}</span>
      <span class="k">${T("压缩公钥 K = k·G", "Compressed public key K = k·G")}</span><span class="v"><b style="color:var(--blue)">${pre}</b>${diffHTML(p && p.pub.slice(2), c.pub.slice(2))}</span>
      <span class="k">${T("未压缩公钥", "Uncompressed public key")}</span><span class="v">04${esc(c.unc.slice(2, 18))}… ${T("（65 字节）", "(65 bytes)")}</span>
      <span class="k">HASH160(K)</span><span class="v">${diffHTML(p && p.h160, c.h160)}</span>
      <span class="k">${T("P2WPKH 地址", "P2WPKH address")}</span><span class="v hl">${diffHTML(p && p.addr, c.addr)}</span>`;
    $("#ka-time").textContent = T(`k·G 用时 ${c.ms.toFixed(1)} 毫秒`, `k·G took ${c.ms.toFixed(1)} ms`);
    let w = note;
    if (c.k === 1n) w += `<div class="demo-warn">${T("私钥 = 1 是全世界都知道的钥匙。它的地址就是 BIP173 标准里的示例地址，任何转进去的币都会被机器人立刻抢走。", "Key = 1 is known to the whole world. Its address is the example in the BIP173 standard, and anything sent there is swept by bots at once.")}</div>`;
    $("#ka-warn").innerHTML = w;
    if (p) {
      const a = changed(p.pub.slice(2), c.pub.slice(2)), b = changed(p.addr, c.addr);
      $("#ka-diff").innerHTML = `<div class="stat-row">
        <div class="stat"><div class="k">${T("私钥变化", "Private key change")}</div><div class="v">${T("1 个比特", "1 bit")}</div><div class="s">${T("第", "bit #")}${cur.bit}${T(" 位", "")}</div></div>
        <div class="stat"><div class="k">${T("公钥 x 坐标变了", "Public key x changed")}</div><div class="v acc">${a} / 64</div><div class="s">${T("个十六进制字符", "hex characters")}</div></div>
        <div class="stat"><div class="k">${T("地址变了", "Address changed")}</div><div class="v acc">${b} / 42</div><div class="s">${T("个字符（橙色）", "characters (orange)")}</div></div>
      </div>`;
    } else $("#ka-diff").innerHTML = "";
  }

  function panel() {
    const P = $("#ka-panel");
    if (src === "rand") {
      P.innerHTML = `<button class="demo-btn" id="ka-new">🎲 ${T("生成一把新私钥", "Generate a new private key")}</button>`;
      P.querySelector("#ka-new").addEventListener("click", () => show(B.randomPrivkey()));
      show(B.randomPrivkey());
    } else if (src === "dice") {
      P.innerHTML = `<label class="demo-label" for="ka-dice">${T("输入掷骰结果（只认 1–6，其他字符忽略）", "Enter your rolls (only 1–6 count; other characters are ignored)")}</label>
        <input class="demo-inp mono" id="ka-dice" value="3615242661534123">
        <div class="demo-bar"><span id="ka-ent"></span></div>
        <div class="demo-meta" id="ka-entm"></div>`;
      const go = () => {
        const rolls = (P.querySelector("#ka-dice").value.match(/[1-6]/g) || []).join("");
        const bits = rolls.length * Math.log2(6);
        P.querySelector("#ka-ent").style.width = Math.min(100, (bits / 256) * 100) + "%";
        const lvl = bits < 128 ? T("⚠️ 太少：低于 128 比特，容易被猜中", "⚠️ Too few: below 128 bits, guessable") : bits < 256 ? T("可用：超过 128 比特的安全强度", "Usable: above the 128-bit security level") : T("满格：已填满 256 位", "Full: all 256 bits covered");
        P.querySelector("#ka-entm").textContent = T(`${rolls.length} 次 × 2.585 ≈ ${bits.toFixed(1)} 比特。${lvl}。私钥 = SHA-256(掷骰字符串) mod n。`, `${rolls.length} rolls × 2.585 ≈ ${bits.toFixed(1)} bits. ${lvl}. Private key = SHA-256(roll string) mod n.`);
        if (!rolls.length) { show(0n); return; }
        const k = B.mod(B.bytesToBig(B.sha256(B.utf8(rolls))), N);
        show(k, bits < 128 ? `<div class="demo-warn">${T("这把私钥看起来和别的一样乱，但只有约 " + bits.toFixed(0) + " 比特的随机性。攻击者只需要试 2^" + bits.toFixed(0) + " 种掷骰结果。", "This key looks as messy as any other, but it carries only about " + bits.toFixed(0) + " bits of randomness. An attacker only needs to try 2^" + bits.toFixed(0) + " roll sequences.")}</div>` : "");
      };
      P.querySelector("#ka-dice").addEventListener("input", go);
      go();
    } else if (src === "alice") {
      P.innerHTML = `<div class="demo-meta" id="ka-am">${T("正在从 Alice 公开的 12 个教学单词推导 m/84'/0'/0'/0/0 …", "Deriving m/84'/0'/0'/0/0 from Alice's 12 public teaching words…")}</div>`;
      import("./_cast.js").then((C) => C.teachingWallet("Alice")).then((m) => {
        if (src !== "alice" || !root.isConnected) return;
        const node = B.derivePath(m, "m/84'/0'/0'/0/0");
        show(node.priv);
        const ok = cur.addr === ALICE.receive[0];
        const am = P.querySelector("#ka-am");
        if (am) am.innerHTML = `${T("助记词：", "Mnemonic: ")}<code>${esc(ALICE.mnemonic)}</code><br>${ok ? `<span class="pill ok">✓</span> ${T("算出的地址与 Alice 收到 80,000 聪的地址一致。", "The computed address matches the one where Alice received 80,000 sats.")}` : ""} ${T("公开教学钥匙，切勿存入真钱。", "Public teaching key: never put real money here.")}`;
      });
    } else if (src === "one") {
      P.innerHTML = "";
      show(1n);
    } else {
      P.innerHTML = `<label class="demo-label" for="ka-hex">${T("输入一个十六进制数（最多 64 位）", "Enter a hex number (up to 64 digits)")}</label><input class="demo-inp mono" id="ka-hex" value="2a">`;
      const go = () => {
        const s = P.querySelector("#ka-hex").value.trim().replace(/^0x/i, "");
        if (!/^[0-9a-fA-F]{1,64}$/.test(s)) { show(0n); return; }
        show(BigInt("0x" + s));
      };
      P.querySelector("#ka-hex").addEventListener("input", go);
      go();
    }
  }

  $("#ka-flip").addEventListener("click", () => {
    if (!cur) return;
    const bit = Math.floor(Math.random() * 256);
    let k2 = cur.k ^ (1n << BigInt(bit));
    if (!B.isValidPrivkey(k2)) k2 = cur.k ^ 1n;
    const old = cur;
    cur = derive(k2);
    cur.bit = k2 === (old.k ^ 1n) ? 0 : bit;
    prev = old;
    render("");
  });
  onSeg(root, "src", (v) => { src = v; panel(); });
  panel();
}
