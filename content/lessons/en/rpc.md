---
id: rpc
prereqs: run-node, raw-transaction, mempool, psbt
demo: rpc
---

# RPC: Talking to Your Node from the Command Line

## @hook
Your node knows where the tip is, where every unspent output lives, and whether a transaction would be accepted — but it only answers questions written in JSON. `bitcoin-cli` is the interpreter: a dozen commands let you inspect any block, decode any transaction, and dry-run a transaction without broadcasting it. On regtest, one line even mines you 50 test coins — only to find them locked for 100 blocks.

## @bridge
[[run-node]] got a node running; this lesson opens its console. Asking your own node is how “don't trust, verify” reaches your fingertips: the answer comes from a machine that has checked every rule itself (Key ③ — Rules), not from some website. We lean on the byte-level knowledge of [[raw-transaction]], the fee and replacement rules of [[mempool]], and the signing pipeline of [[psbt]]; the commands you practice here are what the next lesson, [[build-tx]], uses to check a transaction we build by hand.

## @intuition
### What one question and answer look like

Start with the simplest command:

```bash
$ bitcoin-cli getblockcount
968645
```

That was mainnet's height on 26 Sept 2026. Only one number appears on screen, but four things happened behind it:

1. `bitcoin-cli` translated the command into a small piece of JSON: `{"jsonrpc":"1.0","id":"curltest","method":"getblockcount","params":[]}`;
2. it read the `.cookie` file in the data directory to get a temporary password, then sent an HTTP POST request to `127.0.0.1:8332`;
3. `bitcoind` looked up the answer in its own database and replied with JSON: `{"result":968645,"error":null,"id":"curltest"}`;
4. `bitcoin-cli` printed the `result`.

This convention — send a method name and parameters, get a result back — is called **JSON-RPC** (remote procedure call). `bitcoin-cli` is only a thin client; `bitcoind` does the real work. Wallet software, Lightning nodes, block explorers and the Python script you write all use the same interface.

<figure>
<svg viewBox="0 0 680 260" role="img" aria-label="The RPC architecture">
<defs><marker id="rpc-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="20" width="160" height="44" rx="8" class="fx-box"/><text x="100" y="47" text-anchor="middle" class="fx-mono">bitcoin-cli</text>
<rect x="20" y="76" width="160" height="44" rx="8" class="fx-box"/><text x="100" y="103" text-anchor="middle" class="fx-t">your Python script</text>
<rect x="20" y="132" width="160" height="44" rx="8" class="fx-box"/><text x="100" y="159" text-anchor="middle" class="fx-t">Sparrow / Lightning</text>
<text x="100" y="206" text-anchor="middle" class="fx-t-sm">all are RPC clients</text>
<rect x="400" y="20" width="260" height="200" rx="12" class="fx-hl"/>
<text x="530" y="46" text-anchor="middle" class="fx-t-b">bitcoind</text>
<rect x="418" y="60" width="110" height="40" rx="6" class="fx-box"/><text x="473" y="85" text-anchor="middle" class="fx-t">chain state</text>
<rect x="534" y="60" width="110" height="40" rx="6" class="fx-box"/><text x="589" y="85" text-anchor="middle" class="fx-t">mempool</text>
<rect x="418" y="108" width="110" height="40" rx="6" class="fx-box"/><text x="473" y="133" text-anchor="middle" class="fx-t">wallet (opt.)</text>
<rect x="534" y="108" width="110" height="40" rx="6" class="fx-box"/><text x="589" y="133" text-anchor="middle" class="fx-t">indexes (opt.)</text>
<text x="530" y="176" text-anchor="middle" class="fx-t-sm">listens on 127.0.0.1 only</text>
<text x="530" y="196" text-anchor="middle" class="fx-t-sm">mainnet 8332 · signet 38332 · regtest 18443</text>
<line x1="180" y1="98" x2="396" y2="98" class="fx-line" marker-end="url(#rpc-en-ah1)"/>
<text x="288" y="86" text-anchor="middle" class="fx-t-sm">HTTP POST + JSON request</text>
<text x="288" y="116" text-anchor="middle" class="fx-t-sm">auth: .cookie or rpcauth</text>
<line x1="396" y1="150" x2="180" y2="150" class="fx-line-ok" marker-end="url(#rpc-en-ah1)"/>
<text x="288" y="168" text-anchor="middle" class="fx-t-ok">{"result": …, "error": null}</text>
<line x1="530" y1="220" x2="530" y2="248" class="fx-line-blue fx-dash"/>
<text x="400" y="252" class="fx-t-sm">plus ZMQ pushes new blocks and txs (read-only, no auth, local only)</text>
</svg>
<figcaption>Figure 1 · Every client speaks the same language: an HTTP request carrying a method name and parameters, and a JSON reply carrying a result or an error. The node doesn't care whether a command line, a script or a wallet is asking.</figcaption>
</figure>

::demo[rpc-jsonrpc]

### Three kinds of questions

Hundreds of RPCs look like a lot, but there are really only three kinds:

- **Ask about on-chain facts** (no wallet needed): where is the tip (`getblockchaininfo`), which block is at some height (`getblockhash`, `getblock`), is a given coin still unspent (`gettxout`).
- **Ask the node for a judgment**: what transaction do these bytes encode (`decoderawtransaction`), how many transactions are in the mempool now (`getmempoolinfo`), what fee rate confirms within 6 blocks (`estimatesmartfee`), would you accept this transaction (`testmempoolaccept`).
- **Ask the wallet to act**: make an address (`getnewaddress`), pay (`sendtoaddress`), build a PSBT waiting for signatures (`walletcreatefundedpsbt`).

The first two kinds are read-only and never touch a private key; only the third involves the wallet, and it exists only if you enabled one.

> [!THINK] You look up a transaction confirmed a year ago with `getrawtransaction <txid>`, and your node says it can't find it. The node validated that transaction — so why can't it find it?
> Think first: what does a node need to keep around in order to validate new transactions?
> ---
> A node needs the **UTXO set**, not a directory of where every past transaction lives. Validated transactions stay in the block files, but by default the node doesn't index them, so a txid alone isn't enough to find one. There are two fixes: also give the block hash (`getrawtransaction <txid> true <blockhash>`), or set `txindex=1` in `bitcoin.conf` so the node indexes all past transactions (not possible on a pruned node). The wallet's own transactions are looked up with `gettransaction`.

## @mechanics
### ① The protocol: requests, authentication and ports

Every request is a JSON object with four fields: `jsonrpc` (the version), `id` (a label you choose, echoed back in the reply), `method` (the method name) and `params` (an array of arguments). The reply carries `result` and `error`, and one of them is always `null`. On an error, `bitcoin-cli` prints something like this:

```text
error code: -8
error message:
Block height out of range
```

**There are two ways to authenticate.** The default is the **cookie**: every time `bitcoind` starts, it writes a fresh `.cookie` file in the data directory (for regtest, `~/.bitcoin/regtest/`) containing `__cookie__:` plus a random password, and `bitcoin-cli` on the same machine reads it automatically. Long-running services (wallets, Lightning nodes) are better served by **rpcauth**: the script `share/rpcauth/rpcauth.py` in the Core source generates a line `rpcauth=user:salt$hash` for the config file, so the plaintext password never touches disk.

> [!WARN] Never expose the RPC port to the internet
> RPC can spend your wallet's money and shut your node down. HTTP basic authentication only base64-encodes “user:password” — **it is not encryption**; anyone who intercepts the traffic can recover the password. The node listens only on `127.0.0.1` by default. For remote access, forward the port over SSH, for example `ssh -L 8332:127.0.0.1:8332 you@your-node`, or use a VPN; don't open it up with `rpcbind`/`rpcallowip`.

Any language can call it directly. This Python snippet uses only the common `requests` library; it reads the regtest cookie and sends a request:

```python
import json, pathlib, requests

cookie = pathlib.Path.home() / ".bitcoin" / "regtest" / ".cookie"
user, password = cookie.read_text().strip().split(":", 1)

def rpc(method, *params):
    body = {"jsonrpc": "1.0", "id": "py", "method": method, "params": list(params)}
    r = requests.post("http://127.0.0.1:18443/", auth=(user, password), json=body)
    reply = r.json()
    if reply["error"]:
        raise RuntimeError(reply["error"])
    return reply["result"]

print(rpc("getblockcount"))
print(rpc("getblockhash", 0))   # the regtest genesis block hash
```

A few practical tips: `bitcoin-cli help` lists every command, and `bitcoin-cli help getblock` shows one command's arguments and return format; with many arguments, `-named` passes them by name, for example `bitcoin-cli -named createwallet wallet_name=watch disable_private_keys=true`; when the node has several wallets loaded, `-rpcwallet=alice` picks which one you're talking to.

### ② Reading the chain: blocks, transactions, and “is this coin still there?”

Going from a height to a block is the most common sequence:

```bash
bitcoin-cli getblockhash 0                 # height → block hash
bitcoin-cli getblock <hash> 1              # JSON summary: time, difficulty, list of txids
bitcoin-cli getblock <hash> 2              # same, but every transaction fully decoded, with fees
bitcoin-cli getblock <hash> 0              # the raw hex bytes
bitcoin-cli getblockheader <hash> false    # just the 80-byte header
```

The `verbosity` argument is worth remembering: `0` gives you raw bytes (parse them yourself, see [[block-header]]), `1` a summary, and `2` decodes the transactions for you as well.

**Decoding a transaction** doesn't require it to be on chain. Hand the hex of Alice's 371-byte transaction to any mainnet node:

```bash
bitcoin-cli decoderawtransaction 02000000000102b364…00000000
```

The first lines and the two outputs of the reply look like this (other fields omitted):

```json
{
  "txid": "b8f86e95fafa9057327eefce504d9beadc17f7d2894a0acf236c7dc45dfea99b",
  "hash": "a5464cd08994721f7fd5088e5fd3a2ab9324626826819daa4f5c2c8fca6ab366",
  "version": 2,
  "size": 371,
  "vsize": 209,
  "weight": 833,
  "locktime": 0,
  "vout": [
    { "value": 0.00100000, "n": 0,
      "scriptPubKey": { "asm": "0 f186e130671fdf5038f7bea102d4503ce19a83fe",
                        "address": "bc1q7xrwzvr8rl04qw8hh6ss94zs8nse4ql7wplwa7",
                        "type": "witness_v0_keyhash" } },
    { "value": 0.00023955, "n": 1,
      "scriptPubKey": { "asm": "0 98d148d8229c442bf84766afb888b29c2a1028a5",
                        "address": "bc1qnrg53kpzn3zzh7z8v6hm3z9jns4pq299cm5qhc",
                        "type": "witness_v0_keyhash" } }
  ]
}
```

You computed every number here by hand in [[raw-transaction]]: `hash` is the wtxid, `size` 371 is the total byte count, `weight` 833 = 3 × 154 + 371, and `vsize` 209 = ⌈833 / 4⌉. The node simply did the same arithmetic.

**“Is this coin still there?”** Use `gettxout <txid> <n>`. It queries the UTXO set directly: if the coin is unspent it returns the amount, script and confirmations; if it has been spent it returns nothing. When Bob gets paid, this is exactly the question to put to Bob's own node.

The rule for `getrawtransaction` was covered above: it only finds transactions in the mempool; for confirmed ones, either give the block hash or turn on `txindex`.

### ③ Asking for judgments: mempool, fees and dry runs

`getmempoolinfo` reports on your node's mempool (every node has its own, see [[mempool]]): the number of transactions, the total size, the 300 MB default limit, and two fee-rate floors, `mempoolminfee` and `minrelaytxfee`.

Fee rates in RPC are in **BTC/kvB** (BTC per thousand virtual bytes), while wallets and explorers talk in sat/vB. Converting takes one constant:

$$
r_{\text{sat/vB}} = r_{\text{BTC/kvB}} \times \frac{10^8\ \text{sat/BTC}}{1000\ \text{vB/kvB}} = r_{\text{BTC/kvB}} \times 10^{5}
$$

- $r_{\text{BTC/kvB}}$: the number an RPC returns, such as `feerate` from `estimatesmartfee`;
- $10^8$: one BTC is a hundred million sats;
- $1000$: one kvB is 1000 vB.

> [!EXAMPLE] Reading three fee rates
> - `minrelaytxfee` of `0.00000100`: $0.000001 \times 10^5 = 0.1$ sat/vB. Since Core 29.1 (Sept 2025), that is the default minimum relay fee.
> - Alice's 5 sat/vB, written in RPC units, is $5 / 10^5 = 0.00005$ BTC/kvB. That is what the console's startup flag `-fallbackfee=0.00005` means.
> - If `estimatesmartfee 6` returns `"feerate": 0.00012000`, that is 12 sat/vB. A 209 vB transaction then needs $12 \times 209 = 2{,}508$ sats.

`estimatesmartfee` estimates from how quickly your node has recently seen transactions get mined. A freshly started node, a blocksonly node and a regtest chain have no such history, and just return `"Insufficient data or no feerate found"`.

**`testmempoolaccept` is the most useful safety net.** It makes the node run every check on a transaction — consensus rules (signatures, amounts, whether the coins exist) plus this node's policy (minimum fee rate, standard scripts and so on) — and then only reports the verdict: **no broadcast, no mempool entry.**

```bash
bitcoin-cli testmempoolaccept '["0200000000010…"]'
```

If it passes you get `"allowed": true`, the vsize and the fee; if not, a `reject-reason` such as `missing-inputs` (the coins being spent don't exist), `bad-txns-in-belowout` (outputs exceed inputs) or `min relay fee not met` (the fee is too low). Once it passes, `sendrawtransaction` broadcasts for real. That command has one more safeguard: by default it refuses fee rates above 0.10 BTC/kvB (10,000 sat/vB), so a slip of the finger doesn't hand a fortune to a miner.

> [!ALICE] Testing Alice's transaction on regtest
> Give Alice's mainnet transaction to a brand-new regtest node and run `testmempoolaccept`: the result is `"reject-reason": "missing-inputs"`. Both signatures are fine, but the two coins it spends (txids `c832854b…` and `bf41d722…`) simply don't exist on this private chain. Whether a transaction is valid is always relative to some UTXO set.

### ④ The regtest workflow: why 101 blocks

Regtest is a private chain on your own computer, with a difficulty so low that roughly every second hash finds a block. The standard way to begin:

```bash
bitcoind -regtest -daemon -fallbackfee=0.00005
bitcoin-cli -regtest createwallet "alice"
ADDR=$(bitcoin-cli -regtest getnewaddress)
bitcoin-cli -regtest generatetoaddress 101 "$ADDR"
bitcoin-cli -regtest getbalance        # 50.00000000
bitcoin-cli -regtest getbalances       # immature: 5000.00000000
```

Why do 101 blocks at 50 BTC each leave a balance of only 50? Because of **coinbase maturity**: consensus says a coinbase output from height $h$ can only be spent by a block at height $h + 100$ or later (see [[coinbase]]). Core's wallet is one block more cautious and only counts a coinbase as spendable once it has at least 101 confirmations. If you mine $N$ blocks (heights 1 to $N$):

$$
B_{\text{mature}}(N) = \sum_{h=1}^{N-100} s(h), \qquad s(h) = \left\lfloor \frac{50 \times 10^8}{2^{\lfloor h/150 \rfloor}} \right\rfloor \text{ sat}
$$

- $N$: the number of blocks mined to your wallet;
- $h$: the height of a coinbase; only coinbases with $h \le N - 100$ have 101 or more confirmations;
- $s(h)$: the subsidy at height $h$. Note that regtest **halves every 150 blocks**, not every 210,000 like mainnet.

> [!EXAMPLE] Three values of N
> - $N = 101$: only $h = 1$ is mature, $B = 50$ BTC; the other 100 coinbases (5,000 BTC) are immature.
> - $N = 200$: $h = 1 \ldots 100$ are mature, all before the first halving, so $B = 100 \times 50 = 5{,}000$ BTC.
> - $N = 300$: $h = 1 \ldots 200$ are mature. Heights 1–149 pay 50 BTC each and 150–200 pay 25 BTC each: $B = 149 \times 50 + 51 \times 25 = 8{,}725$ BTC.

::demo[rpc-maturity]

<figure>
<svg viewBox="0 0 680 190" role="img" aria-label="The coinbase maturity timeline">
<defs><marker id="rpc-en-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="30" y1="90" x2="650" y2="90" class="fx-axis" marker-end="url(#rpc-en-ah2)"/>
<rect x="40" y="72" width="36" height="36" rx="5" class="fx-hl"/><text x="58" y="95" text-anchor="middle" class="fx-t-b">1</text>
<rect x="84" y="72" width="36" height="36" rx="5" class="fx-box2"/><text x="102" y="95" text-anchor="middle" class="fx-t">2</text>
<text x="160" y="95" text-anchor="middle" class="fx-t-sm">… … …</text>
<rect x="420" y="72" width="44" height="36" rx="5" class="fx-box2"/><text x="442" y="95" text-anchor="middle" class="fx-t">100</text>
<rect x="472" y="72" width="44" height="36" rx="5" class="fx-ok"/><text x="494" y="95" text-anchor="middle" class="fx-t-b">101</text>
<rect x="524" y="72" width="44" height="36" rx="5" class="fx-blue"/><text x="546" y="95" text-anchor="middle" class="fx-t">102</text>
<path d="M58,66 L58,40 L494,40 L494,66" class="fx-line-hl"/>
<text x="276" y="32" text-anchor="middle" class="fx-t-hl">coinbase at height 1 → 101 confirmations when the tip is 101</text>
<text x="58" y="130" text-anchor="middle" class="fx-t-sm">coinbase 50 BTC</text>
<text x="494" y="130" text-anchor="middle" class="fx-t-ok">wallet: spendable</text>
<text x="546" y="150" text-anchor="middle" class="fx-t-blue">next block</text>
<text x="330" y="176" text-anchor="middle" class="fx-t-sm">consensus: a coinbase from height h may enter blocks at height ≥ h + 100; the wallet waits one more</text>
</svg>
<figcaption>Figure 2 · After mining 101 blocks, only block 1's coinbase has 101 confirmations, so the balance is 50 BTC. The 100 coinbases of blocks 2 to 101 are still waiting.</figcaption>
</figure>

Now make a payment and mine a block to confirm it:

```bash
bitcoin-cli -regtest sendtoaddress bcrt1q7xrwzvr8rl04qw8hh6ss94zs8nse4ql7xwas3y 1.5
bitcoin-cli -regtest getmempoolinfo            # size: 1
bitcoin-cli -regtest generatetoaddress 1 "$ADDR"
bitcoin-cli -regtest gettransaction <txid>     # confirmations: 1
```

The destination is Bob's public-key hash spelled with the regtest prefix `bcrt1`. The same script is spelled differently on different networks, which is why trying to “pay” regtest coins to a mainnet address just fails with “Invalid address”. Regtest has no fee history, so you pass `-fallbackfee` at startup; otherwise `sendtoaddress` fails with “Fee estimation failed. Fallbackfee is disabled”.

### ⑤ Wallet RPCs and PSBTs

As of Core 30.0, the only kind of wallet is a **descriptor wallet** (see [[descriptors]]). The key commands:

- `createwallet "name"` creates one; `listdescriptors` shows which descriptors it derives addresses from;
- `getnewaddress` gives a bech32 (P2WPKH) address by default, and `getnewaddress "" bech32m` a Taproot one;
- `listunspent` lists spendable coins, each with a `desc` saying which key and path it came from;
- `getaddressinfo <address>` tells you whether an address is yours and what its HD path is.

30.0 also removed a set of commands that only worked with old wallets, such as `dumpprivkey`, `dumpwallet` and `addmultisigaddress`. Plenty of older tutorials still use them; typing them now just returns `Method not found`.

For offline or multi-party signing, use the PSBT pipeline ([[psbt]]):

```bash
bitcoin-cli -named walletcreatefundedpsbt inputs='[]' outputs='[{"bcrt1q…":0.1}]'   # select coins, add change, return a psbt
bitcoin-cli walletprocesspsbt "<psbt>"          # sign with this wallet's keys
bitcoin-cli finalizepsbt "<psbt>"               # assemble the witnesses, return broadcastable hex
bitcoin-cli testmempoolaccept '["<hex>"]'
bitcoin-cli sendrawtransaction "<hex>"
```

The usual hardware-wallet setup: create a **watch-only wallet with no private keys** in the node (`disable_private_keys=true` when calling `createwallet`, then `importdescriptors` with the hardware wallet's descriptors). It selects coins and builds the PSBT; the PSBT goes to the hardware wallet for signing and comes back for `finalizepsbt` and broadcast. The private keys never touch the online computer.

The lower-level manual trio is `createrawtransaction` (build an unsigned transaction from given inputs and outputs), `signrawtransactionwithwallet` (have the wallet sign it) and `sendrawtransaction`. This lesson's console supports all three; try spending one of the coins from `listunspent` by hand.

### ⑥ Beyond the prompt: ZMQ, REST and what changed by 2026

**ZMQ push.** Polling “is there a new block yet?” is wasteful. Add `zmqpubrawblock=tcp://127.0.0.1:28332` and `zmqpubrawtx=tcp://127.0.0.1:28333` to `bitcoin.conf`, and the node pushes the raw bytes of each new block and transaction the moment they appear. Lightning nodes and payment processors rely on this to react in real time.

**The REST interface.** With `rest=1`, the node also serves read-only HTTP endpoints on the RPC port, such as `/rest/chaininfo.json` and `/rest/block/<hash>.json`. They have **no authentication**, so they too must stay local.

**Batching.** JSON-RPC lets you put many requests in one JSON array and send them together — handy for scripts that fetch hundreds of block headers at once.

> [!FACT] As of Sept 2026
> The latest release is Core 31.1. 31.0 introduced cluster mempool and with it two new RPCs, `getmempoolcluster` and `getmempoolfeeratediagram`; `getmempoolentry` also started showing chunk information. Since 30.0 there is a `bitcoin` wrapper command, so `bitcoin rpc getblockcount` is equivalent to `bitcoin-cli getblockcount`. 32.0 is still in release-candidate testing; read its final release notes before upgrading, as RPC details may change.

## @analogy
RPC is like the **enquiry desk** of a private library.

Every book in the library (your node) was checked for authenticity by the librarian before it went on the shelf. You can't wander into the stacks yourself; you fill in a **request slip** in a standard format (the JSON request): what you want done (the method), the details needed (the params), and your library card (the cookie or rpcauth). The librarian fetches the answer from the stacks and writes it on a receipt (the result); if it can't be done, the receipt gives the reason and a code (the error).

Some questions get an instant answer: “Which book is on shelf number 840,000?” Others depend on whether the library keeps a **card catalog**: “Which book contains this IOU from a year ago?” Without the catalog (txindex), you have to tell the librarian roughly which shelf to look on (the block hash). The librarian also looks after a safe (the wallet), and only opens it to make a payment for someone whose card checks out.

The analogy breaks in two places. First, a real library lends books to the public, while your node's enquiry desk is open only to your own machine; moving the desk out onto the street is like hanging the safe's key by the front door. Second, this librarian never answers “from memory”: every result comes from data it has verified itself, which is the essential difference between asking your own node and asking a website.

## @misconceptions
- **“`bitcoin-cli` is the node.”** — It is only a thin command-line client that turns commands into JSON-RPC requests for `bitcoind`. If the node is stopped, `bitcoin-cli` just reports that it can't connect to the server.
- **“`getrawtransaction` can find any transaction.”** — By default it only searches the mempool. For confirmed transactions, give the block hash or turn on `txindex=1`; the wallet's own transactions are found with `gettransaction`.
- **“`estimatesmartfee` returns sat/vB.”** — It returns BTC/kvB. Multiply by $10^5$ to get sat/vB: `0.00012` means 12 sat/vB.
- **“Mine a block and the 50 BTC is spendable right away.”** — A coinbase can't be spent for 100 blocks, and Core's wallet waits for 101 confirmations before counting it. That's why regtest tutorials start with `generatetoaddress 101`.
- **“With a strong password, exposing RPC to the internet is safe.”** — HTTP basic auth only base64-encodes the credentials; it doesn't encrypt them, and RPC can move wallet funds. For remote access use an SSH tunnel or a VPN.
- **“If `testmempoolaccept` passes, the transaction will definitely confirm.”** — It only says “my node, with its current rules and mempool, would accept this.” Other nodes' policies may differ, and the fee may not be enough for miners to include it soon.

## @takeaways
- RPC is the node's console: a client sends a JSON request with a `method` and `params`, and the node replies with a `result` or an `error`; `bitcoin-cli`, wallets and scripts all use it.
- RPC stays on localhost: the cookie file for local use, rpcauth for long-running services, and an SSH tunnel or VPN for remote access.
- Read the chain with `getblockhash`/`getblock`/`gettxout`; decoding a transaction doesn't require it to be on chain; looking up past transactions needs a block hash or `txindex`.
- RPC fee rates are in BTC/kvB — multiply by $10^5$ for sat/vB; `testmempoolaccept` runs every check without broadcasting.
- On regtest, start with `generatetoaddress 101`: coinbase maturity is 100 blocks and the wallet wants 101 confirmations; regtest halves every 150 blocks.

## @quiz
1. `estimatesmartfee 6` returns `"feerate": 0.00012000`. What is that in sat/vB?
   - [ ] 0.12 sat/vB
   - [ ] 1.2 sat/vB
   - [x] 12 sat/vB
   - [ ] 12,000 sat/vB
   > RPC fee rates are in BTC/kvB: $0.00012 \times 10^8 / 1000 = 12$ sat/vB. Reading the unit as sat/vB or BTC/vB is off by several orders of magnitude.
2. On a brand-new regtest chain you run `generatetoaddress 101`, and `getbalance` shows 50 rather than 5,050. Why?
   - [ ] Regtest only pays a subsidy for the first block
   - [x] Coinbase outputs must mature: only block 1's coinbase has 101 confirmations; the other 100 are still immature
   - [ ] The wallet only counts the most recent block
   - [ ] The rest was paid away as fees
   > A coinbase from height $h$ can only be spent in a block at height $\ge h + 100$, and Core's wallet waits for 101 confirmations before counting it. After 101 blocks only height 1 qualifies; `getbalances` shows 5,000 BTC as immature.
3. You have mined 300 blocks on regtest to your own wallet. What is your trusted (spendable) balance?
   - [ ] 10,000 BTC
   - [ ] 15,000 BTC
   - [x] 8,725 BTC
   - [ ] 5,000 BTC
   > Heights 1 to 200 are mature. Regtest halves every 150 blocks: $149 \times 50 + 51 \times 25 = 8{,}725$ BTC. Forgetting maturity counts all 300 blocks; forgetting the halving gives $200 \times 50 = 10{,}000$.
4. On a node with default settings, `getrawtransaction <txid confirmed a year ago>` fails. Which of these will find it?
   - [ ] Wait a few more blocks and try again
   - [ ] Switch the node to pruned mode
   - [x] Also pass the hash of the block containing it, or enable `txindex=1` and let the index build
   - [ ] Use `getmempoolinfo` instead
   > By default the node doesn't index past transactions and only searches the mempool. With a block hash it searches that block; `txindex` indexes all of history (and can't be enabled on a pruned node).
5. You give Alice's signed mainnet transaction to a brand-new regtest node, and `testmempoolaccept` returns `missing-inputs`. What does that tell you?
   - [ ] Alice's signatures are wrong
   - [ ] Regtest doesn't support SegWit transactions
   - [x] The signatures may be fine, but the two coins it spends don't exist in this chain's UTXO set
   - [ ] The fee is below regtest's minimum relay fee
   > The node checks that the inputs exist first, and if they don't, it reports `missing-inputs` straight away. Validity is always relative to a UTXO set: the same bytes that were valid on mainnet have nothing to spend on regtest.

## @further
- [Bitcoin Core docs: JSON-RPC interface](https://github.com/bitcoin/bitcoin/blob/master/doc/JSON-RPC-interface.md) — the official notes on authentication, versioning, error handling and security.
- [Bitcoin Core docs: ZMQ](https://github.com/bitcoin/bitcoin/blob/master/doc/zmq.md) — the notification topics and how to use them.
- [Bitcoin Core docs: REST interface](https://github.com/bitcoin/bitcoin/blob/master/doc/REST-interface.md) — the full list of read-only HTTP endpoints.
- [Bitcoin developer examples: testing with regtest](https://developer.bitcoin.org/examples/testing.html) — a classic regtest and testnet walkthrough (some commands are dated; compare with current versions).
- [Mastering Bitcoin, 3rd edition](https://github.com/bitcoinbook/bitcoinbook) — its “Bitcoin Core” chapter covers the node and RPC systematically.

## @next
You can now have your node select coins, sign and broadcast for you. But what exactly does `sendtoaddress` do in that instant? The next lesson, [[build-tx]], opens that black box and rebuilds Alice's transaction byte by byte in code, starting from Alice's 12 words.
