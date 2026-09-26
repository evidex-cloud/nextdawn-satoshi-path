// Main demo · bip39 — BIP39 end to end, computed for real with _btc.js:
// entropy (Alice's teaching entropy / random / dice / typed hex) → SHA-256 checksum bits → 11-bit groups → words
// → PBKDF2-HMAC-SHA512 (2048 rounds) seed → BIP32 master fingerprint → first BIP84 address. Plus a phrase validator.
import * as B from "./_btc.js";
import { WORDS } from "./_wordlist.js";
import { seg, onSeg, typeset, esc } from "./_viz.js";
import { ALICE } from "./_cast.js";

const seedCache = new Map(); // deterministic cache: (mnemonic, passphrase) → seed
function seedOf(m, pass) {
  const k = m + "\u0000" + pass;
  if (!seedCache.has(k)) seedCache.set(k, B.mnemonicToSeed(m, pass));
  return seedCache.get(k);
}
const bitsOf = (bytes) => [...bytes].map((x) => x.toString(2).padStart(8, "0")).join("");
const LOG2_6 = Math.log2(6);

// expand a typed token: exact word, or a unique 4-letter prefix (BIP39 guarantees the first 4 letters are unique)
function expand(tok) {
  tok = tok.toLowerCase();
  if (WORDS.includes(tok)) return tok;
  if (tok.length >= 4) {
    const hits = WORDS.filter((w) => w.startsWith(tok.slice(0, 4)));
    if (hits.length === 1 && hits[0].startsWith(tok)) return hits[0];
  }
  return null;
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const ALICE_ENT = B.mnemonicToEntropy(ALICE.mnemonic, WORDS).entropy;
  let src = "alice", entropy = ALICE_ENT, randEnt = { r128: B.randomBytes(16), r256: B.randomBytes(32) };
  let job = 0, timer = null;

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🌱 ${T("BIP39 全流程：熵 → 单词 → 种子 → 地址", "BIP39 end to end: entropy → words → seed → address")} <small>${T("每一步都是真实计算", "every step is computed for real")}</small></div>
    <div class="demo-block">
      <div class="demo-label">${T("第 1 步 · 熵从哪里来", "Step 1 · Where the entropy comes from")}</div>
      ${seg("b39src", [["alice", T("Alice 的教学熵", "Alice's teaching entropy")], ["r128", T("随机 128 位", "Random 128 bits")], ["r256", T("随机 256 位", "Random 256 bits")], ["dice", T("掷骰子", "Dice rolls")], ["hex", T("自己输入十六进制", "Type hex")]], "alice")}
      <div id="b39-in" style="margin-top:10px"></div>
    </div>
    <div class="stat-row" id="b39-stats"></div>
    <div class="demo-block">
      <div class="demo-label" id="b39-bitlabel"></div>
      <div id="b39-bits" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:6px"></div>
      <div class="demo-meta" id="b39-cs" style="margin-top:8px"></div>
    </div>
    <div class="demo-block">
      <label class="demo-label" for="b39-pass">${T("第 2 步 · 可选口令（“第 25 个词”）。留空 = 没有口令", "Step 2 · Optional passphrase (the “25th word”). Empty = none")}</label>
      <input class="demo-inp mono" id="b39-pass" autocomplete="off" spellcheck="false" placeholder="${T("例如：correct horse", "e.g. correct horse")}">
    </div>
    <div class="demo-block">
      <div class="demo-label">${T("第 3 步 · PBKDF2-HMAC-SHA512 × 2048 → 种子 → 主密钥 → 第一个地址", "Step 3 · PBKDF2-HMAC-SHA512 × 2048 → seed → master key → first address")}</div>
      <div class="kv" id="b39-seed"></div>
    </div>
    <div class="demo-block">
      <label class="demo-label" for="b39-val">${T("校验器 · 粘贴一串助记词（每个词写前 4 个字母就够）", "Validator · paste a phrase (the first 4 letters of each word are enough)")}</label>
      <textarea class="demo-ta mono" id="b39-val" rows="2" spellcheck="false">cute film chap port awfu rail abil miss tip mobi glob harv</textarea>
      <div id="b39-vout" style="margin-top:6px"></div>
    </div>
    <div class="demo-warn">⚠️ ${T("Alice 的 12 个词是公开的教学助记词，任何人都能算出它的私钥：永远不要往这些地址转真钱。也永远不要把你自己的真实助记词输入任何网页，包括这一页。", "Alice's 12 words are a public teaching mnemonic; anyone can compute its private keys. Never send real coins to these addresses. And never type your own real mnemonic into any web page, including this one.")}</div>
    <p class="demo-tip">${T("先看“Alice 的教学熵”：最后一格的 4 个橙色位就是校验和，第 3 步算出的地址正是 Alice 那枚 80,000 聪硬币所在的 bc1qt4ym…。然后在口令框里随便打一个字：整棵钥匙树立刻换成另一棵，而且没有任何报错。", "Start with “Alice's teaching entropy”: the 4 orange bits in the last cell are the checksum, and the address from step 3 is exactly bc1qt4ym…, where Alice's 80,000-sat coin lives. Then type any single character into the passphrase box: the whole key tree switches to a different one, with no error at all.")}</p>
  </div>`;

  const $ = (s) => root.querySelector(s);

  function inputPanel() {
    const box = $("#b39-in");
    if (src === "alice") {
      box.innerHTML = `<div class="demo-meta">${T("Alice 的钱包创建时抽到的 128 位随机数（十六进制）：", "The 128 random bits Alice's wallet drew when it was created (hex):")} <code>${B.hex(ALICE_ENT)}</code></div>`;
    } else if (src === "r128" || src === "r256") {
      box.innerHTML = `<div class="demo-btns"><button class="demo-btn" id="b39-roll" type="button">🎲 ${T("重新抽一个随机数", "Draw new random entropy")}</button><span class="demo-meta">${T("来自浏览器的 crypto.getRandomValues", "from the browser's crypto.getRandomValues")}</span></div>`;
      $("#b39-roll").addEventListener("click", () => { randEnt[src] = B.randomBytes(src === "r128" ? 16 : 32); update(); });
    } else if (src === "dice") {
      box.innerHTML = `<label class="demo-label" for="b39-dice">${T("输入掷骰结果（只认 1–6，其他字符忽略）", "Type your rolls (only 1–6 count; anything else is ignored)")}</label>
        <textarea class="demo-ta mono" id="b39-dice" rows="2" spellcheck="false">3162554213665142331625142663515241362514263351624153</textarea>
        <div class="demo-meta" id="b39-dicemeta"></div>`;
      $("#b39-dice").addEventListener("input", update);
    } else {
      box.innerHTML = `<label class="demo-label" for="b39-hex">${T("32、40、48、56 或 64 个十六进制字符（128–256 位）", "32, 40, 48, 56 or 64 hex characters (128–256 bits)")}</label>
        <input class="demo-inp mono" id="b39-hex" spellcheck="false" value="00000000000000000000000000000000">
        <div class="demo-meta" id="b39-hexmeta"></div>`;
      $("#b39-hex").addEventListener("input", update);
    }
  }

  function currentEntropy() {
    if (src === "alice") return ALICE_ENT;
    if (src === "r128" || src === "r256") return randEnt[src];
    if (src === "dice") {
      const rolls = ($("#b39-dice").value.match(/[1-6]/g) || []).join("");
      const bits = rolls.length * LOG2_6;
      const ok = bits >= 128;
      $("#b39-dicemeta").innerHTML = `${T(`${rolls.length} 次掷骰 × 2.585 位 ≈ <b>${bits.toFixed(1)} 位</b>熵`, `${rolls.length} rolls × 2.585 bits ≈ <b>${bits.toFixed(1)} bits</b> of entropy`)} ·
        ${ok ? `<span class="tag ok">${T("够 128 位", "enough for 128 bits")}</span>` : `<span class="tag bad">${T(`不够！至少要 50 次，还差 ${50 - rolls.length} 次`, `not enough: need at least 50 rolls, ${50 - rolls.length} to go`)}</span>`}<br>
        ${T("和一些硬件钱包的做法一样：把掷骰字符串做 SHA-256，取前 128 位当熵。", "As some hardware wallets do, we SHA-256 the roll string and keep the first 128 bits as entropy.")}`;
      return B.sha256(B.utf8(rolls)).slice(0, 16);
    }
    const h = $("#b39-hex").value.trim().toLowerCase();
    if (!/^[0-9a-f]*$/.test(h) || ![32, 40, 48, 56, 64].includes(h.length)) {
      $("#b39-hexmeta").innerHTML = `<span class="tag bad">${T(`现在是 ${h.length} 个字符，长度或字符不对`, `${h.length} characters: wrong length or not hex`)}</span>`;
      return null;
    }
    $("#b39-hexmeta").innerHTML = h === "0".repeat(32) ? T("全 0 的熵是 BIP39 官方测试向量的第一条：结果应该是 11 个 abandon 加 about。", "All-zero entropy is the first official BIP39 test vector: expect eleven “abandon” and then “about”.") : "";
    return B.unhex(h);
  }

  function update() {
    entropy = currentEntropy();
    if (!entropy) { $("#b39-bits").innerHTML = ""; $("#b39-cs").innerHTML = ""; $("#b39-seed").innerHTML = ""; $("#b39-stats").innerHTML = ""; return; }
    const ENT = entropy.length * 8, CS = ENT / 32, MS = (ENT + CS) / 11;
    const hash = B.sha256(entropy);
    const bits = bitsOf(entropy) + bitsOf(hash).slice(0, CS);
    const groups = bits.match(/.{11}/g);
    const words = groups.map((g) => WORDS[parseInt(g, 2)]);
    $("#b39-stats").innerHTML = `
      <div class="stat"><div class="k">${T("熵 ENT", "Entropy ENT")}</div><div class="v">${ENT} ${T("位", "bits")}</div></div>
      <div class="stat"><div class="k">${T("校验和 CS = ENT/32", "Checksum CS = ENT/32")}</div><div class="v acc">${CS} ${T("位", "bits")}</div></div>
      <div class="stat"><div class="k">${T("单词数 = (ENT+CS)/11", "Words = (ENT+CS)/11")}</div><div class="v">${MS}</div></div>
      <div class="stat"><div class="k">${T("随机一串词恰好有效", "A random phrase is valid")}</div><div class="v">1 / ${2 ** CS}</div></div>`;
    $("#b39-bitlabel").textContent = T(`${ENT + CS} 位切成 ${MS} 组，每组 11 位 = 词表里的一个编号（0–2047）。橙色 = 校验和`, `${ENT + CS} bits cut into ${MS} groups of 11; each group is a word number (0–2047). Orange = checksum`);
    $("#b39-bits").innerHTML = groups.map((g, i) => {
      const start = i * 11;
      const b = [...g].map((c, j) => (start + j >= ENT ? `<b style="color:var(--orange);background:var(--orange-soft)">${c}</b>` : c)).join("");
      return `<div style="border:1px solid var(--line);border-radius:8px;padding:6px 8px;background:var(--surface-2)">
        <div style="font-family:var(--mono);font-size:11.5px;letter-spacing:.5px;color:var(--muted)">${b}</div>
        <div style="font-size:14px;margin-top:2px"><small style="color:var(--muted)">${i + 1}.</small> <b>${words[i]}</b> <small style="color:var(--muted)">#${parseInt(g, 2)}</small></div></div>`;
    }).join("");
    $("#b39-cs").innerHTML = T(
      `校验和 = SHA-256(熵) 的前 ${CS} 位。SHA-256(熵) = <code>${B.hex(hash).slice(0, 16)}…</code>，开头的 <code>${B.hex(hash).slice(0, CS / 4)}</code> 写成二进制就是 <b>${bitsOf(hash).slice(0, CS)}</b>。`,
      `Checksum = the first ${CS} bits of SHA-256(entropy). SHA-256(entropy) = <code>${B.hex(hash).slice(0, 16)}…</code>; its leading <code>${B.hex(hash).slice(0, CS / 4)}</code> in binary is <b>${bitsOf(hash).slice(0, CS)}</b>.`);
    scheduleSeed(words.join(" "), 30);
  }

  function scheduleSeed(mnemonic, delay) {
    const my = ++job;
    clearTimeout(timer);
    $("#b39-seed").innerHTML = `<span class="k">${T("状态", "Status")}</span><span class="v">${T("正在做 2048 轮 PBKDF2…", "running 2048 rounds of PBKDF2…")}</span>`;
    timer = setTimeout(() => {
      if (!root.isConnected || my !== job) return;
      const pass = $("#b39-pass").value;
      const t0 = performance.now();
      const seed = seedOf(mnemonic, pass);
      const ms = performance.now() - t0;
      const M = B.masterFromSeed(seed);
      const leaf = B.derivePath(M, "m/84'/0'/0'/0/0");
      const addr = B.p2wpkhAddress(leaf.pub);
      const isAlice = addr === ALICE.receive[0];
      const fp = B.hex(M.fingerprint);
      const note = isAlice
        ? `<span class="tag ok">✓ ${T("这正是 Alice 的第一个收款地址（那枚 80,000 聪的硬币就在这里）", "this is exactly Alice's first receive address (the 80,000-sat coin lives here)")}</span>`
        : mnemonic === ALICE.mnemonic
          ? `<span class="tag bad">${T("同样 12 个词，但口令不同 → 完全不同的钱包，余额为 0，而且没有任何报错", "same 12 words, different passphrase → a completely different wallet, empty, and no error at all")}</span>`
          : `<span class="tag">${T("一个全新的钱包", "a brand-new wallet")}</span>`;
      $("#b39-seed").innerHTML = `
        <span class="k">${T("盐（salt）", "Salt")}</span><span class="v">"mnemonic${esc(pass)}"</span>
        <span class="k">${T("512 位种子", "512-bit seed")}</span><span class="v hl">${B.hex(seed)}</span>
        <span class="k">${T("耗时", "Time taken")}</span><span class="v">${ms < 1 ? T("已缓存", "cached") : ms.toFixed(0) + " ms"}</span>
        <span class="k">${T("主密钥指纹", "Master fingerprint")}</span><span class="v hl">${fp}${fp === ALICE.fingerprint ? " ✓" : ""}</span>
        <span class="k">m/84'/0'/0'/0/0</span><span class="v">${addr}</span>
        <span class="k"></span><span class="v">${note}</span>`;
    }, delay);
  }

  function validate() {
    const toks = $("#b39-val").value.trim().split(/\s+/).filter(Boolean);
    const out = $("#b39-vout");
    if (!toks.length) { out.innerHTML = ""; return; }
    const exp = toks.map(expand);
    const bad = toks.filter((t, i) => !exp[i]);
    if (bad.length) { out.innerHTML = `<span class="pill bad">✗ ${T("不在 BIP39 词表里", "not in the BIP39 word list")}</span> <code>${esc(bad.join(" "))}</code>`; return; }
    if (![12, 15, 18, 21, 24].includes(exp.length)) { out.innerHTML = `<span class="pill bad">✗ ${T(`${exp.length} 个词：BIP39 只有 12、15、18、21、24 个词`, `${exp.length} words: BIP39 phrases have 12, 15, 18, 21 or 24 words`)}</span>`; return; }
    const r = B.mnemonicToEntropy(exp.join(" "), WORDS);
    out.innerHTML = `<div class="demo-meta">${T("展开后", "Expanded")}: <code>${exp.join(" ")}</code></div>` + (r.checksumOk
      ? `<span class="pill ok">✓ ${T("校验和正确", "checksum OK")}</span> ${T(`存的校验位 ${r.checksumBits} = 算出的 ${r.expectedChecksumBits}`, `stored bits ${r.checksumBits} = computed ${r.expectedChecksumBits}`)}`
      : `<span class="pill bad">✗ ${T("校验和不对", "checksum fails")}</span> ${T(`最后一个词里存的是 ${r.checksumBits}，按前面的熵应该是 ${r.expectedChecksumBits}。多半是抄错了一个词。`, `the last word stores ${r.checksumBits}, but the entropy says it should be ${r.expectedChecksumBits}. Most likely one word was miscopied.`)}`);
  }

  onSeg(root, "b39src", (v) => { src = v; inputPanel(); update(); });
  $("#b39-pass").addEventListener("input", () => { if (entropy) { const ENT = entropy.length * 8; const bits = bitsOf(entropy) + bitsOf(B.sha256(entropy)).slice(0, ENT / 32); scheduleSeed(bits.match(/.{11}/g).map((g) => WORDS[parseInt(g, 2)]).join(" "), 350); } });
  $("#b39-val").addEventListener("input", validate);
  inputPanel();
  update();
  validate();
  typeset(root);
}
