// Main demo · hashing — a real SHA-256 lab.
// Hash any text with SHA-256 / SHA256d / HASH160 / a BIP340 tagged hash; compare two messages bit by bit
// (a 16×16 grid of the 256 output bits); run many random one-bit flips and compare the histogram of
// flipped output bits with the Binomial(256, ½) law predicted for an ideal hash.
import * as B from "./_btc.js";
import { seg, onSeg, lineChart } from "./_viz.js";

const popcnt = (x) => { let c = 0; while (x) { c += x & 1; x >>>= 1; } return c; };
const hamming = (a, b) => a.reduce((s, x, i) => s + popcnt(x ^ b[i]), 0);
const LNF = [0]; for (let i = 1; i <= 256; i++) LNF[i] = LNF[i - 1] + Math.log(i);
const binom = (k) => Math.exp(LNF[256] - LNF[k] - LNF[256 - k] - 256 * Math.LN2);

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧪 ${T("SHA-256 实验台", "SHA-256 lab")} <small>${T("全部真算，不联网", "everything computed for real, offline")}</small></div>
    <div class="demo-block">
      <div class="demo-label">${T("哈希函数", "Hash function")}</div>
      ${seg("hhf", [["sha256", "SHA-256"], ["sha256d", "SHA256d"], ["hash160", "HASH160"], ["tagged", T("标签哈希", "tagged hash")]], "sha256")}
      <div id="hh-tagw" style="display:none;margin-top:8px"><label class="demo-label" for="hh-tag">${T("标签（tag）", "Tag")}</label><input class="demo-inp mono" id="hh-tag" value="BIP0340/challenge" spellcheck="false"></div>
    </div>
    <div class="demo-grid">
      <div class="demo-block"><label class="demo-label" for="hh-a">${T("消息 A", "Message A")}</label><textarea class="demo-ta mono" id="hh-a" rows="2" spellcheck="false">Alice pays Bob 100000 sat</textarea><div class="demo-out demo-out-sm" id="hh-ha"></div></div>
      <div class="demo-block"><label class="demo-label" for="hh-b">${T("消息 B", "Message B")}</label><textarea class="demo-ta mono" id="hh-b" rows="2" spellcheck="false">Alice pays Bob 100001 sat</textarea><div class="demo-out demo-out-sm" id="hh-hb"></div></div>
    </div>
    <div class="demo-btns">
      <button type="button" class="demo-btn" id="hh-flip">🎲 ${T("B = A 随机翻转 1 个比特", "B = A with one random bit flipped")}</button>
      <button type="button" class="demo-btn" id="hh-same">⟲ ${T("B = A（完全相同）", "B = A (identical)")}</button>
    </div>
    <div class="demo-meta" id="hh-diffnote"></div>
    <div class="chart" id="hh-grid"></div>
    <div class="stat-row" id="hh-stats"></div>
    <div class="demo-block">
      <div class="demo-label">${T("大量实验：对消息 A 随机翻转 1 个比特，重复 2,000 次，统计每次有多少个输出比特变了", "Mass experiment: flip one random bit of message A, 2,000 times, and count how many output bits change each time")}</div>
      <div class="demo-btns"><button type="button" class="demo-btn" id="hh-run">📊 ${T("运行 2,000 次", "Run 2,000 flips")}</button><span class="demo-meta" id="hh-status"></span></div>
      <div id="hh-hist"></div>
    </div>
    <p class="demo-tip">${T("试试：点“随机翻转 1 个比特”几次，每次大约有 128 个格子变橙，位置毫无规律；再点“完全相同”，一个都不变（确定性）。最后跑 2,000 次实验，柱子会贴着理想哈希的二项分布曲线，平均 128、多数落在 112 到 144 之间。", "Try it: click “one random bit flipped” a few times — each time about 128 cells turn orange, in no visible pattern. Click “identical” and none change (determinism). Then run the 2,000-flip experiment: the dots hug the binomial curve of an ideal hash, averaging 128 with most results between 112 and 144.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let fn = "sha256";
  let bBytesOverride = null; // raw bytes for B when a flipped bit makes it invalid UTF-8

  const H = (bytes) => {
    if (fn === "sha256") return B.sha256(bytes);
    if (fn === "sha256d") return B.hash256(bytes);
    if (fn === "hash160") return B.hash160(bytes);
    return B.taggedHash($("#hh-tag").value, bytes);
  };
  const bytesA = () => B.utf8($("#hh-a").value);
  const bytesB = () => bBytesOverride || B.utf8($("#hh-b").value);

  function grid(ha, hb) {
    const nbits = ha.length * 8, cols = 16, rows = nbits / cols, cs = 22, W = cols * cs + 20, Hh = rows * cs + 20;
    let g = "";
    for (let i = 0; i < nbits; i++) {
      const bit = (x) => (x[i >> 3] >> (7 - (i & 7))) & 1;
      const d = bit(ha) !== bit(hb);
      g += `<rect x="${10 + (i % cols) * cs}" y="${10 + Math.floor(i / cols) * cs}" width="${cs - 3}" height="${cs - 3}" rx="3" class="${d ? "fx-fill-orange" : "fx-fill-muted"}"><title>bit ${i}: ${bit(ha)} → ${bit(hb)}</title></rect>`;
    }
    return `<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="bit grid" style="max-width:380px;margin:0 auto;display:block">${g}</svg>`;
  }

  function run() {
    $("#hh-tagw").style.display = fn === "tagged" ? "" : "none";
    const a = bytesA(), b = bytesB();
    const ha = H(a), hb = H(b);
    $("#hh-ha").textContent = B.hex(ha);
    $("#hh-hb").textContent = B.hex(hb);
    const d = hamming(ha, hb), nbits = ha.length * 8;
    const inDiff = a.length === b.length ? hamming(a, b) : null;
    $("#hh-diffnote").textContent = inDiff === 0
      ? T("两条消息完全相同，所以指纹也完全相同。", "The two messages are identical, so the fingerprints are identical.")
      : inDiff != null
        ? T(`输入只差 ${inDiff} 个比特（共 ${a.length * 8} 个）。下面每个格子是一个输出比特，橙色表示 A 和 B 在这一位不同：`, `The inputs differ in just ${inDiff} bit(s) out of ${a.length * 8}. Each cell below is one output bit; orange means A and B differ there:`)
        : T("两条消息长度不同。下面每个格子是一个输出比特，橙色表示不同：", "The messages have different lengths. Each cell below is one output bit; orange means they differ:");
    $("#hh-grid").innerHTML = grid(ha, hb);
    $("#hh-stats").innerHTML = `
      <div class="stat"><div class="k">${T("不同的输出比特", "Output bits that differ")}</div><div class="v acc">${d} / ${nbits}</div><div class="s">${T("理想哈希期望", "ideal hash expects")} ${nbits / 2} ± ${Math.sqrt(nbits / 4).toFixed(0)}</div></div>
      <div class="stat"><div class="k">${T("输出长度", "Output length")}</div><div class="v">${ha.length} ${T("字节", "bytes")}</div><div class="s">${nbits} ${T("比特", "bits")} · ${ha.length * 2} ${T("个十六进制字符", "hex chars")}</div></div>
      <div class="stat"><div class="k">${T("输入长度", "Input length")}</div><div class="v">${a.length} ${T("字节", "bytes")}</div><div class="s">${T("输出长度与输入无关", "output size doesn't depend on it")}</div></div>`;
  }

  function flipOne(bytes, r = Math.random()) {
    const out = Uint8Array.from(bytes.length ? bytes : [0]);
    const pos = Math.floor(r * out.length * 8);
    out[pos >> 3] ^= 1 << (7 - (pos & 7));
    return { out, pos };
  }
  $("#hh-flip").addEventListener("click", () => {
    const { out, pos } = flipOne(bytesA());
    let txt = null;
    try { txt = new TextDecoder("utf-8", { fatal: true }).decode(out); } catch { txt = null; }
    if (txt != null && B.utf8(txt).length === out.length) { $("#hh-b").value = txt; bBytesOverride = null; }
    else { $("#hh-b").value = `hex:${B.hex(out)}`; bBytesOverride = out; }
    run();
    $("#hh-diffnote").textContent = T(`翻转了输入的第 ${pos} 个比特（第 ${pos >> 3} 个字节）。`, `Flipped input bit ${pos} (in byte ${pos >> 3}).`) + " " + $("#hh-diffnote").textContent;
  });
  $("#hh-same").addEventListener("click", () => { $("#hh-b").value = $("#hh-a").value; bBytesOverride = null; run(); });
  $("#hh-a").addEventListener("input", run);
  $("#hh-b").addEventListener("input", () => {
    const v = $("#hh-b").value;
    bBytesOverride = /^hex:[0-9a-f]*$/i.test(v) && v.length % 2 === 0 ? B.unhex(v.slice(4)) : null;
    run();
  });
  $("#hh-tag").addEventListener("input", run);
  onSeg(root, "hhf", (v) => { fn = v; run(); });

  $("#hh-run").addEventListener("click", async () => {
    const btn = $("#hh-run"); btn.disabled = true;
    const a = bytesA(), ha = H(a), nbits = ha.length * 8;
    const counts = new Array(nbits + 1).fill(0);
    const TOTAL = 2000;
    for (let i = 0; i < TOTAL && root.isConnected; i++) {
      counts[hamming(ha, H(flipOne(a).out))]++;
      if (i % 250 === 249) { $("#hh-status").textContent = `${i + 1} / ${TOTAL}`; await new Promise((r) => setTimeout(r)); }
    }
    const mean = counts.reduce((s, c, k) => s + c * k, 0) / TOTAL;
    const sd = Math.sqrt(counts.reduce((s, c, k) => s + c * (k - mean) ** 2, 0) / TOTAL);
    const inBand = counts.reduce((s, c, k) => s + (Math.abs(k - nbits / 2) <= Math.sqrt(nbits / 4) * 2 ? c : 0), 0) / TOTAL;
    const lo = Math.round(nbits / 2 - 4.5 * Math.sqrt(nbits / 4)), hi = Math.round(nbits / 2 + 4.5 * Math.sqrt(nbits / 4));
    const pmf = (k) => (nbits === 256 ? binom(Math.round(k)) : Math.exp(LNF[nbits] - LNF[Math.round(k)] - LNF[nbits - Math.round(k)] - nbits * Math.LN2));
    $("#hh-hist").innerHTML = lineChart({
      series: [
        { points: Array.from({ length: hi - lo + 1 }, (_, i) => [lo + i, TOTAL * pmf(lo + i)]), cls: 1, label: T(`理想哈希：二项分布 B(${nbits}, ½)`, `Ideal hash: Binomial(${nbits}, ½)`) },
        { points: counts.map((c, k) => [k, c]).filter(([k]) => k >= lo && k <= hi), cls: 0, dotsOnly: true, r: 3.5, label: T("实测", "Measured") },
      ],
      xmin: lo, xmax: hi, ymin: 0, H: 230, xlabel: T("翻转的输出比特数", "Output bits flipped"), xfmt: (v) => String(Math.round(v)),
      markers: [{ x: nbits / 2, label: `${nbits / 2}` }],
    }) + `<div class="demo-meta">${T(`平均 ${mean.toFixed(1)} 个，标准差 ${sd.toFixed(1)}（理论 ${nbits / 2} 和 ${Math.sqrt(nbits / 4).toFixed(1)}）；${(inBand * 100).toFixed(1)}% 的结果落在 ${nbits / 2} ± ${(2 * Math.sqrt(nbits / 4)).toFixed(0)} 之内（理论约 95%）。`, `Mean ${mean.toFixed(1)}, standard deviation ${sd.toFixed(1)} (theory: ${nbits / 2} and ${Math.sqrt(nbits / 4).toFixed(1)}); ${(inBand * 100).toFixed(1)}% of results fall within ${nbits / 2} ± ${(2 * Math.sqrt(nbits / 4)).toFixed(0)} (theory: about 95%).`)}</div>`;
    $("#hh-status").textContent = T("完成", "done");
    btn.disabled = false;
  });
  run();
}
