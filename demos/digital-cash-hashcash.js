// Inline demo · digital-cash-hashcash — mint a real Hashcash-style stamp.
// Search counters until SHA-256(stamp) starts with k zero bits (Adam Back's 1997 idea; the original used SHA-1,
// Bitcoin uses SHA-256). Expected work 2^k hashes; verification = 1 hash.
import { sha256, utf8, hex } from "./_btc.js";
import { slider, tex, typeset, texNum, fmt } from "./_viz.js";

const lz = (b) => { let n = 0; for (const x of b) { if (x === 0) { n += 8; continue; } n += Math.clz32(x) - 24; break; } return n; };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);

  root.innerHTML = `<div class="demo">
    <div class="demo-head">✉️ ${T("铸一张 Hashcash 邮票", "Mint a Hashcash stamp")} <small>${T("真算 SHA-256", "real SHA-256")}</small></div>
    <div class="demo-grid">
      <div class="demo-block">
        <label class="demo-label" for="hc-res">${T("收件人（资源）", "Recipient (resource)")}</label>
        <input class="demo-inp mono" id="hc-res" value="bob@example.com">
      </div>
      <div class="demo-block">${slider("hc-k", T("要求的前导零比特 k", "Required leading zero bits k"), 4, 20, 1, 16)}</div>
    </div>
    <div class="kv" id="hc-kv"></div>
    <div class="demo-btns">
      <button class="demo-btn" id="hc-go">⛏️ ${T("开始铸造", "Mint")}</button>
      <button class="demo-btn" id="hc-ver" disabled>✔️ ${T("验证（算 1 次哈希）", "Verify (1 hash)")}</button>
    </div>
    <div class="demo-bar"><span id="hc-bar"></span></div>
    <div class="demo-out demo-out-sm" id="hc-out">${T("还没有邮票。", "No stamp yet.")}</div>
    <div class="stat-row" id="hc-stats"></div>
    <p class="demo-tip">${T("同一个 k 多铸几次：每次的尝试次数差别很大（有时几百次就中，有时要好几倍），但平均值会靠近 2ᵏ。k 每加 1，平均工作量翻倍，验证却始终只要 1 次。", "Mint several stamps at the same k: the number of tries varies wildly (sometimes a few hundred, sometimes several times the average), but the average settles near 2ᵏ. Each +1 to k doubles the average work, while verifying always takes a single hash.")}</p>
  </div>`;

  const $ = (s) => root.querySelector(s);
  let runs = [], lastStamp = null, busy = false;

  function info() {
    const k = +$("#hc-k").value;
    $("#hc-k-v").textContent = k;
    $("#hc-kv").innerHTML = `
      <span class="k">${T("单次成功概率", "Chance per try")}</span><span class="v">${tex(`2^{-${k}} = ${texNum(2 ** -k)}`)}</span>
      <span class="k">${T("期望尝试次数", "Expected tries")}</span><span class="v hl">${tex(`2^{${k}} = ${(2 ** k).toLocaleString("en-US").replace(/,/g, "{,}")}`)}</span>
      <span class="k">${T("按 50 万次/秒估算", "At ~500k hashes/s")}</span><span class="v">≈ ${fmt((2 ** k) / 5e5)} ${T("秒", "s")}</span>`;
    typeset($("#hc-kv"));
  }
  function stats() {
    const k = +$("#hc-k").value;
    const mine = runs.filter((x) => x.k === k);
    if (!mine.length) { $("#hc-stats").innerHTML = ""; return; }
    const avg = mine.reduce((a, x) => a + x.tries, 0) / mine.length;
    $("#hc-stats").innerHTML = `
      <div class="stat"><div class="k">${T("本次尝试次数", "Tries this time")}</div><div class="v acc">${mine[mine.length - 1].tries.toLocaleString("en-US")}</div></div>
      <div class="stat"><div class="k">${T(`k = ${k} 已铸 ${mine.length} 张，平均`, `k = ${k}: ${mine.length} stamp(s), average`)}</div><div class="v">${Math.round(avg).toLocaleString("en-US")}</div><div class="s">${T("理论", "theory")} ${(2 ** k).toLocaleString("en-US")}</div></div>
      <div class="stat"><div class="k">${T("平均 / 理论", "Average / theory")}</div><div class="v">${(avg / 2 ** k).toFixed(2)}</div><div class="s">${T("张数越多越接近 1", "closer to 1 with more stamps")}</div></div>`;
  }

  $("#hc-k").addEventListener("input", () => { info(); stats(); });
  $("#hc-go").addEventListener("click", async () => {
    if (busy) return;
    busy = true; $("#hc-go").disabled = true; $("#hc-ver").disabled = true;
    const k = +$("#hc-k").value, res = ($("#hc-res").value || "bob@example.com").trim().slice(0, 60);
    const rand = Math.floor(Math.random() * 1e9).toString(36);
    const t0 = performance.now();
    let counter = 0, found = null;
    const expected = 2 ** k;
    while (!found && root.isConnected) {
      for (let j = 0; j < 4000; j++) {
        const stamp = `1:${k}:260926:${res}::${rand}:${counter.toString(16)}`;
        const h = sha256(utf8(stamp));
        counter++;
        if (lz(h) >= k) { found = { stamp, h }; break; }
      }
      $("#hc-bar").style.width = `${Math.min(100, (counter / (3 * expected)) * 100)}%`;
      $("#hc-out").textContent = T(`已尝试 ${counter.toLocaleString("en-US")} 次…`, `${counter.toLocaleString("en-US")} tries so far…`);
      if (!found) await new Promise((r) => setTimeout(r));
    }
    busy = false; $("#hc-go").disabled = false;
    if (!found) return;
    const secs = (performance.now() - t0) / 1000;
    runs.push({ k, tries: counter });
    lastStamp = found.stamp;
    $("#hc-bar").style.width = "100%";
    const hx = hex(found.h), zHex = Math.floor(k / 4);
    $("#hc-out").innerHTML = `${T("邮票", "Stamp")}: <b>${lastStamp.replace(/</g, "&lt;")}</b><br>SHA-256: <b style="color:var(--green)">${hx.slice(0, zHex)}</b>${hx.slice(zHex)}<br>${T(`找到了！第 ${counter.toLocaleString("en-US")} 次尝试，用时 ${secs.toFixed(2)} 秒。`, `Found on try ${counter.toLocaleString("en-US")} in ${secs.toFixed(2)} s.`)}`;
    $("#hc-ver").disabled = false;
    stats();
  });
  $("#hc-ver").addEventListener("click", () => {
    if (!lastStamp) return;
    const t0 = performance.now();
    const h = sha256(utf8(lastStamp));
    const us = (performance.now() - t0) * 1000;
    const k = +lastStamp.split(":")[1];
    const ok = lz(h) >= k;
    $("#hc-out").innerHTML += `<br>${ok ? "✔️" : "✗"} ${T(`验证：1 次哈希，约 ${us.toFixed(0)} 微秒，前导零比特 ${lz(h)} ≥ ${k}`, `Verified with 1 hash in about ${us.toFixed(0)} µs: ${lz(h)} leading zero bits ≥ ${k}`)}`;
  });
  info();
}
