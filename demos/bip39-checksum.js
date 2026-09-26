// Inline demo · bip39-checksum — what the BIP39 checksum catches, computed for real:
// (1) change one of Alice's words and watch the stored checksum bits stop matching SHA-256(entropy);
// (2) Monte-Carlo: how many random word sequences happen to be valid (≈ 1/2^CS);
// (3) enumerate all 2048 candidates for the 12th word: exactly 128 are valid.
import * as B from "./_btc.js";
import { WORDS } from "./_wordlist.js";
import { seg, onSeg, tex, typeset } from "./_viz.js";
import { ALICE } from "./_cast.js";

const bitsOf = (bytes) => [...bytes].map((x) => x.toString(2).padStart(8, "0")).join("");
// fast validity check straight from word indexes (no string round-trips)
function isValid(idx) {
  const bits = idx.map((i) => i.toString(2).padStart(11, "0")).join("");
  const CS = idx.length / 3, ENT = bits.length - CS;
  const ent = Uint8Array.from(bits.slice(0, ENT).match(/.{8}/g).map((b) => parseInt(b, 2)));
  return bitsOf(B.sha256(ent).slice(0, 1)).slice(0, CS) === bits.slice(ENT); // CS ≤ 8, so the first hash byte suffices
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const orig = ALICE.mnemonic.split(" ");
  let words = orig.slice(), size = 12;

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧮 ${T("校验和能抓住什么？", "What does the checksum catch?")} <small>${T("真实 SHA-256", "real SHA-256")}</small></div>
    <div class="demo-label">${T("① 点任意一个词，把它换成词表里随机的另一个词", "① Click any word to swap it for a random different word from the list")}</div>
    <div class="seed-grid" id="ck-grid"></div>
    <div class="demo-btns"><button class="demo-btn" type="button" id="ck-rand">🎲 ${T("随机改一个词", "Change a random word")}</button><button class="demo-btn" type="button" id="ck-reset">↺ ${T("还原", "Reset")}</button></div>
    <div class="demo-out demo-out-sm" id="ck-status"></div>
    <div class="demo-block" style="margin-top:12px">
      <div class="demo-label">${T("② 随机抽一串单词，有多少恰好“合法”？", "② Draw random word sequences: how many happen to be valid?")}</div>
      ${seg("cksize", [["12", T("12 个词（CS = 4）", "12 words (CS = 4)")], ["24", T("24 个词（CS = 8）", "24 words (CS = 8)")]], "12")}
      <div class="demo-btns"><button class="demo-btn" type="button" id="ck-mc">▶ ${T("抽 4,000 串", "Draw 4,000 phrases")}</button></div>
      <div id="ck-mcout"></div>
    </div>
    <div class="demo-block">
      <div class="demo-label">${T("③ 固定 Alice 的前 11 个词，第 12 个词有几种合法写法？", "③ Keep Alice's first 11 words: how many 12th words are valid?")}</div>
      <div class="demo-btns"><button class="demo-btn" type="button" id="ck-last">🔎 ${T("把 2,048 个词逐个试一遍", "Try all 2,048 words")}</button></div>
      <div id="ck-lastout"></div>
    </div>
    <p class="demo-tip">${T("改错一个词，大约每 16 次才有 1 次“侥幸通过”；抽 4,000 串随机词，合法的大约 250 串。第 12 个词正好有 128 种合法写法：它只剩 7 位熵，另外 4 位被校验和占了。", "Change one word and only about 1 time in 16 does it slip through; out of 4,000 random phrases about 250 are valid. The 12th word has exactly 128 valid choices: it carries only 7 bits of entropy, the other 4 are the checksum.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  function render() {
    $("#ck-grid").innerHTML = words.map((w, i) => `<button type="button" class="seed-word" data-i="${i}" style="cursor:pointer;text-align:left;${w !== orig[i] ? "border-color:var(--red);background:var(--red-soft)" : ""}"><i>${i + 1}</i>${w}</button>`).join("");
    const r = B.mnemonicToEntropy(words.join(" "), WORDS);
    const changed = words.filter((w, i) => w !== orig[i]).length;
    $("#ck-status").innerHTML = (r.checksumOk ? `<span class="pill ok">✓ ${T("校验和通过", "checksum passes")}</span>` : `<span class="pill bad">✗ ${T("校验和失败：钱包会拒绝这串词", "checksum fails: a wallet rejects this phrase")}</span>`) +
      `<br>${T("最后一个词里存的校验位", "Checksum bits stored in the last word")}: <b>${r.checksumBits}</b> · ${T("由前 128 位熵重新算出", "recomputed from the 128 entropy bits")}: <b>${r.expectedChecksumBits}</b>` +
      (changed && r.checksumOk ? `<br>⚠️ ${T("改了词却依然通过：这就是那 1/16 的“漏网之鱼”。钱包会把它当成另一个有效钱包打开，余额为 0。", "A word was changed yet it still passes: that is the 1-in-16 miss. A wallet would open it as a different, valid, empty wallet.")}` : "");
  }
  function swap(i) {
    let w;
    do { w = WORDS[B.randomBytes(2).reduce((a, b) => a * 256 + b, 0) % 2048]; } while (w === words[i]);
    words[i] = w;
    render();
  }
  $("#ck-grid").addEventListener("click", (e) => { const b = e.target.closest("button[data-i]"); if (b) swap(+b.dataset.i); });
  $("#ck-rand").addEventListener("click", () => swap(B.randomBytes(1)[0] % 12));
  $("#ck-reset").addEventListener("click", () => { words = orig.slice(); render(); });
  onSeg(root, "cksize", (v) => { size = +v; $("#ck-mcout").innerHTML = ""; });

  $("#ck-mc").addEventListener("click", async () => {
    const btn = $("#ck-mc"); btn.disabled = true;
    const N = 4000, n = size;
    let ok = 0, done = 0;
    while (done < N && root.isConnected) {
      for (let k = 0; k < 500; k++, done++) {
        const r = B.randomBytes(2 * n), idx = [];
        for (let j = 0; j < n; j++) idx.push(((r[2 * j] << 8) | r[2 * j + 1]) & 2047);
        if (isValid(idx)) ok++;
      }
      $("#ck-mcout").innerHTML = `<div class="demo-meta">${done.toLocaleString("en-US")}…</div>`;
      await new Promise((res) => setTimeout(res));
    }
    const CS = n / 3;
    $("#ck-mcout").innerHTML = `<div class="stat-row">
        <div class="stat"><div class="k">${T("合法的串数", "Valid phrases")}</div><div class="v acc">${ok}</div><div class="s">${T("共", "out of")} ${N.toLocaleString("en-US")}</div></div>
        <div class="stat"><div class="k">${T("理论期望", "Theory expects")}</div><div class="v">${(N / 2 ** CS).toFixed(1)}</div><div class="s">${tex(`N \\times 2^{-${CS}}`)}</div></div>
        <div class="stat"><div class="k">${T("实测比例", "Measured rate")}</div><div class="v">1 / ${ok ? (N / ok).toFixed(1) : "∞"}</div></div></div>`;
    typeset($("#ck-mcout"));
    btn.disabled = false;
  });

  $("#ck-last").addEventListener("click", () => {
    const base = orig.slice(0, 11).map((w) => WORDS.indexOf(w));
    const valid = [];
    for (let i = 0; i < 2048; i++) if (isValid([...base, i])) valid.push(WORDS[i]);
    const show = valid.slice(0, 14).map((w) => (w === orig[11] ? `<b>${w}</b>` : w)).join(", ");
    $("#ck-lastout").innerHTML = `<div class="demo-out demo-out-sm">${T(`2,048 个候选里，合法的有 <b>${valid.length}</b> 个`, `Of 2,048 candidates, <b>${valid.length}</b> are valid`)} ${tex(`= 2048 / 2^{4} = 2^{7}`)}<br>${show}, …<br>${valid.includes(orig[11]) ? T(`Alice 真正的第 12 个词 <b>${orig[11]}</b> 就在其中。`, `Alice's real 12th word, <b>${orig[11]}</b>, is among them.`) : ""}</div>`;
    typeset($("#ck-lastout"));
  });

  render();
}
