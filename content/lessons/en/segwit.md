---
id: segwit
prereqs: raw-transaction, signatures, fees, block-size-war
demo: segwit
---

# SegWit: Moving Signatures Out

## @hook
Before 2017, any node relaying your transaction could change its ID, its txid, without touching the amount or the recipient. Same payment, new ID, and every later transaction that pointed at the old ID was void. Segregated Witness (SegWit) moved signatures into a separate “witness” that the txid ignores. That fixed the bug, added capacity, and laid the tracks for Taproot.

## @bridge
[[block-size-war]] ended with SegWit activating as a soft fork. In [[raw-transaction]] we already met the marker, flag and witness fields in Alice's transaction bytes, and in [[signatures]] we learned ECDSA's $(r, s)$. This lesson ties those threads together: why signatures made txids wobble, and how SegWit fixed it with a soft fork. It forges Key ① — Ownership (where signatures live and how scripts can be upgraded), and it is a model case for Key ③ — Rules: how to change the rules without splitting the network.

## @intuition
### One payment, two IDs

Start with a real transaction: in block 170, Satoshi paid Hal Finney 10 bitcoin. Its txid is

`f4184fc596403b9d638783cf57adfe4c75c605f6356fbc91338530e9831e9e16`

A txid is the SHA256d hash of the transaction's bytes ([[raw-transaction]]). In pre-2017 legacy transactions **the signature is written inside those bytes** (in the input's scriptSig field), so the signature feeds into the txid too.

The trouble is that an ECDSA signature $(r, s)$ has a mathematical twin: replace $s$ with $n - s$ ($n$ is the curve's order) and $(r, n-s)$ verifies just as well. Mallory knows no private key at all. By swapping the $s$ in Satoshi's signature while relaying the transaction, Mallory produces a transaction whose

- payer, recipient and amount are **completely unchanged**;
- signature is **still valid**;
- txid is now `25f6aa8849d1e2e328ace99d24011a3f4c877051300219ff2ab5b51dc189356f`.

This is **transaction malleability**: the content can't be changed, yet a third party can change the ID. The lab in this lesson's “Try it yourself” section does this for real with secp256k1 arithmetic.

### Why a changed ID is a big deal

If every transaction eventually confirms, a changed ID seems harmless: Hal still gets paid. The problem appears when a transaction is **referenced by another before it confirms**.

A transaction spending a coin names “output number such-and-such of transaction such-and-such”, using the txid ([[utxo]]). Suppose Alice and Bob want to open a payment channel ([[payment-channels]]):

1. Alice builds a **funding transaction** F that locks money in a 2-of-2 address needing both their signatures, but doesn't broadcast it yet;
2. Bob signs a **refund transaction** R that spends F's output back to Alice. Only with R in hand does Alice dare broadcast F;
3. Alice broadcasts F. Mallory changes it to F′ on the network, and miners confirm F′ first.

R names F's txid, but only F′ is on chain. **R is void**, and Alice's money is stuck in an address that needs Bob's cooperation to move.

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="Malleability voids a pre-signed child transaction">
<defs><marker id="segwit-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="30" width="200" height="60" rx="10" class="fx-box"/><text x="120" y="55" text-anchor="middle" class="fx-t-b">Funding tx F</text><text x="120" y="75" text-anchor="middle" class="fx-mono">txid 3a7f…</text>
<rect x="460" y="30" width="200" height="60" rx="10" class="fx-ok"/><text x="560" y="55" text-anchor="middle" class="fx-t-b">Refund tx R (pre-signed)</text><text x="560" y="75" text-anchor="middle" class="fx-mono">spends 3a7f…:0</text>
<line x1="457" y1="60" x2="223" y2="60" class="fx-line-ok" marker-end="url(#segwit-en-ah1)"/>
<text x="340" y="50" text-anchor="middle" class="fx-t-sm">refers to it by txid</text>
<rect x="20" y="140" width="200" height="60" rx="10" class="fx-bad"/><text x="120" y="165" text-anchor="middle" class="fx-t-b">Mutated F′ (confirmed)</text><text x="120" y="185" text-anchor="middle" class="fx-mono">txid 9c2e…</text>
<line x1="120" y1="90" x2="120" y2="137" class="fx-line-bad fx-dash" marker-end="url(#segwit-en-ah1)"/>
<text x="130" y="118" class="fx-t-sm">Mallory swaps s for n − s</text>
<rect x="460" y="140" width="200" height="60" rx="10" class="fx-bad"/><text x="560" y="165" text-anchor="middle" class="fx-t-b">R points at nothing</text><text x="560" y="185" text-anchor="middle" class="fx-t-sm">void; funds stuck in 2-of-2</text>
<line x1="457" y1="170" x2="223" y2="170" class="fx-line-bad fx-dash"/>
<text x="340" y="162" text-anchor="middle" class="fx-t-bad">✗ 3a7f… is not on chain</text>
</svg>
<figcaption>Figure 1 · What malleability really damages is a pre-signed child transaction. Lightning, many contracts and exchanges' withdrawal tracking all depend on a stable txid.</figcaption>
</figure>

### SegWit's fix: bind the signatures separately

SegWit (Segregated Witness) fits in one sentence: **take the signatures out of the transaction body, put them in a separate “witness” section, and compute the txid over the body only.**

Signatures are still in the block and still checked by every full node; they just no longer feed the txid. However Mallory swaps $s$ for $n - s$, the txid doesn't budge. Alice's payment to Bob is a SegWit transaction, and its txid `b8f86e95…a99b` cannot be changed by any third party.

<figure>
<svg viewBox="0 0 700 250" role="img" aria-label="Legacy versus SegWit transaction layout">
<text x="20" y="28" class="fx-t-b">Legacy transaction</text>
<rect x="20" y="40" width="80" height="40" rx="5" class="fx-box2"/><text x="60" y="65" text-anchor="middle" class="fx-t-sm">version</text>
<rect x="100" y="40" width="250" height="40" rx="5" class="fx-box2"/><text x="170" y="65" text-anchor="middle" class="fx-t-sm">inputs</text>
<rect x="240" y="46" width="100" height="28" rx="4" class="fx-bad"/><text x="290" y="65" text-anchor="middle" class="fx-t-sm">scriptSig: sig</text>
<rect x="350" y="40" width="200" height="40" rx="5" class="fx-box2"/><text x="450" y="65" text-anchor="middle" class="fx-t-sm">outputs</text>
<rect x="550" y="40" width="90" height="40" rx="5" class="fx-box2"/><text x="595" y="65" text-anchor="middle" class="fx-t-sm">locktime</text>
<line x1="20" y1="92" x2="640" y2="92" class="fx-line-bad"/><text x="330" y="108" text-anchor="middle" class="fx-t-bad">the txid covers every byte, signatures included</text>
<text x="20" y="148" class="fx-t-b">SegWit transaction</text>
<rect x="20" y="160" width="60" height="40" rx="5" class="fx-box2"/><text x="50" y="185" text-anchor="middle" class="fx-t-sm">version</text>
<rect x="80" y="160" width="50" height="40" rx="5" class="fx-hl"/><text x="105" y="185" text-anchor="middle" class="fx-t-sm">00 01</text>
<rect x="130" y="160" width="160" height="40" rx="5" class="fx-box2"/><text x="210" y="185" text-anchor="middle" class="fx-t-sm">inputs (empty scriptSig)</text>
<rect x="290" y="160" width="170" height="40" rx="5" class="fx-box2"/><text x="375" y="185" text-anchor="middle" class="fx-t-sm">outputs</text>
<rect x="460" y="160" width="130" height="40" rx="5" class="fx-ok"/><text x="525" y="185" text-anchor="middle" class="fx-t-sm">witness: sig, key</text>
<rect x="590" y="160" width="80" height="40" rx="5" class="fx-box2"/><text x="630" y="185" text-anchor="middle" class="fx-t-sm">locktime</text>
<line x1="20" y1="212" x2="80" y2="212" class="fx-line-ok"/><line x1="130" y1="212" x2="460" y2="212" class="fx-line-ok"/><line x1="590" y1="212" x2="670" y2="212" class="fx-line-ok"/>
<text x="345" y="232" text-anchor="middle" class="fx-t-ok">the txid covers only the parts above the green lines; the wtxid covers everything</text>
</svg>
<figcaption>Figure 2 · The same four blocks of content, plus two bytes, marker and flag (00 01), with the signatures moved to a witness section at the end. The txid skips the marker, the flag and the witness.</figcaption>
</figure>

> [!THINK] If signatures no longer feed the txid, can someone swap Alice's signature for a fake one and keep the txid?
> Think about what a node checks before it accepts a transaction.
> ---
> They can swap it, but whatever they put in must still pass the script, or the whole transaction is invalid and never gets into a block. The signature itself commits to the amounts and destinations, so any witness that passes spends the money exactly as before. The worst outcome is a changed wtxid, and no transaction refers to its parent by wtxid.

## @mechanics
### ① Where malleability comes from

**Third-party malleability: $s \to n - s$.** Recall ECDSA verification ([[signatures]]): the verifier computes a point and checks that its $x$-coordinate equals $r$:

$$
X = s^{-1}\,(z\,G + r\,Q), \qquad \text{valid} \iff x(X) \bmod n = r
$$

- $z$: the signature hash (sighash), “what was signed”;
- $Q$: the signer's public key; $G$: the generator; $n$: the group order.

Replace $s$ with $s' = n - s \equiv -s \pmod n$ and you get $X' = (-s)^{-1}(zG + rQ) = -X$. The point $-X$ is the mirror image of $X$ across the $x$-axis and **has exactly the same $x$-coordinate**, so $(r, n-s)$ is valid too.

> [!EXAMPLE] Doing it for real on block 170
> Satoshi's signature: $r$ = `4e45e169…b8cd41`, $s$ = `181522ec…8d1d09`. Replace it with $n - s$ = `e7eadd13…a92438` and re-verify with the real sighash `7a05c614…0bcb19` and Satoshi's public key: still true. The new $s$ has its top bit set, so DER adds a `00` byte; the signature grows from 71 to 72 bytes (including the 1-byte sighash type), the transaction from 275 to 276 bytes, and the txid changes from `f4184fc5…9e16` to `25f6aa88…356f`.

**Other third-party malleability:** early DER encoding allowed several spellings of one signature (the 2015 BIP66 soft fork enforced strict DER); a scriptSig can carry an extra useless push (the lab below prepends an `OP_1` to block 170's input and it still validates); `OP_CHECKMULTISIG` pops one extra “dummy” item whose value could be anything.

**Signer malleability:** the key holder can simply sign again with a different nonce, producing another valid signature and another txid. No rule about “one canonical spelling” can stop that.

Around 2015 developers patched the holes one at a time: BIP66 entered consensus, and low-S became relay policy, so nodes refused to relay high-S transactions. But policy only governs relay; miners could still include a mutated transaction ([[policy-vs-consensus]]). BIP62, which tried to enumerate every source of malleability, was eventually withdrawn. **Patching never ends, so SegWit changed the approach: make the txid ignore signatures altogether.**

> [!HISTORY] Mt. Gox and malleability
> In February 2014 Mt. Gox halted withdrawals, blaming transaction malleability, and soon reported losing about 850,000 bitcoin. Researchers at ETH Zurich analyzed the malleated transactions seen on the network at the time and found that malleability attacks were far too few to explain the loss. Malleability was real, but it was not the main reason Mt. Gox collapsed.

### ② txid and wtxid: a new serialization

A SegWit transaction adds two bytes after the version, the marker `00` and the flag `01`, and places each input's witness stack after the outputs and before the locktime (BIP141, BIP144). Its two IDs are:

$$
\begin{aligned}
\text{txid} &= \text{reverse}\big(\HASH(\text{version} \,\|\, \text{inputs} \\
&\qquad \,\|\, \text{outputs} \,\|\, \text{locktime})\big) \\
\text{wtxid} &= \text{reverse}\big(\HASH(\text{version} \,\|\, \texttt{00 01} \,\|\, \text{inputs} \\
&\qquad \,\|\, \text{outputs} \,\|\, \text{witness} \,\|\, \text{locktime})\big)
\end{aligned}
$$

- $\HASH$: SHA256d; reverse: bytes are displayed in reverse order ([[math-toolkit]]);
- in the inputs, a native SegWit input's scriptSig must be empty;
- witness: one stack of items per input, for example “signature, public key” for a P2WPKH input.

> [!ALICE] Alice's two IDs
> Alice's transaction has a 154-byte body and 371 bytes in total; its txid is `b8f86e95…a99b` and its wtxid `a5464cd0…b366`. In the lab, swap the $s$ of the first signature for $n - s$: the signature stays valid, the txid doesn't change by a single character, the wtxid becomes `ca11da0f…7523`, and the total grows by 1 byte. Any transaction of Bob's that spends `b8f86e95…:0` is perfectly safe.

A native SegWit input's scriptSig must be empty, or the whole transaction is invalid; that consensus rule also closes the “stuff data into the scriptSig” route. Note: **if a transaction still has even one legacy input, that input's signature still feeds the txid, and the transaction remains malleable.** That is why Lightning requires funding transactions to use SegWit inputs only.

SegWit outputs look like this: `OP_0 <20 bytes>` is P2WPKH (a public-key hash), `OP_0 <32 bytes>` is P2WSH (a script hash). The leading `OP_0` is the **witness version**, which can run from 0 to 16. Version 1 was later taken by [[taproot]].

### ③ The soft-fork trick

Loosening rules is a hard fork, yet SegWit was a soft fork. How?

**A SegWit output through an old node's eyes.** An old node sees the locking script `OP_0 <20 bytes>` spent by an empty scriptSig. Under the old rules it pushes an empty value, then 20 bytes of data; the top of the stack is non-zero, so the script succeeds. **To an old node, this output is “anyone can spend”.** New nodes additionally run the witness rules: there must be a public key matching the hash and a valid signature. The new rules only **add restrictions** on top of the old ones, so this is a soft fork ([[forks]]).

As long as most hashrate enforces the new rules, a block that steals a SegWit output is rejected by new nodes and orphaned by the majority, and old nodes follow the longer valid chain. For these outputs an old node's security drops from “I verify it” to “I trust the mining majority”; that is the price of a soft fork.

**The block an old node sees.** New nodes strip witness data when relaying blocks to old nodes. Old nodes see only the body, which must obey the old 1,000,000-byte limit. SegWit's new limit is measured in “weight” (next section), and it guarantees exactly that:

$$
\begin{aligned}
& 3 \times \text{base} + \text{total} \le 4{,}000{,}000 \ \text{and}\ \text{total} \ge \text{base} \\
\;\Rightarrow\; & 4 \times \text{base} \le 4{,}000{,}000 \\
\;\Rightarrow\; & \text{base} \le 1{,}000{,}000
\end{aligned}
$$

- base: bytes without the witness (what old nodes see);
- total: all bytes including the witness.

**Locking the witness too: the witness commitment.** The witness isn't in the txid, so how does the block header prevent witness data from being swapped? SegWit builds a second Merkle tree over all the transactions' wtxids (the coinbase's wtxid is taken as all zeros) and puts its root in an output of the coinbase transaction ([[coinbase]], [[merkle-trees]]):

$$
\text{commitment} = \HASH(\text{witness root} \,\|\, \text{reserved value})
$$

- witness root: the root of the Merkle tree of all wtxids;
- reserved value: 32 bytes in the coinbase's witness (usually all zeros, kept for future extensions);
- the commitment sits in a coinbase output whose script is `OP_RETURN` followed by 36 bytes starting `aa21a9ed`.

The coinbase's txid goes into the ordinary Merkle root, the ordinary Merkle root goes into the block header, and so the header indirectly locks every witness byte.

### ④ Weight: why witness bytes get a discount

SegWit replaced the “1,000,000 bytes” block limit with “4,000,000 weight units (WU)”:

$$
\begin{aligned}
\text{weight} &= 3 \times \text{base} + \text{total} = 4 \times \text{base} + \text{witness}, \\
\text{vsize} &= \left\lceil \frac{\text{weight}}{4} \right\rceil
\end{aligned}
$$

- each body byte counts 4 WU, each witness byte 1 WU;
- vsize (virtual bytes, vB) is the unit fees are priced in ([[fees]]).

> [!EXAMPLE] Alice's transaction: 833 WU, 209 vB
> $\text{weight} = 3 \times 154 + 371 = 833$ WU and $\text{vsize} = \lceil 833/4 \rceil = 209$ vB, so at 5 sat/vB Alice pays 1,045 sats. Built with legacy `1…` addresses, the same 2-in, 2-out payment keeps signatures and keys in the scriptSig: about 374 bytes and 374 vB, costing 1,870 sats, about 79% more.

The higher the witness share, the more raw bytes fit in the same 4 million WU. If witness bytes make up a share $w$ of a block,

$$
\text{max block bytes} = \frac{4\ \text{MB}}{4 - 3w}
$$

At $w = 0$ that is 1 MB, just as before SegWit. Alice's transaction has $w = 217/371 \approx 58.5\%$, so a block full of such transactions is about $4/(4 - 1.755) \approx 1.78$ MB; as $w$ approaches 1 the limit approaches 4 MB.

::demo[segwit-weight]

**Why discount the witness in particular?** The official reason is **cost asymmetry**. Transaction outputs enter the UTXO set, which every full node keeps and queries constantly: about 166 million entries as of Sept 2026. Witness data is no longer needed once validated and can be pruned. The discount makes “spending UTXOs” (witness-heavy) cheaper relative to “creating UTXOs” (output-heavy), which encourages consolidation and restrains UTXO-set growth. The practical reason: this was the only way to add capacity without touching the old 1 MB rule.

The discount has critics too. From 2023 on, inscriptions put images and other data into Taproot witnesses precisely because witness space is cheap. Some argue the discount should be revisited; others say data that pays its fee is a legitimate use of block space. [[data-on-chain]] lays out both sides.

### ⑤ Problems solved on the way, and the legacy

- **A fixed signature hash.** SegWit inputs use BIP143's new sighash: intermediate results can be cached, so verification work grows linearly with the number of inputs instead of quadratically, and the signature commits to the amount being spent, so a hardware wallet can confirm the fee without downloading parent transactions ([[sighash]]).
- **Upgradable scripts.** The witness version gives 16 slots for future script systems; undefined versions are anyone-can-spend under today's rules and can be given meaning by a later soft fork. The 2021 [[taproot]] upgrade is version 1.
- **Better addresses.** BIP173's Bech32 addresses (`bc1q…`) are all lowercase with a strong error-detecting checksum; version 1 and later use the corrected Bech32m (`bc1p…`; see [[address-types]]).
- **Safer multisig.** P2WSH uses a 32-byte SHA-256 instead of P2SH's 20-byte hash, raising collision resistance from about $2^{80}$ to about $2^{128}$ and closing a collision risk in multi-party setups.
- **Lightning could be built.** A stable txid makes “sign the child first, broadcast the parent later” safe, which is the foundation of payment channels.

**Activation.** SegWit opened BIP9 signaling in November 2016. After the twists told in [[block-size-war]], it locked in at block 479,808 on 9 August 2017 and activated at block 481,824 on 24 August 2017.

> [!FACT] As of Sept 2026
> Native SegWit v0 (`bc1q…`) accounts for the large majority of inputs on chain; Taproot inputs are still a minority. Raw block data grows about 7 GB a month, roughly 1.6 MB per block on average, above the old 1 MB; that extra room comes mostly from the witness discount.

## @analogy
Think of a transaction as a **registered letter**, and of the post office assigning each envelope a tracking number based on how the envelope looks.

In the legacy system, the tracking number comes from a photo of the whole envelope, including the signature across the flap. Signatures have several “equivalent spellings”, and a meddling postal worker can redraw the flap signature in another spelling: not a word of the letter changes and the addressee is the same, yet the tracking number is different. If you had already sent a second letter saying “see parcel number 3a7f”, it no longer matches anything.

SegWit's approach: compute the tracking number from **the contents only**, and keep the signature in a clear sleeve attached to the outside (the witness). The post office still checks that the signature in the sleeve is valid, but the tracking number no longer looks at it. However the worker redraws it, the number stays put, and every follow-up letter that says “see parcel such-and-such” is safe. The sleeve even ships at a cheaper rate, because it only needs checking once on arrival and need not be kept afterwards.

The analogy fails in two places. First, the witness is not taken away: full nodes still download, verify and keep it; it just doesn't feed the txid. Second, the real discount rests on the cost asymmetry of the UTXO set, which has no postal counterpart.

## @misconceptions
- **“SegWit removed signatures from the blockchain.”** — No. Signatures are still in the blocks, and every full node downloads, verifies and keeps them. SegWit only keeps them out of the txid and discounts them in weight.
- **“Malleability lets an attacker steal coins or change the recipient.”** — No. Amounts and destinations are committed to by the signature, and changing them breaks it. Malleability only changes the ID; it hurts later transactions that rely on an unconfirmed txid.
- **“SegWit transactions are completely non-malleable.”** — Third parties can't change the txid only when every input is SegWit. If a transaction has even one legacy input, that input's scriptSig is still in the txid and can still be mutated. The wtxid can change too.
- **“Old nodes that didn't upgrade can no longer validate blocks.”** — Old nodes keep validating every rule they know; SegWit outputs look anyone-can-spend to them, and they trust the mining majority to enforce the new rules. That is the price of soft-fork compatibility, but old nodes are not kicked off the network.
- **“The witness discount was designed for inscriptions.”** — The discount has existed since 2017, justified by the UTXO cost asymmetry and compatibility with the old limit; inscriptions appeared only in 2023. Whether the discount should change is an ongoing debate.

## @takeaways
- Transaction malleability: a third party can change a legacy transaction's txid without changing its content, for example by replacing ECDSA's $s$ with $n - s$.
- The damage falls on pre-signed child transactions that name their parent by txid, such as a payment channel's refund transaction.
- SegWit moves signatures into the witness; the txid hashes only the non-witness part, while the wtxid covers everything and is locked into the block by the witness commitment in the coinbase.
- The soft-fork trick: old nodes see SegWit outputs as anyone-can-spend and only see witness-stripped blocks of at most 1 MB.
- Weight $= 3 \times \text{base} + \text{total}$ with a 4,000,000 WU limit; Alice's transaction is 833 WU, 209 vB. The witness version paved the way for Taproot.

## @quiz
1. Mallory replaces the $s$ in the signature of block 170's legacy transaction with $n - s$. What happens?
   - [ ] The signature breaks and the transaction is rejected
   - [x] The signature stays valid, amount and recipient are unchanged, but the txid changes
   - [ ] The money is redirected to Mallory's address
   - [ ] The txid stays the same and only the wtxid changes
   > The point behind $(r, n-s)$ is the mirror image of the original, with the same $x$-coordinate, so it still verifies. The signature sits in the scriptSig and feeds the txid, so the txid changes. “Only the wtxid changes” is the SegWit case, and a legacy transaction has no separate witness at all.
2. What happens if the same thing is done to Alice's SegWit transaction?
   - [ ] Both the txid and the wtxid change
   - [ ] The transaction becomes invalid because SegWit requires low-S
   - [x] The txid stays the same and the wtxid changes
   - [ ] Neither ID changes
   > The signature is in the witness and the txid ignores the witness, so it stays the same; the wtxid covers all bytes, so it changes. Low-S is relay policy, not consensus: a high-S signature is still consensus-valid.
3. A transaction has a 154-byte body (without witness) and 371 bytes in total. What are its weight and virtual size?
   - [ ] 371 WU, 93 vB
   - [x] 833 WU, 209 vB
   - [ ] 1,484 WU, 371 vB
   - [ ] 616 WU, 154 vB
   > $\text{weight} = 3 \times 154 + 371 = 833$ and $\text{vsize} = \lceil 833/4 \rceil = 209$. 1,484 WU is what you get by counting every byte at 4 WU, i.e. with no witness discount.
4. Why must a payment channel's funding transaction keep the same txid before and after broadcast?
   - [ ] Because the txid sets the channel's capacity
   - [ ] Because miners order transactions by txid
   - [x] Because the refund transaction is signed before the funding transaction confirms and refers to its output by txid
   - [ ] Because the txid contains both parties' private keys
   > The refund (or commitment) transaction is pre-signed and names the funding transaction's txid. If a mutated version confirms instead, all these pre-signed transactions become void and the funds may be stuck in the 2-of-2.
5. An old, non-upgraded node sees the locking script `OP_0 <20 bytes>` spent by an empty scriptSig. What does it decide?
   - [ ] It rejects it because it doesn't recognize the script
   - [x] It accepts it: under the old rules the top of the stack is non-zero, so the output is “anyone can spend”
   - [ ] It demands a DER signature
   - [ ] It treats it as P2SH
   > The old rules see only two pushes, and the top item is 20 non-zero bytes, so the script succeeds. New nodes additionally require a matching public key and signature in the witness. The new rules only add restrictions, which makes SegWit a soft fork.
6. What is the main reason witness bytes count 1 WU while body bytes count 4 WU?
   - [ ] Witness data doesn't need to be validated
   - [x] Witness data can be pruned after validation and never enters the UTXO set that every node must keep long-term
   - [ ] Witness data is compressed
   - [ ] To make miners collect less in fees
   > Outputs become UTXOs that full nodes keep and query for the long term; the witness is no longer needed once checked. The discount makes spending UTXOs relatively cheap and restrains UTXO-set growth. The witness certainly is validated: every signature is checked.

## @further
- [BIP141: Segregated Witness (consensus layer)](https://github.com/bitcoin/bips/blob/master/bip-0141.mediawiki) — the formal definition of witness programs, weight and the witness commitment.
- [BIP143: the SegWit v0 signature hash](https://github.com/bitcoin/bips/blob/master/bip-0143.mediawiki) — linear hashing and the amount commitment, with complete test vectors.
- [BIP144: SegWit serialization and P2P transport](https://github.com/bitcoin/bips/blob/master/bip-0144.mediawiki) — where the marker, the flag and the wtxid come from.
- [BIP62: sources of malleability (withdrawn)](https://github.com/bitcoin/bips/blob/master/bip-0062.mediawiki) — lists the many ways to mutate a transaction; read it and you'll see why patching one at a time couldn't work.
- [Decker and Wattenhofer: Bitcoin transaction malleability and MtGox (2014)](https://arxiv.org/abs/1403.6676) — tests Mt. Gox's claims against real network data.
- [BIP173: the Bech32 address format](https://github.com/bitcoin/bips/blob/master/bip-0173.mediawiki) — `bc1q…` addresses and their error-detecting checksum.

## @next
SegWit moved the signatures, and it left an empty slot: witness version 1. The new script system meant to fill it needed a better signature than ECDSA: fixed size, a cleaner security proof, and the ability to “add” several signatures into one. The next lesson, [[schnorr]], takes apart that signature that adds up.
