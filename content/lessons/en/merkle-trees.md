---
id: merkle-trees
prereqs: hashing, signatures, ledger
demo: merkle-trees
---

# Merkle Trees: Thousands of Transactions in One Fingerprint

## @hook
A block holds thousands of transactions, yet its header is only 80 bytes, with just 32 of them reserved for “what's inside this block”. A Merkle tree hashes the transactions in pairs, level by level, down to a single 32-byte root. Better still, proving “Alice's payment is in this block” takes a dozen hashes — a few hundred bytes — instead of the whole block.

## @bridge
In [[hashing]] we got SHA256d, which fingerprints anything; in [[signatures]] Alice's transaction got a valid signature; in [[ledger]] block headers were chained one after another. The missing link: **how does a header lock up thousands of transactions in 32 bytes, while still letting a light wallet check one of them cheaply?** This lesson's answer is the Merkle tree. It forges Key ② — Order: once a transaction is written into a block, it can no longer be changed or quietly removed. The next stage's [[block-header]] puts the tree's root inside the 80-byte header.

## @intuition
### Pair up and hash, all the way to the top

Picture a knockout tournament. Eight teams play in pairs, the winners go on to the next round and pair up again, until one champion remains. A Merkle tree does exactly this, except that each “match” means “concatenate two hashes and hash them again”:

1. the bottom row holds each transaction's txid (the leaves);
2. neighbors are concatenated and hashed with SHA256d to make one node of the next row up;
3. repeat until a single hash remains: the **Merkle root**.

<figure>
<svg viewBox="0 0 680 310" role="img" aria-label="A Merkle tree over eight transactions with the proof path for Alice's transaction">
<defs><marker id="merkle-trees-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="290" y="20" width="96" height="34" rx="8" class="fx-hl"/><text x="338" y="42" text-anchor="middle" class="fx-t-b">Merkle root</text>
<rect x="136" y="96" width="76" height="30" rx="6" class="fx-ok"/><text x="174" y="116" text-anchor="middle" class="fx-mono">H(0–3)</text>
<rect x="464" y="96" width="76" height="30" rx="6" class="fx-hl"/><text x="502" y="116" text-anchor="middle" class="fx-mono">H(4–7)</text>
<rect x="58" y="168" width="68" height="30" rx="6" class="fx-box2"/><text x="92" y="188" text-anchor="middle" class="fx-mono">H(01)</text>
<rect x="222" y="168" width="68" height="30" rx="6" class="fx-box2"/><text x="256" y="188" text-anchor="middle" class="fx-mono">H(23)</text>
<rect x="386" y="168" width="68" height="30" rx="6" class="fx-hl"/><text x="420" y="188" text-anchor="middle" class="fx-mono">H(45)</text>
<rect x="550" y="168" width="68" height="30" rx="6" class="fx-ok"/><text x="584" y="188" text-anchor="middle" class="fx-mono">H(67)</text>
<rect x="16" y="240" width="70" height="30" rx="6" class="fx-box2"/><text x="51" y="260" text-anchor="middle" class="fx-t-sm">coinbase</text>
<rect x="98" y="240" width="70" height="30" rx="6" class="fx-box2"/><text x="133" y="260" text-anchor="middle" class="fx-t-sm">tx1</text>
<rect x="180" y="240" width="70" height="30" rx="6" class="fx-box2"/><text x="215" y="260" text-anchor="middle" class="fx-t-sm">tx2</text>
<rect x="262" y="240" width="70" height="30" rx="6" class="fx-box2"/><text x="297" y="260" text-anchor="middle" class="fx-t-sm">tx3</text>
<rect x="344" y="240" width="70" height="30" rx="6" class="fx-ok"/><text x="379" y="260" text-anchor="middle" class="fx-t-sm">tx4</text>
<rect x="426" y="240" width="70" height="30" rx="6" class="fx-hl"/><text x="461" y="260" text-anchor="middle" class="fx-t-b">Alice</text>
<rect x="508" y="240" width="70" height="30" rx="6" class="fx-box2"/><text x="543" y="260" text-anchor="middle" class="fx-t-sm">tx6</text>
<rect x="590" y="240" width="70" height="30" rx="6" class="fx-box2"/><text x="625" y="260" text-anchor="middle" class="fx-t-sm">tx7</text>
<line x1="51" y1="240" x2="86" y2="198" class="fx-line"/><line x1="133" y1="240" x2="98" y2="198" class="fx-line"/>
<line x1="215" y1="240" x2="250" y2="198" class="fx-line"/><line x1="297" y1="240" x2="262" y2="198" class="fx-line"/>
<line x1="379" y1="240" x2="414" y2="198" class="fx-line"/><line x1="461" y1="240" x2="426" y2="198" class="fx-line-hl"/>
<line x1="543" y1="240" x2="578" y2="198" class="fx-line"/><line x1="625" y1="240" x2="590" y2="198" class="fx-line"/>
<line x1="92" y1="168" x2="168" y2="126" class="fx-line"/><line x1="256" y1="168" x2="180" y2="126" class="fx-line"/>
<line x1="420" y1="168" x2="496" y2="126" class="fx-line-hl"/><line x1="584" y1="168" x2="508" y2="126" class="fx-line"/>
<line x1="174" y1="96" x2="332" y2="54" class="fx-line"/><line x1="502" y1="96" x2="344" y2="54" class="fx-line-hl"/>
<text x="400" y="42" class="fx-t-sm">→ goes into the 80-byte header</text>
<text x="20" y="298" class="fx-t-sm">orange: the path from Alice's transaction up to the root · green: the 3 sibling hashes the proof supplies</text>
</svg>
<figcaption>Figure 1 · A Merkle tree over 8 transactions. To prove Alice's transaction is inside, you only supply the 3 green sibling hashes: with them anyone can compute from Alice's txid up to the root and compare it with the root in the block header.</figcaption>
</figure>

Why not just concatenate all the txids and hash them once? That would lock up every transaction too, but proving that one of them is included would mean handing over **all** the txids so the other side can recompute: 128,000 bytes for 4,000 transactions. A Merkle tree only needs the sibling hashes along the path: $\log_2 4000 \approx 12$ of them, 384 bytes in total.

### Change one, and the whole path changes

The Merkle tree's most important property is that **one change ripples all the way up**. Alter any transaction, even by one bit, and its txid changes; its parent is a hash of that txid, so it changes too; and so on up to the root. When the root changes, the block header's hash changes and the proof of work is void ([[difficulty]]). Those 32 bytes in the header act like a tamper-evident seal over the whole batch of transactions.

> [!THINK] Mallory wants to quietly delete one transaction from an old block without re-mining it. Can Mallory keep the original Merkle root?
> Think first, then reveal.
> ---
> No. Removing one leaf shifts the pairings of every level above it, so the root almost certainly changes. To keep it, Mallory would need a different set of transactions that happens to hash to the same root — a second-preimage attack on SHA256d (about $2^{256}$ tries). And once the root changes, the header hash changes, so Mallory would have to re-mine this block and every block after it.

## @mechanics
### ① How Bitcoin builds the tree: the rules and a real block

Bitcoin's Merkle rules are short:

- the leaves are the transactions' txids **in internal byte order** (not the reversed form explorers display; see [[math-toolkit]]);
- the first leaf is always the coinbase transaction ([[coinbase]]);
- a parent is the SHA256d of its two children concatenated:

$$
h_{\text{parent}} = \HASH\big(h_{\text{left}} \,\|\, h_{\text{right}}\big)
$$

- $h_{\text{left}}, h_{\text{right}}$: the two 32-byte children;
- $\|$: concatenation into 64 bytes;
- if a row has an odd number of nodes, the **last one is duplicated** and paired with itself.

> [!EXAMPLE] The Merkle tree of block 100,000 (real data)
> Block 100,000 has just 4 transactions; their txids (display form) start with `8c14f0db…` (the coinbase), `fff2525b…`, `6359f086…` and `e9a66845…`.
> - First row up: $\HASH(\text{tx}_0 \| \text{tx}_1)$ starts `ccdafb73…` and $\HASH(\text{tx}_2 \| \text{tx}_3)$ starts `8e308990…`;
> - Root: $\HASH(\text{ccdafb73…} \| \text{8e308990…})$ = `f3e94742aca4b5ef…2a25a95766`.
>
> That is exactly the Merkle root recorded in block 100,000's header. The main demo below recomputes it from these 4 real txids.

How tall is the tree? A tree over $n$ leaves has $\lceil \log_2 n \rceil$ levels above the leaves. Each level halves the count (plus one duplicate when odd), so building the tree takes about $n$ hashes in total — the cost grows in proportion to the number of transactions.

### ② Inclusion proofs: only $\lceil \log_2 n \rceil$ hashes

To prove that a txid is in the tree, the prover supplies the **sibling** at every level on the path from that leaf to the root, plus the leaf's position (the bits of the position tell the verifier whether each sibling is on the left or the right). The verifier starts from the txid and works upwards:

$$
\begin{gathered}
h_0 = \text{txid}, \\
h_{i+1} = \begin{cases} \HASH(h_i \,\|\, s_i), & \text{bit } i \text{ is } 0 \ \text{(we are the left child)} \\ \HASH(s_i \,\|\, h_i), & \text{bit } i \text{ is } 1 \ \text{(we are the right child)} \end{cases}
\end{gathered}
$$

- $s_i$: the $i$-th sibling hash in the proof;
- “bit $i$”: the $i$-th binary digit of the leaf's position, counting from the lowest;
- if the final $h$ equals the root in the block header, the proof holds.

The proof's size depends only on the tree's height:

$$
\text{proof size} = 32 \times \lceil \log_2 n \rceil\ \text{bytes}
$$

- $n$: the number of transactions in the block;
- 32: bytes per sibling hash.

> [!EXAMPLE] A few numbers
> Block 840,000, mined on halving day in 2024, held 3,050 transactions: $\lceil \log_2 3050 \rceil = \lceil 11.57 \rceil = 12$, so a proof is just $12 \times 32 = 384$ bytes, versus $3050 \times 32 = 97{,}600$ bytes to hand over every txid. Even a block with a million transactions would need only 20 hashes, 640 bytes.

::demo[merkle-trees-proof]

### ③ How light wallets use it: SPV

Section 8 of the whitepaper proposed **Simplified Payment Verification** (SPV): a light wallet doesn't download full blocks, only every block header (80 bytes each), and asks full nodes for Merkle proofs of the transactions it cares about. As of Sept 2026 the chain is about 969,000 blocks tall, so all headers come to roughly $969{,}000 \times 80 \approx 77.5$ MB, against about 770 GB of full block data.

> [!ALICE] How Bob's phone confirms the money arrived
> Bob uses a light wallet on a phone. Once Alice's transaction (txid `b8f86e95…a99b`) is mined, the phone asks a full node for that block's header and a Merkle proof — 12 sibling hashes if the block holds 3,000 transactions. The phone does 12 SHA256d hashes itself; if the resulting root matches the one in the header, the header meets the proof-of-work target, and a few blocks have been built on top, Bob can trust that the 100,000 sats are on chain. Apart from the headers, the whole check downloads less than 1 KB.

SPV saves bandwidth and storage, but it **trusts more**. A Merkle proof only shows that “this transaction was included in a block with enough work behind it”; it can't show that the block followed every rule. A light wallet assumes that most hashrate is honest and won't mine invalid transactions, while a full node checks every rule itself ([[node-types]]). The early BIP37 bloom filters also leaked privacy, since the light wallet had to tell full nodes which addresses it cared about. The later BIP157/158 compact block filters flip this around: full nodes publish a filter per block and the light wallet matches it locally, which is far more private.

### ④ The pitfall of duplicating odd nodes: CVE-2012-2459 and 64-byte transactions

“Duplicate the last one when the count is odd” looks harmless, yet it lets two different transaction lists produce the same root:

$$
\operatorname{root}\big([a, b, c]\big) = \operatorname{root}\big([a, b, c, c]\big)
$$

- left: 3 transactions, with $c$ duplicated to make a pair on the first level;
- right: 4 transactions in which $c$ really appears twice (an invalid block — the same transaction can't be spent twice).

<figure>
<svg viewBox="0 0 680 220" role="img" aria-label="Two different transaction lists with the same Merkle root">
<rect x="20" y="16" width="300" height="190" rx="10" class="fx-box2"/>
<text x="170" y="38" text-anchor="middle" class="fx-t-b">[a, b, c]: valid</text>
<rect x="130" y="54" width="80" height="28" rx="6" class="fx-hl"/><text x="170" y="73" text-anchor="middle" class="fx-mono">root R</text>
<rect x="60" y="106" width="80" height="28" rx="6" class="fx-box"/><text x="100" y="125" text-anchor="middle" class="fx-mono">H(ab)</text>
<rect x="200" y="106" width="80" height="28" rx="6" class="fx-box"/><text x="240" y="125" text-anchor="middle" class="fx-mono">H(cc)</text>
<rect x="40" y="160" width="50" height="28" rx="6" class="fx-box"/><text x="65" y="179" text-anchor="middle" class="fx-mono">a</text>
<rect x="110" y="160" width="50" height="28" rx="6" class="fx-box"/><text x="135" y="179" text-anchor="middle" class="fx-mono">b</text>
<rect x="180" y="160" width="50" height="28" rx="6" class="fx-box"/><text x="205" y="179" text-anchor="middle" class="fx-mono">c</text>
<rect x="250" y="160" width="50" height="28" rx="6" class="fx-box fx-dash"/><text x="275" y="179" text-anchor="middle" class="fx-t-sm">copy of c</text>
<rect x="360" y="16" width="300" height="190" rx="10" class="fx-box2"/>
<text x="510" y="38" text-anchor="middle" class="fx-t-b">[a, b, c, c]: invalid</text>
<rect x="470" y="54" width="80" height="28" rx="6" class="fx-hl"/><text x="510" y="73" text-anchor="middle" class="fx-mono">root R</text>
<rect x="400" y="106" width="80" height="28" rx="6" class="fx-box"/><text x="440" y="125" text-anchor="middle" class="fx-mono">H(ab)</text>
<rect x="540" y="106" width="80" height="28" rx="6" class="fx-box"/><text x="580" y="125" text-anchor="middle" class="fx-mono">H(cc)</text>
<rect x="380" y="160" width="50" height="28" rx="6" class="fx-box"/><text x="405" y="179" text-anchor="middle" class="fx-mono">a</text>
<rect x="450" y="160" width="50" height="28" rx="6" class="fx-box"/><text x="475" y="179" text-anchor="middle" class="fx-mono">b</text>
<rect x="520" y="160" width="50" height="28" rx="6" class="fx-box"/><text x="545" y="179" text-anchor="middle" class="fx-mono">c</text>
<rect x="590" y="160" width="50" height="28" rx="6" class="fx-bad"/><text x="615" y="179" text-anchor="middle" class="fx-mono">c</text>
<line x1="100" y1="106" x2="160" y2="82" class="fx-line"/><line x1="240" y1="106" x2="180" y2="82" class="fx-line"/>
<line x1="65" y1="160" x2="92" y2="134" class="fx-line"/><line x1="135" y1="160" x2="108" y2="134" class="fx-line"/><line x1="205" y1="160" x2="232" y2="134" class="fx-line"/><line x1="275" y1="160" x2="248" y2="134" class="fx-line fx-dash"/>
<line x1="440" y1="106" x2="500" y2="82" class="fx-line"/><line x1="580" y1="106" x2="520" y2="82" class="fx-line"/>
<line x1="405" y1="160" x2="432" y2="134" class="fx-line"/><line x1="475" y1="160" x2="448" y2="134" class="fx-line"/><line x1="545" y1="160" x2="572" y2="134" class="fx-line"/><line x1="615" y1="160" x2="588" y2="134" class="fx-line"/>
</svg>
<figcaption>Figure 2 · The left tree holds 3 valid transactions; the right is an invalid block with a duplicated transaction. Both have exactly the same Merkle root — and therefore the same header and block hash.</figcaption>
</figure>

> [!HISTORY] CVE-2012-2459
> In 2012 it was discovered that an attacker could take a valid block and craft a “mutated” version like the second tree in Figure 2: the same block hash, but invalid contents. Nodes of the time that received the mutated version rejected it and recorded its **block hash** in their cache of invalid blocks; when the genuine block arrived with the same hash, they refused it outright. An attacker could use this to strand some nodes on the wrong chain. The fix was to recognize such mutations while checking the Merkle tree and reject only that particular block data, without blacklisting the block hash.

::demo[merkle-trees-dup]

A related problem comes from the number 64: every inner node of the tree is computed from exactly 64 bytes (two concatenated hashes). If a transaction is exactly 64 bytes long, its txid could be reinterpreted as an inner node, which an attacker can use to forge inclusion proofs for light wallets.

> [!FACT] As of Sept 2026
> BIP54 (Consensus Cleanup) proposes making 64-byte transactions invalid, along with fixes for the time-warp attack and a few other old issues. Its BIP status is “Complete”, but it has no mainnet activation parameters and has not been activated. Until something like it is, light clients must do extra checks of their own (such as also verifying a proof for the coinbase transaction) to guard against this kind of forgery.

### ⑤ Other Merkle trees in Bitcoin

The Merkle idea appears more than once in Bitcoin:

- **The witness commitment** (SegWit, BIP141): txids exclude signatures, so a second tree is built with wtxids as its leaves (the coinbase's wtxid is taken as all zeros), and its root goes into an output of the coinbase transaction rather than the header:

$$
\begin{gathered}
\text{commitment} = \HASH\big(\text{witness root} \,\|\, \text{witness reserved value}\big), \\
\text{output script} = \texttt{OP\_RETURN}\ \texttt{aa21a9ed}\ \|\ \text{commitment}
\end{gathered}
$$

- witness root: the Merkle root over the wtxids;
- witness reserved value: a 32-byte value in the coinbase's witness, currently all zeros;
- `aa21a9ed`: a fixed 4-byte marker that makes the commitment easy to find. This leaves the header format untouched while still locking the signature data under proof of work ([[coinbase]], [[segwit]]).

- **Taproot script trees** (BIP341): several spending conditions (scripts) are arranged as a tree whose leaves and branches use tagged hashes, with the two children of every branch sorted before concatenation. A spend reveals only the one script it uses plus a Merkle path; the other conditions never have to be made public ([[taproot]]).

Merkle trees were not invented for Bitcoin: Ralph Merkle proposed the structure in 1979. Bitcoin's contribution was to combine it with proof of work and the block header, so that one 32-byte number carries the full weight of thousands of transactions.

## @analogy
A Merkle tree is like a set of **nested, sealed envelopes**.

Eight letters go in pairs into 4 envelopes, and each envelope's seal is stamped with “the fingerprints of the two letters inside”. The 4 envelopes go in pairs into 2 larger envelopes, each stamped with the fingerprints of the envelopes inside; finally both go into one master envelope, whose fingerprint is printed in the next day's newspaper — the block header. Anyone who wants to prove “Alice's letter is in there” doesn't have to open every letter in public. They show Alice's letter plus the fingerprints stamped on the “neighbor envelope” at each level. Onlookers recompute the stamps level by level; if the last one matches the newspaper, everything is proven. Swap any letter and every stamp from that letter up to the master envelope stops matching.

The analogy falls short in two ways. Real envelopes can be opened and resealed; fingerprints are computed by math, and there is no “resealing” — any change shows. And it hides the trap in the rule “when odd, copy the last letter”: two different sets of letters can end up producing the very same master envelope.

## @misconceptions
- **“The Merkle root is one hash of all the transactions concatenated.”** — It is a tree of pairwise hashes. Precisely because it is a tree, one transaction can be proven with $\lceil \log_2 n \rceil$ hashes instead of all the txids.
- **“A Merkle proof shows that the transaction is valid.”** — It only shows inclusion. Validity is checked rule by rule by full nodes; a light wallet treats “included” as “valid” only by assuming most hashrate is honest.
- **“SPV light wallets are as secure as full nodes.”** — A light wallet checks work and inclusion, but not every rule, and it never sees invalid blocks being rejected. For large payments, running your own full node is the safer choice.
- **“The more transactions, the bigger the proof.”** — It grows only logarithmically: doubling the transactions adds one hash (32 bytes). Going from 4,000 to a million transactions only takes the proof from 12 hashes to 20.
- **“An odd number of transactions breaks the Merkle tree.”** — The rule duplicates the last node to make a pair. It works, but it created traps like CVE-2012-2459, so nodes must also check for mutated blocks.

## @takeaways
- A Merkle tree concatenates txids in pairs and hashes them with SHA256d, level by level, into the 32-byte Merkle root stored in the header; an odd last node is duplicated.
- Changing any transaction changes its whole path to the root, and hence the block hash, voiding the proof of work.
- An inclusion proof needs only the sibling hashes on the path: $32 \lceil \log_2 n \rceil$ bytes — 384 bytes for a block of 3,050 transactions.
- SPV light wallets check inclusion with “headers + Merkle proofs” but rely on majority hashrate to enforce the rules, so they are weaker than full nodes in both privacy and security.
- The duplication rule led to CVE-2012-2459; the 64-byte-transaction ambiguity would be fixed by the not-yet-activated BIP54 proposal; SegWit's witness commitment and Taproot's script trees are two more Merkle trees.

## @quiz
1. A block holds 5,000 transactions. How many sibling hashes does a Merkle proof for one of them need?
   - [ ] 12
   - [x] 13
   - [ ] About 71 ($\sqrt{5000}$)
   - [ ] 5,000
   > $\log_2 5000 \approx 12.29$, rounded up to 13. Twelve levels only hold $2^{12} = 4096$ leaves, not enough for 5,000. Proof size grows logarithmically, so it's 13 — nowhere near the scale of the transaction count.
2. Mallory alters one transaction in an old block. Which values change as a result?
   - [ ] Only that transaction's txid
   - [ ] That transaction's txid and the Merkle root, but not the block hash
   - [x] That transaction's txid, every node on its path to the root, the Merkle root, and the block hash
   - [ ] Every node in the whole tree
   > The change travels up through the parents to the root; the root sits in the header, so the block hash changes and the old proof of work is void. Sibling nodes off that path are unaffected, so not “every node” changes.
3. Bob's light wallet receives a valid Merkle proof that Alice's transaction is in a certain block. What can it conclude?
   - [ ] The transaction follows all of Bitcoin's rules
   - [x] The transaction was included in a block whose header carries the corresponding proof of work
   - [ ] Alice hasn't spent the same coins somewhere else
   - [ ] The block can never be reorganized away
   > A Merkle proof shows inclusion only. Whether the rules were followed is checked by full nodes; the light wallet assumes most hashrate is honest. Reorg risk depends on how many blocks have been built on top ([[fifty-one]]).
4. What fundamentally made CVE-2012-2459 possible?
   - [ ] A collision in SHA256d
   - [x] Duplicating the last node when the count is odd, so $[a, b, c]$ and $[a, b, c, c]$ share a Merkle root
   - [ ] Block headers don't contain the Merkle root
   - [ ] The coinbase transaction isn't in the Merkle tree
   > Two different transaction lists give the same root, and therefore the same block hash. A node that blacklists the block hash of the mutated, invalid version then also rejects the genuine valid block. SHA256d itself was never broken.
5. How is SegWit's witness data (the signatures) locked under proof of work?
   - [ ] The signatures are included in the txid
   - [ ] A witness Merkle root field was added to the block header
   - [x] A second tree is built over the wtxids, and its root (hashed with a reserved value) goes into a coinbase output marked with `aa21a9ed`
   - [ ] Witness data isn't protected by proof of work
   > SegWit was a soft fork, so it couldn't change the header format. The witness root goes into an output of the coinbase transaction, and the coinbase is the first leaf of the Merkle tree, so it is ultimately locked by the header's root as well.
6. What is the minimum a verifier needs to check a Merkle proof?
   - [ ] Every transaction in the block
   - [ ] Just the txid and the Merkle root
   - [x] The txid, the sibling hashes along the path, the leaf's position (which fixes left and right), and the Merkle root from the block header
   - [ ] The transaction's signature and public key
   > Starting from the txid, the position decides at each step whether the sibling goes left or right; hash level by level with SHA256d and compare with the root. Without the siblings you can't climb, and without the position you don't know the concatenation order. Signatures have nothing to do with inclusion.

## @further
- [Bitcoin whitepaper §7 and §8](https://bitcoin.org/bitcoin.pdf) — “Reclaiming Disk Space” and “Simplified Payment Verification”, the first description of Merkle trees in Bitcoin.
- [learnmeabitcoin: Merkle Root](https://learnmeabitcoin.com/technical/block/merkle-root/) — building trees and proofs with real blocks.
- [Bitcoin Wiki: Common Vulnerabilities and Exposures](https://en.bitcoin.it/wiki/Common_Vulnerabilities_and_Exposures) — a list of historical bugs, including CVE-2012-2459.
- [BIP141: Segregated Witness](https://github.com/bitcoin/bips/blob/master/bip-0141.mediawiki) — the exact definition of the witness commitment.
- [BIP157: Client Side Block Filtering](https://github.com/bitcoin/bips/blob/master/bip-0157.mediawiki) — a more private light-client design than BIP37.
- [BIP54: Consensus Cleanup](https://github.com/bitcoin/bips/blob/master/bip-0054.md) — including the treatment of 64-byte transactions.

## @next
With that, the tools of the math and cryptography stage are complete: big numbers and modular arithmetic, hashes, elliptic curves, signatures and Merkle trees. The next stage opens up transactions themselves. Bitcoin has no “account balances” at all — only individual digital banknotes that must be spent whole. [[utxo]] starts with the two coins in Alice's wallet.
