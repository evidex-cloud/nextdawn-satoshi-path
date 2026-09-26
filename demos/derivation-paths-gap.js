// Inline demo · derivation-paths-gap — how a restoring wallet scans a chain with a gap limit (BIP44: stop after 20
// consecutive unused addresses). Cells are Alice's real receive addresses m/84'/0'/0'/0/i, derived from Alice's zpub only.
import * as B from "./_btc.js";
import { seg, onSeg, slider } from "./_viz.js";
import { ALICE } from "./_cast.js";

const CELLS = 60;
const SCEN = {
  personal: [0, 1, 2, 3, 4, 7],
  shop: [0, 1, 2, 3, 34, 41],
  custom: [0, 1, 25],
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let scen = "shop", used = new Set(SCEN.shop), scanned = -1, stopAt = null, running = false, addrs = [];

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🔍 ${T("间隙上限（gap limit）扫描器", "Gap-limit scanner")} <small>${T("恢复钱包时怎样找币", "how a restored wallet finds coins")}</small></div>
    ${seg("gpscn", [["personal", T("个人日常使用", "Personal use")], ["shop", T("网店：30 张没付款的发票", "Shop: 30 unpaid invoices")], ["custom", T("自己点格子", "Click cells yourself")]], scen)}
    <div style="margin-top:8px">${slider("gp-lim", T("间隙上限 G（连续多少个空地址就停）", "Gap limit G (stop after this many unused in a row)"), 5, 50, 1, 20)}</div>
    <div id="gp-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(34px,1fr));gap:4px;margin:10px 0"></div>
    <div class="demo-btns"><button class="demo-btn" type="button" id="gp-scan">▶ ${T("像恢复中的钱包一样扫描", "Scan like a restoring wallet")}</button><span class="demo-meta" id="gp-addr"></span></div>
    <div class="demo-out demo-out-sm" id="gp-out"></div>
    <p class="demo-tip">${T("选“网店”：34 号和 41 号上的付款在 G = 20 时找不到，钱包会以为它们不存在。把 G 拉到 31 或更大再扫一次，两笔都回来了，代价是多派生、多查询一些地址。", "Pick “Shop”: with G = 20 the payments at #34 and #41 are never found, and the wallet acts as if they do not exist. Raise G to 31 or more and scan again: both come back, at the cost of deriving and querying more addresses.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  function draw() {
    const G = +$("#gp-lim").value;
    $("#gp-lim-v").textContent = G;
    $("#gp-grid").innerHTML = Array.from({ length: CELLS }, (_, i) => {
      const u = used.has(i), s = i <= scanned;
      const bg = u ? (s ? "var(--green-soft)" : "var(--red-soft)") : s ? "var(--blue-soft)" : "var(--surface-2)";
      const bd = u ? (s ? "var(--green)" : "var(--red)") : i === stopAt ? "var(--orange)" : "var(--line)";
      return `<button type="button" data-i="${i}" title="m/84'/0'/0'/0/${i}${addrs[i] ? " · " + addrs[i] : ""}" style="font:600 11px var(--mono);padding:6px 0;border-radius:6px;cursor:pointer;color:var(--ink);background:${bg};border:1.5px solid ${bd}">${i}${u ? "•" : ""}</button>`;
    }).join("");
  }
  function report() {
    const G = +$("#gp-lim").value;
    const list = [...used].sort((a, b) => a - b);
    const found = list.filter((i) => i <= scanned), missed = list.filter((i) => i > scanned);
    const last = found.length ? found[found.length - 1] : -1;
    $("#gp-out").innerHTML = `${T("派生并查询了", "Derived and queried")} <b>${scanned + 1}</b> ${T("个地址", "addresses")} = ${T("最后一个有币的序号", "last used index")} ${last} + 1 + G (${G}) · ` +
      `${T("找到", "found")} <b style="color:var(--green)">${found.length}</b> / ${list.length}` +
      (missed.length ? ` · <b style="color:var(--red)">${T("漏掉", "missed")}: ${missed.map((i) => "#" + i).join(", ")}</b> — ${T(`在 #${last + 1}…#${last + G} 连续 ${G} 个空地址后，钱包停止了扫描。`, `the wallet stopped after ${G} empty addresses in a row (#${last + 1}…#${last + G}).`)}` : ` · ${T("全部找到", "all found")} ✓`);
  }
  async function scan() {
    if (running) return;
    running = true; scanned = -1; stopAt = null;
    const G = +$("#gp-lim").value;
    let gap = 0;
    for (let i = 0; i < CELLS && root.isConnected; i++) {
      scanned = i;
      gap = used.has(i) ? 0 : gap + 1;
      if (gap >= G) { stopAt = i; break; }
      draw();
      await new Promise((r) => setTimeout(r, 18));
    }
    draw(); report();
    running = false;
  }
  $("#gp-grid").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-i]"); if (!b) return;
    const i = +b.dataset.i;
    $("#gp-addr").textContent = `…/0/${i} = ${addrs[i] || "…"}`;
    if (scen !== "custom") return;
    used.has(i) ? used.delete(i) : used.add(i);
    scanned = -1; stopAt = null; draw(); $("#gp-out").textContent = "";
  });
  onSeg(root, "gpscn", (v) => { scen = v; used = new Set(SCEN[v]); scanned = -1; stopAt = null; draw(); $("#gp-out").textContent = ""; });
  $("#gp-lim").addEventListener("input", () => { scanned = -1; stopAt = null; draw(); $("#gp-out").textContent = ""; });
  $("#gp-scan").addEventListener("click", scan);
  draw();
  // derive the real addresses from the zpub alone, in small chunks so the page stays responsive
  (async () => {
    const chain = B.ckd(B.parseExtendedKey(ALICE.zpub), 0);
    for (let i = 0; i < CELLS && root.isConnected; i++) {
      addrs[i] = B.p2wpkhAddress(B.ckd(chain, i).pub);
      if (i % 10 === 9) await new Promise((r) => setTimeout(r));
    }
    if (root.isConnected) { draw(); $("#gp-addr").textContent = `…/0/0 = ${addrs[0]}`; }
  })();
}
