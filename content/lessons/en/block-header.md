---
id: block-header
prereqs: hashing, merkle-trees, mining
demo: block-header
---

# The Block Header: 80 Bytes Hashed Over and Over

## @hook
A block can hold thousands of transactions and weigh a few megabytes, yet a miner never hashes the whole thing. **It hashes just 80 bytes, the block header, trillions of times per second, changing a few of them each time.** Those 80 bytes commit to the entire block and to all of history before it. This lesson opens them up one field at a time, starting with the real genesis header.

## @bridge
[[fees]] left Alice's payment in the mempool, waiting for a miner. In [[mining]] we called proof of work a lottery: keep trying until the hash is small enough. In [[hashing]] and [[merkle-trees]] we built the tools, a fingerprint machine and a way to squeeze thousands of transactions into one 32-byte root. Now we put them together and answer a concrete question: **what exactly goes into the hash a miner computes, and why is that enough to seal a block?** This lesson forges Key ② — Order: the header is the link that chains every page of the ledger to the one before it. The next lesson, [[difficulty]], explains the “small enough” threshold stored in one of its fields.

## @intuition
### A label, not the parcel

Picture a shipping parcel with a label glued on top. The parcel is the block body: every transaction, possibly megabytes of them. The label is the **block header**: a fixed-size summary, always exactly **80 bytes**.

The label holds six fields:

| Field | Size | What it says |
|---|---|---|
| version | 4 bytes | Which rule set the block follows, plus signaling bits for upgrades |
| previous block hash | 32 bytes | The fingerprint of the header of the block before this one |
| Merkle root | 32 bytes | One fingerprint that stands for every transaction in the block |
| time | 4 bytes | When the miner says it built the block (Unix seconds) |
| bits | 4 bytes | The target, the threshold the hash must beat, compressed into 4 bytes |
| nonce | 4 bytes | A free number the miner changes on every attempt |

That is $4 + 32 + 32 + 4 + 4 + 4 = 80$ bytes. Two fingerprints take up 64 of them. Everything else is small.

Mining means hashing this label with SHA256d over and over. Each attempt changes the nonce (and, as we will see, a few other spots), recomputes the hash, and checks whether the result, read as a number, is at or below the target. You only ever hash 80 bytes, **but those 80 bytes stand for the whole parcel and for the entire chain behind it.**

### Why a tiny label can seal a big parcel

Two fields do the sealing.

- **The Merkle root seals the contents.** Change any transaction in the block, even by one satoshi, and its txid changes. The change climbs the Merkle tree to the root. A new root means a new header, a new header means a new hash, and all the miner's work so far becomes worthless.
- **The previous block hash seals the history.** Each header contains the hash of the header before it. Change an old block and its hash changes, so the next header's “previous hash” no longer matches. That header must be rebuilt and re-mined, then the next one, and so on to the tip.

<figure>
<svg viewBox="0 0 700 260" role="img" aria-label="Headers chained by previous-hash pointers, with a Merkle tree under one block">
<defs><marker id="block-header-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="20" width="190" height="120" rx="10" class="fx-box"/>
<text x="115" y="42" text-anchor="middle" class="fx-t-b">Header of block n−1</text>
<rect x="255" y="20" width="190" height="120" rx="10" class="fx-hl"/>
<text x="350" y="42" text-anchor="middle" class="fx-t-b">Header of block n</text>
<rect x="490" y="20" width="190" height="120" rx="10" class="fx-box"/>
<text x="585" y="42" text-anchor="middle" class="fx-t-b">Header of block n+1</text>
<rect x="30" y="54" width="170" height="24" rx="5" class="fx-purple"/><text x="115" y="71" text-anchor="middle" class="fx-t-sm">previous hash</text>
<rect x="265" y="54" width="170" height="24" rx="5" class="fx-purple"/><text x="350" y="71" text-anchor="middle" class="fx-t-sm">previous hash</text>
<rect x="500" y="54" width="170" height="24" rx="5" class="fx-purple"/><text x="585" y="71" text-anchor="middle" class="fx-t-sm">previous hash</text>
<rect x="30" y="84" width="170" height="24" rx="5" class="fx-ok"/><text x="115" y="101" text-anchor="middle" class="fx-t-sm">Merkle root</text>
<rect x="265" y="84" width="170" height="24" rx="5" class="fx-ok"/><text x="350" y="101" text-anchor="middle" class="fx-t-sm">Merkle root</text>
<rect x="500" y="84" width="170" height="24" rx="5" class="fx-ok"/><text x="585" y="101" text-anchor="middle" class="fx-t-sm">Merkle root</text>
<text x="115" y="128" text-anchor="middle" class="fx-t-sm">version · time · bits · nonce</text>
<text x="350" y="128" text-anchor="middle" class="fx-t-sm">version · time · bits · nonce</text>
<text x="585" y="128" text-anchor="middle" class="fx-t-sm">version · time · bits · nonce</text>
<line x1="265" y1="66" x2="212" y2="66" class="fx-line-hl" marker-end="url(#block-header-en-ah1)"/>
<line x1="500" y1="66" x2="447" y2="66" class="fx-line-hl" marker-end="url(#block-header-en-ah1)"/>
<text x="225" y="160" text-anchor="middle" class="fx-t-sm">= SHA256d of the header on its left</text>
<line x1="350" y1="108" x2="350" y2="176" class="fx-line-ok" marker-end="url(#block-header-en-ah1)"/>
<circle cx="350" cy="186" r="9" class="fx-fill-green"/>
<line x1="350" y1="195" x2="290" y2="222" class="fx-line-ok"/><line x1="350" y1="195" x2="410" y2="222" class="fx-line-ok"/>
<rect x="222" y="224" width="56" height="24" rx="5" class="fx-box2"/><text x="250" y="241" text-anchor="middle" class="fx-t-sm">coinbase</text>
<rect x="282" y="224" width="56" height="24" rx="5" class="fx-box2"/><text x="310" y="241" text-anchor="middle" class="fx-t-sm">tx 1</text>
<rect x="342" y="224" width="76" height="24" rx="5" class="fx-hl"/><text x="380" y="241" text-anchor="middle" class="fx-t-sm">Alice → Bob</text>
<rect x="422" y="224" width="56" height="24" rx="5" class="fx-box2"/><text x="450" y="241" text-anchor="middle" class="fx-t-sm">tx 3</text>
<text x="600" y="200" text-anchor="middle" class="fx-t-sm">edit any transaction →</text>
<text x="600" y="216" text-anchor="middle" class="fx-t-sm">new root → new header hash →</text>
<text x="600" y="232" text-anchor="middle" class="fx-t-bad">block n+1's pointer breaks</text>
</svg>
<figcaption>Figure 1 · Two seals in 80 bytes. The Merkle root (green) commits to every transaction in the block; the previous hash (purple) commits to the entire header before it, and through it to all of history.</figcaption>
</figure>

This is why rewriting history is so expensive. To change one old transaction, Mallory has to redo the proof of work for that block **and every block after it**, and then overtake the honest chain, which keeps growing ([[fifty-one]] does the math).

> [!THINK] A block holds 3,000 transactions totalling about 1.5 MB. How many bytes does a miner feed into SHA256d on each attempt?
> Predict before you reveal.
> ---
> Just 80. The 3,000 transactions were folded into the Merkle root once, when the miner built the block template. After that, each attempt only touches the header. Hashing 1.5 MB per attempt would be about 20,000 times slower, and it would buy no extra security, because the root already commits to every byte of every transaction.

### The real thing: the genesis header

Here is the header Satoshi mined on 3 January 2009. You can edit any field in the demo below and watch the hash change; the “Restore genesis” button puts the real values back.

::demo[block-header]

Two things stand out. First, every field is stored **little-endian** (least significant byte first), so the time `1231006505` becomes the bytes `29 ab 5f 49`. Second, the hash explorers display, `000000000019d668…`, is the SHA256d output **with its bytes reversed**. Keep both facts in mind; they trip up almost every programmer at first (see [[math-toolkit]]).

## @mechanics
### ① The 80 bytes, field by field

Byte offsets matter to anyone who writes mining or node software, so here is the exact layout. The same bytes are also split along a second line: SHA-256 eats its input in 64-byte blocks, so the header falls into a first block (bytes 0–63) and a second block (bytes 64–79 plus padding).

<figure>
<svg viewBox="0 0 700 262" role="img" aria-label="Byte layout of the 80-byte header, split into the two SHA-256 input blocks">
<text x="30" y="26" class="fx-t-b">SHA-256 block 1 · bytes 0–63 · the same for every nonce → hashed once (the “midstate”)</text>
<rect x="30" y="36" width="40" height="40" rx="4" class="fx-blue"/><text x="50" y="61" text-anchor="middle" class="fx-t-sm">ver</text>
<rect x="70" y="36" width="320" height="40" rx="4" class="fx-purple"/><text x="230" y="61" text-anchor="middle" class="fx-t">previous block hash · 32 bytes</text>
<rect x="390" y="36" width="280" height="40" rx="4" class="fx-ok"/><text x="530" y="61" text-anchor="middle" class="fx-t">Merkle root · first 28 bytes</text>
<text x="30" y="94" text-anchor="middle" class="fx-t-sm">0</text><text x="70" y="94" text-anchor="middle" class="fx-t-sm">4</text><text x="390" y="94" text-anchor="middle" class="fx-t-sm">36</text><text x="670" y="94" text-anchor="middle" class="fx-t-sm">64</text>
<text x="30" y="130" class="fx-t-b">SHA-256 block 2 · bytes 64–79 · re-hashed on every attempt</text>
<rect x="30" y="140" width="40" height="40" rx="4" class="fx-ok"/><text x="50" y="165" text-anchor="middle" class="fx-t-sm">…4</text>
<rect x="70" y="140" width="40" height="40" rx="4" class="fx-teal"/><text x="90" y="165" text-anchor="middle" class="fx-t-sm">time</text>
<rect x="110" y="140" width="40" height="40" rx="4" class="fx-hl"/><text x="130" y="165" text-anchor="middle" class="fx-t-sm">bits</text>
<rect x="150" y="140" width="40" height="40" rx="4" class="fx-bad"/><text x="170" y="165" text-anchor="middle" class="fx-t-sm">nonce</text>
<rect x="190" y="140" width="480" height="40" rx="4" class="fx-box2"/><text x="430" y="165" text-anchor="middle" class="fx-t-sm">SHA-256 padding and length: 48 fixed bytes</text>
<text x="30" y="198" text-anchor="middle" class="fx-t-sm">64</text><text x="70" y="198" text-anchor="middle" class="fx-t-sm">68</text><text x="110" y="198" text-anchor="middle" class="fx-t-sm">72</text><text x="150" y="198" text-anchor="middle" class="fx-t-sm">76</text><text x="190" y="198" text-anchor="middle" class="fx-t-sm">80</text>
<text x="350" y="230" text-anchor="middle" class="fx-t">SHA256d(header) = SHA-256 of block 1 and block 2, then SHA-256 of that 32-byte result</text>
<text x="350" y="250" text-anchor="middle" class="fx-t-sm">3 compression rounds per attempt, but block 1 never changes while the nonce rolls → only 2 are really needed</text>
</svg>
<figcaption>Figure 2 · The header's byte layout. Everything the miner rolls quickly (nonce, time) sits in the second SHA-256 block, so the first block's result, the midstate, is computed once per template and reused billions of times.</figcaption>
</figure>

| Offset | Field | Genesis value | Stored bytes (little-endian) |
|---|---|---|---|
| 0–3 | version | 1 | `01000000` |
| 4–35 | previous block hash | none (all zero) | `0000…0000` |
| 36–67 | Merkle root | `4a5e1e4b…eda33b` | `3ba3edfd…1e5e4a` (reversed) |
| 68–71 | time | 1231006505 = 2009-01-03 18:15:05 UTC | `29ab5f49` |
| 72–75 | bits | `0x1d00ffff` | `ffff001d` |
| 76–79 | nonce | 2,083,236,893 | `1dac2b7c` |

A few details an expert should know:

- **version** is a signed 32-bit integer. Early blocks used 1. Since the BIP9 scheme, the top three bits are `001` and the rest are free for signaling, which is why modern headers look like `0x20000000` plus some bits (more in ④).
- **previous block hash** in the genesis block is all zeros. It is the only block with no parent.
- **Merkle root** is the root of the tree of txids (not wtxids; the witness tree gets its own commitment inside the coinbase, see [[coinbase]]). The genesis block has only one transaction, so its Merkle root simply equals that transaction's txid.
- **time** is an unsigned 32-bit count of seconds since 1970. It overflows on 7 February 2106; a fix will need a consensus change long before then.
- **bits** encodes the target; [[difficulty]] unpacks it.
- **nonce** is an unsigned 32-bit number with no meaning at all. Its whole job is to be changed.

**Reading one field by hand.** The time field's stored bytes are `29 ab 5f 49`. Little-endian means the first byte is the smallest, so read them backwards: `0x495fab29`. In decimal that is $4 \times 16^7 + 9 \times 16^6 + \dots = 1{,}231{,}006{,}505$ seconds after 1970-01-01, which is 2009-01-03 18:15:05 UTC. The same reversal turns the nonce bytes `1d ac 2b 7c` into `0x7c2bac1d` $= 2{,}083{,}236{,}893$.

### ② From 80 bytes to one number

The proof-of-work test is a single comparison. Hash the header twice with SHA-256, read the 32-byte result as a little-endian integer, and compare it with the target $T$ decoded from bits:

$$
h = \operatorname{int}_{\text{LE}}\big(\HASH(\text{header}_{80})\big), \qquad \text{valid work} \iff h \le T
$$

- $\text{header}_{80}$: the 80 serialized bytes, in the order of the table above;
- $\HASH$: SHA-256 applied twice (SHA256d);
- $\operatorname{int}_{\text{LE}}$: read the 32 output bytes as one 256-bit number whose **last** byte is the most significant;
- $T$: the target, a 256-bit number decoded from the bits field.

> [!EXAMPLE] The genesis hash, byte by byte
> SHA256d of the 80 genesis bytes produces `6fe28c0a b6f1b372 … 68d61900 00000000`. As a little-endian number, the trailing `00` bytes are the **most** significant, so the number is tiny. Reverse the bytes and you get the familiar display form `000000000019d6689c085ae1…8ce26f`. The target for bits `0x1d00ffff` is `00000000ffff0000…0000`. Compare from the left: both start with eight hex zeros, then `0019…` is smaller than `ffff…`. So $h \le T$ and the block is valid. Change the nonce by one (2,083,236,894) and the hash becomes `9b227a4a5daa0cba…`: a number near the top of the range, nowhere near the target.

How often does a random header pass? The hash behaves like a uniform random number, so one attempt succeeds with probability

$$
p = \frac{T+1}{2^{256}}, \qquad \mathbb{E}[\text{attempts}] = \frac{1}{p}
$$

- $T + 1$: the number of winning hash values $0, 1, \dots, T$;
- $2^{256}$: the number of possible hash values.

For the genesis target, $T + 1 \approx 2^{224}$, so $p \approx 2^{-32}$: about **4.3 billion attempts** per block on average. Today's target is roughly 130 T times smaller, so the expected count is closer to $2^{79}$ ([[difficulty]] shows the full calculation).

> [!WARN] Two byte orders, one hash
> Internally, the “previous block hash” field stores the raw SHA256d bytes. Explorers, RPC output and humans show those same bytes reversed. If you paste a displayed hash into a header without reversing it, your header is wrong and every hash you compute is garbage. `demos/_btc.js` follows Bitcoin Core: `serializeHeader` reverses the display-hex fields for you, and `headerHash` returns display order.

### ③ Why a 32-bit nonce is not enough

The nonce has $2^{32} \approx 4.29 \times 10^9$ possible values. That sounds like plenty until you compare it with modern hardware:

$$
t_{\text{sweep}} = \frac{2^{32}}{R}
$$

- $t_{\text{sweep}}$: the time to try every nonce once;
- $R$: the machine's hash rate in hashes per second.

**One ASIC versus the whole network.** An Antminer S21 XP runs at about 270 TH/s $= 2.7 \times 10^{14}$ H/s. It sweeps the whole nonce range in $4.29 \times 10^{9} / 2.7 \times 10^{14} \approx 16$ microseconds. The whole network, at about 0.9 ZH/s as of Sept 2026, sweeps it about $9 \times 10^{20} / 4.29 \times 10^{9} \approx 2 \times 10^{11}$ times **every second**. Meanwhile a block needs about $2^{79}$ attempts. The nonce alone covers one attempt in $2^{47}$ of what is needed.

So miners need other knobs that change the header. There are three:

1. **The extranonce (the main one).** The coinbase transaction, the block's first transaction, has a free-form input script ([[coinbase]]). The miner writes a counter there. Bump it and the coinbase txid changes, which changes the Merkle root, which gives a completely fresh header with a fresh $2^{32}$ nonce range. Because the coinbase is the leftmost leaf, only the hashes on its path to the root must be redone: about $\lceil \log_2 n \rceil$ SHA256d calls, or 12 for a block of 4,000 transactions. Mining pools hand out a template plus the Merkle branch, and each miner rolls its own extranonce ([[mining-pools]]).
2. **Time rolling.** The timestamp may move forward within the rules in ④, so miners can bump it by a few seconds to get a new header. It is a small knob, since each second of drift also has to stay honest-looking.
3. **Version rolling (BIP320).** BIP320 sets aside 16 of the version bits (mask `0x1fffe000`) as a general-purpose nonce. Rolling them multiplies the search space per template by $2^{16} = 65{,}536$, to $2^{48}$ headers, which keeps a 270 TH/s machine busy for about one second before it needs a new Merkle root.

::demo[block-header-nonce]

**The midstate trick.** Look at Figure 2 again. The nonce, time and bits all live in the second 64-byte SHA-256 block. While the miner rolls the nonce, the first block (version, previous hash and most of the Merkle root) stays the same, so its intermediate SHA-256 state, the **midstate**, is computed once and reused. Each attempt then costs two SHA-256 compressions instead of three. Every ASIC does this.

> [!DEEP] AsicBoost and why version rolling became official
> A further optimization called AsicBoost finds several headers whose second SHA-256 block is identical, so some of the work can be shared across them. Done “covertly”, it relied on shuffling transactions to find Merkle roots with matching last bytes; in 2017 it became a point of contention in the block-size debate, because some ways of doing it were incompatible with SegWit's commitment structure. BIP320 settled the matter by reserving version bits for the same purpose, so miners can do it openly (“overt AsicBoost”) without touching the transaction list. That is why many 2026 block versions look like random-ish numbers such as `0x2xxxx000`: the middle bits are being rolled as extra nonce space.

### ④ What every node checks in a header

A header is cheap to check, about a microsecond of hashing, and every node checks it before it even asks for the block's transactions. The key rules in Bitcoin Core:

| Rule | What it prevents |
|---|---|
| $h \le T$, and $T$ no easier than the protocol maximum | Blocks with no real work behind them |
| bits equals exactly what the retarget rule demands at this height | Miners choosing their own difficulty ([[difficulty]]) |
| time > median of the previous 11 blocks' times (median-time-past) | Timestamps running backwards over time |
| time ≤ the node's own clock + 2 hours | Timestamps far in the future |
| version ≥ 4 (since the BIP65 soft fork in late 2015) | Blocks built under long-retired rules |
| previous hash points to a header the node already has and accepts | Orphan headers floating in from nowhere |

Only after these checks does a node download and verify the body: every transaction's signatures and scripts, the Merkle root recomputed from the txids, the coinbase's value ([[coinbase]]).

**Version bits and upgrades.** Since BIP9, the version field doubles as a voting slate for soft forks. Each proposed upgrade is assigned a bit; miners who are ready set it. If enough blocks in one 2016-block retarget window signal, the upgrade locks in. BIP9's default threshold was 95%, i.e. 1,916 of 2,016 blocks; Taproot's 2021 “Speedy Trial” used 90% (1,815 of 2,016). Signaling is a coordination tool, not a vote on the rules: the rules are enforced by nodes ([[forks]] covers the whole story).

> [!THINK] A header's time says 14:00, and the header after it says 13:52. Is the second block invalid?
> ---
> Not necessarily. The rule is not “later than the parent” but “later than the median of the previous 11 timestamps”. A block can be timestamped a few minutes before its parent, as long as it beats that median. Timestamps are loose on purpose, since miners' clocks disagree, which is why [[block-timing]] measures gaps by when blocks arrive at your node rather than by their labels.

### ⑤ Headers on their own: the chain of labels

Because each header points to its parent, the headers alone form a complete chain from genesis to the tip. That chain is tiny:

$$
S_{\text{headers}} = 80\ \text{bytes} \times h
$$

- $S_{\text{headers}}$: the storage needed for every header;
- $h$: the number of blocks (the chain height).

**The whole chain of labels.** At a height of about 969,000 (late Sept 2026): $80 \times 968{,}645 \approx 77.5$ MB. The raw blocks themselves take about 770 GB, roughly **10,000 times** more. A phone can hold every header ever mined, verify that each one links to its parent, and check that each carries enough work, all without downloading a single transaction.

This is what makes several things possible:

- **Headers-first sync.** A new full node first downloads and checks all headers, picks the chain with the most accumulated work ([[consensus]]), and only then fetches block bodies from many peers in parallel.
- **Light clients.** A wallet that stores only headers can verify that a transaction is in a block with a Merkle proof: about 12 hashes (384 bytes) for a block of 4,000 transactions. It trusts that the block's contents are valid, but it does verify the work. [[node-types]] compares what each kind of node checks.
- **Cheap DoS protection.** Since checking a header's work is nearly free and faking it is enormously expensive, a node can reject garbage before spending bandwidth on it.

> [!ALICE] Bob's phone checks Alice's payment
> Bob's wallet is a light client. When Alice's transaction `b8f86e…a99b` confirms, the wallet asks a server for that block's header and a Merkle proof. It hashes the txid up the 12-step path, compares the result with the header's Merkle root, checks that the header links into the chain it already holds and meets its target. Total download: well under a kilobyte. Every later header built on top adds another confirmation.

## @analogy
The block header is a **wax seal on a sealed envelope, stamped with a number from the previous letter**.

The envelope holds the letter's full text (the transactions). You don't stamp the text itself; you press a seal on the flap. The seal's design is computed from the text (the Merkle root), so if anyone opens the envelope and changes a word, the seal no longer matches. The seal also carries the serial number of the previous letter's seal (the previous hash), so the letters form a chain: tamper with letter 100 and the seals of letters 101, 102, 103 … all stop matching.

What makes the seal hard to forge is that it isn't just pressed; it has to be **lucky**. The sealer keeps turning a little dial (the nonce) and re-pressing until the imprint happens to come out with an unusually small serial number (below the target). That takes trillions of tries. When the dial runs out, the sealer changes a tiny note tucked into the envelope (the extranonce), which changes the seal's design, and starts the dial again.

Where the analogy breaks: a real wax seal can be copied with a mold. A header can't be “copied” onto different contents, because the seal is recomputed from the contents every time. And a real seal proves who pressed it; a header proves nothing about who mined it, only that a great deal of work was spent.

## @misconceptions
- **“Miners hash the whole block, all its transactions, on every attempt.”** — They hash only the 80-byte header. The transactions enter once, through the Merkle root, when the template is built; after that, each attempt changes only header bytes.
- **“The nonce is a secret code the miner has to guess.”** — The nonce has no meaning. It is just a counter to make each attempt different. Any nonce, time or extranonce combination that makes the hash small enough is equally valid.
- **“With 4.3 billion nonces, a miner has plenty of room.”** — A modern ASIC exhausts the nonce range in about 16 microseconds. Real mining depends on the extranonce in the coinbase, version rolling, and time rolling to make fresh headers.
- **“The block hash is stored inside the block.”** — A block's own hash is not in its header; it is computed from the header. Only the *previous* block's hash is stored. The block's hash first appears as data inside the next block's header.
- **“A header with a timestamp earlier than its parent is invalid.”** — The rule compares against the median of the previous 11 timestamps, not the parent. Small backward steps are allowed; only timestamps below that median, or more than 2 hours in the future, are rejected.

## @takeaways
- The block header is always **80 bytes**: version, previous block hash, Merkle root, time, bits and nonce, all stored little-endian.
- The proof-of-work test is **SHA256d(header), read as a little-endian integer, ≤ target**; explorers display the hash byte-reversed.
- The Merkle root seals the block's transactions and the previous hash seals all prior history, so changing anything old means re-mining everything after it.
- The 32-bit nonce is swept in microseconds; miners get fresh headers by rolling the **extranonce** in the coinbase, the version bits (BIP320) and the timestamp, and reuse the SHA-256 midstate.
- All headers together take only about 77 MB, which is what enables headers-first sync and light clients that verify work without downloading blocks.

## @quiz
1. Mallory changes one transaction in a block buried 50 blocks deep. What must Mallory recompute to make the altered chain valid?
   - [ ] Only that block's Merkle root
   - [ ] Only that block's proof of work
   - [x] The proof of work for that block and for every one of the 50 blocks after it
   - [ ] Nothing, as long as the transaction's signature is still valid
   > The edit changes the Merkle root, so that header needs new work. Its new hash no longer matches the “previous hash” in the next header, so that header changes too and needs new work, and so on to the tip. This chaining is what makes old blocks expensive to rewrite.
2. A miner's nonce range is exhausted without success. What is the most common next step?
   - [ ] Wait for the next retarget
   - [x] Change the extranonce in the coinbase, which changes the Merkle root, and sweep the nonces again
   - [ ] Lower the target in the bits field so the block is easier to find
   - [ ] Reuse the same header with a different hash function
   > Changing the extranonce gives a new coinbase txid, a new Merkle root and therefore a fresh header with a fresh $2^{32}$ nonce range. Changing bits would make the block invalid, because every node checks that bits matches the retarget rule.
3. SHA256d of a header produces bytes that begin `6fe28c0a…` and end `…0000000000`. What is true?
   - [ ] The hash is huge, because it starts with `6f`
   - [x] Read little-endian, the trailing zero bytes are the most significant, so the number is small; its display form starts with zeros
   - [ ] The header is invalid, because valid hashes must start with zeros
   - [ ] Byte order doesn't matter for the comparison with the target
   > Bitcoin reads the hash as a little-endian integer, so the last bytes carry the most weight. Those raw bytes are the genesis hash, which explorers display reversed as `000000000019d668…`.
4. Why do mining ASICs compute a SHA-256 “midstate” once per template?
   - [ ] Because the midstate is stored in the block header
   - [ ] Because it makes the hash smaller
   - [x] Because the first 64 header bytes don't change while the nonce rolls, so their SHA-256 state can be reused, saving one of three compressions per attempt
   - [ ] Because SHA-256 cannot hash 80 bytes in one call
   > The nonce, time and bits are in bytes 64–79, the second SHA-256 input block. The first block's intermediate state is the same for every nonce, so miners compute it once and reuse it.
5. A light wallet stores all block headers up to height 968,645. Roughly how much space does that take, and what can it verify?
   - [ ] About 770 GB; it can verify every transaction
   - [x] About 77 MB; it can verify the chain of work and, with Merkle proofs, that a transaction is included in a block
   - [ ] About 77 KB; it can verify nothing without a full node
   - [ ] About 7.7 GB; it can verify signatures but not work
   > $80 \times 968{,}645 \approx 77.5$ MB. Headers prove how much work sits on each block; a Merkle proof ties a txid to a header's root. What a light client cannot check on its own is whether every transaction in the block follows the rules.

## @further
- [learnmeabitcoin: Block header](https://learnmeabitcoin.com/technical/block/) — every field with byte-level examples and a live explorer view.
- [Bitcoin whitepaper, §3–§4 and §7](https://bitcoin.org/bitcoin.pdf) — the timestamp server, proof of work and the idea of hashing a Merkle root instead of the whole block.
- [BIP320: nVersion bits for general purpose use](https://github.com/bitcoin/bips/blob/master/bip-0320.mediawiki) — the 16 version bits reserved for miners' extra nonce space.
- [BIP9: Version bits with timeout and delay](https://github.com/bitcoin/bips/blob/master/bip-0009.mediawiki) — how the version field became a soft-fork signaling slate.
- [Mastering Bitcoin, chapter on mining and consensus](https://github.com/bitcoinbook/bitcoinbook) — the full header-validation and mining pipeline in prose.
- [mempool.space](https://mempool.space) — open any block and compare its header fields (version, bits, nonce, Merkle root) with this lesson.

## @next
The header's bits field sets a target, and the rule is “hash ≤ target”. But who picks that target, and how does it keep blocks at about ten minutes while hashrate swings from one laptop to nearly a zettahash per second? The next lesson, [[difficulty]], unpacks bits and the self-correcting retarget.
