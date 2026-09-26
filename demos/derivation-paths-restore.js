// Inline demo · derivation-paths-restore — "I restored my 12 words and the balance is zero!"
// Alice types the public teaching mnemonic into a new app. We really derive the first 20 receive + 10 change
// addresses for the app's settings (script type/purpose, account, passphrase) and look for Alice's two coins (before paying Bob).
import * as B from "./_btc.js";
import { seg, onSeg } from "./_viz.js";
import { ALICE, ALICE_UTXOS } from "./_cast.js";

const seeds = new Map();
const masterFor = (pass) => { if (!seeds.has(pass)) seeds.set(pass, B.masterFromSeed(B.mnemonicToSeed(ALICE.mnemonic, pass))); return seeds.get(pass); };
function encode(purpose, n) {
  if (purpose === 44) return B.p2pkhAddress(n.pub);
  if (purpose === 49) return B.p2shP2wpkhAddress(n.pub);
  if (purpose === 86) return B.p2trAddress(B.taprootTweak(B.xonly(n.pubPt)).output32);
  return B.p2wpkhAddress(n.pub);
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const cfg = { purpose: 44, account: 0, pass: "" };
  let job = 0;

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧯 ${T("“恢复后余额是 0！”——换个钱包软件试试", "“I restored and the balance is zero!” Try another wallet app")}</div>
    <div class="demo-meta">${T("Alice 把自己的 12 个词输进一个新软件。付款给 Bob 之前，Alice 有两枚币：…/0/0 上 80,000 聪，…/0/1 上 45,000 聪（都在 BIP84 路径下）。", "Alice types the 12 words into a new app. Before paying Bob, Alice owns two coins: 80,000 sats at …/0/0 and 45,000 sats at …/0/1 (both on the BIP84 path).")}</div>
    <div class="demo-grid" style="margin-top:8px">
      <div class="demo-block"><div class="demo-label">${T("新软件默认的地址类型", "The new app's default address type")}</div>${seg("rsp", [["44", "44' · 1…"], ["49", "49' · 3…"], ["84", "84' · bc1q"], ["86", "86' · bc1p"]], "44")}</div>
      <div class="demo-block"><div class="demo-label">${T("账户", "Account")}</div>${seg("rsa", [["0", "0'"], ["1", "1'"]], "0")}</div>
    </div>
    <div class="demo-block"><div class="demo-label">${T("口令", "Passphrase")}</div>${seg("rsx", [["", T("不填（和原来一样）", "none (as before)")], ["Alice", T("误填了 “Alice”", "typed “Alice” by mistake")]], "")}</div>
    <div class="demo-btns"><button class="demo-btn" type="button" id="rs-go">🔄 ${T("恢复并扫描 30 个地址", "Restore and scan 30 addresses")}</button></div>
    <div id="rs-out"></div>
    <p class="demo-tip">${T("默认是 44'：它扫的是另一条树枝上的 1… 地址，所以余额为 0，但币一枚都没丢。改成 84' 就找回 125,000 聪。再试试“误填口令”：路径全对，照样是 0。", "The default is 44': it scans 1… addresses on a different branch, so the balance is zero, yet not a single coin is lost. Switch to 84' and the 125,000 sats reappear. Then try the mistyped passphrase: every path is right and it is still zero.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const want = new Map(ALICE_UTXOS.map((u) => [u.address, u]));

  function run() {
    const my = ++job;
    $("#rs-out").innerHTML = `<div class="demo-meta">${T("正在派生…", "deriving…")}</div>`;
    setTimeout(() => {
      if (!root.isConnected || my !== job) return;
      const { purpose, account, pass } = cfg;
      const acct = B.derivePath(masterFor(pass), `m/${purpose}'/0'/${account}'`);
      const found = [], sample = [];
      for (const [ch, count] of [[0, 20], [1, 10]]) {
        const chain = B.ckd(acct, ch);
        for (let i = 0; i < count; i++) {
          const a = encode(purpose, B.ckd(chain, i));
          if (i < 2 && ch === 0) sample.push(`…/${ch}/${i} ${a}`);
          if (want.has(a)) found.push({ path: `m/${purpose}'/0'/${account}'/${ch}/${i}`, ...want.get(a) });
        }
      }
      const bal = found.reduce((s, u) => s + u.value, 0);
      let why = "";
      if (!bal) {
        if (pass) why = T("口令不同 → 种子不同 → 整棵树都不同。BIP39 不会对口令报错。", "A different passphrase → a different seed → an entirely different tree. BIP39 never reports a wrong passphrase.");
        else if (purpose !== 84) why = T(`软件在 ${purpose}' 树枝上找${purpose === 44 ? " 1…" : purpose === 49 ? " 3…" : " bc1p…"}地址，而 Alice 的币在 84' 树枝上的 bc1q… 地址里。`, `The app searches the ${purpose}' branch for${purpose === 44 ? " 1…" : purpose === 49 ? " 3…" : " bc1p…"} addresses, but Alice's coins sit in bc1q… addresses on the 84' branch.`);
        else why = T("账户不对：Alice 只用过账户 0'。", "Wrong account: Alice only ever used account 0'.");
      }
      $("#rs-out").innerHTML = `<div class="stat-row">
          <div class="stat"><div class="k">${T("软件显示的余额", "Balance shown")}</div><div class="v ${bal ? "pos" : "neg"}">${bal.toLocaleString("en-US")} ${T("聪", "sats")}</div></div>
          <div class="stat"><div class="k">${T("扫描的路径", "Path scanned")}</div><div class="v" style="font-size:15px">m/${purpose}'/0'/${account}'/{0,1}/*</div></div></div>
        <div class="demo-out demo-out-sm">${sample.join("<br>")}${found.length ? "<br>" + found.map((u) => `✓ ${u.path} → ${u.value.toLocaleString("en-US")} ${T("聪", "sats")}`).join("<br>") : ""}${why ? `<br>⚠️ ${why}${!pass ? " " + T("币还在链上，只是这个软件没去对的地方找。", "The coins are still on-chain; this app just isn't looking in the right place.") : ""}` : ""}</div>`;
    }, 30);
  }
  onSeg(root, "rsp", (v) => { cfg.purpose = +v; run(); });
  onSeg(root, "rsa", (v) => { cfg.account = +v; run(); });
  onSeg(root, "rsx", (v) => { cfg.pass = v; run(); });
  $("#rs-go").addEventListener("click", run);
  run();
}
