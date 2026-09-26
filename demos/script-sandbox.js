// Inline demo · script-sandbox — write your own lock and key in Script assembly and run them with runScript.
// Presets cover arithmetic, a hashlock, IF/ELSE, OP_RETURN (provably unspendable), a disabled opcode and an
// anyone-can-spend lock. No transaction exists here, so OP_CHECKSIG always returns false.
import * as B from "./_btc.js";
import { seg, onSeg, esc } from "./_viz.js";

// opcodes disabled in 2010 (a script containing one fails even inside an unexecuted branch)
const DISABLED = { OP_CAT: 0x7e, OP_SUBSTR: 0x7f, OP_LEFT: 0x80, OP_RIGHT: 0x81, OP_INVERT: 0x83, OP_AND: 0x84, OP_OR: 0x85, OP_XOR: 0x86, OP_2MUL: 0x8d, OP_2DIV: 0x8e, OP_MUL: 0x95, OP_DIV: 0x96, OP_MOD: 0x97, OP_LSHIFT: 0x98, OP_RSHIFT: 0x99 };
const TRUE_ALIASES = { OP_TRUE: "OP_1", OP_FALSE: "OP_0" };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const sesame = B.hex(B.sha256(B.utf8("open sesame")));
  const PRESETS = {
    add: ["2 3", "OP_ADD 5 OP_EQUAL", T("2 + 3 = 5：最小的“锁”。", "2 + 3 = 5: the smallest possible lock.")],
    hash: [`"open sesame"`, `OP_SHA256 <${sesame}> OP_EQUAL`, T("哈希锁：交出原像即可（真实使用要再加签名）。", "Hashlock: reveal the preimage (real uses add a signature).")],
    ifelse: ["0", "OP_IF 1 OP_ELSE 2 OP_ENDIF 2 OP_EQUAL", T("分支：钥匙里的 0 选择了 ELSE 分支。", "Branching: the 0 in the key selects the ELSE branch.")],
    ret: ["1", `OP_RETURN "hello"`, T("OP_RETURN：一执行就失败，所以这种输出可证明花不掉，常用来携带数据。", "OP_RETURN: fails the moment it runs, so such an output is provably unspendable — used to carry data.")],
    mul: ["6 7", "OP_MUL 42 OP_EQUAL", T("OP_MUL 在 2010 年被禁用：脚本里只要出现它就失败。", "OP_MUL was disabled in 2010: any script containing it fails.")],
    anyone: ["", "OP_TRUE", T("“任何人都能花”：锁本身就留下真。老节点眼中的 SegWit 输出就是这个样子。", "“Anyone can spend”: the lock leaves true by itself. That is how SegWit outputs look to old nodes.")],
  };

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧪 ${T("Script 沙盒：自己写锁和钥匙", "Script sandbox: write your own lock and key")}</div>
    <div class="demo-block">${seg("pre", [["add", "2+3=5"], ["hash", T("哈希锁", "Hashlock")], ["ifelse", "IF/ELSE"], ["ret", "OP_RETURN"], ["mul", "OP_MUL"], ["anyone", T("谁都能花", "Anyone-can-spend")]], "add")}</div>
    <div class="demo-meta" id="sb-about"></div>
    <div class="demo-grid">
      <div><label class="demo-label" for="sb-key">🔑 ${T("钥匙（解锁脚本）", "Key (unlocking script)")}</label><textarea class="demo-ta mono" id="sb-key" rows="2"></textarea></div>
      <div><label class="demo-label" for="sb-lock">🔒 ${T("锁（锁定脚本）", "Lock (locking script)")}</label><textarea class="demo-ta mono" id="sb-lock" rows="2"></textarea></div>
    </div>
    <div class="demo-btns"><button class="demo-btn" id="sb-run">▶ ${T("运行", "Run")}</button></div>
    <div id="sb-out"></div>
    <p class="demo-tip">${T("写法：数字直接写（-1 到 16 用单字节操作码），<十六进制> 压入字节，\"文字\" 压入 UTF-8 字节。试着把哈希锁的原像改一个字母，或在 IF/ELSE 里把钥匙从 0 改成 1。", "Syntax: plain numbers (−1…16 become one-byte opcodes), <hex> pushes bytes, \"text\" pushes UTF-8 bytes. Try changing one letter of the hashlock preimage, or change the IF/ELSE key from 0 to 1.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  function assembleSafe(src) {
    const toks = src.match(/"[^"]*"|\S+/g) || [];
    const parts = [];
    for (let t of toks) {
      if (t.startsWith('"')) { parts.push(`<${B.hex(B.utf8(t.slice(1, -1)))}>`); continue; }
      const up = t.toUpperCase();
      const name = up.startsWith("OP_") ? up : null;
      if (name && DISABLED[name] != null) throw new Error(T(`${name} 自 2010 年起被禁用：脚本里只要出现它，整个脚本就失败`, `${name} has been disabled since 2010: a script that merely contains it fails`));
      if (name && TRUE_ALIASES[name]) { parts.push(TRUE_ALIASES[name]); continue; }
      if (name && !(name in B.OP) && !/^OP_([2-9]|1[0-6])$/.test(name)) throw new Error(T(`不认识的操作码 ${t}`, `unknown opcode ${t}`));
      if (!name && !/^-?\d+$/.test(t) && !/^<?[0-9a-fA-F]*>?$/.test(t)) throw new Error(T(`看不懂 “${t}”：请写数字、<十六进制>、"文字" 或 OP_ 名字`, `can't read “${t}”: write a number, <hex>, "text" or an OP_ name`));
      if (/^-?\d+$/.test(t) && Math.abs(+t) >= 1e6) throw new Error(T("这个沙盒只接受绝对值小于 1,000,000 的数字（真实 Script 的算术上限是 4 字节）", "this sandbox takes numbers below 1,000,000 in size (real Script arithmetic stops at 4-byte numbers)"));
      parts.push(name || t);
    }
    return parts.length ? B.assemble(parts.join(" ")) : new Uint8Array(0);
  }

  function run() {
    let key, lock;
    try { key = assembleSafe($("#sb-key").value); lock = assembleSafe($("#sb-lock").value); }
    catch (e) { $("#sb-out").innerHTML = `<div class="demo-log"><div class="bad">✗ ${esc(e.message)}</div></div>`; return; }
    const res = B.runScript([...B.parseScript(key), ...B.parseScript(lock)], { checkSig: () => false });
    const rows = res.steps.map((s, i) => `<div><b>${i + 1}. ${esc(s.op)}</b> → [${s.stack.map((h) => (h === "" ? "∅" : h.length > 16 ? h.slice(0, 8) + "…" : h)).map(esc).join(", ")}]${s.note ? ` <small style="color:var(--muted)">${esc(zhErr(s.note))}</small>` : ""}</div>`).join("");
    const verdict = res.ok
      ? `<div class="ok">✓ ${T("栈顶为真：锁打开了。", "True on top of the stack: the lock opens.")}</div>`
      : `<div class="bad">✗ ${T("没打开：", "Stays locked: ")}${esc(zhErr(res.error))}</div>`;
    $("#sb-out").innerHTML = `<div class="demo-log">${rows || `<div>${T("（没有任何操作）", "(nothing to execute)")}</div>`}${verdict}</div>
      <div class="demo-meta">${T("锁的字节：", "Lock bytes: ")}<code>${B.hex(lock) || "—"}</code> · ${T("钥匙的字节：", "Key bytes: ")}<code>${B.hex(key) || "—"}</code></div>`;
  }
  function zhErr(m) {
    if (en) return m;
    const map = [[/^OP_RETURN/, "OP_RETURN：这个输出可证明无法花费"], [/^script finished/, "脚本跑完了，但栈顶是假或空"], [/^stack underflow/, "栈里的数据不够（下溢）"],
      [/^OP_EQUALVERIFY failed/, "OP_EQUALVERIFY 失败：栈顶两项不相等"], [/^OP_VERIFY failed/, "OP_VERIFY 失败"], [/^unbalanced IF/, "IF/ENDIF 没有配对"], [/not supported/, "这个教学解释器不支持该操作码"],
      [/^branch taken/, "进入这个分支"], [/^branch skipped/, "跳过这个分支"], [/^skipped \(inside/, "未执行（在不走的分支里）"], [/^equal ✓/, "相等 ✓"], [/^signature invalid/, "签名无效 ✗（沙盒里没有交易可签）"]];
    for (const [re, zh] of map) if (re.test(m)) return zh;
    return m;
  }
  function load(p) {
    const [k, l, about] = PRESETS[p];
    $("#sb-key").value = k; $("#sb-lock").value = l; $("#sb-about").textContent = about;
    run();
  }
  onSeg(root, "pre", load);
  $("#sb-run").addEventListener("click", run);
  ["#sb-key", "#sb-lock"].forEach((s) => $(s).addEventListener("input", run));
  load("add");
}
