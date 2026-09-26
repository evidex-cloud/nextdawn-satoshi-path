// Main demo · merkle-trees — build a real Bitcoin Merkle tree (SHA256d, duplicate-last-if-odd), click a leaf to get
// its inclusion proof, watch the proof being verified hash by hash, and let Mallory tamper with a transaction.
// Preset "block 100,000" uses the block's 4 real txids and checks the result against its real header root.
import * as B from "./_btc.js";
import { seg, onSeg, slider } from "./_viz.js";
import { ALICE_TX } from "./_cast.js";

const B100K = ["8c14f0db3df150123e6f3dbbf30f8b955a8249b62ac1d1ff16284aefa3d06d87", "fff2525b8931402dd09222c50775608f75787bd2b87e56995a7bdd30f79702c4", "6359f0868171b1d194cbee1af2f16ea598ae8fad666d9b012c8ed2b79a236ec4", "e9a66845e05d5abc0ad04ec80f774a7e585c6e8db975962d069a522137b80c1d"];
const ROOT100K = "f3e94742aca4b5ef85488dc37c06c3282295ffec960994b2c0d5ac2a25a95766";
const fakeTxid = (i, tag = "") => B.hex(B.reverse(B.hash256(B.utf8(`Satoshi Path demo tx #${i}${tag}`))));
function setSel(el, v) { if (!el) return; try { el.value = String(v); } catch { el.querySelectorAll("option").forEach((o) => (o.value === String(v) ? o.setAttribute("selected", "") : o.removeAttribute("selected"))); } }

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🌳 ${T("默克尔树实验台", "Merkle tree workbench")} <small>${T("真实 SHA256d · 比特币的建树规则", "real SHA256d · Bitcoin's exact rules")}</small></div>
    <div class="demo-block">${seg("mkp", [["b100k", T("区块 100,000（真实）", "Block 100,000 (real)")], ["alice", T("Alice 的交易在 8 笔里", "Alice's tx among 8")], ["n", T("自选笔数", "Choose a count")]], "b100k")}
      <div id="mk-nbox" style="display:none;margin-top:8px">${slider("mk-n", T("交易笔数", "Number of transactions"), 1, 16, 1, 5)}</div></div>
    <div class="demo-grid">
      <div class="demo-block"><label class="demo-label" for="mk-sel">${T("要证明的交易（也可以直接点树叶）", "Transaction to prove (or click a leaf)")}</label><select class="demo-sel" id="mk-sel"></select></div>
      <div class="demo-block"><div class="demo-label">Mallory</div><div class="demo-btns" style="margin:0"><button type="button" class="demo-btn" id="mk-tamper">😈 ${T("篡改这笔交易", "Tamper with this tx")}</button><button type="button" class="demo-btn" id="mk-restore">⟲ ${T("还原", "Restore")}</button></div></div>
    </div>
    <div class="chart" id="mk-svg"></div>
    <div class="stat-row" id="mk-stats"></div>
    <div class="demo-label">${T("逐步验证包含证明", "Verifying the inclusion proof, step by step")}</div>
    <div class="demo-log" id="mk-proof"></div>
    <p class="demo-tip">${T("试试：在“区块 100,000”里点任意一片叶子，只用 2 个兄弟哈希就算回真实的区块头根 f3e94742…。然后让 Mallory 篡改一笔：红色从那片叶子一路染到根，和区块头里的根对不上了。选“自选笔数”并设成奇数，看看被复制的虚线节点。", "Try it: in “Block 100,000” click any leaf — just 2 sibling hashes lead back to the real header root f3e94742…. Then let Mallory tamper with one transaction: red spreads from that leaf all the way to the root, which no longer matches the header. Pick “Choose a count” with an odd number to see the dashed duplicated nodes.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let preset = "b100k", leaves = [], labels = [], sel = 0, tampered = new Set(), headerRoot = "";

  function load() {
    tampered = new Set();
    if (preset === "b100k") { leaves = [...B100K]; labels = [T("币基", "coinbase"), "tx1", "tx2", "tx3"]; sel = 2; headerRoot = ROOT100K; }
    else if (preset === "alice") {
      leaves = Array.from({ length: 8 }, (_, i) => (i === 5 ? ALICE_TX.txid : fakeTxid(i)));
      labels = leaves.map((_, i) => (i === 0 ? T("币基", "coinbase") : i === 5 ? "Alice" : "tx" + i)); sel = 5;
      headerRoot = B.merkleRoot(leaves);
    } else {
      const n = +$("#mk-n").value;
      leaves = Array.from({ length: n }, (_, i) => fakeTxid(i)); labels = leaves.map((_, i) => (i === 0 ? T("币基", "coinbase") : "tx" + i)); sel = Math.min(sel, n - 1);
      headerRoot = B.merkleRoot(leaves);
    }
    $("#mk-sel").innerHTML = leaves.map((t, i) => `<option value="${i}">#${i} ${labels[i]} · ${t.slice(0, 12)}…</option>`).join("");
    setSel($("#mk-sel"), sel);
    draw();
  }
  const current = () => leaves.map((t, i) => (tampered.has(i) ? fakeTxid(i, " (edited by Mallory)") : t));

  function draw() {
    const cur = current();
    const levels = B.merkleLevels(cur), orig = B.merkleLevels(leaves);
    const L = levels.length;
    // abstract x positions, then scale to fit
    const pos = [], ph = [];
    pos[0] = cur.map((_, i) => i);
    ph[0] = cur.length > 1 && cur.length % 2 ? cur.length : null;
    for (let l = 1; l < L; l++) {
      pos[l] = levels[l].map((_, j) => { const a = pos[l - 1][2 * j], b = 2 * j + 1 < pos[l - 1].length ? pos[l - 1][2 * j + 1] : ph[l - 1]; return (a + b) / 2; });
      const c = levels[l].length;
      ph[l] = c > 1 && c % 2 ? pos[l][c - 1] + (c > 1 ? pos[l][c - 1] - pos[l][c - 2] : 1) : null;
    }
    const all = pos.flat().concat(ph.filter((v) => v != null));
    const mn = Math.min(...all), mx = Math.max(...all);
    const W = 680, M = 44, H = 50 + L * 58;
    const X = (u) => (mx === mn ? W / 2 : M + ((u - mn) / (mx - mn)) * (W - 2 * M));
    const Y = (l) => H - 34 - l * 58;
    const gap = mx === mn ? 200 : (W - 2 * M) / (mx - mn);
    const bw = Math.max(30, Math.min(84, gap * 0.86)), bh = 26, chars = bw > 70 ? 8 : bw > 50 ? 5 : 3;
    let g = "";
    // edges
    for (let l = 1; l < L; l++) levels[l].forEach((_, j) => {
      [2 * j, 2 * j + 1].forEach((ci) => {
        const isPh = ci >= pos[l - 1].length; const cx = isPh ? ph[l - 1] : pos[l - 1][ci];
        const onPath = (sel >> (l - 1)) === ci && (sel >> l) === j;
        g += `<line x1="${X(cx).toFixed(1)}" y1="${Y(l - 1) - bh / 2}" x2="${X(pos[l][j]).toFixed(1)}" y2="${Y(l) + bh / 2}" class="${onPath ? "fx-line-hl" : "fx-line"}${isPh ? " fx-dash" : ""}"/>`;
      });
    });
    // nodes
    for (let l = 0; l < L; l++) {
      const idxOnPath = sel >> l;
      const sib = idxOnPath ^ 1;
      levels[l].forEach((h, j) => {
        const changed = h !== orig[l][j];
        const cls = changed ? "fx-bad" : j === idxOnPath ? "fx-hl" : j === sib && l < L - 1 ? "fx-ok" : "fx-box2";
        const x = X(pos[l][j]), y = Y(l);
        g += `<g ${l === 0 ? `data-leaf="${j}" style="cursor:pointer"` : ""}><rect x="${(x - bw / 2).toFixed(1)}" y="${y - bh / 2}" width="${bw.toFixed(1)}" height="${bh}" rx="5" class="${cls}"/><text x="${x.toFixed(1)}" y="${y + 4}" text-anchor="middle" class="fx-mono">${h.slice(0, chars)}</text><title>${h}</title></g>`;
        if (l === 0) g += `<text x="${x.toFixed(1)}" y="${y + bh / 2 + 13}" text-anchor="middle" class="fx-t-sm">${labels[j]}</text>`;
      });
      if (ph[l] != null) {
        const last = levels[l][levels[l].length - 1], x = X(ph[l]), y = Y(l);
        const isSib = sib === levels[l].length && l < L - 1;
        g += `<rect x="${(x - bw / 2).toFixed(1)}" y="${y - bh / 2}" width="${bw.toFixed(1)}" height="${bh}" rx="5" class="${isSib ? "fx-ok" : "fx-box"} fx-dash"/><text x="${x.toFixed(1)}" y="${y + 4}" text-anchor="middle" class="fx-t-sm">${last.slice(0, chars)}</text>`;
      }
    }
    g += `<text x="${X(pos[L - 1][0]).toFixed(1)}" y="${Y(L - 1) - 20}" text-anchor="middle" class="fx-t-b">${T("默克尔根", "Merkle root")}</text>`;
    $("#mk-svg").innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="merkle tree">${g}</svg>`;

    const rootNow = levels[L - 1][0], okRoot = rootNow === headerRoot;
    const depth = L - 1;
    $("#mk-stats").innerHTML = `
      <div class="stat"><div class="k">${T("交易笔数 n", "Transactions n")}</div><div class="v">${cur.length}</div></div>
      <div class="stat"><div class="k">${T("树高 ⌈log₂ n⌉", "Height ⌈log₂ n⌉")}</div><div class="v">${depth}</div></div>
      <div class="stat"><div class="k">${T("证明大小", "Proof size")}</div><div class="v acc">${depth * 32} B</div><div class="s">${T("全部 txid 要", "all txids would be")} ${cur.length * 32} B</div></div>
      <div class="stat"><div class="k">${T("与区块头里的根", "vs the header's root")}</div><div class="v ${okRoot ? "pos" : "neg"}">${okRoot ? T("一致 ✓", "match ✓") : T("不一致 ✗", "mismatch ✗")}</div><div class="s">${headerRoot.slice(0, 12)}…${preset === "b100k" ? T("（真实区块头）", " (real header)") : ""}</div></div>`;

    // proof, computed on the CURRENT (possibly tampered) leaves but checked against the header root
    const proof = B.merkleProof(cur, sel);
    let h = B.reverse(B.unhex(cur[sel]));
    const lines = [`<div>h₀ = txid #${sel} = <code>${cur[sel].slice(0, 20)}…</code>${tampered.has(sel) ? ` <span class="tag bad">${T("已被篡改", "tampered")}</span>` : ""}</div>`];
    proof.forEach((p, i) => {
      const s = B.reverse(B.unhex(p.hash));
      h = p.side === "left" ? B.hash256(B.concat(s, h)) : B.hash256(B.concat(h, s));
      lines.push(`<div>h${i + 1} = SHA256d(${p.side === "left" ? `s${i} ‖ h${i}` : `h${i} ‖ s${i}`}) = <code>${B.hex(B.reverse(h)).slice(0, 20)}…</code> <span class="demo-meta">(${T("兄弟", "sibling")} s${i} = ${p.hash.slice(0, 10)}…, ${p.side === "left" ? T("在左", "on the left") : T("在右", "on the right")})</span></div>`);
    });
    const fin = B.hex(B.reverse(h));
    const ok = B.verifyMerkleProof(cur[sel], proof, headerRoot);
    lines.push(`<div class="${ok ? "ok" : "bad"}">${ok ? "✓" : "✗"} ${T(`算出的根 ${fin.slice(0, 16)}… ${ok ? "等于" : "不等于"}区块头里的根 ${headerRoot.slice(0, 16)}…`, `computed root ${fin.slice(0, 16)}… ${ok ? "equals" : "does not equal"} the header's root ${headerRoot.slice(0, 16)}…`)}${depth === 0 ? T("（只有一笔交易时，txid 本身就是根，证明为空）", " (with a single transaction the txid itself is the root and the proof is empty)") : ""}</div>`);
    $("#mk-proof").innerHTML = lines.join("");
  }

  $("#mk-svg").addEventListener("click", (e) => { const n = e.target.closest && e.target.closest("[data-leaf]"); if (!n) return; sel = +n.getAttribute("data-leaf"); setSel($("#mk-sel"), sel); draw(); });
  $("#mk-sel").addEventListener("change", () => { sel = +$("#mk-sel").value; draw(); });
  $("#mk-tamper").addEventListener("click", () => { tampered.add(sel); draw(); });
  $("#mk-restore").addEventListener("click", () => { tampered = new Set(); draw(); });
  $("#mk-n").addEventListener("input", () => { $("#mk-n-v").textContent = $("#mk-n").value; if (preset === "n") load(); });
  onSeg(root, "mkp", (v) => { preset = v; $("#mk-nbox").style.display = v === "n" ? "" : "none"; $("#mk-n-v").textContent = $("#mk-n").value; load(); });
  $("#mk-n-v").textContent = $("#mk-n").value;
  load();
}
