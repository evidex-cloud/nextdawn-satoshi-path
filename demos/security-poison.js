// Inline demo · security-poison — how cheap is a look-alike address? Live search for a bech32 address whose first a data
// characters and last b characters match Bob's. For speed we hash random 20-byte programs (no private key behind them);
// a real attacker generates key pairs instead so they can spend what you send — same idea, more work per try.
import { segwitAddress, randomBytes } from "./_btc.js";
import { slider, tex, typeset } from "./_viz.js";
import { BOB } from "./_cast.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const target = BOB.receive[0];
  root.innerHTML = `<div class="demo">
    <div class="demo-head">☠️ ${T("地址投毒：伪造一个“长得像”的地址要多少次？", "Address poisoning: how many tries to fake a look-alike?")}</div>
    <div class="demo-grid">
      <div class="demo-block">${slider("po-a", T("匹配 bc1q 之后的前几个字符", "Match the first characters after bc1q"), 0, 3, 1, 2)}</div>
      <div class="demo-block">${slider("po-b", T("匹配最后几个字符", "Match the last characters"), 0, 3, 1, 1)}</div>
    </div>
    <div id="po-f"></div>
    <div class="demo-btns"><button class="demo-btn" id="po-go">🔍 ${T("开始真实搜索", "Run a real search")}</button><span class="demo-meta" id="po-st"></span></div>
    <div class="kv" id="po-res"></div>
    <div id="po-tab"></div>
    <p class="demo-tip">${T("先用 2 + 1 个字符搜一次，几乎瞬间就能找到。再把两个滑块加到 2 + 2，要试上百万次。然后看下面的表：只核对首尾各 4 个字符时，攻击者大约 18 分钟就能造出一个；核对完整地址，则需要约 2¹⁶⁰ 次。本演示的“假地址”由随机字节生成，背后没有私钥。", "Search with 2 + 1 characters: it's found almost instantly. Raise to 2 + 2 and it takes around a million tries. Then read the table: if you only check 4 characters at each end, an attacker needs about 18 minutes; check the whole address and it takes about 2¹⁶⁰ tries. The fake addresses here come from random bytes and have no private key behind them.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let running = false;

  function params() {
    let a = +$("#po-a").value, b = +$("#po-b").value;
    if (a + b > 4) { b = 4 - a; $("#po-b").value = b; }
    $("#po-a-v").textContent = a; $("#po-b-v").textContent = b;
    return { a, b };
  }
  function info() {
    const { a, b } = params(), k = a + b;
    $("#po-f").innerHTML = tex(`N \\approx 32^{k} = 32^{${k}} = ${(32 ** k).toLocaleString("en-US").replace(/,/g, "{,}")}`, true);
    typeset($("#po-f"));
    const rows = [4, 6, 8, 10, 12].map((kk) => {
      const n = 32 ** kk, s = n / 1e9;
      const tm = s < 1 ? T("不到 1 秒", "< 1 s") : s < 60 ? `${s.toFixed(1)} ${T("秒", "s")}` : s < 3600 ? `${(s / 60).toFixed(0)} ${T("分钟", "min")}` : s < 86400 * 365 ? `${(s / 86400).toFixed(1)} ${T("天", "days")}` : `${Math.round(s / 86400 / 365).toLocaleString("en-US")} ${T("年", "years")}`;
      return `<tr style="border-top:1px solid var(--line)"><td style="padding:4px">${kk / 2} + ${kk / 2}</td><td style="padding:4px">${n.toExponential(1)}</td><td style="padding:4px">${tm}</td></tr>`;
    }).join("");
    $("#po-tab").innerHTML = `<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:13px">
      <tr><th style="text-align:left;padding:4px">${T("只核对首 + 尾字符数", "Checked (start + end)")}</th><th style="text-align:left;padding:4px">${T("平均尝试次数", "Average tries")}</th><th style="text-align:left;padding:4px">${T("按 10⁹ 次/秒（示意）", "At 10⁹ tries/s (illustrative)")}</th></tr>
      ${rows}
      <tr style="border-top:1px solid var(--line)"><td style="padding:4px">${T("完整地址", "Whole address")}</td><td style="padding:4px">≈ 2¹⁶⁰</td><td style="padding:4px">${T("不可能", "impossible")}</td></tr></table></div>`;
  }
  const hl = (addr, a, b) => {
    const s = 4, e = addr.length - b;
    return `${addr.slice(0, s)}<b style="color:var(--red)">${addr.slice(s, s + a)}</b>${addr.slice(s + a, e)}<b style="color:var(--red)">${addr.slice(e)}</b>`;
  };
  async function search() {
    if (running) return;
    running = true;
    const { a, b } = params();
    const pre = target.slice(4, 4 + a), suf = b ? target.slice(-b) : "";
    let n = 0, found = null;
    const t0 = performance.now();
    while (!found && root.isConnected && n < 3e6) {
      for (let i = 0; i < 4000; i++) {
        const x = segwitAddress(randomBytes(20), 0, "bc"); n++;
        if (x.slice(4, 4 + a) === pre && (!b || x.endsWith(suf))) { found = x; break; }
      }
      $("#po-st").textContent = T(`已尝试 ${n.toLocaleString("en-US")} 次…`, `${n.toLocaleString("en-US")} tries…`);
      await new Promise((r) => setTimeout(r));
    }
    running = false;
    if (!root.isConnected) return;
    const secs = (performance.now() - t0) / 1000;
    $("#po-st").textContent = found ? T(`找到了！尝试 ${n.toLocaleString("en-US")} 次，用时 ${secs.toFixed(2)} 秒（期望 ${(32 ** (a + b)).toLocaleString("en-US")} 次）`, `Found! ${n.toLocaleString("en-US")} tries in ${secs.toFixed(2)} s (expected ${(32 ** (a + b)).toLocaleString("en-US")})`) : T("没找到，再试一次", "Not found; try again");
    $("#po-res").innerHTML = found ? `<span class="k">${T("Bob 的地址", "Bob's address")}</span><span class="v">${hl(target, a, b)}</span>
      <span class="k">${T("伪造地址", "Look-alike")}</span><span class="v">${hl(found, a, b)}</span>` : "";
  }
  root.querySelectorAll("input").forEach((el) => el.addEventListener("input", info));
  $("#po-go").addEventListener("click", search);
  info();
}
