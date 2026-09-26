// Main demo · wallets — "what your wallet sees".
// Tab 1: Alice's full wallet (Alice's two real UTXOs, balance = Σ values, signer present).
// Tab 2: a watch-only wallet built from an extended public key: real BIP32 public derivation (xpub/ypub/zpub → address type),
//        matched against Alice's coins; signing fails because there is no private key.
// Tab 3: where the private key lives in five common setups.
import * as B from "./_btc.js";
import { seg, onSeg, tex, typeset, esc } from "./_viz.js";
import { ALICE, BOB, ALICE_UTXOS, PRICE_USD } from "./_cast.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);

  root.innerHTML = `<div class="demo">
    <div class="demo-head">👛 ${T("你的钱包看到了什么", "What your wallet sees")} <small>${T("Alice 的真实教学钱包", "Alice's real teaching wallet")}</small></div>
    ${seg("wv", [["full", T("完整钱包", "Full wallet")], ["watch", T("观察钱包（只有 zpub）", "Watch-only (zpub only)")], ["where", T("私钥住在哪", "Where the key lives")]], "full")}
    <div id="wv-body" style="margin-top:14px"></div>
    <p class="demo-tip">${T("先在“完整钱包”里取消勾选一枚币，看余额怎样变化；再切到“观察钱包”：只凭一串 zpub 就能推导出和 Alice 一模一样的地址并找到这些币，但点“试着签名”会失败。最后在“私钥住在哪”里比较五种方案被偷或被冻结的方式。", "In “Full wallet”, untick a coin and watch the balance change. Then open “Watch-only”: a zpub alone derives exactly Alice's addresses and finds the coins, but “Try to sign” fails. Finally, compare in “Where the key lives” how each of five setups can be robbed or frozen.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const body = $("#wv-body");
  const usd = (s) => (s * PRICE_USD / 1e8).toLocaleString("en-US", { maximumFractionDigits: 2 });

  // ---------- tab 1: full wallet ----------
  function full() {
    body.innerHTML = `
      <div class="demo-label">${T("钱包在链上找到的币（UTXO）", "Coins (UTXOs) the wallet found on chain")}</div>
      <div id="wv-coins"></div>
      <div id="wv-sum"></div>
      <div class="kv">
        <span class="k">🔒 ${T("钥匙库", "Key store")}</span><span class="v">${T("12 个单词 → 种子 → 私钥（加密保存在本机）", "12 words → seed → private keys (encrypted on this device)")}</span>
        <span class="k">✍️ ${T("签名器", "Signer")}</span><span class="v hl">${T("可用：本机有私钥，能直接花钱", "available: this device holds the keys and can spend")}</span>
        <span class="k">🌐 ${T("数据来源", "Data source")}</span><span class="v">${T("你的节点或某台服务器（它会知道这些地址）", "your node or some server (which learns these addresses)")}</span>
      </div>`;
    const box = body.querySelector("#wv-coins"), sumEl = body.querySelector("#wv-sum");
    box.innerHTML = ALICE_UTXOS.map((u, i) => `
      <label class="demo-check" style="margin:6px 0"><input type="checkbox" data-i="${i}" checked>
        <span><b>${u.value.toLocaleString("en-US")}</b> ${T("聪", "sats")} · <code>${B.short(u.address, 10)}</code> · <small>${u.path} · ${en ? u.story.en : u.story.zh}</small></span></label>`).join("");
    const sum = () => {
      const on = [...box.querySelectorAll("input")].filter((c) => c.checked).map((c) => ALICE_UTXOS[+c.dataset.i].value);
      const total = on.reduce((a, b) => a + b, 0);
      sumEl.innerHTML = `${tex(`\\text{${T("余额", "balance")}} = \\sum_i v_i = ${on.length ? on.map((v) => v.toLocaleString("en-US").replace(/,/g, "{,}")).join(" + ") : "0"} = ${total.toLocaleString("en-US").replace(/,/g, "{,}")}\\ \\text{${T("聪", "sats")}}`, true)}
        <div class="demo-meta">${T(`≈ ${usd(total)} 美元（示意价格 1 BTC = 100,000 美元）。`, `≈ USD ${usd(total)} (illustrative price 1 BTC = USD 100,000).`)} ${total < 100000 ? T("不够付 Bob 的 100,000 聪了。", "Not enough to pay Bob's 100,000 sats.") : T("足够付 Bob 的 100,000 聪，但需要两枚币一起花。", "Enough for Bob's 100,000 sats, but only by spending both coins.")}</div>`;
      typeset(sumEl);
    };
    box.querySelectorAll("input").forEach((c) => c.addEventListener("change", sum));
    sum();
  }

  // ---------- tab 2: watch-only ----------
  const TYPES = { xpub: "P2PKH", ypub: "P2SH-P2WPKH", zpub: "P2WPKH", tpub: "P2PKH" };
  const addrOf = (kind, pub) => kind === "zpub" ? B.p2wpkhAddress(pub) : kind === "ypub" ? B.p2shP2wpkhAddress(pub) : B.p2pkhAddress(pub, kind === "tpub" ? "test" : "main");
  const known = new Map(ALICE_UTXOS.map((u) => [u.address, u.value]));
  function watch() {
    body.innerHTML = `
      <label class="demo-label" for="wv-x">${T("粘贴一个账户级扩展公钥（xpub / ypub / zpub）", "Paste an account-level extended public key (xpub / ypub / zpub)")}</label>
      <textarea class="demo-ta mono" id="wv-x" rows="3">${ALICE.zpub}</textarea>
      <div class="demo-btns">
        <button class="demo-btn" data-k="alice">👩 ${T("Alice 的 zpub", "Alice's zpub")}</button>
        <button class="demo-btn" data-k="bob">🧑 ${T("Bob 的 zpub", "Bob's zpub")}</button>
        <button class="demo-btn" id="wv-sign">✍️ ${T("试着签名一笔付款", "Try to sign a payment")}</button>
        <button class="demo-btn" id="wv-hard">🔐 ${T("试着推导强化子密钥", "Try a hardened child")}</button>
      </div>
      <div id="wv-list"></div>
      <div class="demo-log" id="wv-log"><span>${T("观察钱包没有私钥，只能看，不能花。", "A watch-only wallet has no private keys: it can look, not spend.")}</span></div>`;
    let node = null;
    const xEl = body.querySelector("#wv-x"), listEl = body.querySelector("#wv-list"), logEl = body.querySelector("#wv-log");
    const run = () => {
      const s = xEl.value.trim();
      const kind = s.slice(0, 4);
      try {
        node = B.parseExtendedKey(s);
        if (node.priv != null) throw new Error(T("这是扩展私钥！观察钱包只需要公钥。永远不要把 xprv 粘贴到网页里。", "That's an extended PRIVATE key! Watch-only needs only the public one. Never paste an xprv into a web page."));
        if (!TYPES[kind]) throw new Error(T("暂不支持这种前缀", "Unsupported prefix"));
      } catch (e) { node = null; listEl.innerHTML = `<div class="demo-warn">${esc(e.message)}</div>`; return; }
      const rows = [];
      let bal = 0;
      for (const [chain, n] of [[0, 4], [1, 2]]) {
        const c = B.ckd(node, chain);
        for (let i = 0; i < n; i++) {
          const a = addrOf(kind, B.ckd(c, i).pub), v = known.get(a) || 0;
          bal += v;
          rows.push(`<span class="k">${chain ? T("找零", "change") : T("收款", "receive")} ${chain}/${i}</span><span class="v ${v ? "hl" : ""}">${a}${v ? ` · ${v.toLocaleString("en-US")} ${T("聪", "sats")} ✓` : ""}</span>`);
        }
      }
      listEl.innerHTML = `<div class="demo-meta">${T("类型", "Type")}: <b>${TYPES[kind]}</b> · ${T("深度", "depth")} ${node.depth} · ${T("父指纹", "parent fingerprint")} ${B.hex(node.parentFingerprint)} · ${T("私钥", "private key")}: <span class="tag bad">${T("无", "none")}</span></div>
        <div class="kv">${rows.join("")}</div>
        <div class="stat-row"><div class="stat"><div class="k">${T("观察钱包算出的余额", "Balance seen by watch-only")}</div><div class="v">${bal.toLocaleString("en-US")} ${T("聪", "sats")}</div><div class="s">${s === ALICE.zpub ? T("与完整钱包相同", "same as the full wallet") : T("本演示的模拟链上只有 Alice 付款前的两枚币", "this demo's simulated chain holds only Alice's two coins before the payment")}</div></div></div>`;
    };
    xEl.addEventListener("input", run);
    body.querySelectorAll("[data-k]").forEach((b) => b.addEventListener("click", () => { xEl.value = b.dataset.k === "bob" ? BOB.zpub : ALICE.zpub; run(); }));
    const log = (cls, msg) => { logEl.innerHTML = `<span class="${cls}">${msg}</span>`; };
    body.querySelector("#wv-sign").addEventListener("click", () => {
      if (!node) return;
      log("bad", T("✗ 无法签名：这个钱包里没有任何私钥（node.priv = null）。需要把未签名交易交给持有私钥的设备。", "✗ Cannot sign: this wallet contains no private key (node.priv = null). The unsigned transaction must go to the device that holds the key."));
    });
    body.querySelector("#wv-hard").addEventListener("click", () => {
      if (!node) return;
      try { B.ckd(node, B.HARDENED); log("ok", "?"); }
      catch (e) { log("warn", T("✗ 强化派生需要私钥：", "✗ Hardened derivation needs the private key: ") + esc(e.message)); }
    });
    run();
  }

  // ---------- tab 3: where the key lives ----------
  const SETUPS = {
    custodial: { icon: "🏦", zh: ["托管账户", "公司的钱包", "公司", "公司倒闭、被黑、冻结账户", "骗子套走你的账户密码"], en: ["Custodial account", "the company's wallets", "the company", "the company fails, is hacked, or freezes you", "someone phishes your login"] },
    hot: { icon: "📱", zh: ["手机热钱包", "你的联网手机", "你（和控制手机的恶意软件）", "手机丢失且没有备份", "恶意软件读走私钥或偷换地址"], en: ["Phone hot wallet", "your online phone", "you (and any malware controlling the phone)", "phone lost with no backup", "malware reads the key or swaps addresses"] },
    hw: { icon: "🔐", zh: ["硬件钱包", "专用签名设备", "你，并在设备屏幕上确认", "设备和助记词备份同时丢失", "你没看设备屏幕就确认了被偷换的地址"], en: ["Hardware wallet", "a dedicated signing device", "you, confirming on its screen", "device and seed backup both lost", "you confirm a swapped address without reading the screen"] },
    multi: { icon: "🗝️", zh: ["2-of-3 多签", "三台设备，分放三处", "任意两把钥匙凑齐时", "三把中丢了两把", "骗子同时拿到两把"], en: ["2-of-3 multisig", "three devices in three places", "any two keys together", "two of the three are lost", "a thief gets two keys at once"] },
    watch: { icon: "👀", zh: ["观察钱包", "不在这里", "谁也不能", "—（只是查看工具）", "泄露后别人能看到你的全部账目"], en: ["Watch-only wallet", "not here", "nobody", "— (a viewing tool only)", "if leaked, others see all your books"] },
  };
  function where() {
    body.innerHTML = `${seg("ws", Object.entries(SETUPS).map(([k, s]) => [k, `${s.icon} ${en ? s.en[0] : s.zh[0]}`]), "hw")}<div id="wv-where" style="margin-top:10px"></div>`;
    const whereEl = body.querySelector("#wv-where");
    const draw = (k) => {
      const s = en ? SETUPS[k].en : SETUPS[k].zh;
      whereEl.innerHTML = `<div class="kv">
        <span class="k">${T("私钥在哪", "Where the key is")}</span><span class="v">${s[1]}</span>
        <span class="k">${T("谁能单独花钱", "Who can spend alone")}</span><span class="v hl">${s[2]}</span>
        <span class="k">${T("最可能怎样丢币", "Most likely way to lose it")}</span><span class="v">${s[3]}</span>
        <span class="k">${T("最可能怎样被偷", "Most likely way to be robbed")}</span><span class="v">${s[4]}</span></div>`;
    };
    onSeg(body, "ws", draw);
    draw("hw");
  }

  const tabs = { full, watch, where };
  onSeg(root, "wv", (v) => tabs[v]());
  full();
}
