// Inline demo · merkle-trees-dup — CVE-2012-2459 for real.
// A valid list and a "mutated" list that repeats its last transaction(s) produce the SAME Merkle root.
// Also shows the defense used by Bitcoin Core's merkle code: flag a tree as "mutated" whenever two identical
// hashes are paired at any level (a legitimate odd-count duplicate is paired with itself, not with a real copy).
import * as B from "./_btc.js";
import { seg, onSeg } from "./_viz.js";

const txid = (i) => B.hex(B.reverse(B.hash256(B.utf8(`Satoshi Path demo tx #${i}`))));
function rootAndMutated(list) { // mirrors Core's ComputeMerkleRoot(…, &mutated) logic
  let level = list.map((t) => B.reverse(B.unhex(t))), mutated = false;
  while (level.length > 1) {
    for (let i = 0; i + 1 < level.length; i += 2) if (B.hex(level[i]) === B.hex(level[i + 1])) mutated = true;
    if (level.length % 2) level = [...level, level[level.length - 1]];
    const next = [];
    for (let i = 0; i < level.length; i += 2) next.push(B.hash256(B.concat(level[i], level[i + 1])));
    level = next;
  }
  return { root: B.hex(B.reverse(level[0])), mutated };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🐛 CVE-2012-2459 <small>${T("两份不同的交易列表，同一个默克尔根", "two different transaction lists, one Merkle root")}</small></div>
    <div class="demo-block">${seg("mdc", [["3", T("3 笔 vs 复制成 4 笔", "3 txs vs 4 with a copy")], ["5", T("5 笔 vs 复制成 6 笔", "5 txs vs 6 with a copy")], ["6", T("6 笔 vs 复制成 8 笔", "6 txs vs 8 with copies")]], "3")}</div>
    <div class="demo-grid" id="md-cols"></div>
    <div class="demo-log" id="md-log"></div>
    <p class="demo-tip">${T("看什么：两边的根一字不差，所以区块头和区块哈希也一样。区别只在“mutated”标记：变异的列表里有两个真实存在的相同哈希被配成了一对。Bitcoin Core 用这个标记拒绝变异的区块数据，而不把区块哈希拉黑。", "What to notice: the two roots are identical, so the headers and block hashes are too. The only difference is the “mutated” flag: in the mutated list, two genuinely present identical hashes get paired. Bitcoin Core uses that flag to reject the mutated block data without blacklisting the block hash.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  function run(k) {
    const base = Array.from({ length: k }, (_, i) => txid(i));
    const mut = k === 6 ? [...base, base[4], base[5]] : [...base, base[k - 1]];
    const a = rootAndMutated(base), b = rootAndMutated(mut);
    const col = (title, list, r, cls) => `<div class="demo-block"><div class="demo-label">${title}</div><div class="hexview">${list.map((t, i) => `<div><span class="hx ${i >= k ? "c5" : "c1"}">#${i} ${t.slice(0, 16)}…</span></div>`).join("")}</div>
      <div class="kv"><span class="k">${T("默克尔根", "Merkle root")}</span><span class="v hl">${r.root.slice(0, 24)}…</span><span class="k">mutated</span><span class="v"><span class="tag ${r.mutated ? "bad" : "ok"}">${r.mutated}</span></span></div><div class="demo-meta">${cls}</div></div>`;
    $("#md-cols").innerHTML = col(T(`合法区块：${k} 笔交易`, `Valid block: ${k} transactions`), base, a, T("奇数层的最后一个节点和“自己”配对。", "An odd level's last node is paired with itself."))
      + col(T(`变异区块：${mut.length} 笔，末尾是重复的交易`, `Mutated block: ${mut.length} transactions, ending in duplicates`), mut, b, T("同一笔交易出现两次：这个区块无效。", "The same transaction appears twice: this block is invalid."));
    $("#md-log").innerHTML = `<div class="${a.root === b.root ? "bad" : "ok"}">${a.root === b.root ? "⚠️ " + T("两个根完全相同：", "The roots are identical: ") + `<code>${a.root}</code>` : T("根不同。", "The roots differ.")}</div>
      <div>${T("早期节点收到变异版后判定无效，并把这个区块哈希记入“无效”缓存，于是之后到来的合法区块（同一个哈希）也被拒绝。", "Early nodes that received the mutated version marked it invalid and cached its block hash as bad, so the genuine block arriving later — with the same hash — was rejected too.")}</div>`;
  }
  onSeg(root, "mdc", (v) => run(+v));
  run(3);
}
