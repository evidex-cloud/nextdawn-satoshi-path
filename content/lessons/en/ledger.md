---
id: ledger
prereqs: digital-cash, whitepaper
demo: ledger
---

# The Blockchain: A Ledger Anyone Can Read but No One Can Rewrite

## @hook
Tens of thousands of strangers' computers each keep the same ledger, and anyone may read it. How can it be public and still impossible to edit quietly? Three things stack up: **every page carries the fingerprint of the page before it**, so changing one page breaks every later page; **every page costs real computing work to write**; and **everyone holds a copy** they can compare at any time.

## @bridge
Stage 1 ended with [[security]]: you can now receive, send and store bitcoin safely, so it is time to look under the hood. [[digital-cash]] set out the root problem of digital cash: without a middleman, how do you stop the same money being spent twice? [[whitepaper]] sketched the answer — the whole network shares **one history, in one agreed order**. This lesson builds the skeleton of that history, the data structure called a blockchain. It forges Key ② — Order: once something is written into the chain, which came first is very hard to change. Key ③ — Rules makes a first appearance too: everyone can check the ledger for themselves.

## @intuition
### A ledger records who paid whom

Forget the jargon for a moment and picture a village sharing one account book. Each line says “so-and-so paid so-and-so this much”. Nobody writes down balances; to learn what someone owns, you add up every line that involves them from the start. The Rai stones of Yap from [[money]] worked this way: the giant stones never moved, and ownership lived in the village's shared memory.

Bitcoin's ledger also records only transactions, not balances. The hard part is that **no village elder keeps it**. Tens of thousands of people each hold a copy. So whose copy counts? If someone secretly edits their own copy, how would anyone notice? And who writes the next page?

This lesson answers the first two questions. The third belongs to [[mining]] and [[consensus]].

### Every page carries the previous page's fingerprint

Meet one tool first: the **hash function**. Think of it as a fingerprint machine. Feed in data of any length and it returns a fingerprint of fixed length. Bitcoin's SHA256d outputs 32 bytes, written as 64 hex characters. Two properties matter here (details in [[hashing]]):

- the same input always gives the same fingerprint;
- change even one character of the input and the fingerprint becomes unrecognizable — and there is no way to work backward to an edit that keeps the fingerprint the same.

Bitcoin packs transactions into **blocks**, one about every 10 minutes on average, like the pages of the book. The key rule is a single sentence: **every block begins by writing down the fingerprint of the block before it.** Block 1 points to block 0, block 2 points to block 1, link after link, all the way to today's almost 970,000 blocks. Block 0 is the **genesis block**, mined by Satoshi Nakamoto on 3 January 2009. Nothing came before it, so its “previous fingerprint” field is all zeros.

<figure>
<svg viewBox="0 0 700 200" role="img" aria-label="Blocks linked by the previous block hash">
<defs><marker id="ledger-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="40" width="150" height="110" rx="10" class="fx-hl"/>
<text x="85" y="62" text-anchor="middle" class="fx-t-b">Block 0 (genesis)</text>
<text x="85" y="82" text-anchor="middle" class="fx-t-sm">2009-01-03</text>
<text x="85" y="104" text-anchor="middle" class="fx-t-sm">prev: 0000…0000</text>
<text x="85" y="130" text-anchor="middle" class="fx-mono">000000000019d6…</text>
<rect x="190" y="40" width="150" height="110" rx="10" class="fx-box"/>
<text x="265" y="62" text-anchor="middle" class="fx-t-b">Block 1</text>
<text x="265" y="82" text-anchor="middle" class="fx-t-sm">2009-01-09</text>
<text x="265" y="104" text-anchor="middle" class="fx-t-sm">prev: 000000000019d6…</text>
<text x="265" y="130" text-anchor="middle" class="fx-mono">00000000839a8e…</text>
<rect x="370" y="40" width="150" height="110" rx="10" class="fx-box"/>
<text x="445" y="62" text-anchor="middle" class="fx-t-b">Block 2</text>
<text x="445" y="104" text-anchor="middle" class="fx-t-sm">prev: 00000000839a8e…</text>
<text x="445" y="130" text-anchor="middle" class="fx-mono">……</text>
<rect x="560" y="40" width="130" height="110" rx="10" class="fx-box2"/>
<text x="625" y="62" text-anchor="middle" class="fx-t-b">Today</text>
<text x="625" y="82" text-anchor="middle" class="fx-t-sm">~block 969,000</text>
<text x="625" y="130" text-anchor="middle" class="fx-mono">0000… (tip)</text>
<path d="M190,104 C175,104 175,130 160,130" class="fx-line-hl" marker-end="url(#ledger-en-ah1)"/>
<path d="M370,104 C355,104 355,130 340,130" class="fx-line-hl" marker-end="url(#ledger-en-ah1)"/>
<line x1="560" y1="104" x2="522" y2="104" class="fx-line fx-dash" marker-end="url(#ledger-en-ah1)"/>
<text x="350" y="180" text-anchor="middle" class="fx-t-sm">each block's “prev” field copies the previous block's hash (the monospace line)</text>
</svg>
<figcaption>Figure 1 · The first two links of the real Bitcoin chain. In 2009 block 1 wrote down the genesis block's hash, and the two have been inseparable ever since. The “tip” is the newest block's hash — one value that sums up the entire history.</figcaption>
</figure>

The small demo below uses real bytes: it recomputes the Times headline inside the genesis block, the genesis header, and block 1's header on the spot.

::demo[ledger-real]

### Change one page, break every page after it

Suppose Mallory wants to erase a payment Mallory made in block 2. Mallory edits that line, so block 2's contents change — and **block 2's fingerprint changes with them**. But block 3 still begins with block 2's *old* fingerprint. The two no longer match, and the chain breaks right there. To reconnect it, Mallory must also edit that field in block 3, which changes block 3's fingerprint, so block 4 no longer matches… **change one page and you must rewrite every page after it.**

<figure>
<svg viewBox="0 0 700 170" role="img" aria-label="Tampering with one block breaks every later link">
<defs><marker id="ledger-en-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="40" width="110" height="70" rx="10" class="fx-ok"/><text x="65" y="70" text-anchor="middle" class="fx-t-b">Block 0</text><text x="65" y="92" text-anchor="middle" class="fx-t-ok">✓</text>
<rect x="150" y="40" width="110" height="70" rx="10" class="fx-ok"/><text x="205" y="70" text-anchor="middle" class="fx-t-b">Block 1</text><text x="205" y="92" text-anchor="middle" class="fx-t-ok">✓</text>
<rect x="290" y="40" width="110" height="70" rx="10" class="fx-bad"/><text x="345" y="66" text-anchor="middle" class="fx-t-b">Block 2</text><text x="345" y="86" text-anchor="middle" class="fx-t-bad">edited</text><text x="345" y="102" text-anchor="middle" class="fx-t-sm">new fingerprint</text>
<rect x="430" y="40" width="110" height="70" rx="10" class="fx-bad"/><text x="485" y="66" text-anchor="middle" class="fx-t-b">Block 3</text><text x="485" y="86" text-anchor="middle" class="fx-t-bad">prev mismatch</text>
<rect x="570" y="40" width="110" height="70" rx="10" class="fx-bad"/><text x="625" y="66" text-anchor="middle" class="fx-t-b">Block 4</text><text x="625" y="86" text-anchor="middle" class="fx-t-bad">on a bad block</text>
<line x1="150" y1="75" x2="122" y2="75" class="fx-line-ok" marker-end="url(#ledger-en-ah2)"/>
<line x1="290" y1="75" x2="262" y2="75" class="fx-line-ok" marker-end="url(#ledger-en-ah2)"/>
<line x1="430" y1="75" x2="402" y2="75" class="fx-line-bad fx-dash" marker-end="url(#ledger-en-ah2)"/>
<line x1="570" y1="75" x2="542" y2="75" class="fx-line-bad fx-dash" marker-end="url(#ledger-en-ah2)"/>
<text x="416" y="60" text-anchor="middle" class="fx-t-bad">✗</text>
<text x="350" y="145" text-anchor="middle" class="fx-t">the only way to make blocks 3 and 4 “match” again is to rewrite them too</text>
</svg>
<figcaption>Figure 2 · The tamper cascade. A fingerprint chain means no edit can **hide**: compare the newest block's hash and you know whether two copies of the ledger are identical.</figcaption>
</figure>

> [!THINK] SHA-256 is fast — a laptop computes hundreds of thousands to millions of hashes a second. After editing block 2, Mallory recomputes the fingerprints of the blocks after it in a few milliseconds. Hasn't Mallory won?
> Think first: what is a fingerprint chain alone still missing?
> ---
> With only a fingerprint chain, Mallory really could build a self-consistent new chain in milliseconds. The chain makes edits **visible**, not **unaffordable**. Bitcoin adds two more things. First, every block's hash must be below a target number; today that takes about $5.7 \times 10^{23}$ tries per block on average — this is proof of work. Second, tens of thousands of nodes keep their own copies while honest miners keep adding new blocks to the original chain. Mallory must redo the work for those blocks *and* outrun the whole network.

### Everyone has a copy, and everyone can check it

As of Sept 2026 there are about 25,000 publicly reachable **full nodes**, roughly half of them over Tor. Each has downloaded all ~770 GB of block data and personally checked every block and every transaction since genesis. There is no master server, so there is no single point to switch off, bribe, or hack.

Comparing notes is cheap, too. Two nodes just compare their **tip** hashes. If they match, every byte from genesis to today matches. If not, there is at least one disagreement, and they can walk backward to find it.

## @mechanics
### ① What a block looks like: an 80-byte header plus transactions

A block has two parts:

- the **block header**, always 80 bytes, with 6 fields;
- the **block body**, the list of transactions. The first is always the **coinbase transaction**, which the miner uses to collect new coins and fees ([[coinbase]]); thousands of ordinary transactions follow.

<figure>
<svg viewBox="0 0 700 150" role="img" aria-label="Field layout of the 80-byte block header">
<rect x="20" y="40" width="28" height="44" class="fx-box2"/><text x="34" y="67" text-anchor="middle" class="fx-t-sm">4</text>
<rect x="48" y="40" width="224" height="44" class="fx-hl"/><text x="160" y="67" text-anchor="middle" class="fx-t-b">previous hash · 32 bytes</text>
<rect x="272" y="40" width="224" height="44" class="fx-blue"/><text x="384" y="67" text-anchor="middle" class="fx-t-b">Merkle root · 32 bytes</text>
<rect x="496" y="40" width="28" height="44" class="fx-box2"/><text x="510" y="67" text-anchor="middle" class="fx-t-sm">4</text>
<rect x="524" y="40" width="28" height="44" class="fx-box2"/><text x="538" y="67" text-anchor="middle" class="fx-t-sm">4</text>
<rect x="552" y="40" width="28" height="44" class="fx-teal"/><text x="566" y="67" text-anchor="middle" class="fx-t-sm">4</text>
<text x="34" y="28" text-anchor="middle" class="fx-t-sm">version</text>
<text x="510" y="28" text-anchor="middle" class="fx-t-sm">time</text>
<text x="538" y="104" text-anchor="middle" class="fx-t-sm">bits</text>
<text x="566" y="28" text-anchor="middle" class="fx-t-sm">nonce</text>
<text x="600" y="67" class="fx-t">= 80 bytes</text>
<text x="160" y="110" text-anchor="middle" class="fx-t-hl">chains the blocks</text>
<text x="384" y="110" text-anchor="middle" class="fx-t-blue">one fingerprint of all this block's transactions</text>
<text x="350" y="138" text-anchor="middle" class="fx-t-sm">block hash = SHA256d(these 80 bytes); transactions enter only indirectly, through the Merkle root</text>
</svg>
<figcaption>Figure 3 · The header's 6 fields, drawn to byte scale. This lesson cares about the orange and blue fields: one reaches back to the previous block, the other reaches down to every transaction in this block.</figcaption>
</figure>

A block's “name” is the hash of its header:

$$
\begin{gathered}
h_n = \HASH(\text{header}_n), \\
\text{header}_n = \big(\text{version},\ h_{n-1},\ \text{merkle}_n,\ \text{time},\ \text{bits},\ \text{nonce}\big)
\end{gathered}
$$

- $h_n$: the hash of block $n$ — its ID;
- $\HASH$: SHA-256 applied twice (SHA256d);
- $\text{header}_n$: the 80-byte header of block $n$;
- $h_{n-1}$: the previous block's hash, copied verbatim into this header — this is the “chain”;
- $\text{merkle}_n$: one fingerprint of all the block's transactions ([[merkle-trees]]).

> [!EXAMPLE] Walk through it with real data
> The genesis header's previous-hash field is 32 zero bytes, and hashing the header gives $h_0$ = `000000000019d6689c085ae165831e934ff763ae46a2a6c172b3f1b60a8ce26f`.
> Bytes 5–36 of block 1's header (mined 2009-01-09 02:54:25 UTC) hold exactly this $h_0$ (stored little-endian, so displays reverse the byte order; see [[math-toolkit]]). Hash block 1's 80 bytes with SHA256d and you get $h_1$ = `00000000839a8e6886ab5951d76f411475428afc90947ee320161bbf18eb6048`. The small demo above computes this live.

Note the difference between **height** and **hash**. Height is “which number block”: genesis is 0 and each block adds 1. The hash is the block's real identity. During a temporary fork two different blocks can share a height ([[consensus]]), but never a hash. The byte-level details of each header field belong to [[block-header]].

### ② Why one hash vouches for the whole history

How does an edit travel upward? Suppose someone changes Alice's 100,000-sat payment to Bob in block $n$ into 10,000 sats:

1. the transaction's bytes change, so its **txid** (transaction hash) changes;
2. txids are the leaves of the Merkle tree, so the **Merkle root** changes;
3. the Merkle root sits in the header, so **$h_n$** changes;
4. $h_n$ is copied into block $n+1$'s header, so **$h_{n+1}$** must change too… all the way up to the **tip**.

Turned around: if your tip hash equals someone else's, your whole histories are identical byte for byte. To change the contents and keep the hash, you would need a “second preimage” of SHA256d, which takes about $2^{256}$ tries:

$$
\mathbb{E}[\text{tries}] \approx 2^{256} \approx 1.16 \times 10^{77}
$$

- $2^{256}$: how many values a 32-byte hash can take;
- expected tries: with no shortcut, how many attempts it takes on average to hit one specific hash.

> [!EXAMPLE] Point the whole network at one fingerprint
> As of Sept 2026 the network computes about $9 \times 10^{20}$ hashes per second. Aim all of it at one specific hash:
> $$\frac{1.16 \times 10^{77}}{9 \times 10^{20}\ /\text{s}} \approx 1.3 \times 10^{56}\ \text{s} \approx 4 \times 10^{48}\ \text{years}$$
> The universe is about $1.4 \times 10^{10}$ years old. A forger has no “edit it and keep the hash” route — only “edit it and rewrite everything after it”.

### ③ Making rewrites expensive: proof of work (a preview)

A fingerprint chain makes tampering **visible**; proof of work makes it **expensive**. Bitcoin requires every block's hash, read as a 256-bit integer, to be no greater than a **target** $T$. Hashes are unpredictable, so miners can only change the nonce and try again and again — about $D \times 2^{32}$ times on average, where $D$ is the difficulty ([[difficulty]]). So rewriting the most recent $k$ blocks costs

$$
W_{\text{rewrite}}(k) \approx k \times D \times 2^{32}
$$

- $k$: how many blocks must be rewritten — the number of confirmations on top of the target transaction;
- $D$: the difficulty at the time, about $1.33 \times 10^{14}$ as of Sept 2026;
- $2^{32} \approx 4.3 \times 10^{9}$: the expected tries per block at difficulty 1.

> [!EXAMPLE] How much work to rewrite 6 blocks?
> $$W(6) \approx 6 \times 1.33 \times 10^{14} \times 4.3 \times 10^{9} \approx 3.4 \times 10^{24}\ \text{hashes}$$
> Even the entire network would need about an hour. An attacker with 10% of the hashrate needs about 10 hours — and during those 10 hours honest miners add about 60 blocks to the original chain. The attacker doesn't catch up; the gap keeps growing. [[fifty-one]] computes the odds of this race precisely.

The toy target in the main demo asks for only a dozen or so zero bits, so your browser can re-mine the whole chain in seconds. That is exactly why the real target is so harsh — about 79 zero bits: **a cheap fingerprint chain is not secure; an expensive one is.**

> [!HISTORY] Hash chains are 17 years older than Bitcoin
> In 1991 Stuart Haber and W. Scott Stornetta proposed time-stamping documents with a hash chain: every new record includes the hash of the one before, so nobody can insert or rewrite anything afterward. A company later printed the latest fingerprint of its chain in the New York Times classified ads every week, letting the world's old newspapers act as witnesses. The Bitcoin whitepaper cites their papers. Satoshi's new idea was not the chain itself but using proof of work to decide **who writes the next page** — and making it staggeringly expensive to rewrite old ones.

### ④ What every full node does

The first time a full node starts, it performs an “initial block download”: starting from genesis, it downloads every block, checks its hash link, its proof of work, and every transaction's signatures and amounts. Along the way it maintains a list of “coins not yet spent”, the UTXO set ([[utxo]]). As of Sept 2026 that list holds about 166 million entries, the raw block data is about 770 GB, and it grows about 7 GB a month.

A light client that stores only headers is far smaller:

$$
\text{total header size} = 80\ \text{bytes} \times \text{block height}
$$

- 80 bytes: the fixed size of every block header;
- block height: how many blocks the chain has.

> [!EXAMPLE] How big are all the headers together?
> At a height of about 968,645 (late Sept 2026): $80 \times 968{,}645 \approx 7.7 \times 10^{7}$ bytes, about 77 MB — it fits on a phone. With the headers plus a Merkle proof, a light client can confirm that a transaction really is in a given block, though it doesn't check every rule itself. What each kind of node verifies and what it trusts is covered in [[node-types]].

This is what “Don't trust, verify” means in practice: you don't need to believe any exchange, explorer website, or developer about what the ledger says. Your node checks it from the first page to the last.

### ⑤ What a blockchain cannot do

Being clear about the limits keeps us from mythologizing it:

- **The newest pages are still soft.** When two miners find blocks almost at once there is a brief fork, and one block is eventually dropped ([[consensus]]). That is why fresh transactions wait for a few confirmations.
- **It guarantees that recorded transactions are valid, not that real-world claims are true.** The chain can prove Alice's 100,000 sats moved; it cannot prove Bob's camera works.
- **It is not anonymous.** The ledger is public: addresses and amounts are visible to all, just without legal names ([[privacy]]).
- **“Blockchain” on its own is not Bitcoin.** A hash chain alone is a tamper-evident log. If only a few companies may write to it, with no proof of work and no native asset paying for the record-keeping, it is little more than an ordinary database with an audit trail. Bitcoin's security comes from the whole combination: the hash chain, proof of work, rules anyone can verify, and incentives that keep everyone honest.

## @analogy
Picture the blockchain as **a stack of public account books, each page sealed with wax**.

When a page is finished, the clerk presses a unique wax seal at its foot, and the seal's pattern is determined by everything written on the page. The first thing written on a new page is an **impression** of the previous page's seal. So every page “bites” the one before it. If someone quietly rewrites page 200, page 200's seal pattern changes and no longer matches the impression at the top of page 201. The forger has to rewrite and reseal page 201 too, and then page 202 doesn't match…

Two more things matter even more. First, these books aren't locked in one cabinet: tens of thousands of households across town each hold a copy and can compare the last seal whenever they like. Second, Bitcoin's seals can't be pressed casually — each one burns a large electricity bill. Changing one page means burning the bill for every later page all over again, and doing it faster than all the town's clerks combined.

The analogy breaks in one spot: real wax seals can be forged, but hashes cannot. Keeping the same hash after changing the contents would take more tries than there are atoms in the universe.

## @misconceptions
- **“A blockchain is a database an administrator can edit at will.”** — There is no administrator. Changing an old block invalidates every link after it; rewriting means redoing the work of every later block while outrunning the whole network's hashrate.
- **“The blockchain lives on some central server.”** — About 25,000 publicly reachable full nodes (Sept 2026), plus many that don't accept connections, each keep a complete copy and check it independently.
- **“Once a transaction is in a block, it is 100% irreversible.”** — A fresh block can still be replaced during a brief fork. Every block added on top raises the cost and difficulty of rewriting sharply, which is why large payments wait for several confirmations.
- **“The hash chain by itself prevents tampering.”** — It only makes tampering detectable. Without proof of work, anyone could recompute a self-consistent fake chain in milliseconds. Tamper resistance = “visible” plus “unaffordable”.
- **“The blockchain stores everyone's balance.”** — It stores only transactions. A balance is what a wallet gets by adding up the unspent outputs that belong to you ([[utxo]]).

## @takeaways
- A blockchain is a sequence of blocks whose headers each contain the previous block's hash: $h_n = \HASH(\text{header}_n)$, with $h_{n-1}$ inside $\text{header}_n$.
- Changing any old transaction changes the Merkle root, the block hash, and every later link up to the tip — comparing tip hashes reveals it.
- The fingerprint chain makes tampering **visible**; proof of work makes it **expensive**: rewriting $k$ blocks takes about $k \times D \times 2^{32}$ hashes, roughly $5.7 \times 10^{23}$ per block today.
- About 25,000 publicly reachable full nodes each keep the full ~770 GB ledger and verify every rule from genesis themselves (Sept 2026).
- The blockchain is only one part of Bitcoin; security comes from combining the hash chain, proof of work, rules anyone can verify, and incentives.

## @quiz
1. Mallory edits a transaction inside block 500 and does nothing else. Where will other nodes first spot the problem?
   - [ ] Block 500's height has changed
   - [x] Block 500's hash has changed and no longer matches the “previous hash” stored in block 501's header
   - [ ] Block 499's hash changes as well
   - [ ] Only Mallory's own wallet balance looks odd
   > Transaction changes → Merkle root changes → block 500's hash changes, while block 501's header still stores the old hash, so the link breaks there. Height is just a sequence number and doesn't change; block 499 is unaffected because links point backward in time.
2. Two nodes want to confirm that their ledgers are identical from genesis to now. What is the cheapest way?
   - [ ] Compare all 1.4-billion-plus transactions one by one
   - [ ] Compare how many blocks each has
   - [x] Compare their tip block hashes
   - [ ] Compare how many UTXOs each has
   > Through the chain of previous-hash links, the tip hash commits to every earlier byte. Same tip, same history, byte for byte. Two chains of equal length can have completely different contents.
3. If Bitcoin had a hash chain but no proof of work, what would go wrong?
   - [ ] Blocks could no longer be linked
   - [ ] Transaction signatures would stop working
   - [x] Anyone could recompute a self-consistent tampered chain in milliseconds
   - [ ] The tip hash would become impossible to compute
   > Hashing is fast, so recomputing the fingerprints of all later blocks costs almost nothing. Proof of work requires each block's hash to be below a target — about $5.7 \times 10^{23}$ tries per block today — and that is what makes rewriting expensive.
4. An attacker wants to reverse a transaction with 6 confirmations. Using $W \approx k \times D \times 2^{32}$, roughly how much work is the minimum?
   - [ ] About $6 \times 2^{32}$ hashes — a few seconds on one computer
   - [x] About $3.4 \times 10^{24}$ hashes — about an hour of the entire network at full power
   - [ ] About $2^{256}$ hashes — forever impossible
   - [ ] No extra work; just edit the tip
   > $6 \times 1.33 \times 10^{14} \times 4.3 \times 10^{9} \approx 3.4 \times 10^{24}$. And that is only the floor: honest miners keep extending the original chain, so the attacker must also outrun them. $2^{256}$ is the price of “edit it and keep the same hash”, a route that simply doesn't exist.
5. Which statement about a light client that downloads only block headers is correct?
   - [ ] It must download all ~770 GB of block data
   - [x] All the headers total about 77 MB; it can check links and proof of work but doesn't check every transaction rule itself
   - [ ] It verifies exactly what a full node verifies
   - [ ] It needs no headers at all and simply trusts a server
   > Each header is 80 bytes; times a height of about 968,645 that is about 77 MB. Headers are enough to check the hash chain and proof of work, and with Merkle proofs a client can confirm a transaction was included — but whether transactions are valid is checked by full nodes.

## @further
- [The Bitcoin whitepaper](https://bitcoin.org/bitcoin.pdf) — sections 3 and 4 cover the timestamp server and proof of work in just over a page.
- [learnmeabitcoin: Blockchain](https://learnmeabitcoin.com/technical/blockchain/) — illustrated explanation of how blocks link through the previous hash, plus tip and height.
- [Mastering Bitcoin (3rd edition)](https://github.com/bitcoinbook/bitcoinbook) — the classic open-source textbook; its chapter “The Blockchain” covers block structure, headers, and Merkle trees.
- [The genesis block on mempool.space](https://mempool.space/block/000000000019d6689c085ae165831e934ff763ae46a2a6c172b3f1b60a8ce26f) — open block 0 and look at its header fields and its unspendable coinbase transaction.
- [Haber & Stornetta (1991): How to Time-Stamp a Digital Document](https://doi.org/10.1007/BF00196791) — the original hash-chain time-stamping paper, cited by the Bitcoin whitepaper.

## @next
The skeleton of the ledger is in place. But how does a payment travel from Alice's phone into a particular block, and then collect confirmation after confirmation? The next lesson, [[tx-journey]], follows Alice's 100,000 sats to Bob through seven stations — and draws the whole map of Stages 4 through 6 along the way.
