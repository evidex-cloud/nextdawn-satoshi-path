---
id: raw-transaction
prereqs: math-toolkit, utxo, script, timelocks
demo: raw-transaction
---

# Reading a Transaction Byte by Byte

## @hook
Every Bitcoin transaction, from Satoshi's 2009 payment to Hal Finney to Alice's camera payment, is a plain string of bytes with no labels in it. Learn six fields and two number formats and you can read any of them by eye, see exactly where the signatures sit, and understand why the txid ignores them.

## @bridge
So far we have met transactions as ideas: coins in and coins out ([[utxo]]), locks and keys ([[script]]), signatures over a digest ([[sighash]]), and the time fields ([[timelocks]]). Now we open the envelope and read Alice's real 371 bytes. This lesson forges Key ③ — Rules: tens of thousands of nodes must cut the same bytes at the same places, or they would disagree about what a transaction even says. It also shows Key ① — Ownership in physical form: the exact bytes that prove Alice may spend those coins.

## @intuition
### A form with no labels

Picture a paper form where every box sits at a fixed position and has no printed name. You know what a box means only from **where it is**. When a box can hold a variable amount of text, the form puts a small number in front of it saying how long it is.

A raw transaction works exactly like that. Here is Alice's payment to Bob, cut into its fields:

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="Byte layout of Alice's 371-byte transaction">
<rect x="20" y="30" width="60" height="50" rx="5" class="fx-hl"/>
<text x="50" y="52" text-anchor="middle" class="fx-t-b">version</text>
<text x="50" y="70" text-anchor="middle" class="fx-t-sm">4</text>
<rect x="82" y="30" width="58" height="50" rx="5" class="fx-bad"/>
<text x="111" y="52" text-anchor="middle" class="fx-t-b">00 01</text>
<text x="111" y="70" text-anchor="middle" class="fx-t-sm">2</text>
<rect x="142" y="30" width="30" height="50" rx="5" class="fx-teal"/>
<text x="157" y="60" text-anchor="middle" class="fx-t-sm">1</text>
<rect x="174" y="30" width="130" height="50" rx="5" class="fx-blue"/>
<text x="239" y="52" text-anchor="middle" class="fx-t-b">input 0</text>
<text x="239" y="70" text-anchor="middle" class="fx-t-sm">41</text>
<rect x="306" y="30" width="130" height="50" rx="5" class="fx-blue"/>
<text x="371" y="52" text-anchor="middle" class="fx-t-b">input 1</text>
<text x="371" y="70" text-anchor="middle" class="fx-t-sm">41</text>
<rect x="438" y="30" width="30" height="50" rx="5" class="fx-teal"/>
<text x="453" y="60" text-anchor="middle" class="fx-t-sm">1</text>
<rect x="470" y="30" width="94" height="50" rx="5" class="fx-ok"/>
<text x="517" y="52" text-anchor="middle" class="fx-t-b">output 0</text>
<text x="517" y="70" text-anchor="middle" class="fx-t-sm">31</text>
<rect x="566" y="30" width="94" height="50" rx="5" class="fx-ok"/>
<text x="613" y="52" text-anchor="middle" class="fx-t-b">output 1</text>
<text x="613" y="70" text-anchor="middle" class="fx-t-sm">31</text>
<rect x="20" y="110" width="280" height="50" rx="5" class="fx-purple"/>
<text x="160" y="132" text-anchor="middle" class="fx-t-b">witness for input 0</text>
<text x="160" y="150" text-anchor="middle" class="fx-t-sm">108 (signature 72 + key 33 + 3 length bytes)</text>
<rect x="302" y="110" width="280" height="50" rx="5" class="fx-purple"/>
<text x="442" y="132" text-anchor="middle" class="fx-t-b">witness for input 1</text>
<text x="442" y="150" text-anchor="middle" class="fx-t-sm">107 (signature 71 + key 33 + 3)</text>
<rect x="584" y="110" width="76" height="50" rx="5" class="fx-hl"/>
<text x="622" y="132" text-anchor="middle" class="fx-t-b">locktime</text>
<text x="622" y="150" text-anchor="middle" class="fx-t-sm">4</text>
<text x="20" y="20" class="fx-t-sm">numbers = bytes</text>
<text x="20" y="190" class="fx-t-blue">base (everything except 00 01 and the witness): 4 + 1 + 41 + 41 + 1 + 31 + 31 + 4 = 154 bytes, 4 WU each</text>
<text x="20" y="214" class="fx-t">witness area: 2 + 108 + 107 = 217 bytes, 1 WU each · total 371 bytes</text>
</svg>
<figcaption>Figure 1 · Alice's transaction as a sequence of boxes. Row one is almost the whole “legacy” transaction; row two is what SegWit added. The box sizes are not to scale, the byte counts are.</figcaption>
</figure>

Read left to right, the bytes tell a short story:

| Bytes (hex) | Field | Meaning |
|---|---|---|
| `02000000` | version | 2 (little-endian) |
| `0001` | marker, flag | “witness data follows” |
| `02` | input count | two coins are being spent |
| `b3649f35…4b8532c8` `01000000` | outpoint | output #1 of transaction `c832854b…359f64b3`: Alice's 80,000-sat coin |
| `00` · `fdffffff` | scriptSig length · nSequence | empty scriptSig; `0xfffffffd` |
| `4f93b1f5…22d741bf` `00000000` `00` `fdffffff` | input 1 | output #0 of `bf41d722…f5b1934f`: the 45,000-sat coin |
| `02` | output count | two new coins |
| `a086010000000000` | value | 100,000 sats |
| `16` `0014f186e130…9a83fe` | script length · scriptPubKey | 22 bytes: P2WPKH lock for Bob's `bc1q7xrw…` |
| `935d000000000000` `16` `001498d1…1028a5` | output 1 | 23,955 sats back to Alice's change address |
| `02` `48 3045…01` `21 0294…5e` | witness 0 | two items: a 72-byte signature, a 33-byte public key |
| `02` `47 3044…01` `21 0201…30` | witness 1 | a 71-byte signature and a public key |
| `00000000` | nLockTime | 0: no absolute lock |

Notice what is **not** there. No “from” address, no input amounts, no fee. Each input only points at an earlier output (an **outpoint**: txid + index). To learn that the inputs held 80,000 and 45,000 sats, a node looks those outputs up in its UTXO set. Only then can it compute the fee, $125{,}000 - 123{,}955 = 1{,}045$ sats.

> [!THINK] Where in these 371 bytes is Alice's address?
> Look at the table before you open the answer.
> ---
> Nowhere, at least not as text. The inputs name coins by outpoint, not by address. Alice's public keys appear in the witness, and a node hashes each one with HASH160 to check that it matches the 20-byte program of the coin being spent, which is what the address `bc1qt4ym…` encodes. Bob's address appears only as its 20-byte program inside `0014…`. Addresses are a human-facing encoding ([[address-types]]); the chain stores scripts.

## @mechanics
### ① The grammar, field by field

The whole format fits in four lines. `cs` means a compactSize number (section ②); brackets mean “only in SegWit serialization”.

```text
tx      = version(4) [marker 00, flag 01] n_in(cs) input × n_in  n_out(cs) output × n_out  [witness × n_in] locktime(4)
input   = prev_txid(32) prev_vout(4) scriptSig_len(cs) scriptSig  sequence(4)
output  = value(8) scriptPubKey_len(cs) scriptPubKey
witness = n_items(cs) ( item_len(cs) item ) × n_items
```

- **version** (4 bytes): which rules apply. Version 2 is required for BIP68 relative locks ([[timelocks]]). Version 3 marks a TRUC transaction, a relay policy that Bitcoin Core made standard in 28.0 to limit fee-bumping games ([[mempool]]).
- **outpoint** (32 + 4 bytes): the txid and output index of the coin being spent. Together they name exactly one UTXO.
- **scriptSig**: the unlocking data for legacy inputs; empty (`00`) for native SegWit inputs.
- **sequence** (4 bytes): the per-input nSequence from the last lesson.
- **value** (8 bytes): the amount in satoshis. It is always 8 bytes, whether the output holds 1 sat or 20 million BTC.
- **scriptPubKey**: the new coin's lock ([[script]]).
- **witness**: one stack of items per input. For P2WPKH that is always two items: signature and public key.
- **locktime** (4 bytes): nLockTime.

A P2WPKH input with an empty scriptSig is therefore always $32 + 4 + 1 + 4 = 41$ bytes, and a P2WPKH output is $8 + 1 + 22 = 31$ bytes. Those two numbers come back in [[fees]].

### ② Two number formats: little-endian and compactSize

**Fixed-width integers are little-endian**: the least significant byte comes first. To read one, reverse the bytes, or equivalently weight each byte by a power of 256:

$$
v = \sum_{i=0}^{k-1} b_i \cdot 256^{\,i}
$$

- $k$: the width in bytes (4 for version, vout, sequence and locktime; 8 for value);
- $b_i$: the $i$-th byte as stored, starting from $i = 0$.

> [!EXAMPLE] Bob's 100,000 sats
> Output 0's value field is `a0 86 01 00 00 00 00 00`. Only the first three bytes are non-zero:
> $$\begin{aligned} v &= \text{0xa0} + \text{0x86} \times 256 + \text{0x01} \times 256^2 \\ &= 160 + 34{,}304 + 65{,}536 = 100{,}000 \end{aligned}$$
> Reversed it reads `0x00000000000186a0`, the same number. The version `02000000` is 2, and the change `93 5d 00 …` is $\text{0x5d93} = 23{,}955$ sats.

**Counts and lengths use compactSize**, a variable-length integer that keeps small numbers to one byte:

| Value | Encoding | Example |
|---|---|---|
| 0 – 252 | 1 byte | `02` = 2 inputs; `16` = a 22-byte script |
| 253 – 65,535 | `fd` + 2 bytes LE | 253 → `fd fd 00` |
| up to $2^{32} - 1$ | `fe` + 4 bytes LE | 70,000 → `fe 70 11 01 00` |
| larger | `ff` + 8 bytes LE | (never needed in practice) |

Nodes require the **shortest** encoding. Bitcoin Core rejects a “non-canonical” compactSize such as `fd 02 00` for the number 2, because two different byte strings for the same transaction would give two different txids.

**Txids are displayed reversed.** Inside the transaction, input 0 points at `b3649f35…4b8532c8`; explorers show that same coin's transaction as `c832854b…359f64b3`. The raw bytes are the hash exactly as SHA256d produced it; the display form treats those 32 bytes as one little-endian 256-bit number and prints it most-significant-first, the same convention as block hashes ([[math-toolkit]]).

::demo[raw-transaction-encode]

### ③ SegWit's marker, flag and witness

In a legacy transaction the byte after the version is the input count. A valid transaction always has at least one input, so an input count of `00` never occurs there. SegWit (BIP144) re-used that impossible value: **`00 01` right after the version means “this serialization carries witness data”**. Old software that never learned the new format is simply sent the transaction without the witness.

Inside the witness, a P2WPKH signature is DER-encoded ([[signatures]]):

```text
30 45 | 02 21 00b805c2…70c0 | 02 20 3d616e7b…7acd | 01
 DER    r: 33 bytes (00 pad)  s: 32 bytes         SIGHASH_ALL
```

Why is Alice's first signature 72 bytes and the second only 71? DER integers are signed, so when the top bit of $r$ is 1 a `00` byte is prepended. Input 0's $r$ starts with `b8` (top bit set), input 1's with `7e` (top bit clear). Low-S signing keeps $s$ below $n/2$, so $s$ never needs the pad.

The witness is kept apart for a reason: it is **not hashed into the txid**. That single decision fixed transaction malleability and made chains of unconfirmed transactions, like Lightning's, safe to build ([[segwit]]). It also enables the weight discount:

$$
\text{weight} = 4 \times \text{base} + \text{witness} = 3 \times \text{base} + \text{total}
$$

- $\text{base}$: bytes of the transaction serialized without marker, flag and witness (the legacy view);
- $\text{witness}$: the remaining bytes, marker and flag included;
- $\text{total} = \text{base} + \text{witness}$: the full serialized size.

> [!EXAMPLE] Alice's weight from byte counts
> $\text{base} = 154$, $\text{total} = 371$, so $\text{witness} = 217$:
> $$\begin{gathered} \text{weight} = 3 \times 154 + 371 = 462 + 371 = 833\ \text{WU}, \\ \text{vsize} = \left\lceil 833 / 4 \right\rceil = 209\ \text{vB} \end{gathered}$$
> The 209 vB is what Alice paid for at 5 sat/vB. The next lesson, [[fees]], starts from exactly this number.

<figure>
<svg viewBox="0 0 680 210" role="img" aria-label="Legacy versus SegWit serialization and what the txid covers">
<text x="20" y="22" class="fx-t-b">Legacy (block 170, 2009)</text>
<rect x="20" y="32" width="50" height="36" rx="4" class="fx-hl"/><text x="45" y="55" text-anchor="middle" class="fx-t-sm">ver</text>
<rect x="72" y="32" width="200" height="36" rx="4" class="fx-blue"/><text x="172" y="55" text-anchor="middle" class="fx-t-sm">input + signature in scriptSig</text>
<rect x="274" y="32" width="180" height="36" rx="4" class="fx-ok"/><text x="364" y="55" text-anchor="middle" class="fx-t-sm">outputs</text>
<rect x="456" y="32" width="50" height="36" rx="4" class="fx-hl"/><text x="481" y="55" text-anchor="middle" class="fx-t-sm">lock</text>
<line x1="20" y1="78" x2="506" y2="78" class="fx-line-bad"/>
<text x="263" y="94" text-anchor="middle" class="fx-t-bad">txid hashes all of it, signature included</text>
<text x="20" y="122" class="fx-t-b">SegWit (Alice, 2 inputs)</text>
<rect x="20" y="132" width="50" height="36" rx="4" class="fx-hl"/><text x="45" y="155" text-anchor="middle" class="fx-t-sm">ver</text>
<rect x="72" y="132" width="40" height="36" rx="4" class="fx-bad"/><text x="92" y="155" text-anchor="middle" class="fx-t-sm">0001</text>
<rect x="114" y="132" width="150" height="36" rx="4" class="fx-blue"/><text x="189" y="155" text-anchor="middle" class="fx-t-sm">inputs (empty scriptSig)</text>
<rect x="266" y="132" width="130" height="36" rx="4" class="fx-ok"/><text x="331" y="155" text-anchor="middle" class="fx-t-sm">outputs</text>
<rect x="398" y="132" width="200" height="36" rx="4" class="fx-purple"/><text x="498" y="155" text-anchor="middle" class="fx-t-sm">witness: signatures + keys</text>
<rect x="600" y="132" width="60" height="36" rx="4" class="fx-hl"/><text x="630" y="155" text-anchor="middle" class="fx-t-sm">lock</text>
<line x1="20" y1="178" x2="70" y2="178" class="fx-line-ok"/><line x1="114" y1="178" x2="396" y2="178" class="fx-line-ok"/><line x1="600" y1="178" x2="660" y2="178" class="fx-line-ok"/>
<text x="250" y="196" text-anchor="middle" class="fx-t-ok">txid: only the green-underlined parts</text>
<line x1="20" y1="204" x2="660" y2="204" class="fx-line fx-dash"/>
</svg>
<figcaption>Figure 2 · In a legacy transaction the signature lives inside the input, so it is part of what the txid hashes. SegWit moves it into a separate witness area that the txid skips; only the wtxid (dashed line, everything) covers it.</figcaption>
</figure>

### ④ txid and wtxid

$$
\begin{aligned}
\text{txid} &= \operatorname{rev}\big(\HASH(\text{version} \,\|\, \text{inputs} \,\|\, \text{outputs} \,\|\, \text{locktime})\big) \\
\text{wtxid} &= \operatorname{rev}\big(\HASH(\text{all bytes})\big)
\end{aligned}
$$

- $\HASH$: SHA-256 applied twice (SHA256d);
- $\|$: concatenation, so the txid input is exactly the 154 base bytes;
- $\operatorname{rev}$: reverse the 32 bytes for display.

For Alice: SHA256d of the 154 base bytes, reversed, is `b8f86e95…5dfea99b`; SHA256d of all 371 bytes, reversed, is `a5464cd0…ca6ab366`. For a legacy transaction the two are identical.

Each ID has its own job. The **txid** is what a later transaction writes into its outpoint, so it must never change once a transaction is signed. The **wtxid** commits to the witness too. Blocks commit to all wtxids through a second Merkle tree whose root sits in the coinbase ([[merkle-trees]], [[coinbase]]), and nodes announce transactions to each other by wtxid (BIP339).

::demo[raw-transaction-txid]

> [!KEY] Signatures can change shape; the txid cannot
> An ECDSA signature $(r, s)$ has a twin, $(r, n - s)$, that verifies just as well. Before SegWit, anyone relaying your transaction could swap in the twin and change its txid, breaking any child transaction that referred to the old one. The demo above does exactly that to Alice's input 0: the signature still verifies, the wtxid changes, the txid does not move.

### ⑤ Then and now: block 170 beside Alice

The first person-to-person payment is a good yardstick. Put its bytes next to Alice's:

| | Block 170 (2009-01-12) | Alice's payment |
|---|---|---|
| version, format | 1, legacy | 2, SegWit |
| inputs | 1: a pay-to-pubkey coin; scriptSig holds a 71-byte signature (72 bytes with its push) | 2: P2WPKH; scriptSig empty, signatures in the witness |
| outputs | 2 × P2PK, 67-byte scripts (a 65-byte uncompressed key + `OP_CHECKSIG`) | 2 × P2WPKH, 22-byte scripts |
| nSequence | `0xffffffff` (final) | `0xfffffffd` |
| size | 275 bytes, weight 1,100, vsize 275 | 371 bytes, weight 833, vsize 209 |
| fee | 0 sats (a 50 BTC coin became 10 + 40) | 1,045 sats |

Alice spends **two** coins and still takes fewer virtual bytes than Satoshi's single-input payment. Three upgrades explain it: compressed public keys (33 bytes instead of 65), outputs that store a 20-byte hash instead of a whole public key, and the witness discount.

> [!HISTORY] 10 BTC to Hal Finney
> On 2009-01-12, block 170 carried the first transaction from one person to another: Satoshi sent 10 BTC to Hal Finney. Its output values are `00ca9a3b00000000` (0x3b9aca00 = 1,000,000,000 sats) and `00286bee00000000` (4,000,000,000 sats of change). Load it in the demo below and compare it field by field with Alice's.

To read real transactions yourself, `bitcoin-cli getrawtransaction <txid> 2` and `decoderawtransaction <hex>` print the same fields as JSON ([[rpc]]), and explorers such as mempool.space show the raw hex of any transaction. When you later build a transaction yourself ([[build-tx]]), these are the bytes you will assemble.

> [!DEEP] Why exact byte layout is a consensus matter
> A Merkle tree hashes pairs of 32-byte values, so an inner node is the hash of 64 bytes. A transaction whose base serialization is also exactly 64 bytes can be confused with such a pair, which opens tricks against light clients' inclusion proofs. Bitcoin Core's relay policy already refuses such tiny transactions, and the BIP54 “consensus cleanup” proposal (status “Complete”, not activated as of Sept 2026) would make 64-byte transactions invalid outright.

## @analogy
A raw transaction is like a **customs declaration** filled out in a fixed order with no field names printed on it. The first box is always the form's version. Then comes the list of parcels being cleared, each one identified only by an earlier declaration number and a line number (the outpoint). Then the list of new parcels being shipped, each with its weight in satoshis and a padlock (the scriptPubKey). The last box is a “not before” date.

Wherever a box can hold a variable amount, a small length tag is written first. Every number is written with its smallest digit first, like reading a price as “cents, then dollars”.

SegWit added a sealed envelope stapled to the back: the signatures. The declaration's reference number (the txid) is computed from the front page only, so re-sealing the envelope with an equally valid seal cannot change the number other declarations refer to. A second number (the wtxid) covers front page and envelope together.

Where the analogy breaks: there is no customs office. Every node reads the same form independently and must reach the same verdict byte for byte. And unlike a paper form, nothing on the page states the parcels' values; each node looks them up in its own copy of the UTXO set.

## @misconceptions
- **“A transaction contains the sender's address and the fee.”** — Neither is in the bytes. Inputs name earlier outputs by txid and index, and the fee is the difference between input values (looked up in the UTXO set) and output values.
- **“The txid is the hash of the whole transaction.”** — For SegWit transactions it hashes only the non-witness bytes (154 of Alice's 371). The hash of everything is the wtxid.
- **“The txid an explorer shows is exactly what the next transaction stores.”** — The bytes are stored in the opposite order. Copy `c832854b…` into an input and you must reverse it to `…4b8532c8`.
- **“Counts and lengths are always one byte.”** — They are compactSize numbers: one byte up to 252, then `fd`, `fe` or `ff` followed by 2, 4 or 8 bytes.
- **“Sending more bitcoin makes the transaction bigger.”** — The value field is always 8 bytes. What grows a transaction is the number of inputs and outputs and the type of their scripts.

## @takeaways
- A transaction is version, optional `00 01`, inputs, outputs, optional witness, nLockTime, bounded only by positions and length prefixes.
- Fixed-width integers are little-endian; counts and lengths are compactSize; txids are shown byte-reversed.
- The txid hashes only the non-witness bytes, so signatures cannot change it; the wtxid covers everything.
- Weight $= 3 \times \text{base} + \text{total}$: Alice's $3 \times 154 + 371 = 833$ WU, 209 vB.
- Amounts of inputs, addresses and the fee are not written in the transaction; nodes reconstruct them from the UTXO set.

## @quiz
1. An output's value field reads `a086010000000000`. How many satoshis is that?
   - [ ] 0xa086010000000000 sats, roughly $1.16 \times 10^{19}$
   - [x] 100,000 sats
   - [ ] 10,000,000,000 sats
   - [ ] 0.00a086 BTC
   > Values are 8-byte little-endian integers. Reversed they read `0x00000000000186a0`, which is 100,000. Reading the bytes in printed order is the classic beginner mistake that produces the absurd first option.
2. While parsing, you reach a length prefix whose first byte is `fd`. What comes next?
   - [ ] The length is 253 bytes
   - [x] The actual length is in the next 2 bytes, little-endian
   - [ ] A witness section begins
   - [ ] The transaction is malformed, since lengths never exceed one byte
   > `fd` is the compactSize prefix for a 2-byte number. That is why 253 itself must be written as `fd fd 00`: the one-byte values 253–255 are reserved as prefixes.
3. Someone relaying Alice's transaction replaces the signature's $s$ with $n - s$, which still verifies. What changes?
   - [ ] The txid and the wtxid
   - [ ] Nothing; both IDs stay the same
   - [x] Only the wtxid; the txid does not include witness data
   - [ ] Only the txid
   > The txid is SHA256d of the base bytes, and the witness is not among them. The wtxid covers every byte, so it changes. This is how SegWit ended third-party malleability of txids.
4. A SegWit transaction has 154 base bytes and 371 bytes in total. What is its weight?
   - [ ] 371 WU
   - [ ] 616 WU
   - [x] 833 WU
   - [ ] 1,484 WU
   > $3 \times 154 + 371 = 833$, the same as $4 \times 154 + 217$. 616 counts only the base part, and 1,484 would weigh every byte ×4 as if there were no witness discount.
5. Where in Alice's raw transaction is the 1,045-sat fee written?
   - [ ] In the last 8 bytes, before nLockTime
   - [ ] In the witness, next to each signature
   - [x] Nowhere; nodes compute it as input values (from the UTXO set) minus output values
   - [ ] In the nSequence fields
   > The inputs only point at earlier outputs, so their values are not in the bytes. A node looks up 80,000 + 45,000, subtracts 100,000 + 23,955, and gets 1,045.

## @further
- [learnmeabitcoin: Transaction](https://learnmeabitcoin.com/technical/transaction/) — an interactive field-by-field breakdown, with every field linked to its own page.
- [BIP144: SegWit peer services and serialization](https://github.com/bitcoin/bips/blob/master/bip-0144.mediawiki) — the marker, flag and witness format, straight from the source.
- [BIP141: Segregated Witness (consensus layer)](https://github.com/bitcoin/bips/blob/master/bip-0141.mediawiki) — defines wtxid, weight and the witness commitment.
- [Mastering Bitcoin, chapter 6: Transactions](https://github.com/bitcoinbook/bitcoinbook/blob/develop/ch06_transactions.adoc) — a longer walk through a real transaction's fields.
- [Block 170's transaction on mempool.space](https://mempool.space/tx/f4184fc596403b9d638783cf57adfe4c75c605f6356fbc91338530e9831e9e16) — the 2009 transaction from this lesson, with its raw hex one click away.

## @next
Weight 833, vsize 209. Why does a miner care about those two numbers and not at all about the 100,000 sats Alice sent? [[fees]] explains how block space is priced, why signatures get a discount, and how a wallet chooses which coins to spend.
