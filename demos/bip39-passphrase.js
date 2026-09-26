// Inline demo · bip39-passphrase — the "25th word", computed for real.
// Same 12 words + a different passphrase → a different PBKDF2 seed → a different master fingerprint and addresses.
// Then: how long would a thief who already has the 12 words need to guess the passphrase? (N / 2 / rate)
import * as B from "./_btc.js";
import { seg, onSeg, slider, tex, typeset, texNum } from "./_viz.js";
import { ALICE } from "./_cast.js";

const cache = new Map();
function walletFor(pass) {
  if (cache.has(pass)) return { ...cache.get(pass), ms: 0 };
  const t0 = performance.now();
  const M = B.masterFromSeed(B.mnemonicToSeed(ALICE.mnemonic, pass));
  const ms = performance.now() - t0;
  const w = { fp: B.hex(M.fingerprint), addr: B.p2wpkhAddress(B.derivePath(M, "m/84'/0'/0'/0/0").pub), ms };
  cache.set(pass, w);
  return w;
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let kind = "words4", pbkdfMs = null, job = 0;
  const KINDS = {
    pin: { N: 1e4, zh: "4 位数字", en: "4 digits" },
    dict: { N: 2e4, zh: "一个常见英文单词", en: "one common English word" },
    lower8: { N: 26 ** 8, zh: "8 个随机小写字母", en: "8 random lowercase letters" },
    words4: { N: 7776 ** 4, zh: "4 个随机骰子词（diceware）", en: "4 random diceware words" },
    words6: { N: 7776 ** 6, zh: "6 个随机骰子词", en: "6 random diceware words" },
  };

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🔐 ${T("口令：同样 12 个词，另一个钱包", "The passphrase: same 12 words, another wallet")}</div>
    <label class="demo-label" for="pp-in">${T("给 Alice 的教学助记词加一个口令（大小写、空格都算数）", "Add a passphrase to Alice's teaching mnemonic (case and spaces all count)")}</label>
    <input class="demo-inp mono" id="pp-in" value="correct horse" autocomplete="off" spellcheck="false">
    <div class="demo-btns"><button class="demo-btn" type="button" id="pp-typo">⌨️ ${T("手滑：末尾多打一个空格", "Slip: add a trailing space")}</button><button class="demo-btn" type="button" id="pp-clear">∅ ${T("清空口令", "Clear the passphrase")}</button></div>
    <div class="demo-grid" id="pp-cmp"></div>
    <div class="demo-block" style="margin-top:12px">
      <div class="demo-label">${T("如果小偷已经拿到这 12 个词，猜中口令要多久？", "If a thief already has the 12 words, how long to guess the passphrase?")}</div>
      ${seg("ppkind", Object.entries(KINDS).map(([k, v]) => [k, en ? v.en : v.zh]), kind)}
      <div style="margin-top:8px">${slider("pp-rate", T("攻击者每秒能试多少次（对数刻度，这是假设值）", "Attacker's guesses per second (log scale; an assumption)"), 1, 9, 0.5, 5)}</div>
      <div id="pp-out"></div>
    </div>
    <p class="demo-tip">${T("注意“手滑”按钮：多一个空格就是另一个完全合法的空钱包，没有任何报错。再看破解时间：口令的强度只取决于它有多随机；2048 轮 PBKDF2 只是把每次猜测变慢一点。", "Watch the “slip” button: one extra space is another perfectly valid, empty wallet, with no error. Then look at the cracking times: a passphrase is only as strong as it is random; 2048 rounds of PBKDF2 only slow each guess down a little.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  function card(title, w, highlight) {
    return `<div class="demo-block" style="border:1px solid ${highlight ? "var(--orange-line)" : "var(--line)"};border-radius:10px;padding:10px 12px">
      <div class="demo-label">${title}</div>
      <div class="kv"><span class="k">${T("主密钥指纹", "Master fingerprint")}</span><span class="v hl">${w.fp}</span>
      <span class="k">m/84'/0'/0'/0/0</span><span class="v">${w.addr}</span></div></div>`;
  }
  function compare() {
    const my = ++job;
    $("#pp-cmp").innerHTML = `<div class="demo-meta">${T("正在做 2 × 2048 轮 PBKDF2…", "running 2 × 2048 rounds of PBKDF2…")}</div>`;
    setTimeout(() => {
      if (!root.isConnected || my !== job) return;
      const pass = $("#pp-in").value;
      const a = walletFor("");
      const b = walletFor(pass);
      if (b.ms) pbkdfMs = b.ms; else if (a.ms) pbkdfMs = a.ms;
      const same = pass === "";
      $("#pp-cmp").innerHTML = card(T("没有口令（Alice 平时用的钱包）", "No passphrase (Alice's everyday wallet)"), a, false) +
        card(same ? T("口令为空 = 同一个钱包", "Empty passphrase = the same wallet") : T(`口令 = “${pass.replace(/ /g, "␣")}”`, `Passphrase = “${pass.replace(/ /g, "␣")}”`), b, !same);
      rates();
    }, 30);
  }
  function human(sec) {
    const Y = 3.156e7;
    if (sec < 1) return T("不到 1 秒", "under a second");
    if (sec < 3600) return T(`约 ${Math.round(sec / 60) || 1} 分钟`, `about ${Math.round(sec / 60) || 1} minutes`);
    if (sec < 86400 * 2) return T(`约 ${(sec / 3600).toFixed(1)} 小时`, `about ${(sec / 3600).toFixed(1)} hours`);
    if (sec < Y) return T(`约 ${Math.round(sec / 86400)} 天`, `about ${Math.round(sec / 86400)} days`);
    if (sec < Y * 1e4) return T(`约 ${Math.round(sec / Y).toLocaleString("en-US")} 年`, `about ${Math.round(sec / Y).toLocaleString("en-US")} years`);
    return tex(`\\approx ${texNum(sec / Y)}`) + T(" 年", " years");
  }
  function rates() {
    const e = +$("#pp-rate").value, rate = 10 ** e;
    $("#pp-rate-v").textContent = `10^${e} ≈ ${rate.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
    const k = KINDS[kind], sec = k.N / 2 / rate;
    const mine = pbkdfMs ? 1000 / pbkdfMs : null;
    $("#pp-out").innerHTML = `<div class="stat-row">
      <div class="stat"><div class="k">${T("可能的口令数 N", "Possible passphrases N")}</div><div class="v">${tex(texNum(k.N))}</div><div class="s">${tex(`\\approx 2^{${Math.log2(k.N).toFixed(1)}}`)}</div></div>
      <div class="stat"><div class="k">${T("平均要猜 N/2 次，用时", "Average N/2 guesses take")}</div><div class="v acc">${human(sec)}</div></div>
      <div class="stat"><div class="k">${T("你的浏览器", "Your browser")}</div><div class="v">${mine ? mine.toFixed(1) : "…"}</div><div class="s">${T("次/秒（纯 JavaScript）", "guesses/s (plain JavaScript)")}</div></div></div>`;
    typeset($("#pp-out"));
  }

  let deb = null;
  $("#pp-in").addEventListener("input", () => { clearTimeout(deb); deb = setTimeout(compare, 350); });
  $("#pp-typo").addEventListener("click", () => { $("#pp-in").value = $("#pp-in").value + " "; compare(); });
  $("#pp-clear").addEventListener("click", () => { $("#pp-in").value = ""; compare(); });
  $("#pp-rate").addEventListener("input", rates);
  onSeg(root, "ppkind", (v) => { kind = v; rates(); });
  rates();
  compare();
}
