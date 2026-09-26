---
id: build-tx
prereqs: raw-transaction, sighash, signatures, hd-wallets, fees, rpc
demo: build-tx
---

# Build and Sign a Transaction in Code

## @hook
Everything you've learned — private keys, UTXOs, Script, sighashes, ECDSA, SegWit serialization — comes together in about 30 lines of code. This lesson starts from Alice's 12 words and rebuilds that real 371-byte transaction in code. Every intermediate value must match the published transaction byte for byte; get one byte wrong and the signature is worthless.

## @bridge
[[raw-transaction]] taught us to **read** a transaction, [[sighash]] explained exactly what a signature signs, [[signatures]] derived ECDSA, [[hd-wallets]] showed where keys come from, [[fees]] worked out the 209 vB and 1,045 sats, and the previous lesson, [[rpc]], gave us a node that can dry-run transactions. Now we reverse direction and **write** one ourselves. This lesson forges Key ① — Ownership (a signature is the proof of ownership), while satisfying Key ③ — Rules (nodes check every byte we produce, one rule at a time).

## @intuition
### From reading to writing

The moment Alice tapped “Send”, Alice's wallet ran a whole pipeline in a few milliseconds. We split it into nine steps and redo each one by hand:

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="The nine steps of building and signing a transaction">
<defs><marker id="build-tx-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="20" width="120" height="58" rx="9" class="fx-purple"/><text x="70" y="45" text-anchor="middle" class="fx-t-b">① Seed</text><text x="70" y="64" text-anchor="middle" class="fx-t-sm">12 words → 64 B</text>
<rect x="145" y="20" width="120" height="58" rx="9" class="fx-purple"/><text x="205" y="45" text-anchor="middle" class="fx-t-b">② Keys</text><text x="205" y="64" text-anchor="middle" class="fx-t-sm">BIP84 paths</text>
<rect x="280" y="20" width="120" height="58" rx="9" class="fx-blue"/><text x="340" y="45" text-anchor="middle" class="fx-t-b">③ Outputs</text><text x="340" y="64" text-anchor="middle" class="fx-t-sm">address → script</text>
<rect x="415" y="20" width="120" height="58" rx="9" class="fx-blue"/><text x="475" y="45" text-anchor="middle" class="fx-t-b">④ Skeleton</text><text x="475" y="64" text-anchor="middle" class="fx-t-sm">154 B, txid fixed</text>
<rect x="550" y="20" width="120" height="58" rx="9" class="fx-hl"/><text x="610" y="45" text-anchor="middle" class="fx-t-b">⑤ Preimage</text><text x="610" y="64" text-anchor="middle" class="fx-t-sm">BIP143, 182 B</text>
<rect x="550" y="150" width="120" height="58" rx="9" class="fx-hl"/><text x="610" y="175" text-anchor="middle" class="fx-t-b">⑥ Sighash</text><text x="610" y="194" text-anchor="middle" class="fx-t-sm">z = SHA256d</text>
<rect x="415" y="150" width="120" height="58" rx="9" class="fx-hl"/><text x="475" y="175" text-anchor="middle" class="fx-t-b">⑦ Sign</text><text x="475" y="194" text-anchor="middle" class="fx-t-sm">RFC 6979 + low-S</text>
<rect x="280" y="150" width="120" height="58" rx="9" class="fx-hl"/><text x="340" y="175" text-anchor="middle" class="fx-t-b">⑧ DER</text><text x="340" y="194" text-anchor="middle" class="fx-t-sm">+ 01 → 72/71 B</text>
<rect x="10" y="150" width="255" height="58" rx="9" class="fx-ok"/><text x="137" y="175" text-anchor="middle" class="fx-t-b">⑨ Witness → 371-byte result</text><text x="137" y="194" text-anchor="middle" class="fx-t-sm">weight 833 · vsize 209 · identical to the original</text>
<line x1="130" y1="49" x2="142" y2="49" class="fx-line" marker-end="url(#build-tx-en-ah1)"/>
<line x1="265" y1="49" x2="277" y2="49" class="fx-line" marker-end="url(#build-tx-en-ah1)"/>
<line x1="400" y1="49" x2="412" y2="49" class="fx-line" marker-end="url(#build-tx-en-ah1)"/>
<line x1="535" y1="49" x2="547" y2="49" class="fx-line" marker-end="url(#build-tx-en-ah1)"/>
<line x1="610" y1="78" x2="610" y2="147" class="fx-line" marker-end="url(#build-tx-en-ah1)"/>
<line x1="550" y1="179" x2="538" y2="179" class="fx-line" marker-end="url(#build-tx-en-ah1)"/>
<line x1="415" y1="179" x2="403" y2="179" class="fx-line" marker-end="url(#build-tx-en-ah1)"/>
<line x1="280" y1="179" x2="268" y2="179" class="fx-line" marker-end="url(#build-tx-en-ah1)"/>
<path d="M205,78 C205,120 400,110 470,148" class="fx-line-hl fx-dash" marker-end="url(#build-tx-en-ah1)"/>
<text x="290" y="120" class="fx-t-sm">the private key is used only at step ⑦</text>
<text x="340" y="238" text-anchor="middle" class="fx-t-sm">purple: keys · blue: the transaction body · orange: signing · green: result</text>
</svg>
<figcaption>Figure 1 · The nine-step pipeline. Notice that the private key appears only at step ⑦; every other step shuffles and hashes public data. That is why a hardware wallet can keep the key locked inside the device.</figcaption>
</figure>

The whole pipeline uses just two kinds of operation: **laying out bytes in a fixed format**, and **hashing or signing some of those bytes**. No step needs to “understand” what the transaction means. That is exactly how strict Bitcoin is: nodes recognize bytes, not intentions.

> [!ALICE] The transaction we're rebuilding
> Inputs: Alice's two coins, 80,000 sats (path m/84'/0'/0'/0/0) and 45,000 sats (m/84'/0'/0'/0/1). Outputs: 100,000 sats to Bob (`bc1q7xrw…wa7`) and 23,955 sats of change back to Alice (`bc1qnrg5…qhc`). Fee 1,045 sats = 5 sat/vB × 209 vB. Target: txid `b8f86e95…a99b`, 371 bytes, identical to `ALICE_TX.hex` in `_cast.js`.

### A chicken-and-egg problem

The signature must cover every output, including the change amount; the change amount depends on the fee; the fee is the fee rate times the transaction's size; and the size depends on how long the signatures are. So the signature has to wait for the fee, but the fee isn't known until the signature exists?

> [!THINK] How does a wallet break this loop?
> Hint: how much can a signature's length vary?
> ---
> A signature's length only varies within a tiny range: a DER signature plus the 1-byte SIGHASH flag is at most 72 bytes. The wallet first **estimates the size with the worst case** — every signature counted as 72 bytes — to get the vsize; from that it fixes the fee and the change; only then does it sign. Alice's actual signatures are 72 and 71 bytes. Counting both as 72 gives 372 total bytes and weight 834, so the vsize is $\lceil 834/4 \rceil = 209$ — the same as the real 209. At most you overpay by about 1 vB of fee; you never underpay.

## @mechanics
### ① Keys: from 12 words to two private keys

The first step is exactly as in [[bip39]] and [[hd-wallets]]: PBKDF2-HMAC-SHA512 stretches the 12 words for 2,048 rounds into a 64-byte seed; HMAC-SHA512(“Bitcoin seed”, seed) gives the master key and chain code; then we derive level by level along the BIP84 paths.

| Path | Compressed public key (33 bytes) | HASH160 (the 20 bytes inside the address) |
|---|---|---|
| m/84'/0'/0'/0/0 | `02945066…15665e` | `5d49b61f4cdc78909ab6575dcc873d629668a6f6` |
| m/84'/0'/0'/0/1 | `0201cbf1…616e30` | `576f804639513c2186118cc534baba02ff337b73` |

Encoding each HASH160 with bech32 gives the addresses holding Alice's two coins, `bc1qt4ym…awv7` and `bc1q2ahc…4huy`. That is the first checkpoint: the derived addresses must equal the addresses the coins sit at; if not, you picked the wrong path or script type (the classic reason a restored wallet “shows zero”, as in [[derivation-paths]]).

> [!WARN] The teaching mnemonic is public
> Alice's mnemonic sits in the course source code, so anyone can compute these two private keys. It is for learning only. Never send real coins to these addresses, and never paste your own mnemonic into any web page or script.

### ② Outputs and the unsigned skeleton

First “translate” each address back into its locking script. A P2WPKH address decodes to witness version 0 and a 20-byte program, and the script is `00 14 <20 bytes>`:

- Bob: `0014f186e130671fdf5038f7bea102d4503ce19a83fe`
- Change: `001498d148d8229c442bf84766afb888b29c2a1028a5`

Amounts become 8-byte little-endian integers: 100,000 = 0x0186a0 → `a086010000000000`; 23,955 = 0x5d93 → `935d000000000000`. The transaction has no “fee” field; the fee is an implied difference:

$$
\text{fee} = \sum \text{inputs} - \sum \text{outputs}
$$

- $\sum \text{inputs}$: the total value of the coins being spent — not written in the transaction; nodes look it up in the UTXO set;
- $\sum \text{outputs}$: the total value of the new outputs.

With Alice's numbers:

$$
\text{fee} = (80{,}000 + 45{,}000) - (100{,}000 + 23{,}955) = 1{,}045\ \text{sat}
$$

This is why forgetting the change output is the most expensive mistake there is: whatever you leave out becomes fee.

Each input is the previous transaction's txid **byte-reversed** (the hex we display is big-endian; serialization flips it, see [[math-toolkit]]), plus a 4-byte little-endian output index, an empty scriptSig (length `00`), and the sequence `fdffffff` (0xfffffffd: “replaceable” under the BIP125 convention; its top bit is set, so no relative timelock is enabled, see [[timelocks]]). Finally comes the 4-byte locktime `00000000`. Together that is exactly 154 bytes.

Those 154 bytes have a striking property: **the txid is already fixed.**

$$
\text{txid} = \operatorname{reverse}\big(\HASH(\text{the 154 non-witness bytes})\big)
$$

- $\HASH$: SHA-256 applied twice;
- $\operatorname{reverse}$: flip the 32 bytes to get what explorers display.

SegWit moved signatures into the witness, and the txid only covers non-witness bytes, so before anything is signed the txid is already `b8f86e95…a99b` ([[segwit]]). Python's standard library confirms it:

```python
import hashlib
raw = bytes.fromhex(
    "0200000002b3649f35d329e71ab67ec5f87bbf1bd19ccb547255ac40f183c3b9ae4b8532c8"
    "0100000000fdffffff4f93b1f54f58955788d267a5105b4032690367083f6e6a22d98c207f"
    "22d741bf0000000000fdffffff02a086010000000000160014f186e130671fdf5038f7bea1"
    "02d4503ce19a83fe935d00000000000016001498d148d8229c442bf84766afb888b29c2a10"
    "28a500000000")
print(len(raw), hashlib.sha256(hashlib.sha256(raw).digest()).digest()[::-1].hex())
# 154 b8f86e95fafa9057327eefce504d9beadc17f7d2894a0acf236c7dc45dfea99b
```

### ③ The sighash: assembling the BIP143 preimage

A signature doesn't sign “the whole transaction”; it signs a 32-byte digest $z$. BIP143 specifies how to assemble that digest's preimage for each input ([[sighash]]):

$$
\begin{aligned}
z_i = \HASH\big( & \text{ver} \,\|\, H_{\text{prevouts}} \,\|\, H_{\text{seq}} \\
& \,\|\, \text{outpoint}_i \,\|\, \text{scriptCode}_i \,\|\, \text{amount}_i \\
& \,\|\, \text{nSeq}_i \,\|\, H_{\text{outputs}} \,\|\, \text{locktime} \,\|\, \text{type}\big)
\end{aligned}
$$

- $\|$: byte concatenation;
- $H_{\text{prevouts}}$: SHA256d of all inputs' outpoints (txid + index) concatenated;
- $H_{\text{seq}}$: SHA256d of all inputs' sequences concatenated;
- $H_{\text{outputs}}$: SHA256d of all outputs (amount + script) concatenated;
- $\text{outpoint}_i$, $\text{nSeq}_i$: the data of the input being signed;
- $\text{scriptCode}_i$: for P2WPKH, the equivalent P2PKH script `76a914<HASH160>88ac`;
- $\text{amount}_i$: the value of the coin being spent, 8 bytes;
- $\text{type}$: the signature type, here SIGHASH_ALL, written as 4 bytes `01000000`.

<figure>
<svg viewBox="0 0 680 300" role="img" aria-label="The ten fields of the BIP143 preimage">
<text x="20" y="22" class="fx-t-b">Preimage for input 0 (182 bytes)</text>
<text x="660" y="22" text-anchor="end" class="fx-t-sm">bar length ∝ bytes</text>
<rect x="150" y="34" width="18" height="18" class="fx-box2"/><text x="140" y="48" text-anchor="end" class="fx-t">nVersion</text><text x="176" y="48" class="fx-t-sm">4 · 02000000</text>
<rect x="150" y="58" width="140" height="18" class="fx-blue"/><text x="140" y="72" text-anchor="end" class="fx-t">hashPrevouts</text><text x="298" y="72" class="fx-t-sm">32 · SHA256d of both outpoints</text>
<rect x="150" y="82" width="140" height="18" class="fx-blue"/><text x="140" y="96" text-anchor="end" class="fx-t">hashSequence</text><text x="298" y="96" class="fx-t-sm">32 · SHA256d of both sequences</text>
<rect x="150" y="106" width="158" height="18" class="fx-hl"/><text x="140" y="120" text-anchor="end" class="fx-t">outpoint</text><text x="316" y="120" class="fx-t-sm">36 · which coin this input spends</text>
<rect x="150" y="130" width="114" height="18" class="fx-hl"/><text x="140" y="144" text-anchor="end" class="fx-t">scriptCode</text><text x="272" y="144" class="fx-t-sm">26 · 1976a914…88ac</text>
<rect x="150" y="154" width="35" height="18" class="fx-bad"/><text x="140" y="168" text-anchor="end" class="fx-t">amount</text><text x="193" y="168" class="fx-t-bad">8 · 80,000 sats: what protects hardware wallets</text>
<rect x="150" y="178" width="18" height="18" class="fx-hl"/><text x="140" y="192" text-anchor="end" class="fx-t">nSequence</text><text x="176" y="192" class="fx-t-sm">4 · fdffffff</text>
<rect x="150" y="202" width="140" height="18" class="fx-blue"/><text x="140" y="216" text-anchor="end" class="fx-t">hashOutputs</text><text x="298" y="216" class="fx-t-sm">32 · SHA256d of both outputs: swap the payee, it breaks</text>
<rect x="150" y="226" width="18" height="18" class="fx-box2"/><text x="140" y="240" text-anchor="end" class="fx-t">nLocktime</text><text x="176" y="240" class="fx-t-sm">4 · 00000000</text>
<rect x="150" y="250" width="18" height="18" class="fx-box2"/><text x="140" y="264" text-anchor="end" class="fx-t">sighash type</text><text x="176" y="264" class="fx-t-sm">4 · 01000000 (ALL)</text>
<text x="20" y="292" class="fx-t-sm">blue: shared by all inputs, computed once · orange: this input only · red: the spent coin's value</text>
</svg>
<figcaption>Figure 2 · Ten fields, 182 bytes in all. The three blue hashes are identical for both inputs, so the work of signing a big transaction grows linearly with its inputs instead of quadratically. The red amount field stops a signing device from being tricked into overpaying the fee by a lie about the amount.</figcaption>
</figure>

> [!EXAMPLE] The two sighashes
> The three shared hashes: $H_{\text{prevouts}}$ = `ee3f7489…3e79949e`, $H_{\text{seq}}$ = `957879fd…db69a098`, $H_{\text{outputs}}$ = `8b6ff7e4…8aec12f2`. Input 0's amount is `8038010000000000` (80,000) and input 1's is `c8af000000000000` (45,000). Assembling each preimage and applying SHA256d gives
> $$\begin{aligned} z_0 &= \texttt{d83c6861...7a966492}, \\ z_1 &= \texttt{9bac87d4...0793eea9} \end{aligned}$$
> Both match the sighashes published in `_cast.js`.

### ④ Signing: RFC 6979, low-S and DER

With $z$ in hand, sign with the ECDSA formula from [[signatures]]:

$$
\begin{aligned}
k &= \text{RFC6979}(d, z), \\
r &= (kG)_x \bmod n, \\
s &= k^{-1}(z + r\,d) \bmod n
\end{aligned}
$$

- $d$: the private key for this input;
- $k$: the one-time nonce, derived **deterministically** from $d$ and $z$ by RFC 6979 using HMAC-SHA256;
- $G$, $n$: secp256k1's generator and group order;
- $(r, s)$: the signature.

Why a deterministic nonce? Because if $k$ ever repeats or can be predicted, the private key can be computed (some Android wallets were drained in 2013 because of a random-number-generator flaw). RFC 6979 makes $k$ depend only on the key and the message: sign the same transaction as many times as you like and you get the same result, with no reliance on the device's randomness.

**The low-S rule.** If $(r, s)$ is valid, so is $(r, n - s)$. To give every signature a single form, node policy requires $s \le n/2$ and otherwise refuses to relay (at the consensus level it is still valid).

Both of Alice's raw signatures came out “high”. Input 0: $k$ = `99c05133…6ae86cdc`, $r$ = `b805c2bf…425370c0`. The raw $s$ exceeds $n/2$, so it is replaced by $n - s$ = `3d616e7b…624a7acd`. Input 1: $r$ = `7ee46909…de7121df`; its raw $s$ is also above $n/2$ and becomes `4b73a45f…4c4d0fb4` after the flip. Each signature has about an even chance of needing the flip; both flipping is just a coincidence.

**DER encoding** writes $(r, s)$ as `30 total-len 02 r-len r 02 s-len s`. Integers are read as signed, so if $r$'s top bit is 1, a `00` is prepended. Input 0's $r$ starts with `b8` (binary 1011…), so after padding it takes 33 bytes and the DER is 71 bytes; input 1's $r$ starts with `7e`, needs no pad, and its DER is 70 bytes. Appending one SIGHASH_ALL byte (`01`) to each gives witness signature items of 72 and 71 bytes. Strict DER has been a consensus rule since BIP66 (2015); low-S is a policy rule.

::demo[build-tx-lowr]

> [!DEEP] Why Bitcoin Core “grinds” its signatures
> Core's wallet (since version 0.17, 2018) grinds $R$ when signing: if $r$'s top bit is 1, it adds an incrementing counter as extra input to RFC 6979, derives a new $k$, and repeats until $r < 2^{255}$. DER then never needs the pad, so every signature is one byte shorter. The demo above does the same for Alice's input 0: the second try succeeds and the transaction's weight drops from 833 to 832. Signatures aren't part of the txid, so the txid stays the same; the wtxid changes. So the same key signing the same transaction can produce different bytes in different wallet software — and all of them are valid.

### ⑤ Witness, final bytes and the two IDs

Each P2WPKH input's witness has two items: `[signature, public key]`. Serialization inserts the marker and flag (`00 01`) after the version and writes the witnesses after all outputs, before the locktime:

- Input 0's witness: `02` (2 items) + `48` (72) + 72 signature bytes + `21` (33) + 33 public-key bytes = 108 bytes;
- Input 1's witness: `02` + `47` (71) + 71 bytes + `21` + 33 bytes = 107 bytes.

The total is $154 + 2 + 108 + 107 = 371$ bytes. Witness bytes count 1 WU each and non-witness bytes 4 WU:

$$
\begin{aligned}
w &= 3 \times \text{base} + \text{total}, \\
\text{vsize} &= \left\lceil \frac{w}{4} \right\rceil
\end{aligned}
$$

- $\text{base}$: the number of non-witness bytes (154);
- $\text{total}$: the number of bytes overall (371);
- $w$: the weight in WU; a block may hold at most 4,000,000 WU.

> [!EXAMPLE] Every number lines up
> $$\begin{aligned} w &= 3 \times 154 + 371 = 833\ \text{WU}, \\ \text{vsize} &= \lceil 833/4 \rceil = 209\ \text{vB}, \\ \frac{1{,}045}{209} &= 5\ \text{sat/vB} \end{aligned}$$
> All 742 hex characters of the result are identical to `ALICE_TX.hex`: txid `b8f86e95…a99b`, wtxid `a5464cd0…ca6ab366`. The txid is computed over the 154 non-witness bytes; the wtxid over all 371, which is why it changes whenever a signature does.

### ⑥ Check it the way a node would

Before handing the transaction to the network, look at it through a node's eyes:

1. **Parse it again**: the result must parse back into the same structure, with no bytes left over;
2. **Verify each signature**: take the signature and public key from the witness, confirm HASH160(public key) equals the 20-byte program of the output being spent, recompute the sighash with the **real amount**, and run ECDSA verification;
3. **low-S**: $s \le n/2$;
4. **Amounts**: inputs ≥ outputs, and the fee rate is at least the node's minimum relay fee (0.1 sat/vB by default in Core).

The demo below turns those four checks into a tampering bench: change one field and see which check fails first.

::demo[build-tx-tamper]

Written as code, the whole pipeline takes about 30 lines with this course's engine `demos/_btc.js`. Save it as `rebuild.mjs` in the course folder and run `node rebuild.mjs`:

```js
import * as B from "./demos/_btc.js";
import { ALICE, BOB, ALICE_UTXOS, ALICE_TX } from "./demos/_cast.js";

// 1) keys: 12 words → seed → BIP32 master → one key per coin (BIP84 paths)
const master = B.masterFromSeed(B.mnemonicToSeed(ALICE.mnemonic));
const keys = ALICE_UTXOS.map((u) => B.derivePath(master, u.path));

// 2) the unsigned skeleton: two inputs, Bob's output, Alice's change
const tx = {
  version: 2,
  locktime: 0,
  inputs: ALICE_UTXOS.map((u) => ({ txid: u.txid, vout: u.vout, sequence: 0xfffffffd, witness: [] })),
  outputs: [
    { value: 100000, script: B.addressInfo(BOB.receive[0]).script },
    { value: 23955, script: B.addressInfo(ALICE.change[0]).script },
  ],
};

// 3) sign every input: BIP143 sighash → RFC 6979 ECDSA (low-S) → DER + SIGHASH_ALL
tx.inputs.forEach((inp, i) => {
  const scriptCode = B.p2wpkhScriptCode(B.hash160(keys[i].pub));
  const { hash } = B.sighashSegwitV0(tx, i, scriptCode, ALICE_UTXOS[i].value, B.SIGHASH.ALL);
  const sig = B.ecdsaSign(hash, keys[i].priv);
  inp.witness = [B.concat(B.derEncode(sig), Uint8Array.of(B.SIGHASH.ALL)), keys[i].pub];
});

// 4) serialize and compare
const hex = B.hex(B.serializeTx(tx));
console.log(hex === ALICE_TX.hex);   // true
console.log(B.txid(tx));             // b8f86e95…a99b
console.log(B.txWeight(tx));         // { base: 154, total: 371, weight: 833, vsize: 209 }
```

Alice's transaction spends fictional funding transactions, so it can't be broadcast on any real network (the regtest node from the previous lesson answers `missing-inputs`). To practice end to end, first send some coins on regtest or signet to an address your own code controls, look up that coin's txid, output index and amount with `listunspent` or `gettransaction`, substitute those three values into the code above, and then:

```bash
bitcoin-cli -regtest testmempoolaccept '["<your hex>"]'   # dry run first: continue only on "allowed": true
bitcoin-cli -regtest sendrawtransaction "<your hex>"
bitcoin-cli -regtest generatetoaddress 1 "$ADDR"        # mine a block to confirm it
```

### ⑦ What real projects use (2026)

This course's engine was written for teaching: the code is plain and every step can be printed, but it is **not constant-time and has not been audited**, so it must never manage real money. Real projects use long-proven libraries, most of which call the same libsecp256k1 that Bitcoin Core uses:

| Language | Library | Which steps of this lesson |
|---|---|---|
| C | libsecp256k1 | step ⑦: signing, verification, key arithmetic — Core itself uses it |
| Rust | rust-bitcoin | transaction types and serialization; its `SighashCache` type computes BIP143 and BIP341 sighashes |
| Rust | BDK (bdk_wallet) | descriptor wallets, coin selection, and a `TxBuilder` that produces a PSBT — steps ② to ⑨ |
| JavaScript | bitcoinjs-lib | the `Psbt` class assembles and signs; keys come from companion packages such as ecpair and bip32 |
| Python | embit, python-bitcoinlib | embit supports PSBTs and descriptors; python-bitcoinlib is the long-standing option |
| Go | btcd / btcutil | the transaction and script libraries that ship with a full-node implementation |

What they share: **PSBT as the exchange format**, and **descriptors** to state which keys, paths and script types are involved ([[psbt]], [[descriptors]]). With Taproot the flow is the same; steps ⑤ to ⑧ become the BIP341 sighash and a 64-byte Schnorr signature ([[taproot]]).

As [[signatures]] showed, a nonce that leaks even a little information can give away the private key. Constant-time implementations, side-channel protection and edge-case testing took mature libraries years to get right. Write it yourself to learn; use audited libraries in production.

## @analogy
Building a transaction is like filling in a **transfer form** at a very strict bank and then pressing a **wax seal** onto it.

The form is pre-printed with boxes: version, the number of every old voucher you're cashing, the payees, the amounts, the effective date. How many digits go in each box and in what format is all prescribed (serialization). There is no “fee” box: the bank computes it as the total of the vouchers you hand in minus the total you've written down to pay out, so if you forget your change, the difference goes to the bank.

The seal isn't pressed onto the whole form but onto a **copy**: the bank specifies which boxes to copy out, in which order (the BIP143 preimage), and the copy includes one thing that isn't written on the form but that you must confirm yourself — the face value of each old voucher. The seal is pressed onto that copy's “fingerprint” (the sighash). Change even one digit on the form afterwards and the fingerprint no longer matches; the seal is void on the spot. Curiously, the seal plays no part in the form's reference number (the txid), so the reference number is fixed before the seal goes on.

The analogy breaks in two places. First, real wax can be carefully lifted and pressed again; a digital signature allows nothing of the kind — without the private key you cannot make a new seal that matches the fingerprint. Second, a bank teller checking a seal looks at you in person; a Bitcoin node looks at nobody and checks only the math.

## @misconceptions
- **“Signing encrypts the transaction.”** — The transaction is public plain text from start to finish. A signature is a proof over a 32-byte digest: it proves the holder of the private key approved these bytes. It hides nothing.
- **“The signature is inside the transaction, so changing it changes the txid.”** — Not for SegWit transactions. The txid is computed only from non-witness bytes and the signature lives in the witness; change the signature and it's the wtxid that changes. That is how SegWit fixed transaction malleability.
- **“Signing the same transaction twice gives different results.”** — With RFC 6979, the same key and the same sighash always give the same signature. Different software may differ (Core grinds for low R, for example), but every one of the results is valid.
- **“The fee is a field in the transaction.”** — A transaction contains only input references and output amounts. The fee is the input total minus the output total, and a node must look up the input amounts in the UTXO set to compute it.
- **“Sign first, then adjust the fee to the actual size.”** — Adjusting the fee means changing the change amount, and the outputs are signed via hashOutputs, so any adjustment invalidates every signature. A wallet estimates the size for the worst case, fixes the fee, and signs last.
- **“If the teaching engine works, it can manage real money.”** — This course's engine has no constant-time implementation, no side-channel protection and no audit. Production code should use libsecp256k1 and the mature libraries built on it.

## @takeaways
- Building a transaction takes two kinds of operation: laying out bytes in a fixed format, and hashing and signing selected bytes; the private key only appears at the signing step.
- The fee is implicit (inputs − outputs) and the outputs are signed, so estimate the size for the worst case and fix the fee before signing.
- The BIP143 preimage is 182 bytes and includes the spent coin's amount; the sighash $z$ is its SHA256d — for Alice, `d83c6861…` and `9bac87d4…`.
- Signatures use RFC 6979's deterministic $k$, $s$ must be low-S, and the DER encoding gets a SIGHASH byte appended; a SegWit txid is fixed before signing, and signatures only affect the wtxid.
- Dry-run with `testmempoolaccept` before broadcasting and practice on regtest or signet; in production, use mature libraries such as libsecp256k1, rust-bitcoin, BDK or bitcoinjs-lib rather than home-made cryptography.

## @quiz
1. Alice has already signed, then decides to raise the fee from 1,045 to 1,100 sats (change becomes 23,900 sats). What must Alice redo?
   - [ ] Nothing — the fee isn't covered by the signatures
   - [ ] Only re-sign input 1, because the change comes from it
   - [x] Recompute both inputs' sighashes and re-sign both; the txid changes too
   - [ ] Only recompute the wtxid
   > The change amount is inside hashOutputs, and every input's sighash includes hashOutputs, so both signatures must be redone. The outputs changed, so the non-witness bytes changed, and the txid changes with them.
2. Malware tells a hardware wallet that input 0 is worth 90,000 sats (it's really 80,000). What happens after signing under BIP143?
   - [ ] The transaction is valid and Alice overpays 10,000 sats in fees
   - [ ] The transaction is valid and Bob receives 10,000 sats extra
   - [x] The signature commits to 90,000; when nodes verify against the real 80,000 it doesn't match, and the transaction is rejected
   - [ ] The hardware wallet automatically looks up the real amount on chain
   > BIP143 writes the spent coin's amount into the preimage. The device signs with the false amount, nodes recompute the sighash with the real amount, the two differ, and the signature is invalid. A lie about the amount can at worst void the transaction; it can't steal money.
3. You re-sign Alice's transaction the way Bitcoin Core does, grinding for low R (input 0's DER shrinks from 71 to 70 bytes). What changes?
   - [ ] The txid changes but the wtxid doesn't
   - [ ] Nothing, because the signing algorithm is the same
   - [x] The wtxid and the weight change (833 → 832 WU); the txid doesn't
   - [ ] The signature becomes invalid because $k$ didn't come from RFC 6979
   > The signature lives in the witness, so it only affects the wtxid and the total byte count — one WU less. The txid only covers non-witness bytes and stays `b8f86e95…`. RFC 6979 with extra data is still a legitimate deterministic signature.
4. Why must a wallet fix the fee before signing?
   - [ ] Because after signing the transaction's size becomes zero
   - [x] Because the change amount depends on the fee, and all outputs are covered by the signatures
   - [ ] Because nodes require the fee to be written inside the signature
   - [ ] Because the fee determines RFC 6979's nonce
   > The fee is an implied difference, set aside through the change output. The outputs are signed via hashOutputs, so changing them afterwards breaks the signatures. The wallet estimates the size with 72-byte signatures, fixes the fee, then signs.
5. Your code produces a signature with $s > n/2$, and everything else is correct. What does a Bitcoin Core node with default settings do with the transaction?
   - [ ] Treats it as consensus-invalid, so it can never be mined
   - [x] The signature is consensus-valid, but it breaks the low-S policy, so the node neither accepts nor relays it
   - [ ] Automatically changes $s$ to $n - s$ and relays it
   - [ ] Accepts it normally, because low-S is only a recommendation
   > low-S is a policy rule, not a consensus rule: both $(r, s)$ and $(r, n - s)$ verify mathematically, but default nodes reject high S to eliminate a second way of writing the same signature. The node won't fix it for you; only the signer can.

## @further
- [BIP143: sighash for SegWit v0](https://github.com/bitcoin/bips/blob/master/bip-0143.mediawiki) — the preimage's ten fields, plus test vectors for checking an implementation.
- [RFC 6979: deterministic DSA/ECDSA](https://www.rfc-editor.org/rfc/rfc6979) — the full specification for deriving the nonce $k$ with HMAC.
- [BIP146: dealing with signature encoding malleability](https://github.com/bitcoin/bips/blob/master/bip-0146.mediawiki) — where the low-S rule comes from.
- [rust-bitcoin](https://github.com/rust-bitcoin/rust-bitcoin) — the foundation of the Rust ecosystem: transactions, scripts and sighashes.
- [BDK: Bitcoin Dev Kit](https://github.com/bitcoindevkit/bdk) — a descriptor-based wallet library, from coin selection to PSBT.
- [bitcoinjs-lib](https://github.com/bitcoinjs/bitcoinjs-lib) — the most widely used transaction library in JavaScript.
- [Programming Bitcoin (Jimmy Song)](https://github.com/jimmysong/programmingbitcoin) — a Python workbook that builds from finite fields all the way to signing transactions.

## @next
You have now built a byte-perfect transaction by hand and checked every signature. The next lesson, [[capstone]], steps back and follows Alice's payment through every layer — money, cryptography, bytes and fees, the network, mining, confirmations and incentives, privacy and Lightning — tying the whole course into one picture.
