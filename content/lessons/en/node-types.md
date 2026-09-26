---
id: node-types
prereqs: consensus, merkle-trees, block-header, p2p
demo: node-types
---

# Node Types: Full, Pruned and Light

## @hook
A Raspberry Pi that keeps only 550 MB of old blocks checks **exactly as much** as a server storing the whole 770 GB chain. A phone wallet that feels just as “connected” checks almost nothing and trusts whoever answers its questions. What you store, what you verify, and whom you trust are three different dials. This lesson shows where each kind of node sets them.

## @bridge
[[p2p]] showed how blocks and transactions reach a node; [[consensus]] said that nodes, not miners, enforce the rules. But “a node” covers very different machines. Here we sort them by what they actually check, using [[block-header]] (80-byte headers) and [[merkle-trees]] (inclusion proofs) as tools. This lesson forges Key ③ — Rules: **a rule protects you only if your own software checks it**. It also sharpens Key ① — Ownership: your wallet can only tell you what you own as reliably as its view of the chain.

## @intuition
### Three dials: store, verify, trust

Dave wants to accept bitcoin at a bike shop Dave owns. There are three machines to choose from:

- an old desktop with a 2 TB drive,
- a small single-board computer with a 64 GB card,
- Dave's phone.

Each can “run Bitcoin”, but each does something different when Alice pays Bob, or when Mallory tries to trick the shop.

The cleanest way to compare them is to ask what each one checks for itself and what it takes on someone else's word:

<figure>
<svg viewBox="0 0 700 230" role="img" aria-label="The trust spectrum of node types">
<defs><marker id="node-types-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="20" y1="170" x2="680" y2="170" class="fx-axis" marker-end="url(#node-types-en-ah1)"/>
<line x1="680" y1="200" x2="20" y2="200" class="fx-axis" marker-end="url(#node-types-en-ah1)"/>
<text x="600" y="162" text-anchor="end" class="fx-t-sm">verifies more, trusts less →</text>
<text x="100" y="220" class="fx-t-sm">← cheaper, lighter, but trusts more</text>
<rect x="20" y="40" width="90" height="110" rx="10" class="fx-bad"/><text x="65" y="80" text-anchor="middle" class="fx-t-b">Exchange</text><text x="65" y="98" text-anchor="middle" class="fx-t-sm">an IOU</text><text x="65" y="130" text-anchor="middle" class="fx-t-sm">trusts all</text>
<rect x="118" y="40" width="90" height="110" rx="10" class="fx-bad"/><text x="163" y="80" text-anchor="middle" class="fx-t-b">Electrum</text><text x="163" y="98" text-anchor="middle" class="fx-t-sm">client</text><text x="163" y="130" text-anchor="middle" class="fx-t-sm">trusts server</text>
<rect x="216" y="40" width="90" height="110" rx="10" class="fx-hl"/><text x="261" y="80" text-anchor="middle" class="fx-t-b">BIP37</text><text x="261" y="98" text-anchor="middle" class="fx-t-sm">SPV</text><text x="261" y="130" text-anchor="middle" class="fx-t-sm">headers only</text>
<rect x="314" y="40" width="90" height="110" rx="10" class="fx-hl"/><text x="359" y="80" text-anchor="middle" class="fx-t-b">Filters</text><text x="359" y="98" text-anchor="middle" class="fx-t-sm">BIP157/158</text><text x="359" y="130" text-anchor="middle" class="fx-t-sm">headers + filters</text>
<rect x="412" y="40" width="90" height="110" rx="10" class="fx-blue"/><text x="457" y="80" text-anchor="middle" class="fx-t-b">assume-</text><text x="457" y="98" text-anchor="middle" class="fx-t-b">UTXO</text><text x="457" y="130" text-anchor="middle" class="fx-t-sm">back-filling</text>
<rect x="510" y="40" width="80" height="110" rx="10" class="fx-ok"/><text x="550" y="80" text-anchor="middle" class="fx-t-b">Pruned</text><text x="550" y="98" text-anchor="middle" class="fx-t-sm">full check</text><text x="550" y="130" text-anchor="middle" class="fx-t-sm">~12 GB disk</text>
<rect x="598" y="40" width="82" height="110" rx="10" class="fx-ok"/><text x="639" y="80" text-anchor="middle" class="fx-t-b">Archival</text><text x="639" y="98" text-anchor="middle" class="fx-t-sm">full check</text><text x="639" y="130" text-anchor="middle" class="fx-t-sm">~780 GB disk</text>
<text x="595" y="28" text-anchor="middle" class="fx-t-ok">same verification</text>
</svg>
<figcaption>Figure 1 · The spectrum. The two green boxes verify the same things; they differ only in what they keep on disk. Moving left saves resources by handing some checks to somebody else.</figcaption>
</figure>

A **full node** downloads every block since 2009 and checks every rule: signatures, amounts, no double-spends, no coins from nothing, the proof of work. It believes no one. If Mallory sends Dave's shop a fake payment, or Carol's pool mines a block that pays itself too much, Dave's full node rejects it on its own.

The surprise for most people: **a pruned node is still a full node.** It downloads and checks every block exactly like an archival node. It just deletes old blocks after checking them, the way you might shred bank statements once the balance has been reconciled. What it must keep is the list of coins that currently exist — the **UTXO set** — because that is what it needs to check new transactions.

> [!THINK] Dave's pruned node keeps only the last 550 MB of blocks. Alice pays with a coin received back in 2015. Can Dave's node check that the coin is real and unspent?
> Predict before you reveal.
> ---
> Yes. The node doesn't need the 2015 block. It needs to know whether that output is in its **UTXO set** right now — and it is, because the node built that set itself by checking every block from genesis, including the 2015 one, before deleting it. Pruning throws away history, not knowledge of the present.

A **light client** (also called SPV, for “simplified payment verification”) skips almost all of that. It keeps only the block headers and asks full nodes to show it proof that a transaction is inside a block. That's cheap enough for a phone, but it can't tell whether the block is valid. It assumes that the chain with the most proof of work also follows the rules.

Finally, many wallets don't touch the P2P network at all. They ask a **server** — an Electrum server, a block explorer, the wallet company — “what's my balance?” and believe the answer.

## @mechanics
### ① Full nodes: what “validating” means, and what pruning keeps

For every block, a full node checks, among other things:

- the header hashes below the target set by the difficulty rules ([[difficulty]]), and the chain it extends has the most accumulated work;
- the block weight is at most 4,000,000 WU, and the Merkle root matches its transactions;
- every input spends an output that exists in the UTXO set and hasn't been spent — Alice's two coins of 80,000 and 45,000 sats must both be there;
- every script and signature passes;
- no transaction creates more value than it spends, and the coinbase claims at most the subsidy plus fees (3.125 BTC plus fees today).

It stores three things:

1. **Blocks** — about 771 GB of raw block data as of Sept 2026, growing about 7 GB a month — plus undo data for handling reorgs.
2. **The chainstate** — the UTXO set, about 166 million outputs, on the order of 10 GB on disk.
3. **Optional indexes** — for example `txindex` (look up any transaction) or `blockfilterindex` (see ④).

A **pruned** node (`prune=550` or larger, in MiB) keeps the chainstate and only the most recent block files:

<figure>
<svg viewBox="0 0 680 200" role="img" aria-label="What archival and pruned nodes keep on disk">
<text x="170" y="24" text-anchor="middle" class="fx-t-b">Archival node</text>
<rect x="30" y="36" width="280" height="80" rx="8" class="fx-blue"/><text x="170" y="70" text-anchor="middle" class="fx-t-b">all blocks since 2009</text><text x="170" y="90" text-anchor="middle" class="fx-t-sm">≈ 771 GB, +7 GB/month</text>
<rect x="30" y="124" width="280" height="36" rx="8" class="fx-ok"/><text x="170" y="147" text-anchor="middle" class="fx-t-b">chainstate (UTXO set) ≈ 10 GB</text>
<text x="510" y="24" text-anchor="middle" class="fx-t-b">Pruned node</text>
<rect x="370" y="36" width="280" height="80" rx="8" class="fx-box2"/><text x="510" y="66" text-anchor="middle" class="fx-t-sm">old blocks: downloaded, checked,</text><text x="510" y="84" text-anchor="middle" class="fx-t-sm">then deleted</text>
<rect x="590" y="36" width="60" height="80" rx="8" class="fx-blue"/><text x="620" y="80" text-anchor="middle" class="fx-t-sm">recent</text>
<rect x="370" y="124" width="280" height="36" rx="8" class="fx-ok"/><text x="510" y="147" text-anchor="middle" class="fx-t-b">chainstate (UTXO set) ≈ 10 GB</text>
<text x="340" y="190" text-anchor="middle" class="fx-t">Same checks. The pruned node just can't serve old blocks to others.</text>
</svg>
<figcaption>Figure 2 · Pruning deletes history after it has been verified. The UTXO set — what is spendable right now — stays complete, and it's what validation of new blocks needs.</figcaption>
</figure>

Disk needs are easy to project:

$$
D_{\text{archival}}(y) \approx \underbrace{771 + 84\,y}_{\text{raw blocks, GB}} + D_{\text{chainstate}}, \qquad D_{\text{pruned}} \approx P + D_{\text{chainstate}}
$$

- $y$: years from Sept 2026; $84$ GB is 12 months at about 7 GB each;
- $D_{\text{chainstate}}$: the UTXO set on disk, about 10 GB (it tracks the number of UTXOs, not the chain's length);
- $P$: the prune target, at least 550 MB.

In five years, an archival node needs about $771 + 420 \approx 1{,}190$ GB of raw blocks plus the chainstate; a pruned node with $P = 2$ GB still needs only about 12 GB. **Pruning saves storage, not download or CPU**: both still process every block. The only things a pruned node gives up are serving old blocks to new nodes and answering queries about old transactions — for example, rescanning an old wallet.

### ② Initial block download: headers first, assumevalid and assumeUTXO

A new full node must replay the entire history: **initial block download** (IBD). Bitcoin Core does it **headers-first**: it downloads all ~969,000 headers (80 bytes each, about 77.5 MB), picks the header chain with the most work, and then fetches blocks for it in parallel from many peers, validating them in order.

Two optimizations matter:

- **assumevalid.** Each Bitcoin Core release names one recent block hash, reviewed in public. For blocks that are ancestors of that block, the node skips *script and signature* checks — the most expensive part. Everything else, including amounts, the UTXO set and proof of work, is still checked. If your node is shown a different chain, the shortcut doesn't apply. Setting `assumevalid=0` turns it off.
- **dbcache.** A larger in-memory cache for the UTXO set means fewer disk writes. Core 31.0 raised the default from 450 MiB to 1,024 MiB when enough RAM is available.

A useful model: download and validation happen in parallel, so the slower pipe sets the pace.

$$
t_{\text{IBD}} \approx \max\!\left(\frac{S}{B},\ \frac{S}{V}\right)
$$

- $S$: data to process (about 771 GB today);
- $B$: download bandwidth;
- $V$: validation throughput — how many MB of blocks per second your CPU, disk and cache can check.

> [!EXAMPLE] Dave's desktop on a 100 Mbit/s line
> $B = 100\ \text{Mbit/s} = 12.5\ \text{MB/s}$, so the download alone takes $771{,}000 / 12.5 \approx 61{,}700\ \text{s} \approx 17$ hours. If the machine validates about $V = 12\ \text{MB/s}$, validation takes about 18 hours, so IBD finishes in about 18 hours, limited by validation. On a gigabit line the download drops to under 2 hours, but the total barely moves: the bottleneck is the CPU and disk. A weak single-board computer might validate several times slower and take days. (These speeds are illustrative; plug in your own below.)

::demo[node-types-ibd]

**assumeUTXO** goes further. The node loads a **snapshot of the UTXO set** at a known height, verifies it against a hash hardcoded in the software, and can validate new blocks from that height within hours. Meanwhile it re-validates the whole history from genesis in the background; when it reaches the snapshot height, it checks that the UTXO set it built matches the snapshot. As of Sept 2026, Bitcoin Core has had mainnet snapshot parameters since 28.0 (height 840,000, later joined by 880,000), and loading a snapshot is done with the `loadtxoutset` RPC rather than through the GUI.

> [!WARN] “Assume” does not mean “trust a company”
> Both assumevalid and assumeUTXO rely on a value written into the Bitcoin Core source code, reviewed in public, in the same software you already trust to check signatures. assumeUTXO's trust is temporary — the background validation checks the snapshot. The real trade-offs are elsewhere: a light client or a hosted wallet trusts other people's machines **permanently**.

### ③ SPV: headers plus Merkle proofs

Section 8 of the whitepaper proposed **simplified payment verification**. An SPV client:

1. downloads and checks the header chain — proof of work and linkage — which costs $80 \times h$ bytes, about $80 \times 969{,}000 \approx 77.5$ MB today;
2. asks full nodes for a **Merkle proof** that a transaction is in a particular block: the $\lceil \log_2 n \rceil$ sibling hashes from [[merkle-trees]], 12 hashes (384 bytes) for a block of 4,000 transactions;
3. counts confirmations: how many headers are stacked on top.

::demo[node-types-spv]

What SPV can't do is look *inside* a block. It can't tell whether the block's other transactions are valid, whether the coinbase overpays, or whether the block is over the weight limit. It assumes that **the most-work chain is valid** — in effect, that most hashrate is honest. That assumption has a price tag attached.

To show an SPV wallet a fake payment with 6 confirmations, Mallory must mine 6 blocks with real proof of work that honest nodes will reject. Each block mined that way forfeits roughly the reward an honest block would have earned — about 3.125 BTC plus about 0.02 BTC of fees today — so the fake costs Mallory about $6 \times 3.15 \approx 19$ BTC of forgone revenue, plus the hashrate to do it. Worth it only for large payments.

The bigger practical problems were privacy and honesty of the servers. The original SPV protocol, **BIP37**, has the wallet send a *Bloom filter* of its addresses to a full node, which returns matching transactions. A 2014 study showed that these filters leak most of a wallet's addresses to the node. Serving them also cost full nodes disk and CPU, which opened a denial-of-service vector, so Bitcoin Core stopped offering BIP37 by default in 2019 (version 0.19). And the server can simply **leave payments out**; the wallet has no way to notice.

> [!ALICE] Bob's phone wallet sees Alice's payment
> Suppose Bob uses a light wallet. When Alice's transaction is mined, the wallet learns about the block's header, confirms the header's proof of work, and checks a Merkle proof that txid `b8f86e…a99b` sits inside it. Bob now knows **the payment is in a block with real work behind it**. Bob does not know that the block follows every rule. For a 100,000-sat camera that's a reasonable bet; for a house, Bob should check with a full node of their own.

### ④ Compact block filters (BIP157/158): turn the question around

**Compact block filters** fix BIP37's privacy leak by reversing who does the filtering:

<figure>
<svg viewBox="0 0 680 190" role="img" aria-label="BIP37 versus BIP157: who learns the wallet's addresses">
<defs><marker id="node-types-en-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="170" y="22" text-anchor="middle" class="fx-t-b">BIP37 Bloom filter</text>
<rect x="20" y="40" width="100" height="50" rx="8" class="fx-hl"/><text x="70" y="70" text-anchor="middle" class="fx-t-b">wallet</text>
<rect x="220" y="40" width="100" height="50" rx="8" class="fx-box2"/><text x="270" y="70" text-anchor="middle" class="fx-t-b">full node</text>
<line x1="120" y1="55" x2="217" y2="55" class="fx-line-bad" marker-end="url(#node-types-en-ah2)"/><text x="170" y="48" text-anchor="middle" class="fx-t-bad">my addresses</text>
<line x1="220" y1="78" x2="123" y2="78" class="fx-line" marker-end="url(#node-types-en-ah2)"/><text x="170" y="104" text-anchor="middle" class="fx-t-sm">matching txs</text>
<text x="170" y="140" text-anchor="middle" class="fx-t-bad">the node learns your addresses</text>
<text x="170" y="160" text-anchor="middle" class="fx-t-bad">and can omit payments</text>
<text x="510" y="22" text-anchor="middle" class="fx-t-b">BIP157/158 filters</text>
<rect x="360" y="40" width="100" height="50" rx="8" class="fx-hl"/><text x="410" y="70" text-anchor="middle" class="fx-t-b">wallet</text>
<rect x="560" y="40" width="100" height="50" rx="8" class="fx-box2"/><text x="610" y="70" text-anchor="middle" class="fx-t-b">full nodes</text>
<line x1="560" y1="55" x2="463" y2="55" class="fx-line-ok" marker-end="url(#node-types-en-ah2)"/><text x="510" y="48" text-anchor="middle" class="fx-t-ok">filter per block</text>
<line x1="460" y1="78" x2="557" y2="78" class="fx-line" marker-end="url(#node-types-en-ah2)"/><text x="510" y="104" text-anchor="middle" class="fx-t-sm">“send block #…” on a match</text>
<text x="510" y="140" text-anchor="middle" class="fx-t-ok">matching happens on your device;</text>
<text x="510" y="160" text-anchor="middle" class="fx-t-ok">peers see only which blocks you fetch</text>
</svg>
<figcaption>Figure 3 · The same goal, opposite directions. With filters the wallet asks “give me the summary of block N” instead of “here are my addresses”.</figcaption>
</figure>

For each block, a full node builds a small **filter** (BIP158) summarizing every output script created and every script spent in that block, using a Golomb-coded set with parameters $P = 19$ and $M = 784{,}931$. A light client downloads the filter, tests its own scripts against it locally, and downloads the full block only on a match. Each item costs roughly 21 bits (about 2.6 bytes), so a block that touches 10,000 scripts has a filter of about 26 kB — still far below the 1.6 MB block.

Filters give **false positives** but never false negatives. A script that isn't in the block matches with probability about $1/M$, so for a wallet watching $k$ scripts:

$$
P(\text{false match per block}) \approx \frac{k}{M}
$$

- $k$: the number of scripts (addresses) the wallet watches;
- $M = 784{,}931$: BIP158's false-positive parameter.

> [!EXAMPLE] Bob's wallet with 100 addresses
> $P \approx 100 / 784{,}931 \approx 1.3 \times 10^{-4}$ per block. At 144 blocks a day that's about $0.018$ unnecessary block downloads a day — roughly one every 54 days. The occasional extra block is also good cover: peers can't tell the real matches from the false ones.

Filters aren't committed in blocks by consensus, so a lying peer could serve a wrong filter to hide a payment. BIP157 counters this with a chain of **filter headers**: the client compares them across several peers, and if they disagree it downloads the block and checks which peer lied. **One honest peer is enough**, the same principle as in [[p2p]]. Bitcoin Core can serve filters when started with `blockfilterindex=1` and `peerblockfilters=1`; the Neutrino client used by some Lightning wallets consumes them.

### ⑤ Server wallets, the road ahead, and the node census

Most mobile and desktop wallets don't use the P2P network directly. **Electrum-protocol** wallets send their addresses' script hashes to an Electrum server (such as electrs or Fulcrum), which indexes the chain and returns history and balances. Good clients verify inclusion with headers and Merkle proofs, like SPV, but the server learns every address and can withhold data. Block explorers and wallet-company APIs are the same model with less checking. **Pointing such a wallet at your own server, on top of your own node, removes both problems** — that's the setup in [[run-node]].

**Utreexo** is a proposal to shrink what a full node must store. It replaces the multi-gigabyte UTXO set with a hash-based accumulator — a forest of Merkle trees whose roots take a few kilobytes — and has transactions carry proofs that their inputs exist. Nodes could then fully validate with almost no storage. Experimental implementations exist, but it is not part of Bitcoin Core.

> [!FACT] As of Sept 2026
> About **25,500 nodes are reachable** (roughly half through Tor). Many more don't accept inbound connections and can't be counted directly; estimates of the total vary widely. By software, reachable nodes are roughly **83% Bitcoin Core and 17% Bitcoin Knots** — about one in six — a share that has fluctuated with the 2025 OP_RETURN debate ([[policy-vs-consensus]]). Raw block data is about 771 GB and the UTXO set holds about 166 million outputs.

A last distinction: **mining is not validating.** A few pools produce most blocks ([[mining-pools]]), but tens of thousands of full nodes decide whether those blocks count. That division of labor is why rule changes need the economic majority's nodes to go along ([[governance]]).

## @analogy
Think of the chain as a town's **land registry**, and the node types as different ways of knowing who owns what.

The **archival node** is the registry office itself: every deed since the town was founded, cross-checked page by page. Anyone new can come and copy the records.

The **pruned node** is a notary who read the entire registry once, checked every transfer, then kept only today's ownership map and shredded the old files. The notary can still verify any new sale perfectly — the map is complete — but can't lend you the 1990s deeds.

The **SPV wallet** is a buyer who checks that a deed carries a genuine registry stamp (the proof of work) and appears in the index of a stamped volume (the Merkle proof), but never reads the other deeds in that volume. A forged volume with genuine stamps would fool them, and genuine stamps are very expensive.

The **filter client** gets a short table of contents for every volume, checks it for its own name at home, and only borrows the volumes where its name appears — so no clerk learns which properties it cares about.

The **Electrum user** phones a clerk and asks, “what do I own?” The clerk may be honest, but now knows your whole portfolio and could leave something out.

Where the analogy breaks: a real registry has one official office, and its word is final. Bitcoin has no official copy. Every full node is its own registry office, and they agree only because they all run the same checks.

## @misconceptions
- **“A pruned node is a weaker, partial node.”** — It verifies exactly as much as an archival node. It only deletes old blocks after checking them and so can't serve them to others.
- **“Light wallets check the same rules, just with less data.”** — They check headers and inclusion proofs only. They assume the most-work chain is valid and can't detect a block that breaks the rules.
- **“Running a node means mining.”** — Almost no full nodes mine. Nodes validate and relay; miners produce blocks. The node operators decide which blocks count.
- **“assumevalid and assumeUTXO mean trusting the developers' copy of the chain.”** — They are publicly reviewed values in the same software you run. assumevalid skips only old signature checks; assumeUTXO's snapshot is re-verified in the background.
- **“Compact block filters let peers see which addresses I use.”** — Matching happens on your own device. Peers see which blocks you download, and false positives blur even that.
- **“My phone wallet shows my balance, so it's verifying my coins.”** — If it's backed by a company's server, it's showing you that server's claim. Connecting it to your own node is what makes the balance yours to verify.

## @takeaways
- Storing, verifying and trusting are separate dials: pruned and archival nodes verify identically; pruning only saves disk.
- A full node checks every rule and needs the UTXO set (about 166 M outputs, on the order of 10 GB), not the old blocks.
- IBD time is set by the slower of download and validation, $t \approx \max(S/B, S/V)$; assumevalid skips old signature checks, and assumeUTXO makes a node usable in hours while history is re-checked in the background.
- SPV verifies headers and Merkle inclusion only; it assumes the most-work chain is valid. BIP37 leaked addresses; BIP157/158 filters keep matching on the device.
- Server-based wallets trust the server for both completeness and privacy; pointing them at your own node removes that trust.

## @quiz
1. Dave runs a pruned node with `prune=550`. Which statement is true?
   - [ ] It skips checking old blocks to save time
   - [ ] It can't verify payments that spend coins created years ago
   - [x] It verifies every block like an archival node, but can't serve old blocks to other nodes
   - [ ] It relies on archival nodes to confirm that new blocks are valid
   > Pruning happens after validation. The UTXO set, built by checking every block, is kept in full, so any payment can be verified. What's lost is the ability to hand old blocks to others.
2. An SPV wallet receives a valid Merkle proof for its incoming payment, buried under 6 headers with valid proof of work. What can it still not know?
   - [ ] Whether the payment is in the block
   - [ ] Whether the headers carry real proof of work
   - [x] Whether the block's transactions follow all the rules, for example whether the coinbase overpays
   - [ ] How many confirmations the payment has
   > Headers and a Merkle proof show inclusion and work. Checking the rules requires every transaction and the UTXO set, which only full nodes have.
3. Why do compact block filters (BIP157/158) protect privacy better than BIP37 Bloom filters?
   - [ ] The filters are encrypted
   - [x] The wallet downloads a filter for each block and matches its addresses locally, so it never tells anyone which addresses it has
   - [ ] They only work over Tor
   - [ ] They include zero-knowledge proofs of the wallet's balance
   > BIP37 sent the wallet's addresses (inside a leaky Bloom filter) to the server. BIP157/158 reverses the direction: the server sends the same small summary to everyone and the matching happens on the device.
4. Dave's desktop downloads at 1 Gbit/s but validates only about 10 MB of blocks per second. What mostly determines how long IBD takes?
   - [ ] The download speed, because 771 GB is a lot of data
   - [x] The validation throughput: at about 10 MB/s, 771 GB takes around 21 hours no matter how fast the line is
   - [ ] The number of peers, because each can send only one block per hour
   - [ ] Nothing — assumevalid skips validation entirely
   > Download (about 1.7 hours at 125 MB/s) and validation overlap, so the slower one wins: $771{,}000 / 10 \approx 77{,}000$ s ≈ 21 h. assumevalid skips only old signature checks, not validation as a whole.
5. What does assumeUTXO let a new node do, and what remains to be done?
   - [ ] It lets the node skip history forever by trusting a snapshot from a server
   - [x] It lets the node validate new blocks within hours from a snapshot, while it re-validates the full history in the background and then checks the snapshot matches
   - [ ] It lets the node run without a UTXO set
   - [ ] It lets the node mine immediately
   > The snapshot's hash is hardcoded in the software, and the background validation later rebuilds the UTXO set from genesis and compares. The trust is temporary.
6. Carol's pool mines a block with valid proof of work that pays itself 100 BTC. Which setups reject it on their own?
   - [ ] All wallets, because the proof of work is checked everywhere
   - [x] Archival and pruned full nodes — not SPV or filter clients
   - [ ] Only archival nodes, because pruned nodes don't keep enough data
   - [ ] None — a block with valid proof of work is always accepted
   > Checking that the coinbase claims at most the subsidy plus fees needs every transaction in the block. Both archival and pruned nodes do it; header-only clients can't.

## @further
- [Bitcoin whitepaper §8, Simplified Payment Verification](https://bitcoin.org/bitcoin.pdf) — Satoshi's original description of SPV and its trust assumption.
- [BIP157: Client Side Block Filtering](https://github.com/bitcoin/bips/blob/master/bip-0157.mediawiki) — the P2P protocol for filters and filter headers.
- [BIP158: Compact Block Filters for Light Clients](https://github.com/bitcoin/bips/blob/master/bip-0158.mediawiki) — the Golomb-coded set and why $P = 19$, $M = 784{,}931$.
- [BIP37: Connection Bloom filtering](https://github.com/bitcoin/bips/blob/master/bip-0037.mediawiki) — the older SPV protocol, useful for understanding what went wrong.
- [Gervais et al., “On the Privacy Provisions of Bloom Filters in Lightweight Bitcoin Clients” (2014)](https://eprint.iacr.org/2014/763) — the study that measured BIP37's address leak.
- [Bitcoin Optech: assumeUTXO](https://bitcoinops.org/en/topics/assumeutxo/) — how snapshots and background validation work, with links to the Core changes.
- [bitcoin.org: Running a full node](https://bitcoin.org/en/full-node) — practical requirements and configuration, including pruning.

## @next
Every full node keeps one more thing we haven't opened yet: a waiting room of valid but unconfirmed transactions. Why is Dave's waiting room different from yours, what happens when it fills up, and how do miners choose which transactions leave it first? [[mempool]] opens the door.
