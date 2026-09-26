// Inline demo · rpc-jsonrpc — what bitcoin-cli actually sends over the wire.
// Pick a call, a network (port) and an auth method: see the exact HTTP request (JSON-RPC 1.0 body, Basic auth header),
// the equivalent curl line, and the response envelope {result, error, id}. The decoderawtransaction result is computed
// live from Alice's real transaction bytes; getblockcount uses the mainnet height from facts.md (2026-09-26).
import * as B from "./_btc.js";
import { seg, onSeg, esc } from "./_viz.js";
import { ALICE_TX, GENESIS, NET_2026 } from "./_cast.js";
import { decodeTx, J } from "./rpc.js";

const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function base64(str) {
  const b = B.utf8(str); let out = "";
  for (let i = 0; i < b.length; i += 3) {
    const n = (b[i] << 16) | ((b[i + 1] ?? 0) << 8) | (b[i + 2] ?? 0);
    out += B64[(n >> 18) & 63] + B64[(n >> 12) & 63] + (i + 1 < b.length ? B64[(n >> 6) & 63] : "=") + (i + 2 < b.length ? B64[n & 63] : "=");
  }
  return out;
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const st = { call: "hash", net: "main", auth: "cookie" };
  const PORTS = { main: 8332, signet: 38332, regtest: 18443 };
  const cookiePw = B.hex(B.sha256("example cookie — regenerated at every bitcoind start"));

  root.innerHTML = `<div class="demo">
    <div class="demo-head">📨 ${T("一条 RPC 调用在线路上长什么样", "What one RPC call looks like on the wire")}</div>
    <div class="demo-block"><div class="demo-label">${T("命令", "Command")}</div>
      ${seg("rj-call", [["count", "getblockcount"], ["hash", "getblockhash 0"], ["decode", "decoderawtransaction"], ["err", "getblockhash 99999999"]], st.call)}</div>
    <div class="demo-grid">
      <div class="demo-block"><div class="demo-label">${T("网络（端口）", "Network (port)")}</div>${seg("rj-net", [["main", "mainnet"], ["signet", "signet"], ["regtest", "regtest"]], st.net)}</div>
      <div class="demo-block"><div class="demo-label">${T("认证", "Authentication")}</div>${seg("rj-auth", [["cookie", T("cookie 文件", "cookie file")], ["rpcauth", "rpcauth"]], st.auth)}</div>
    </div>
    <div class="demo-label">① ${T("你敲的命令", "What you type")}</div><pre class="demo-out demo-out-sm" id="rj-cli" style="white-space:pre-wrap"></pre>
    <div class="demo-label">② ${T("bitcoin-cli 发出的 HTTP 请求", "The HTTP request bitcoin-cli sends")}</div><pre class="demo-out demo-out-sm" id="rj-req" style="white-space:pre-wrap"></pre>
    <div class="demo-label">③ ${T("bitcoind 的回复（bitcoin-cli 再把 result 排版给你看）", "bitcoind's reply (bitcoin-cli then pretty-prints the result)")}</div><pre class="demo-out demo-out-sm" id="rj-res" style="white-space:pre-wrap"></pre>
    <div class="demo-label">④ ${T("等价的 curl 命令", "The equivalent curl command")}</div><pre class="demo-out demo-out-sm" id="rj-curl" style="white-space:pre-wrap"></pre>
    <div class="demo-log" id="rj-note"></div>
    <p class="demo-tip">${T("看 Authorization 那一行：密码只是做了 base64 编码，谁截获都能还原。所以 RPC 必须留在本机，远程访问要走 SSH 隧道或 VPN。再切到“getblockhash 99999999”，看出错时回复里 result 变成 null、error 带上错误码。", "Look at the Authorization line: the password is only base64-encoded, so anyone who intercepts it can decode it. That is why RPC must stay on localhost, and remote access goes through an SSH tunnel or a VPN. Then switch to “getblockhash 99999999” and see result become null while error carries a code.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  for (const k of ["call", "net", "auth"]) onSeg(root, "rj-" + k, (v) => { st[k] = v; run(); });

  function run() {
    const port = PORTS[st.net], hrp = st.net === "main" ? "bc" : st.net === "signet" ? "tb" : "bcrt";
    const flag = st.net === "main" ? "" : "-" + st.net + " ";
    let method, params, result, error = null, note;
    if (st.call === "count") {
      method = "getblockcount"; params = [];
      result = st.net === "main" ? NET_2026.height : null;
      note = st.net === "main" ? T("主网高度 968,645 取自 2026-09-26 05:31 UTC。", "Mainnet height 968,645 as of 2026-09-26 05:31 UTC.") : T("测试网的高度取决于你的节点，这里不举具体数字。", "A test network's height depends on your node, so no number is shown here.");
      if (st.net !== "main") result = "…";
    } else if (st.call === "hash") {
      method = "getblockhash"; params = [0];
      result = st.net === "main" ? GENESIS.hash : st.net === "regtest" ? "0f9188f13cb7b2c71f2a335e3a4fc328bf5beb436012afca590b1a11466e2206" : "…";
      note = st.net === "signet" ? T("signet 有自己的创世区块，这里不列出。", "Signet has its own genesis block, not listed here.") : T("每条网络有自己的创世区块：主网是 2009 年那个，regtest 的哈希由引擎重算得到。", "Each network has its own genesis block: mainnet's is the 2009 one; the regtest hash was recomputed with the engine.");
    } else if (st.call === "decode") {
      method = "decoderawtransaction"; params = [ALICE_TX.hex];
      result = decodeTx(B.parseTx(ALICE_TX.hex).tx, hrp);
      note = T(`参数是 Alice 的 371 字节交易（742 个十六进制字符）；结果由引擎从真实字节解码。注意地址前缀随网络变成 ${hrp}1…。`, `The parameter is Alice's 371-byte transaction (742 hex characters); the result is decoded from the real bytes by the engine. Note the address prefix follows the network: ${hrp}1….`);
    } else {
      method = "getblockhash"; params = [99999999];
      result = null; error = { code: -8, message: "Block height out of range" };
      note = T("出错时 HTTP 状态码也不是 200；bitcoin-cli 把它显示成 “error code: -8”。", "On error the HTTP status isn't 200 either; bitcoin-cli shows it as “error code: -8”.");
    }
    const body = JSON.stringify({ jsonrpc: "1.0", id: "curltest", method, params });
    const cred = st.auth === "cookie" ? `__cookie__:${cookiePw}` : "alice:correct-horse-battery-staple";
    const short = (s, n = 110) => (s.length > n ? s.slice(0, n - 12) + "…" + s.slice(-10) : s);
    const cliParams = params.map((p) => (typeof p === "string" && p.length > 40 ? p.slice(0, 24) + "…" : String(p))).join(" ");
    $("#rj-cli").textContent = `$ bitcoin-cli ${flag}${method}${cliParams ? " " + cliParams : ""}`;
    $("#rj-req").textContent = [`POST / HTTP/1.1`, `Host: 127.0.0.1:${port}`, `Authorization: Basic ${short(base64(cred), 60)}`, `Content-Type: text/plain`, `Content-Length: ${B.utf8(body).length}`, ``, short(body, 160)].join("\n");
    const resp = JSON.stringify({ result: result === "…" ? "…" : result && typeof result === "object" ? "__OBJ__" : result, error, id: "curltest" });
    const resText = result && typeof result === "object" ? resp.replace('"__OBJ__"', short(J(result).replace(/\s+/g, ""), 260)) : resp;
    $("#rj-res").textContent = `HTTP/1.1 ${error ? "500 Internal Server Error" : "200 OK"}\nContent-Type: application/json\n\n${resText}`;
    $("#rj-curl").textContent = `curl --user ${st.auth === "cookie" ? "__cookie__:" + cookiePw.slice(0, 10) + "…" : "alice"} --data-binary '${short(body, 120)}' -H 'content-type: text/plain;' http://127.0.0.1:${port}/`;
    const credNote = st.auth === "cookie"
      ? T("cookie：bitcoind 每次启动都在数据目录写一个新的 .cookie 文件，用户名固定为 __cookie__。bitcoin-cli 自动读它，所以本机上什么都不用配。", "Cookie: every time bitcoind starts it writes a fresh .cookie file in the data directory, with the fixed user name __cookie__. bitcoin-cli reads it automatically, so nothing needs configuring on the same machine.")
      : T("rpcauth：bitcoin.conf 里只存用户名、盐和 HMAC 哈希，明文密码不落盘；适合长期运行的服务（钱包、闪电节点）。", "rpcauth: bitcoin.conf stores only the user name, a salt and an HMAC hash — never the plaintext password; suited to long-running services (wallets, Lightning nodes).");
    $("#rj-note").innerHTML = `<div>${esc(note)}</div><div class="warn">${esc(credNote)}</div>`;
  }
  run();
}
