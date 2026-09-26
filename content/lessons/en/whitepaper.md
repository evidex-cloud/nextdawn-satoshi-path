---
id: whitepaper
prereqs: digital-cash
demo: whitepaper
---

# Satoshi's Answer: The Nine-Page Whitepaper

## @hook
On 31 October 2008, someone signing as “Satoshi Nakamoto” posted a nine-page paper to a cryptography mailing list. It invented no new cryptography. Instead it fitted signatures, timestamps, proof of work and incentives into one whole, and for the first time solved double-spending without a trusted third party. A little over two months later, the genesis block was born.

## @bridge
At the end of [[digital-cash]], every part was on the table except a mechanism for settling order without a center. This lesson walks through the whitepaper's 12 sections, maps each one to later lessons, and decodes two real artifacts by hand: the newspaper headline in the genesis block and the first person-to-person transfer in block 170. This is where all four keys first appear in a single design: ① Ownership (a chain of signatures), ② Order (proof of work), ③ Rules (every node validates) and ④ Incentives (new coins and fees).

## @intuition
### An email and nine pages

In August 2008 the domain bitcoin.org was registered. On 31 October, Satoshi Nakamoto sent an email to the cryptography mailing list hosted at metzdowd.com announcing a paper on peer-to-peer electronic cash, with a link: “Bitcoin: A Peer-to-Peer Electronic Cash System”.

The abstract states the goal in one sentence: a purely peer-to-peer version of electronic cash that lets one party pay another online directly, **without going through a financial institution**. Signatures solve part of the problem, but if a trusted third party is still needed to prevent double-spending, most of the benefit is lost. The paper's solution: use a peer-to-peer network and proof of work to stamp transactions into an ever-growing chain of timestamps, which can't be changed without redoing the proof of work.

The list's reaction was lukewarm. Some doubted it could scale to the world's payment volume; others doubted the incentives would hold. One of the most enthusiastic replies came from Hal Finney, the cryptographer from the previous lesson who had built RPOW.

### The whole paper in one picture

<figure>
<svg viewBox="0 0 700 250" role="img" aria-label="The core design of the whitepaper">
<defs><marker id="wp-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="30" width="150" height="70" rx="10" class="fx-hl"/><text x="85" y="58" text-anchor="middle" class="fx-t-b">Transactions</text><text x="85" y="80" text-anchor="middle" class="fx-t-sm">signature chain = ownership §2</text>
<rect x="190" y="30" width="150" height="70" rx="10" class="fx-ok"/><text x="265" y="58" text-anchor="middle" class="fx-t-b">Broadcast</text><text x="265" y="80" text-anchor="middle" class="fx-t-sm">sent to all nodes §5</text>
<rect x="370" y="30" width="150" height="70" rx="10" class="fx-blue"/><text x="445" y="58" text-anchor="middle" class="fx-t-b">Pack into blocks</text><text x="445" y="80" text-anchor="middle" class="fx-t-sm">timestamp + prev hash §3</text>
<rect x="550" y="30" width="140" height="70" rx="10" class="fx-blue"/><text x="620" y="58" text-anchor="middle" class="fx-t-b">Proof of work</text><text x="620" y="80" text-anchor="middle" class="fx-t-sm">one CPU, one vote §4</text>
<rect x="370" y="150" width="150" height="70" rx="10" class="fx-ok"/><text x="445" y="178" text-anchor="middle" class="fx-t-b">Nodes verify, extend</text><text x="445" y="200" text-anchor="middle" class="fx-t-sm">follow the most work §4–5</text>
<rect x="550" y="150" width="140" height="70" rx="10" class="fx-purple"/><text x="620" y="178" text-anchor="middle" class="fx-t-b">Incentive</text><text x="620" y="200" text-anchor="middle" class="fx-t-sm">new coins + fees §6</text>
<rect x="100" y="150" width="240" height="70" rx="10" class="fx-box2"/><text x="220" y="178" text-anchor="middle" class="fx-t-b">Attackers can't catch up</text><text x="220" y="200" text-anchor="middle" class="fx-t-sm">odds fall exponentially with the lead §11</text>
<line x1="160" y1="65" x2="187" y2="65" class="fx-line" marker-end="url(#wp-en-ah1)"/>
<line x1="340" y1="65" x2="367" y2="65" class="fx-line" marker-end="url(#wp-en-ah1)"/>
<line x1="520" y1="65" x2="547" y2="65" class="fx-line" marker-end="url(#wp-en-ah1)"/>
<line x1="600" y1="100" x2="520" y2="150" class="fx-line" marker-end="url(#wp-en-ah1)"/>
<line x1="640" y1="100" x2="640" y2="147" class="fx-line fx-dash" marker-end="url(#wp-en-ah1)"/>
<line x1="370" y1="185" x2="343" y2="185" class="fx-line" marker-end="url(#wp-en-ah1)"/>
<text x="350" y="240" text-anchor="middle" class="fx-t-sm">no box needs to be trusted: every step can be checked independently by any node</text>
</svg>
<figcaption>Figure 1 · The skeleton of the whitepaper. Signatures handle ownership, the timestamp chain plus proof of work handles order, independent validation by nodes handles the rules, and new coins plus fees handle incentives.</figcaption>
</figure>

The whole paper in five sentences:

1. A coin is a chain of digital signatures; each owner signs it over to the next.
2. To prevent double-spending, all transactions are broadcast publicly and everyone records them in the same order; the earliest one counts.
3. The order is fixed by a timestamp chain: transactions are packed into blocks, and each block contains the hash of the previous one.
4. Attaching a block to the chain requires proof of work, and everyone follows the chain with the most work invested. As long as honest hashpower is the majority, an attacker can't catch up.
5. Whoever writes a block earns new coins and fees, which makes honest record-keeping more profitable than attacking.

### The genesis block: a headline on the first brick

At 18:15:05 UTC on 3 January 2009, Bitcoin's first block, the **genesis block** at height 0, was mined. Its coinbase transaction (the special transaction in each block that creates new coins; see [[coinbase]]) carries a line of text:

> The Times 03/Jan/2009 Chancellor on brink of second bailout for banks

It was that day's front-page headline in the British newspaper *The Times*. The line does two jobs:

- **Proof of date:** it proves the block can't have been mined before that day, so nobody could have secretly pre-mined a chain;
- **A statement:** in the middle of the 2008 financial crisis, carving “bailout for banks” into the first brick is hard to read as anything but a comment on the system described in [[fiat]].

The small demo below decodes that line straight from the real bytes of the genesis coinbase transaction.

::demo[whitepaper-genesis]

> [!ALICE] Alice's transaction is exactly what §9 describes
> Section 9 of the whitepaper says a transaction can have several inputs and several outputs, normally one output for the payment and one returning change. Alice's transaction is just that: two inputs (80,000 + 45,000 sats) and two outputs (100,000 sats to Bob, 23,955 sats of change). Seventeen years later the structure is unchanged.

## @mechanics
### ① Twelve sections, one map

The whitepaper has 12 sections plus 8 references. The table maps each section to where this course covers it in detail.

| § | Title | The point in one line | Covered in |
|---|---|---|---|
| 1 | Introduction | Trust-based payments are reversible, which requires mediation and more personal data; replace trust with cryptographic proof | [[digital-cash]] |
| 2 | Transactions | A coin is a chain of digital signatures; a payee can't rule out a double-spend alone and must know about all transactions | [[signatures]], [[utxo]] |
| 3 | Timestamp Server | Publish the hash of a batch of data widely; each timestamp includes the previous one, forming a chain | [[ledger]], [[block-header]] |
| 4 | Proof-of-Work | Like Hashcash: vary a nonce until the hash qualifies; one CPU, one vote; difficulty follows the block rate | [[mining]], [[difficulty]] |
| 5 | Network | Six steps: broadcast transactions, collect them, find proof of work, broadcast the block, accept it if valid, build on top of it | [[tx-journey]], [[p2p]] |
| 6 | Incentive | The first transaction in a block creates new coins; fees can too; an attacker finds honest mining more profitable | [[coinbase]], [[supply]] |
| 7 | Reclaiming Disk Space | Hash transactions into a Merkle tree and keep only the root; spent transactions can be pruned; headers grow only about 4.2 MB a year | [[merkle-trees]] |
| 8 | Simplified Payment Verification | Keep only block headers and use a Merkle branch to show a transaction is in a block | [[node-types]] |
| 9 | Combining and Splitting Value | Multiple inputs and outputs, normally one payment plus one change output | [[utxo]] |
| 10 | Privacy | Keep public keys anonymous; use a new key pair per transaction; multi-input transactions reveal a common owner | [[privacy]] |
| 11 | Calculations | The chance an attacker catches up with the honest chain falls exponentially with the number of blocks behind | [[fifty-one]] |
| 12 | Conclusion | A network that is simple yet hard to break, in which nodes vote with their CPU power | [[consensus]] |

<figure>
<svg viewBox="0 0 700 230" role="img" aria-label="The four keys behind each whitepaper section">
<rect x="10" y="20" width="105" height="70" rx="8" class="fx-box2"/><text x="62" y="48" text-anchor="middle" class="fx-t-b">§1</text><text x="62" y="70" text-anchor="middle" class="fx-t-sm">Introduction</text>
<rect x="125" y="20" width="105" height="70" rx="8" class="fx-hl"/><text x="177" y="48" text-anchor="middle" class="fx-t-b">§2 ①</text><text x="177" y="70" text-anchor="middle" class="fx-t-sm">Transactions</text>
<rect x="240" y="20" width="105" height="70" rx="8" class="fx-blue"/><text x="292" y="48" text-anchor="middle" class="fx-t-b">§3 ②</text><text x="292" y="70" text-anchor="middle" class="fx-t-sm">Timestamps</text>
<rect x="355" y="20" width="105" height="70" rx="8" class="fx-blue"/><text x="407" y="48" text-anchor="middle" class="fx-t-b">§4 ②</text><text x="407" y="70" text-anchor="middle" class="fx-t-sm">Proof of work</text>
<rect x="470" y="20" width="105" height="70" rx="8" class="fx-ok"/><text x="522" y="48" text-anchor="middle" class="fx-t-b">§5 ③</text><text x="522" y="70" text-anchor="middle" class="fx-t-sm">Network</text>
<rect x="585" y="20" width="105" height="70" rx="8" class="fx-purple"/><text x="637" y="48" text-anchor="middle" class="fx-t-b">§6 ④</text><text x="637" y="70" text-anchor="middle" class="fx-t-sm">Incentive</text>
<rect x="10" y="110" width="105" height="70" rx="8" class="fx-ok"/><text x="62" y="138" text-anchor="middle" class="fx-t-b">§7 ③</text><text x="62" y="160" text-anchor="middle" class="fx-t-sm">Disk space</text>
<rect x="125" y="110" width="105" height="70" rx="8" class="fx-ok"/><text x="177" y="138" text-anchor="middle" class="fx-t-b">§8 ③</text><text x="177" y="160" text-anchor="middle" class="fx-t-sm">SPV</text>
<rect x="240" y="110" width="105" height="70" rx="8" class="fx-hl"/><text x="292" y="138" text-anchor="middle" class="fx-t-b">§9 ①</text><text x="292" y="160" text-anchor="middle" class="fx-t-sm">Combine/split</text>
<rect x="355" y="110" width="105" height="70" rx="8" class="fx-teal"/><text x="407" y="138" text-anchor="middle" class="fx-t-b">§10</text><text x="407" y="160" text-anchor="middle" class="fx-t-sm">Privacy</text>
<rect x="470" y="110" width="105" height="70" rx="8" class="fx-blue"/><text x="522" y="138" text-anchor="middle" class="fx-t-b">§11 ②</text><text x="522" y="160" text-anchor="middle" class="fx-t-sm">Calculations</text>
<rect x="585" y="110" width="105" height="70" rx="8" class="fx-box2"/><text x="637" y="138" text-anchor="middle" class="fx-t-b">§12</text><text x="637" y="160" text-anchor="middle" class="fx-t-sm">Conclusion</text>
<text x="350" y="212" text-anchor="middle" class="fx-t-sm">orange ① Ownership · blue ② Order · green ③ Rules · purple ④ Incentives · teal privacy</text>
</svg>
<figcaption>Figure 2 · From paper to course. Blue “order” takes up four sections: exactly the piece every earlier attempt was missing.</figcaption>
</figure>

### ② §2 redrawn: a chain of digital signatures

Section 2 defines a coin as **a chain of digital signatures**. To transfer the coin, each owner signs “the hash of the previous transaction + the next owner's public key” and appends it to the end of the coin. A payee can verify the signatures all the way along and confirm that the chain of ownership is intact.

<figure>
<svg viewBox="0 0 700 250" role="img" aria-label="Whitepaper section 2: a chain of signatures">
<defs><marker id="wp-en-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="15" y="20" width="200" height="150" rx="10" class="fx-box"/><text x="115" y="42" text-anchor="middle" class="fx-t-b">Transaction 1</text>
<rect x="30" y="55" width="170" height="30" rx="5" class="fx-blue"/><text x="115" y="75" text-anchor="middle" class="fx-t">Owner 1's public key</text>
<rect x="30" y="92" width="170" height="30" rx="5" class="fx-box2"/><text x="115" y="112" text-anchor="middle" class="fx-t">Hash</text>
<rect x="30" y="129" width="170" height="30" rx="5" class="fx-hl"/><text x="115" y="149" text-anchor="middle" class="fx-t">Owner 0's signature</text>
<rect x="250" y="20" width="200" height="150" rx="10" class="fx-box"/><text x="350" y="42" text-anchor="middle" class="fx-t-b">Transaction 2</text>
<rect x="265" y="55" width="170" height="30" rx="5" class="fx-blue"/><text x="350" y="75" text-anchor="middle" class="fx-t">Owner 2's public key</text>
<rect x="265" y="92" width="170" height="30" rx="5" class="fx-box2"/><text x="350" y="112" text-anchor="middle" class="fx-t">Hash</text>
<rect x="265" y="129" width="170" height="30" rx="5" class="fx-hl"/><text x="350" y="149" text-anchor="middle" class="fx-t">Owner 1's signature</text>
<rect x="485" y="20" width="200" height="150" rx="10" class="fx-box"/><text x="585" y="42" text-anchor="middle" class="fx-t-b">Transaction 3</text>
<rect x="500" y="55" width="170" height="30" rx="5" class="fx-blue"/><text x="585" y="75" text-anchor="middle" class="fx-t">Owner 3's public key</text>
<rect x="500" y="92" width="170" height="30" rx="5" class="fx-box2"/><text x="585" y="112" text-anchor="middle" class="fx-t">Hash</text>
<rect x="500" y="129" width="170" height="30" rx="5" class="fx-hl"/><text x="585" y="149" text-anchor="middle" class="fx-t">Owner 2's signature</text>
<line x1="215" y1="95" x2="262" y2="104" class="fx-line" marker-end="url(#wp-en-ah2)"/>
<line x1="450" y1="95" x2="497" y2="104" class="fx-line" marker-end="url(#wp-en-ah2)"/>
<line x1="200" y1="70" x2="300" y2="195" class="fx-line-blue fx-dash" marker-end="url(#wp-en-ah2)"/>
<text x="235" y="215" text-anchor="middle" class="fx-t-blue">verify with Owner 1's key</text>
<rect x="265" y="195" width="170" height="30" rx="5" class="fx-hl"/><text x="350" y="215" text-anchor="middle" class="fx-t-hl">Owner 1's private key signs</text>
<line x1="350" y1="195" x2="350" y2="162" class="fx-line-hl" marker-end="url(#wp-en-ah2)"/>
</svg>
<figcaption>Figure 3 · Redrawn after the whitepaper's diagram. Each transaction hashes “the previous transaction + the next owner's public key”, signed by the current owner. It proves ownership (Key ①) but cannot prove “this coin wasn't also signed over to someone else”.</figcaption>
</figure>

The paper points out the problem right away: the payee can't verify that one of the previous owners **did not** double-spend the coin. The only way is for the payee to be aware of all transactions, and that requires the whole network to agree on a single history. That leads into sections 3 and 4. Today's Bitcoin implements the “signature chain” as UTXOs with programmable locks ([[utxo]], [[script]]), but the idea is the same.

### ③ §3–§7: the timestamp chain, proof of work, and a disk-space sum

Section 3's **timestamp server** publishes the hash of a batch of transactions, and each timestamp includes the previous timestamp's hash, so every new one reinforces those before it. Section 4 replaces “publish widely” with **proof of work**: find a nonce that makes the block's hash start with enough zero bits, the Hashcash idea from the previous lesson. To change an old block you would have to redo its work and the work of every block after it.

This is where the paper introduces “one-CPU-one-vote”: the majority decision is represented by the longest chain, meaning the one with the **most proof-of-work effort invested**. Today's nodes compare total accumulated work rather than simply counting blocks; [[consensus]] explains the difference. Difficulty adjusts with a moving average aimed at a target number of blocks per hour; the actual code chose to retarget every 2016 blocks ([[difficulty]]).

Section 7 does a very concrete calculation: if you keep only block headers, how much storage do you need?

$$
80\ \text{bytes} \times 6 \times 24 \times 365 \approx 4.2\ \text{MB/year}
$$

- $80$ bytes: the size of one block header ([[block-header]]);
- $6 \times 24 \times 365$: one block every 10 minutes, about 52,560 blocks a year;
- the result: headers grow by only about 4.2 MB a year.

> [!EXAMPLE] Seventeen years on, what's the answer?
> As of Sept 2026 the block height is about 969,000, so all headers together take about $80 \times 969{,}000 \approx 77.5$ MB, which fits easily on a phone. That is the basis of section 8's **Simplified Payment Verification** (SPV): keep only headers and use a Merkle branch to show a transaction is in a block ([[merkle-trees]]). The full block data, meanwhile, is about 770 GB: the price of checking every rule yourself ([[node-types]]).

### ④ §11: the odds of an attacker catching up (preview)

Section 11 is the only mathematical derivation in the paper. Let $p$ be the probability that honest nodes find the next block and $q = 1 - p$ the attacker's. If the attacker is $z$ blocks behind, the probability of ever catching up is the classic “gambler's ruin” problem:

$$
q_z = \begin{cases} 1 & p \le q \\[4pt] \left(\dfrac{q}{p}\right)^{z} & p > q \end{cases}
$$

- $p$: honest hashpower as a share of the network;
- $q$: the attacker's share of the hashpower;
- $z$: how many blocks the attacker is behind, which is the number of confirmations the payee waits for;
- $q_z$: the probability the attacker **ever** catches up. As long as $p > q$, it falls exponentially with $z$.

> [!EXAMPLE] An attacker with 10% of the hashpower, 6 blocks behind
> $q = 0.1$, $p = 0.9$, $z = 6$:
> $$q_6 = \left(\frac{0.1}{0.9}\right)^{6} = \left(\frac{1}{9}\right)^{6} \approx 1.9 \times 10^{-6}$$
> About one in half a million. The paper then adds a correction: while the payee waits, the attacker is secretly mining too, and its progress follows a Poisson distribution. With that correction, the success probability for $q = 0.1$, $z = 6$ is about $2.4 \times 10^{-4}$: much larger than above, but still small.

The paper includes a table of how many blocks a payee should wait to push the attack's success below 0.1%:

| Attacker's share $q$ | 0.10 | 0.15 | 0.20 | 0.25 | 0.30 | 0.35 | 0.40 | 0.45 |
|---|---|---|---|---|---|---|---|---|
| Confirmations needed $z$ | 5 | 8 | 11 | 15 | 24 | 41 | 89 | 340 |

The calculator in the main demo recomputes this table with the same formula as the paper, and you can drag $q$ and $z$ yourself. The full derivation, the Poisson-corrected formula and real 51% attacks are in [[fifty-one]].

> [!THINK] The table says $q = 0.45$ needs 340 confirmations. How many does $q = 0.5$ need?
> Think about what the $p \le q$ line of the formula means.
> ---
> No number of confirmations is enough. When $q \ge p$, $q_z = 1$: an attacker with at least half the hashpower catches up eventually. That's where the name “51% attack” comes from; [[fifty-one]] covers what such an attacker can and cannot do.

### ⑤ What the whitepaper does not say

The whitepaper is a design sketch, not a specification. Much of what people now think of as “Bitcoin itself” is not in it:

- **The 21 million cap and the halving schedule.** Section 6 only says new coins can enter circulation up to a “predetermined number”, after which fees take over entirely. The actual numbers are in the code Satoshi released: 50 BTC per block, halving every 210,000 blocks, adding up to about 21 million ([[supply]]).
- **The Script language.** The paper talks about a “chain of signatures” and never describes the programmable lock on every output ([[script]]).
- **Retargeting every 2016 blocks, and the 10-minute target.** The paper only mentions a moving average; its 10 minutes is just an assumption inside the section 7 calculation.
- **A block-size limit.** The 1 MB limit was added to the code in 2010 and later led to the [[block-size-war]].
- And, of course, everything that came later: mining pools, specialized mining hardware, SegWit, Taproot, the Lightning Network.

The word “blockchain” doesn't appear in the paper either; it speaks of a “proof-of-work chain” and similar phrases.

### ⑥ From paper to network

| Date | Event |
|---|---|
| 2008-08 | The domain bitcoin.org is registered |
| 2008-10-31 | The whitepaper is posted to the cryptography mailing list |
| 2009-01-03 | The genesis block (height 0) |
| 2009-01-08/09 | Bitcoin v0.1 software is released and block 1 is mined |
| 2009-01-12 | Block 170: Satoshi pays Hal Finney 10 BTC, with 40 BTC in change |
| 2010-05-22 | Pizza Day: 10,000 BTC for two pizzas, the first recorded purchase of physical goods |
| 2010-08-15 | The value-overflow incident: block 74,638 conjures about 184 billion BTC; fixed within hours |
| 2010-12-12 | Satoshi's last public forum post |
| 2011-04 | Satoshi's last known emails; nothing since |

> [!FACT] As of Sept 2026
> The network has run for nearly eighteen years, the block height is about 969,000, and a little over 20 million BTC have been mined. Satoshi's identity is still unknown. The 50 BTC in the genesis block have been unspendable from the start because of a quirk in the code. Today the rules are enforced by tens of thousands of independently run nodes, and nobody, including Satoshi if Satoshi were still active, can change them unilaterally.

## @analogy
The whitepaper is like an **architect's sketch**.

The sketch nails down the essential structure: where the load-bearing walls go (the signature chain), how the floors stack one on another (the timestamp chain), why any floor is so hard to tear down and rebuild (proof of work), and why builders are willing to show up (incentives). With that sketch, an expert can see at a glance that the building will stand.

But a sketch is not the building. How the plumbing runs, where the wiring goes and how wide each door is (the scripting language, the exact retarget period, the number 21 million) were decided during construction and written into the code. In the years since, the building has gained elevators and new wings (SegWit, Taproot, Lightning), yet the load-bearing walls have never been touched.

The analogy falls short too. An ordinary building has an owner who can remodel at will. The Bitcoin building has no owner: any change must persuade thousands of “residents”, each running a node, to agree, and the author of the sketch left the construction site long ago.

## @misconceptions
- **“The whitepaper sets the 21 million cap.”** — The paper only says new coins are issued up to a “predetermined number”. The 21 million figure and the halving schedule live in the code and are enforced by every node.
- **“The whitepaper invented blockchains, proof of work and digital signatures.”** — Those parts all existed already, and the paper's references cite earlier work on b-money, Hashcash, timestamping and Merkle trees. Its contribution was the combination, and the word “blockchain” doesn't even appear in it.
- **“The longest chain is the one with the most blocks.”** — The paper means the chain with the most proof-of-work effort invested. Nodes compare accumulated work; a chain with more blocks but lower difficulty does not win.
- **“Satoshi is a company or a known person.”** — Satoshi Nakamoto is a pseudonym, silent since 2011, and the real identity is still unknown. With no founder to pressure, bribe or sue, Bitcoin is harder to control.
- **“Today's Bitcoin is exactly what the whitepaper describes.”** — The core idea is unchanged, but the scripting language, the retarget period, the block-size limit, SegWit, Taproot and more are designs outside the paper or later upgrades.

## @takeaways
- The whitepaper (2008-10-31) aimed at peer-to-peer electronic cash with no financial institution involved; its contribution was combining existing parts, not inventing them.
- Its 12 sections map onto the four keys: the signature chain for ownership, the timestamp chain plus proof of work for order, node validation for rules, and new coins plus fees for incentives.
- The *Times* headline in the genesis block (2009-01-03) is both proof of date and a comment on bank bailouts; block 170 holds the first person-to-person transfer.
- Section 11: as long as honest hashpower is the majority, an attacker's chance of catching up falls exponentially with its lead, $q_z = (q/p)^z$.
- The 21 million cap, Script and the 2016-block retarget are not in the paper; they are in the code.

## @quiz
1. A payee wants to know “what are the odds an attacker reverses this payment that already has 6 confirmations?” Which section of the whitepaper should they read?
   - [ ] Section 2, Transactions
   - [ ] Section 7, Reclaiming Disk Space
   - [x] Section 11, Calculations
   - [ ] Section 12, Conclusion
   > Section 11 models the attacker chasing the honest chain as a gambler's-ruin problem and tabulates success probabilities for different hashpower shares and numbers of confirmations.
2. What is the most important technical job of the *Times* headline embedded in the genesis block?
   - [ ] Advertising the newspaper
   - [x] Proving the block couldn't have been mined before 3 January 2009
   - [ ] Giving the block hash more leading zeros
   - [ ] Setting bitcoin's total supply
   > The headline only existed from that day on, so it proves the block is no older than that. It is also a comment on bank bailouts, but that is a statement, not a technical function.
3. Alice pays Bob 100,000 sats from two coins (80,000 + 45,000 sats) and gets 23,955 sats of change. Which section of the whitepaper describes this structure?
   - [ ] Section 3, Timestamp Server
   - [x] Section 9, Combining and Splitting Value
   - [ ] Section 10, Privacy
   - [ ] Section 4, Proof-of-Work
   > Section 9 says a transaction can have multiple inputs and outputs, normally one payment and one change output. Section 10 adds a warning, though: multiple inputs reveal that the coins share an owner; see [[privacy]].
4. By the simple formula $q_z = (q/p)^z$, what is the chance that an attacker with 20% of the hashpower, 3 blocks behind, ever catches up?
   - [ ] 20%
   - [ ] 8%
   - [x] 1.6%
   - [ ] 0.0008%
   > $q/p = 0.2/0.8 = 0.25$ and $0.25^3 = 0.015625 \approx 1.6\%$. Each extra confirmation multiplies the odds by another 0.25.
5. Which of these does **not** appear in the whitepaper?
   - [ ] Proof of work deciding which chain represents the majority
   - [ ] Merkle trees to save storage
   - [x] A total supply cap of 21 million coins
   - [ ] Simplified payment verification that downloads only block headers
   > The paper only says new coins are issued up to a “predetermined number”. The specific 21 million and the halving schedule were set by Satoshi in the code.

## @further
- [The Bitcoin whitepaper](https://bitcoin.org/bitcoin.pdf) — nine pages; after this lesson you can read the original and match every section.
- [The whitepaper in Chinese](https://bitcoin.org/files/bitcoin-paper/bitcoin_zh_cn.pdf) — the Chinese translation hosted on bitcoin.org.
- [Satoshi's announcement email (2008-10-31)](https://www.metzdowd.com/pipermail/cryptography/2008-October/014810.html) — the original post on the cryptography mailing list.
- [mempool.space: the genesis block](https://mempool.space/block/000000000019d6689c085ae165831e934ff763ae46a2a6c172b3f1b60a8ce26f) — block 0 in a block explorer.
- [mempool.space: the transaction in block 170](https://mempool.space/tx/f4184fc596403b9d638783cf57adfe4c75c605f6356fbc91338530e9831e9e16) — Satoshi's 10 BTC to Hal Finney.
- [Bitcoin Wiki: Genesis block](https://en.bitcoin.it/wiki/Genesis_block) — the genesis block's fields, its headline, and why its 50 BTC can't be spent.

## @next
The whitepaper answered the first question with a chain of signatures: what makes a coin yours? But what exactly are the private keys, public keys and addresses behind those signatures, and why are your coins really yours? Stage 1 starts with [[keys-addresses]] and teaches you to actually use bitcoin.
