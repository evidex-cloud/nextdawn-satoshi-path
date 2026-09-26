// Main demo · taproot — build a real Taproot output: internal key + script leaves → Merkle root → tweak → bc1p address.
// Then pick how to spend it (key path or one leaf), see the control block and witness size, and verify the
// script-path commitment exactly as BIP341 does. With the BIP86 test key and no scripts the address must equal
// the official BIP86 vector bc1p5cyxnu…kedrcr.
import * as B from "./_btc.js";
import { seg, onSeg, tex, typeset } from "./_viz.js";

const N = B.CURVE.n;
const KEYS = {
  bip86: "cc8a4bc64d897bddc5fbc2f670f7a8ba0b386779106cf1223c6fc5d7cd6fc115", // abandon…about, m/86'/0'/0'/0/0 (official test vector)
  alice: "7aced8a923f1da36294c30b817a797110cef68a320b6bc558c5f6d11fa81532c", // Alice's teaching mnemonic, m/86'/0'/0'/0/0
  nums: "50929b74c1a04954b78b4b6035e97a5e078a5a0f28ec96d547bfee9ace803ac0",  // BIP341's H = lift_x(SHA256(G)): nobody knows its private key
};
const BOB = "1f4f017ef3af21d938e1ad33039382c159b36001693593f316c936482a74efd9";     // Bob's teaching mnemonic, m/86'/0'/0'/0/0
const BIP86_ADDR = "bc1p5cyxnuxmeuwuvkwfem96lqzszd02n6xdcjrs20cac6yqjjwudpxqkedrcr";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const A = KEYS.alice;
  const D = B.hex(B.xonly(B.pointMul(B.mod(B.bytesToBig(B.sha256(B.utf8("Dave teaching key (public)"))), N))));
  const H = B.hex(B.sha256(B.utf8("receipt: camera sold to Alice")));
  const LEAVES = [
    { id: "L1", name: T("Alice + Bob 两人都签", "Alice + Bob both sign"), asm: `${A} OP_CHECKSIG ${BOB} OP_CHECKSIGADD OP_2 OP_NUMEQUAL`, wit: [64, 64] },
    { id: "L2", name: T("Alice 独自签，但要等约 1 年", "Alice alone after ~1 year"), asm: `52560 OP_CHECKSEQUENCEVERIFY OP_DROP ${A} OP_CHECKSIG`, wit: [64] },
    { id: "L3", name: T("Bob 出示秘密原像（哈希锁）", "Bob with a secret preimage (hashlock)"), asm: `OP_SHA256 ${H} OP_EQUALVERIFY ${BOB} OP_CHECKSIG`, wit: [32, 64] },
    { id: "L4", name: T("Dave 的备用钥匙，约 450 天后", "Dave's backup key after ~450 days"), asm: `64800 OP_CHECKSEQUENCEVERIFY OP_DROP ${D} OP_CHECKSIG`, wit: [64] },
  ].map((l) => { const script = B.assemble(l.asm); return { ...l, script, hash: B.tapLeafHash(script) }; });
  const ROGUE = B.assemble(`${D} OP_CHECKSIG`);

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🌳 ${T("Taproot 输出构造器", "Taproot output builder")} <small>${T("真实 BIP341 哈希与椭圆曲线运算", "real BIP341 hashes and curve math")}</small></div>
    <div class="demo-block">
      <div class="demo-label">${T("① 内部公钥 P（密钥路径的主人）", "① Internal key P (owner of the key path)")}</div>
      ${seg("tr-key", [["bip86", T("BIP86 官方测试钥匙", "BIP86 official test key")], ["alice", T("Alice 的教学钥匙", "Alice's teaching key")], ["nums", T("NUMS 点 H（禁用密钥路径）", "NUMS point H (no key path)")]], "bip86")}
    </div>
    <div class="demo-block">
      <div class="demo-label">${T("② 藏进脚本树的备选条件（叶子）", "② Alternative conditions hidden in the script tree (leaves)")}</div>
      ${LEAVES.map((l) => `<label class="demo-check"><input type="checkbox" id="tr-${l.id}"> <b>${l.id}</b> ${l.name} <small>(${l.script.length} ${T("字节", "bytes")})</small></label>`).join("")}
    </div>
    <div id="tr-tree"></div>
    <div id="tr-out"></div>
    <div class="demo-block">
      <div class="demo-label">${T("③ 花费方式", "③ How to spend it")}</div>
      <div class="demo-btns" id="tr-spend"></div>
    </div>
    <div id="tr-spendout"></div>
    <div class="demo-btns">
      <button class="demo-btn" id="tr-verify">🔍 ${T("像节点一样验证这次脚本路径花费", "Verify this script-path spend like a node")}</button>
      <button class="demo-btn" id="tr-rogue">🧨 ${T("Mallory 偷换叶子脚本", "Mallory swaps in a different leaf script")}</button>
    </div>
    <div class="demo-log" id="tr-log"></div>
    <p class="demo-tip">${T("先不勾任何叶子、用 BIP86 钥匙：地址与 BIP86 官方向量逐字符相同。然后勾上 L1–L3，看根哈希、调整值 t 和地址怎样全部改变；选一个叶子去花，控制块的长度正好是 33 + 32m 字节，而其它叶子始终不露面。", "Start with no leaves and the BIP86 key: the address matches the official BIP86 vector character for character. Then tick L1–L3 and watch the root, the tweak t and the address all change. Spend through one leaf: the control block is exactly 33 + 32m bytes, and the other leaves never appear.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let keyId = "bip86", spend = "key", rogue = false, cur = null;
  onSeg(root, "tr-key", (v) => { keyId = v; rogue = false; build(); });
  LEAVES.forEach((l) => { const el = $(`#tr-${l.id}`); el.addEventListener("change", () => { rogue = false; build(); }); el.addEventListener("input", () => { rogue = false; build(); }); });
  $("#tr-spend").addEventListener("click", (e) => { const b = e.target.closest("button[data-spend]"); if (!b) return; spend = b.dataset.spend; rogue = false; showSpend(); });
  $("#tr-verify").addEventListener("click", () => verify());
  $("#tr-rogue").addEventListener("click", () => { rogue = !rogue; verify(); });

  // Merkle tree: pair neighbours level by level (an odd node moves up unchanged)
  function tree(leaves) {
    let level = leaves.map((l) => ({ hash: l.hash, leaf: l }));
    if (!level.length) return null;
    while (level.length > 1) {
      const next = [];
      for (let i = 0; i < level.length; i += 2) next.push(i + 1 < level.length ? { hash: B.tapBranchHash(level[i].hash, level[i + 1].hash), kids: [level[i], level[i + 1]] } : level[i]);
      level = next;
    }
    return level[0];
  }
  function pathOf(node, id, acc = []) { // sibling hashes from the leaf up to the root
    if (node.leaf) return node.leaf.id === id ? acc : null;
    for (let i = 0; i < 2; i++) { const r = pathOf(node.kids[i], id, [node.kids[1 - i], ...acc]); if (r) return r; }
    return null;
  }

  function drawTree(rootNode, onPath) {
    if (!rootNode) return "";
    const leaves = [], nodes = [];
    (function walk(n, d) { n.depth = d; nodes.push(n); if (n.kids) n.kids.forEach((k) => walk(k, d + 1)); else leaves.push(n); })(rootNode, 0);
    const maxD = Math.max(...nodes.map((n) => n.depth));
    leaves.forEach((l, i) => { l.x = 80 + (i + 0.5) * (560 / leaves.length); });
    (function place(n) { if (n.kids) { n.kids.forEach(place); n.x = (n.kids[0].x + n.kids[1].x) / 2; } })(rootNode);
    const Y = (d) => 30 + d * 62, Hh = Y(maxD) + 60;
    let g = "";
    for (const n of nodes) if (n.kids) for (const k of n.kids) g += `<line x1="${n.x}" y1="${Y(n.depth) + 16}" x2="${k.x}" y2="${Y(k.depth) - 16}" class="${onPath.has(n) && onPath.has(k) ? "fx-line-hl" : "fx-line"}"/>`;
    for (const n of nodes) {
      const cls = onPath.has(n) ? "fx-hl" : onPath.sib && onPath.sib.has(n) ? "fx-blue" : n.leaf ? "fx-box2" : "fx-box";
      const label = n.leaf ? n.leaf.id + (n === rootNode ? T(" = 根", " = root") : "") : n === rootNode ? T("根", "root") : T("分支", "branch");
      g += `<rect x="${n.x - 52}" y="${Y(n.depth) - 16}" width="104" height="32" rx="7" class="${cls}"/><text x="${n.x}" y="${Y(n.depth) - 2}" text-anchor="middle" class="fx-t-b">${label}</text><text x="${n.x}" y="${Y(n.depth) + 11}" text-anchor="middle" class="fx-mono">${B.hex(n.hash).slice(0, 10)}…</text>`;
    }
    g += `<text x="20" y="${Hh - 10}" class="fx-t-sm">${T("橙色：要花的叶子及其到根的路径；蓝色：写进控制块的兄弟哈希", "orange: the leaf being spent and its path to the root; blue: sibling hashes carried in the control block")}</text>`;
    return `<figure><svg viewBox="0 0 720 ${Hh}" role="img" aria-label="taptree">${g}</svg></figure>`;
  }

  function build() {
    const P32 = B.unhex(KEYS[keyId]);
    const chosen = LEAVES.filter((l) => $(`#tr-${l.id}`).checked);
    const rt = tree(chosen);
    const root32 = rt ? rt.hash : null;
    const tw = B.taprootTweak(P32, root32);
    const addr = B.p2trAddress(tw.output32);
    cur = { P32, chosen, rt, root32, tw, addr };
    if (spend !== "key" && !chosen.some((l) => l.id === spend)) spend = "key";
    if (keyId === "nums" && spend === "key" && chosen.length) spend = chosen[0].id;
    const tHex = tw.t.toString(16).padStart(64, "0");
    const bip86 = keyId === "bip86" && !chosen.length;
    $("#tr-out").innerHTML = `<div class="kv">
        <span class="k">${T("内部公钥 P（x-only）", "internal key P (x-only)")}</span><span class="v">${B.short(KEYS[keyId], 12)}</span>
        <span class="k">${T("默克尔根 m", "Merkle root m")}</span><span class="v">${root32 ? B.short(B.hex(root32), 12) : T("（无脚本）", "(no scripts)")}</span>
        <span class="k">${T("调整值 t", "tweak t")}</span><span class="v">${B.short(tHex, 12)}</span>
        <span class="k">${T("输出公钥 Q = P + t·G", "output key Q = P + t·G")}</span><span class="v">${B.short(B.hex(tw.output32), 12)} <span class="tag">${T("Y 奇偶", "Y parity")} ${tw.parity}</span></span>
        <span class="k">scriptPubKey</span><span class="v">OP_1 &lt;Q&gt; = 5120${B.short(B.hex(tw.output32), 6)} · 34 ${T("字节", "bytes")}</span>
        <span class="k">${T("地址", "address")}</span><span class="v hl">${addr}</span>
      </div>
      ${tex(root32 ? "t = \\Hash_{\\text{TapTweak}}(P_x \\,\\|\\, m), \\qquad Q = P + t\\cdot G" : "t = \\Hash_{\\text{TapTweak}}(P_x), \\qquad Q = P + t\\cdot G", true)}
      <div class="demo-row">${bip86 ? (addr === BIP86_ADDR ? `<span class="pill ok">✓ ${T("与 BIP86 官方测试向量完全一致", "identical to the official BIP86 test vector")}</span>` : `<span class="pill bad">✗ BIP86 mismatch</span>`) : ""}
        ${keyId === "nums" && !chosen.length ? `<span class="pill bad">✗ ${T("NUMS 点没有私钥，又没有脚本：这个输出永远花不掉", "the NUMS point has no private key and there are no scripts: this output can never be spent")}</span>` : ""}</div>`;
    typeset($("#tr-out"));
    const btns = [];
    if (keyId !== "nums") btns.push(["key", T("🔑 密钥路径", "🔑 Key path")]);
    chosen.forEach((l) => btns.push([l.id, `📜 ${l.id}`]));
    $("#tr-spend").innerHTML = btns.map(([v, lbl]) => `<button type="button" class="demo-btn" data-spend="${v}" ${v === spend ? 'aria-pressed="true" style="border-color:var(--orange)"' : ""}>${lbl}</button>`).join("");
    showSpend();
  }

  function showSpend() {
    const { chosen, rt, tw } = cur;
    [...$("#tr-spend").querySelectorAll("button")].forEach((b) => { const on = b.dataset.spend === spend; b.style.borderColor = on ? "var(--orange)" : ""; b.setAttribute("aria-pressed", on ? "true" : "false"); });
    const baseWU = 41 * 4;                                                    // outpoint 36 + empty scriptSig 1 + sequence 4
    const keyWit = 1 + 1 + 64, keyVB = (baseWU + keyWit) / 4;
    const onPath = new Set(); onPath.sib = new Set();
    let html = "";
    if (spend === "key" || !rt) {
      html = cur.P32 && KEYS[keyId] !== KEYS.nums ? `<div class="kv"><span class="k">witness</span><span class="v">[${T("一个 64 字节 Schnorr 签名", "one 64-byte Schnorr signature")}]</span>
        <span class="k">${T("输入大小", "input size")}</span><span class="v hl">${baseWU} + ${keyWit} = ${baseWU + keyWit} WU → ${keyVB} vB</span></div>
        <div class="demo-meta">${T("签名用的是调整后的私钥 d + t。链上看不出这里藏没藏脚本、藏了几个，它和任何单签 Taproot 付款长得一样。", "The signature uses the tweaked private key d + t. Nothing on chain reveals whether scripts were hidden here, or how many; it looks like every other single-key Taproot payment.")}</div>` : "";
      $("#tr-tree").innerHTML = drawTree(rt, onPath);
      $("#tr-spendout").innerHTML = html;
      $("#tr-log").innerHTML = `<span>${T("选一个叶子（📜）再点“验证”，看节点怎样检查脚本路径。", "Pick a leaf (📜) and press “verify” to see how a node checks a script-path spend.")}</span>`;
      return;
    }
    const leaf = chosen.find((l) => l.id === spend);
    const path = pathOf(rt, leaf.id);
    (function mark(n) { if (n.leaf) { if (n.leaf.id === leaf.id) { onPath.add(n); return true; } return false; } const hit = n.kids.map(mark); if (hit[0] || hit[1]) { onPath.add(n); onPath.sib.add(n.kids[hit[0] ? 1 : 0]); return true; } return false; })(rt);
    const cb = B.concat(Uint8Array.of(0xc0 | tw.parity), cur.P32, ...path.map((p) => p.hash));
    const itemsWU = leaf.wit.reduce((a, n) => a + 1 + n, 0);
    const wit = 1 + itemsWU + 1 + leaf.script.length + 1 + cb.length;
    const vb = (baseWU + wit) / 4;
    const allScripts = chosen.reduce((a, l) => a + l.script.length, 0);
    cur.spendInfo = { leaf, path, cb };
    $("#tr-tree").innerHTML = drawTree(rt, onPath);
    $("#tr-spendout").innerHTML = `<div class="kv">
        <span class="k">${T("叶子脚本", "leaf script")}</span><span class="v">${B.disasm(leaf.script).replace(/([0-9a-f]{12})[0-9a-f]{40,}/g, "$1…")}</span>
        <span class="k">${T("控制块", "control block")}</span><span class="v">${B.hex(cb).slice(0, 2)} | ${B.short(B.hex(cur.P32), 6)}${path.map((p) => " | " + B.hex(p.hash).slice(0, 8) + "…").join("")}</span>
        <span class="k">${T("控制块长度", "control block size")}</span><span class="v hl">33 + 32 × ${path.length} = ${cb.length} ${T("字节", "bytes")}</span>
        <span class="k">witness</span><span class="v">[${leaf.wit.map((n) => (n === 64 ? T("签名", "sig") : T("原像", "preimage")) + " " + n).join(", ")}, ${T("脚本", "script")} ${leaf.script.length}, ${T("控制块", "control block")} ${cb.length}]</span>
        <span class="k">${T("输入大小", "input size")}</span><span class="v">${baseWU} + ${wit} = ${baseWU + wit} WU → ${vb} vB ${keyId !== "nums" ? `<span class="tag">${T("密钥路径只要", "key path would be")} ${keyVB} vB</span>` : ""}</span>
        <span class="k">${T("公开的脚本 / 全部脚本", "scripts revealed / all scripts")}</span><span class="v">${leaf.script.length} / ${allScripts} ${T("字节", "bytes")}</span>
      </div>
      ${tex("\\text{" + (en ? "control block" : "控制块") + "} = 33 + 32m\\ \\text{" + (en ? "bytes" : "字节") + "}, \\quad m = " + path.length, true)}`;
    typeset($("#tr-spendout"));
    $("#tr-log").innerHTML = `<span>${T("点“验证”，用控制块和叶子脚本重算输出公钥。", "Press “verify” to recompute the output key from the control block and the leaf script.")}</span>`;
  }

  function verify() {
    if (!cur || !cur.spendInfo || spend === "key" || !cur.rt) { $("#tr-log").innerHTML = `<span class="warn">${T("先勾选至少一个叶子，并在 ③ 里选择一个 📜 叶子。", "First tick at least one leaf and choose a 📜 leaf in ③.")}</span>`; return; }
    const { leaf, path, cb } = cur.spendInfo;
    const script = rogue ? ROGUE : leaf.script;
    const P32 = cb.slice(1, 33);
    let k = B.tapLeafHash(script, cb[0] & 0xfe);
    const lines = [`<span>${rogue ? `<b class="bad">${T("Mallory 把脚本换成了", "Mallory replaced the script with")} “&lt;Dave&gt; OP_CHECKSIG”</b> · ` : ""}k₀ = TapLeaf(${T("脚本", "script")}) = ${B.hex(k).slice(0, 12)}…</span>`];
    path.forEach((p, j) => { k = B.tapBranchHash(k, p.hash); lines.push(`<span>k${j + 1} = TapBranch(${T("排序后的", "sorted")} k${j}, e${j}) = ${B.hex(k).slice(0, 12)}…</span>`); });
    const tw = B.taprootTweak(P32, k);
    const ok = B.hex(tw.output32) === B.hex(cur.tw.output32) && tw.parity === (cb[0] & 1);
    lines.push(`<span>t = TapTweak(P ‖ k${path.length}) → Q' = P + t·G = ${B.hex(tw.output32).slice(0, 12)}…</span>`);
    lines.push(`<span class="${ok ? "ok" : "bad"}">${ok ? "✓ " + T("Q' 与输出里的 Q 相同（奇偶位也对）：这个脚本确实在树里。接下来节点才会执行它，检查签名等条件。", "Q' equals the Q in the output (parity bit too): this script really was committed. Only now does the node run it and check its signatures and conditions.") : "✗ " + T("Q' ≠ Q：这个脚本从来不在树里，花费被拒绝。要伪造，Mallory 得找到 TapTweak 哈希的碰撞。", "Q' ≠ Q: this script was never in the tree, so the spend is rejected. To fake it Mallory would need a collision in the TapTweak hash.")}</span>`);
    $("#tr-log").innerHTML = lines.join("");
  }

  // start with L1–L3 unticked so the first view is the BIP86 check
  build();
}
