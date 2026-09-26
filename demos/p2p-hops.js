// Inline demo · p2p-hops — how many relay hops does gossip need to reach N nodes?
// Builds a real random graph (each node opens d/2 random connections, so the average degree is ≈ d),
// runs a breadth-first search from one node and compares the measured hop counts with h ≈ ln N / ln d.
import { barChart, slider, tex, typeset, fmt } from "./_viz.js";
import { rng } from "./_btc.js";

const SIZES = [100, 300, 1000, 3000, 10000, 25000, 100000];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🔁 ${T("几跳传遍全网？", "How many hops to reach everyone?")} <small>${T("真的造一张随机网络，再做广度优先搜索", "builds a real random network and runs a breadth-first search")}</small></div>
    <div class="demo-grid">
      <div class="demo-block">${slider("ph-n", T("节点数 N", "Nodes N"), 0, SIZES.length - 1, 1, 5)}</div>
      <div class="demo-block">${slider("ph-d", T("每个节点的连接数 d", "Connections per node d"), 2, 16, 2, 8)}</div>
    </div>
    <div id="ph-f"></div>
    <div class="stat-row" id="ph-s"></div>
    <div id="ph-c"></div>
    <p class="demo-tip">${T("把 N 从 1,000 拉到 100,000（100 倍），最远跳数只多两三跳：跳数随 N 的对数增长。再把 d 调到 2，网络会变成一串细长的链，跳数暴涨，还有节点完全连不上。", "Move N from 1,000 to 100,000 (100×) and the farthest node is only two or three hops further: hops grow with the logarithm of N. Now set d to 2: the network turns into long thin chains, hop counts explode, and some nodes are cut off entirely.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  function run() {
    const N = SIZES[+$("#ph-n").value], d = +$("#ph-d").value;
    $("#ph-n-v").textContent = N.toLocaleString("en-US");
    $("#ph-d-v").textContent = d;
    const r = rng(N * 31 + d);
    const adj = Array.from({ length: N }, () => []);
    const k = d / 2;
    for (let i = 0; i < N; i++) for (let c = 0; c < k; c++) { let j = Math.floor(r() * N); if (j === i) j = (j + 1) % N; adj[i].push(j); adj[j].push(i); }
    const dist = new Int32Array(N).fill(-1);
    dist[0] = 0;
    const queue = new Int32Array(N);
    let head = 0, tail = 0;
    queue[tail++] = 0;
    while (head < tail) { const u = queue[head++]; for (const v of adj[u]) if (dist[v] < 0) { dist[v] = dist[u] + 1; queue[tail++] = v; } }
    const hist = [];
    let reached = 0, sum = 0, max = 0;
    for (let i = 0; i < N; i++) if (dist[i] >= 0) { reached++; sum += dist[i]; max = Math.max(max, dist[i]); hist[dist[i]] = (hist[dist[i]] || 0) + 1; }
    const est = Math.log(N) / Math.log(d);
    $("#ph-f").innerHTML = tex(`h \\approx \\frac{\\ln N}{\\ln d} = \\frac{\\ln ${N}}{\\ln ${d}} = \\frac{${Math.log(N).toFixed(2)}}{${Math.log(d).toFixed(2)}} \\approx ${est.toFixed(1)}\\ \\text{${en ? "hops" : "跳"}}`, true);
    typeset($("#ph-f"));
    $("#ph-s").innerHTML = `
      <div class="stat"><div class="k">${T("公式估计", "Formula estimate")}</div><div class="v acc">${est.toFixed(1)}</div></div>
      <div class="stat"><div class="k">${T("实测平均跳数", "Measured average hops")}</div><div class="v">${(sum / Math.max(1, reached - 1)).toFixed(2)}</div></div>
      <div class="stat"><div class="k">${T("实测最远跳数", "Measured farthest node")}</div><div class="v">${max}</div></div>
      <div class="stat"><div class="k">${T("连得上的节点", "Nodes reachable at all")}</div><div class="v ${reached < N ? "neg" : "pos"}">${((reached / N) * 100).toFixed(reached < N ? 1 : 0)}%</div><div class="s">${reached < N ? `${fmt(N - reached)} ${T("个被孤立", "isolated")}` : T("全部", "all of them")}</div></div>`;
    const bars = [];
    for (let h = 0; h <= max; h++) bars.push({ label: String(h), value: hist[h] || 0, cls: h === Math.round(sum / Math.max(1, reached - 1)) ? 0 : 1 });
    $("#ph-c").innerHTML = barChart({ bars, H: 190, xlabel: T("离源节点的跳数（纵轴：节点个数）", "hops from the source (y: number of nodes)"), yfmt: (v) => fmt(v) });
  }
  ["#ph-n", "#ph-d"].forEach((s) => $(s).addEventListener("input", run));
  run();
}
