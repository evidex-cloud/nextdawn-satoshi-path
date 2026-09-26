// Main demo · address-types — paste any Bitcoin address and decode it for real (Base58Check or Bech32/Bech32m),
// see which locking script it stands for, what it commits to and what it costs to spend; then make typos and
// watch the checksum catch them (plus a 10,000-typo stress test).
import * as B from "./_btc.js";
import { esc } from "./_viz.js";
import { ALICE, BOB } from "./_cast.js";

const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const B32 = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
const PK_ALICE = "02945066885dffd573b10f4f272f66b5172acb5c443a0cddc7357213375415665e"; // Alice's key m/84'/0'/0'/0/0 (from the real witness)
const PK_ALICE2 = "0201cbf181b77bf55bca23a4c44e5d5b4b8d6ea42af48cb5107162216890616e30";
const GENESIS_PK = "04678afdb0fe5548271967f1a67130b7105cd6a828e03909a67962e0ea1f61deb649f6bc3f4cef38c4f35504e51ec112de5c384df7ba0b8d578a4c702b6bf11d5f";
const n2 = (v) => Number(v).toLocaleString("en-US");

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const pk = B.unhex(PK_ALICE);
  const EX = [
    [ALICE.receive[0], T("Alice 的收款地址", "Alice's receive address")],
    [BOB.receive[0], T("Bob 的收款地址", "Bob's receive address")],
    [B.p2pkhAddress(B.unhex(GENESIS_PK)), T("创世区块公钥的 1… 形式", "genesis key as a 1… address")],
    [B.p2pkhAddress(pk), T("Alice 的同一把钥匙 · 1…", "Alice's same key · 1…")],
    [B.p2shP2wpkhAddress(pk), T("同一把钥匙 · 3…（包装 SegWit）", "same key · 3… (wrapped SegWit)")],
    [B.p2wshAddress(B.multisigScript(2, [pk, B.unhex(PK_ALICE2)])), T("2-of-2 多签 · P2WSH", "2-of-2 multisig · P2WSH")],
    [B.p2trAddress(B.taprootTweak(pk.slice(1)).output32), T("同一把钥匙作 Taproot 内部公钥", "same key as a Taproot internal key")],
    ["bc1pfeessrawgf", "Pay-to-Anchor (P2A)"],
    [B.p2wpkhAddress(pk, "tb"), T("测试网 tb1q…", "testnet tb1q…")],
  ];

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🔎 ${T("地址解码器：贴任何地址，看它代表哪把锁", "Address decoder: paste any address, see which lock it stands for")}</div>
    <div class="demo-block">
      <label class="demo-label" for="ad-in">${T("地址（可以粘贴你自己的收款地址——只读，不联网）", "Address (you may paste one of your own — read-only, nothing leaves the page)")}</label>
      <input class="demo-inp mono" id="ad-in" spellcheck="false" autocomplete="off" value="${esc(ALICE.receive[0])}">
      <div class="demo-btns" id="ad-ex">${EX.map(([a, l], i) => `<button class="demo-btn" data-ex="${i}" title="${esc(a)}">${esc(l)}</button>`).join("")}</div>
    </div>
    <div class="demo-out" id="ad-color"></div>
    <div id="ad-info"></div>
    <div class="demo-block">
      <div class="demo-label">${T("故意打错：校验和能不能抓住？", "Make a typo on purpose: does the checksum catch it?")}</div>
      <div class="demo-btns">
        <button class="demo-btn" id="ad-typo">✏️ ${T("随机改错一个字符", "Change one random character")}</button>
        <button class="demo-btn" id="ad-swap">🔀 ${T("交换相邻两个字符", "Swap two neighbours")}</button>
        <button class="demo-btn" id="ad-mass">🧪 ${T("压力测试：10,000 次随机 1–4 处错误", "Stress test: 10,000 random 1–4-character errors")}</button>
        <button class="demo-btn" id="ad-restore">↺ ${T("恢复正确地址", "Restore the valid address")}</button>
      </div>
      <div class="demo-log" id="ad-log"></div>
    </div>
    <p class="demo-tip">${T("点几个示例：同一把钥匙可以写成 1…、3…、bc1q…、bc1p… 四种地址，它们代表四把不同的锁。然后多点几次“随机改错”：Base58 和 Bech32 都能发现单个错字；Bech32 对 4 处以内的错误是数学上保证能发现。", "Click through the examples: the same key can appear as a 1…, 3…, bc1q… or bc1p… address, and each stands for a different lock. Then press “change one random character” a few times: both Base58 and Bech32 catch single typos, and Bech32 is mathematically guaranteed to catch up to 4 wrong characters.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let lastValid = ALICE.receive[0];
  const log = [];
  let caught = 0, tried = 0;

  function decode(addr) {
    addr = addr.trim();
    const isB32 = /^(bc|tb|bcrt)1/i.test(addr);
    try {
      const info = B.addressInfo(addr);
      return { ok: true, addr, isB32, info, variant: isB32 ? (info.version === 0 ? "Bech32" : "Bech32m") : "Base58Check" };
    } catch (e) {
      const r = { ok: false, addr, isB32, error: e.message };
      try {
        if (isB32) {
          const low = addr.toLowerCase(), pos = low.lastIndexOf("1");
          const data = [...low.slice(pos + 1)].map((c) => B32.indexOf(c));
          if (pos > 0 && data.length > 6 && data.every((x) => x >= 0)) {
            const variant = data[0] === 0 ? "bech32" : "bech32m";
            const want = B.bech32Encode(low.slice(0, pos), data.slice(0, -6), variant).slice(-6);
            r.expected = want; r.found = low.slice(-6);
          }
        } else {
          const b = B.base58Decode(addr);
          if (b.length > 4) { r.expected = B.hex(B.hash256(b.slice(0, -4)).slice(0, 4)); r.found = B.hex(b.slice(-4)); r.raw = b; }
        }
      } catch (_) { /* invalid characters etc. */ }
      return r;
    }
  }

  function why(msg) {
    if (/checksum/.test(msg)) return T("校验和不匹配", "checksum mismatch");
    if (/mixed case/.test(msg)) return T("大小写混用（Bech32 规定整串要么全小写，要么全大写）", "mixed case (Bech32 must be all lower-case or all upper-case)");
    if (/invalid bech32 character|invalid base58 character/.test(msg)) return T(`出现了字符集以外的字符：${msg.split(": ")[1] || ""}（Base58 不用 0 O I l；Bech32 不用 1 b i o）`, `a character outside the alphabet: ${msg.split(": ")[1] || ""} (Base58 skips 0 O I l; Bech32 skips 1 b i o)`);
    if (/variant/.test(msg)) return T("校验算法用错了（v0 必须用 Bech32，v1 及以上必须用 Bech32m）", "wrong checksum variant (v0 must use Bech32, v1 and up must use Bech32m)");
    if (/separator|padding|payload|version|odd-length|invalid hex/.test(msg)) return T("结构不对（长度、分隔符或版本字节有误）", "malformed (length, separator or version byte is wrong)");
    return msg;
  }

  const meaning = (info) => {
    const h = B.hex(info.program);
    if (info.type === "P2PKH") return T("公钥的 HASH160 指纹（20 字节）。花费时要亮出公钥和签名。", "The HASH160 fingerprint of a public key (20 bytes). Spending reveals the key and a signature.");
    if (info.type === "P2SH") return T("一段“赎回脚本”的 HASH160（20 字节）。可能是多签、包装 SegWit 或任何脚本——收款时看不出来。", "The HASH160 of a redeem script (20 bytes). Could be multisig, wrapped SegWit or any script — you can't tell until it is spent.");
    if (info.type === "P2WPKH") return T("公钥的 HASH160，作为 v0 见证程序（20 字节）。签名和公钥放在见证区。", "The HASH160 of a public key as a v0 witness program (20 bytes). Signature and key go in the witness.");
    if (info.type === "P2WSH") return T("见证脚本的 SHA-256（32 字节）。多签、时间锁等复杂条件用它。", "The SHA-256 of a witness script (32 bytes). Used for multisig, timelocks and other complex conditions.");
    if (info.type === "P2TR") return T("一个“调整过”的公钥 Q（32 字节 x 坐标）。可用单个签名花（密钥路径），也可揭示一段隐藏的脚本（脚本路径）。", "A tweaked public key Q (32-byte x-only). Spendable with one signature (key path) or by revealing a hidden script (script path).");
    if (info.version === 1 && h === "4e73") return T("Pay-to-Anchor（P2A）：没有钥匙的“锚”输出，谁都能花，用来给父交易追加手续费（Core 28.0 起为标准输出）。", "Pay-to-Anchor (P2A): a keyless anchor anyone may spend, used to bump a parent's fee (standard since Core 28.0).");
    return T("预留给未来软分叉的见证版本：今天谁都能花，所以钱包不该往这里付款。", "A witness version reserved for future soft forks: spendable by anyone today, so wallets should not pay to it.");
  };
  const cost = (info) => {
    const V = B.VSIZE;
    if (info.type === "P2PKH") return [V.input.P2PKH, V.output.P2PKH, ""];
    if (info.type === "P2SH") return [V.input["P2SH-P2WPKH"], V.output.P2SH, T("（按包装 SegWit 单签估算）", "(assuming wrapped single-sig SegWit)")];
    if (info.type === "P2WPKH") return [V.input.P2WPKH, V.output.P2WPKH, ""];
    if (info.type === "P2WSH") return [null, V.output.P2WSH, T("（输入大小取决于脚本）", "(input size depends on the script)")];
    if (info.type === "P2TR") return [V.input.P2TR, V.output.P2TR, T("（密钥路径）", "(key path)")];
    return [null, null, ""];
  };

  function colorize(d) {
    const a = d.addr.trim();
    if (!d.isB32) return `<span style="color:var(--ink)">${esc(a)}</span>`;
    const pos = a.lastIndexOf("1");
    if (pos < 1) return esc(a);
    const hrp = a.slice(0, pos), ver = a.slice(pos + 1, pos + 2), prog = a.slice(pos + 2, -6), chk = a.slice(-6);
    return `<span style="color:var(--orange)" title="hrp">${esc(hrp)}</span><span style="color:var(--muted)">1</span><span style="color:var(--blue)" title="version">${esc(ver)}</span><span style="color:var(--green)" title="program">${esc(prog)}</span><span style="color:var(--purple)" title="checksum">${esc(chk)}</span>
      <div class="demo-meta"><span style="color:var(--orange)">■</span> ${T("人类可读前缀（网络）", "human-readable part (network)")} · <span style="color:var(--muted)">■</span> ${T("分隔符", "separator")} · <span style="color:var(--blue)">■</span> ${T("见证版本", "witness version")} · <span style="color:var(--green)">■</span> ${T("见证程序", "witness program")} · <span style="color:var(--purple)">■</span> ${T("6 字符校验和", "6-char checksum")}</div>`;
  }

  function render() {
    const d = decode($("#ad-in").value);
    $("#ad-color").innerHTML = colorize(d);
    if (!d.ok) {
      $("#ad-info").innerHTML = `<div class="demo-warn"><b>✗ ${T("无效地址", "Invalid address")}</b> — ${esc(why(d.error))}
        ${d.expected ? `<div class="kv"><span class="k">${T("按前面内容算出的校验和", "Checksum computed from the rest")}</span><span class="v">${esc(d.expected)}</span><span class="k">${T("地址里写的校验和", "Checksum written in the address")}</span><span class="v">${esc(d.found)}</span></div>` : ""}
        <div class="demo-meta">${T("钱包会在这里拒绝付款——钱不会被送到一个打错的地址。", "A wallet refuses to pay at this point — the money never goes to the mistyped address.")}</div></div>`;
      return d;
    }
    lastValid = d.addr;
    const { info } = d;
    const [vin, vout, costNote] = cost(info);
    let enc;
    if (d.isB32) enc = `${d.variant} · hrp <b>${esc(d.addr.slice(0, d.addr.lastIndexOf("1")).toLowerCase())}</b> · ${T("见证版本", "witness version")} v${info.version}`;
    else { const raw = B.base58Decode(d.addr); enc = `Base58Check · ${T("版本字节", "version byte")} <b>0x${raw[0].toString(16).padStart(2, "0")}</b> · ${T("校验和", "checksum")} <b>${B.hex(raw.slice(-4))}</b> = SHA256d(…)[0..4]`; }
    $("#ad-info").innerHTML = `<div class="kv">
      <span class="k">${T("类型", "Type")}</span><span class="v hl">${esc(en ? info.type : info.type.replace("future segwit", "未来 SegWit 版本"))}</span>
      <span class="k">${T("网络", "Network")}</span><span class="v">${esc(en ? info.network : ({ mainnet: "主网", testnet: "测试网", "testnet/signet": "测试网 / signet", regtest: "regtest（本地回归测试）" }[info.network] || info.network))}</span>
      <span class="k">${T("编码", "Encoding")}</span><span class="v">${enc}</span>
      <span class="k">${T("它承诺的是什么", "What it commits to")}</span><span class="v" style="font-family:var(--sans)">${meaning(info)}</span>
      <span class="k">${T("载荷 / 见证程序", "Payload / program")}</span><span class="v">${B.hex(info.program)} (${info.program.length} B)</span>
      <span class="k">${T("对应的锁定脚本", "The locking script it stands for")}</span><span class="v">${esc(B.disasm(info.script))}</span>
      <span class="k">scriptPubKey hex</span><span class="v">${B.hex(info.script)} (${info.script.length} B)</span>
      <span class="k">${T("地址长度", "Length")}</span><span class="v">${d.addr.length} ${T("个字符", "characters")}</span>
    </div>
    ${vout ? `<div class="stat-row">
      <div class="stat"><div class="k">${T("收到这种币（一个输出）", "Receiving (one output)")}</div><div class="v">${vout} vB</div></div>
      <div class="stat"><div class="k">${T("花掉一枚（一个输入）", "Spending one coin (one input)")}</div><div class="v">${vin ? vin + " vB" : "—"}</div><div class="s">${costNote}</div></div>
      <div class="stat"><div class="k">${T("花一枚的手续费 @5 sat/vB", "Fee to spend one @5 sat/vB")}</div><div class="v acc">${vin ? n2(Math.round(vin * 5)) + T(" 聪", " sats") : "—"}</div></div>
    </div>` : ""}`;
    return d;
  }

  const rnd = (n) => Math.floor(Math.random() * n);
  function mutate(addr, kind, nErr = 1) {
    const isB32 = /^(bc|tb|bcrt)1/i.test(addr);
    const alpha = isB32 ? B32 : B58;
    const start = isB32 ? addr.lastIndexOf("1") + 1 : 0;
    const a = [...addr];
    if (kind === "swap") {
      for (let t = 0; t < 50; t++) { const i = start + rnd(a.length - start - 1); if (a[i] !== a[i + 1]) { [a[i], a[i + 1]] = [a[i + 1], a[i]]; return { s: a.join(""), desc: T(`交换第 ${i + 1}、${i + 2} 位`, `swapped positions ${i + 1} and ${i + 2}`) }; } }
      return { s: addr, desc: "" };
    }
    const used = new Set(), descs = [];
    while (used.size < nErr) {
      const i = start + rnd(a.length - start);
      if (used.has(i)) continue;
      used.add(i);
      let c; do c = alpha[rnd(alpha.length)]; while (c === a[i]);
      descs.push(T(`第 ${i + 1} 位 ${a[i]}→${c}`, `position ${i + 1}: ${a[i]}→${c}`));
      a[i] = c;
    }
    return { s: a.join(""), desc: descs.join(", ") };
  }
  function tryTypo(kind) {
    const base = lastValid;
    const { s, desc } = mutate(base, kind);
    if (s === base) return;
    $("#ad-in").value = s;
    const d = render();
    tried++; if (!d.ok) caught++;
    log.unshift(`<div class="${d.ok ? "bad" : "ok"}">${d.ok ? "✗" : "✓"} ${esc(desc)} → ${d.ok ? T("没被发现！（极罕见）", "NOT detected! (extremely rare)") : T("被校验和抓住：", "caught: ") + esc(why(d.error))}</div>`);
    log.length = Math.min(log.length, 6);
    $("#ad-log").innerHTML = log.join("") + `<div class="demo-meta">${T(`累计：${tried} 次打错，${caught} 次被发现`, `So far: ${tried} typos, ${caught} caught`)}</div>`;
    $("#ad-in").value = s;
  }
  async function mass() {
    const btn = $("#ad-mass"); btn.disabled = true;
    const base = lastValid, isB32 = /^(bc|tb|bcrt)1/i.test(base);
    const counts = [0, 0, 0, 0, 0], miss = [0, 0, 0, 0, 0];
    for (let chunk = 0; chunk < 10 && root.isConnected; chunk++) {
      for (let i = 0; i < 1000; i++) {
        const k = 1 + rnd(4);
        const { s } = mutate(base, "sub", k);
        counts[k]++;
        try { B.addressInfo(s); miss[k]++; } catch (e) { /* caught */ }
      }
      $("#ad-log").innerHTML = `<div>${T("计算中…", "Computing…")} ${(chunk + 1) * 1000}</div>`;
      await new Promise((r) => setTimeout(r));
    }
    const total = counts.reduce((a, b) => a + b, 0), missed = miss.reduce((a, b) => a + b, 0);
    $("#ad-log").innerHTML = [1, 2, 3, 4].map((k) => `<div>${T(`${k} 处错误：`, `${k} wrong character${k > 1 ? "s" : ""}: `)}${n2(counts[k])} ${T("次，漏掉", "trials, missed")} <b>${miss[k]}</b></div>`).join("") +
      `<div class="${missed ? "bad" : "ok"}">${T(`合计 ${n2(total)} 次，漏掉 ${missed} 次。`, `Total ${n2(total)} trials, ${missed} missed.`)} ${isB32 ? T("Bech32 对 ≤4 处错误是保证发现的。", "Bech32 guarantees detection of ≤ 4 errors.") : T("Base58Check 靠 32 位校验和：每次漏检的概率约 2⁻³² ≈ 2.3 × 10⁻¹⁰，一万次里期望漏掉约 0.000002 次。", "Base58Check relies on a 32-bit checksum: each typo slips through with probability about 2⁻³² ≈ 2.3 × 10⁻¹⁰, so 10,000 trials expect about 0.000002 misses.")}</div>`;
    btn.disabled = false;
  }

  $("#ad-in").addEventListener("input", render);
  root.querySelectorAll("[data-ex]").forEach((b) => b.addEventListener("click", () => { $("#ad-in").value = EX[+b.dataset.ex][0]; render(); }));
  $("#ad-typo").addEventListener("click", () => tryTypo("sub"));
  $("#ad-swap").addEventListener("click", () => tryTypo("swap"));
  $("#ad-mass").addEventListener("click", mass);
  $("#ad-restore").addEventListener("click", () => { $("#ad-in").value = lastValid; render(); });
  $("#ad-log").innerHTML = `<div>${T("还没有试过。", "Nothing tried yet.")}</div>`;
  render();
}
