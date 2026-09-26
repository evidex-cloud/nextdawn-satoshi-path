---
id: coinbase
prereqs: supply, merkle-trees, block-header
demo: coinbase
---

# The Coinbase Transaction: How New Coins Are Born

## @hook
Every ordinary transaction spends coins that already exist. **The first transaction in every block spends nothing, and creates the miner's reward out of thin air**, within strict limits every node checks: new coins plus fees, never a satoshi more. This lesson decodes the real genesis coinbase byte by byte, builds one for today's block, and walks through the time a bug let someone create 184 billion bitcoin.

## @bridge
Every block in the simulations of [[block-timing]] paid its miner, yet nobody sent that payment. In [[supply]] we met the issuance schedule: 3.125 BTC per block today, halving every 210,000 blocks. In [[block-header]] we saw that miners roll an “extranonce” hidden in the block's first transaction, and in [[merkle-trees]] that this transaction is the leftmost leaf of the tree. Now we open that transaction. **How does a coin come into existence without a previous owner, and what stops a miner from paying itself more?** This lesson forges Key ④ — Incentives (the reward is why miners do the work) and Key ③ — Rules (every node enforces the limit).

## @intuition
### A transaction with nobody paying

Look at an ordinary transaction, like Alice's payment to Bob ([[utxo]]). Its inputs point to earlier outputs Alice owns, and Alice's signatures prove the right to spend them. What goes in must cover what comes out; the difference is the fee.

The **coinbase transaction** breaks that pattern on purpose. It is always the first transaction in a block, and exactly one per block. It has a single input that points to **nothing**: a fake previous transaction ID made of 32 zero bytes, with output index `0xffffffff`. No coin is spent and no signature is checked. In its place is a free-form field the miner can fill with almost anything.

Its outputs pay the miner. The amount is capped by a simple formula: the **block subsidy** (the new coins the schedule allows at this height) plus **all the fees** of the other transactions in the block.

<figure>
<svg viewBox="0 0 700 250" role="img" aria-label="An ordinary transaction versus a coinbase transaction">
<defs><marker id="coinbase-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="175" y="24" text-anchor="middle" class="fx-t-b">Ordinary transaction (Alice → Bob)</text>
<rect x="20" y="40" width="130" height="40" rx="6" class="fx-blue"/><text x="85" y="58" text-anchor="middle" class="fx-t-sm">input: Alice's coin</text><text x="85" y="73" text-anchor="middle" class="fx-t-sm">80,000 sat + signature</text>
<rect x="20" y="90" width="130" height="40" rx="6" class="fx-blue"/><text x="85" y="108" text-anchor="middle" class="fx-t-sm">input: Alice's coin</text><text x="85" y="123" text-anchor="middle" class="fx-t-sm">45,000 sat + signature</text>
<rect x="200" y="40" width="130" height="40" rx="6" class="fx-ok"/><text x="265" y="65" text-anchor="middle" class="fx-t-sm">Bob 100,000 sat</text>
<rect x="200" y="90" width="130" height="40" rx="6" class="fx-ok"/><text x="265" y="115" text-anchor="middle" class="fx-t-sm">change 23,955 sat</text>
<line x1="150" y1="85" x2="197" y2="85" class="fx-line" marker-end="url(#coinbase-en-ah1)"/>
<text x="175" y="160" text-anchor="middle" class="fx-t-hl">fee = 125,000 − 123,955 = 1,045 sat</text>
<text x="175" y="178" text-anchor="middle" class="fx-t-sm">left on the table for the miner</text>
<text x="525" y="24" text-anchor="middle" class="fx-t-b">Coinbase transaction (first in the block)</text>
<rect x="370" y="40" width="140" height="90" rx="6" class="fx-box2"/><text x="440" y="62" text-anchor="middle" class="fx-t-sm">input: nothing</text><text x="440" y="80" text-anchor="middle" class="fx-mono">000…000 : ffffffff</text><text x="440" y="100" text-anchor="middle" class="fx-t-sm">free field: height,</text><text x="440" y="116" text-anchor="middle" class="fx-t-sm">extranonce, pool tag</text>
<rect x="555" y="40" width="130" height="90" rx="6" class="fx-hl"/><text x="620" y="70" text-anchor="middle" class="fx-t-sm">to the miner:</text><text x="620" y="88" text-anchor="middle" class="fx-t-b">≤ subsidy</text><text x="620" y="106" text-anchor="middle" class="fx-t-b">+ all fees</text>
<line x1="510" y1="85" x2="552" y2="85" class="fx-line" marker-end="url(#coinbase-en-ah1)"/>
<path d="M300,168 C420,215 560,210 615,133" class="fx-line-hl fx-dash" marker-end="url(#coinbase-en-ah1)"/>
<text x="470" y="235" text-anchor="middle" class="fx-t-sm">every fee in the block is collected here</text>
</svg>
<figcaption>Figure 1 · The only difference that matters. An ordinary transaction must prove ownership of what it spends, and its leftover becomes a fee. The coinbase spends nothing; it may create exactly the subsidy plus the block's fees, and no more.</figcaption>
</figure>

> [!ALICE] Where Alice's fee goes
> Alice's transaction pays a fee of 1,045 sats, but no output says “to the miner”. The fee is simply the gap between what goes in (125,000) and what comes out (123,955). Whichever miner includes that transaction adds those 1,045 sats to the total it may claim in its own coinbase. If Carol's pool mines the block, Carol's coinbase can pay itself 3.125 BTC of new coins plus Alice's 1,045 sats plus every other fee in the block.

So the coinbase is where **both** halves of a miner's income appear: fresh coins (the subsidy) and everyone's fees. It is also the only place new bitcoin are ever created. Every one of the roughly 20.09 million BTC in existence (as of Sept 2026) was first an output of some coinbase transaction.

### The very first one

The genesis block's coinbase is 204 bytes long. You can decode it yourself below; the free-form field contains a famous message.

::demo[coinbase]

The free field of that first coinbase holds a newspaper headline: “The Times 03/Jan/2009 Chancellor on brink of second bailout for banks”.

> [!THINK] Why would anyone put a newspaper headline into the first block?
> Think about what a date-stamped headline proves that a timestamp field does not.
> ---
> Anyone can type any date into a timestamp field. A headline from that morning's newspaper could not have been known before that day, so it **proves the block was not mined before 3 January 2009**: no one secretly pre-mined a long chain. Many readers also see it as a comment on the bank bailouts of the 2008 crisis, the backdrop against which Bitcoin was launched.

## @mechanics
### ① The coinbase, byte by byte

The genesis coinbase uses exactly the same serialization as any legacy transaction ([[raw-transaction]]); only the input's contents are special.

| Bytes | Field | Genesis value | Meaning |
|---|---|---|---|
| 0–3 | version | `01000000` | version 1 |
| 4 | input count | `01` | always exactly one input |
| 5–36 | previous txid | 32 × `00` | points at no transaction |
| 37–40 | previous output index | `ffffffff` | the maximum value: “no output” |
| 41 | scriptSig length | `4d` = 77 | length of the free field |
| 42–118 | scriptSig (coinbase field) | `04ffff001d 0104 45 5468…` | three pushes, decoded below |
| 119–122 | sequence | `ffffffff` | final |
| 123 | output count | `01` | one output |
| 124–131 | value | `00f2052a01000000` | 5,000,000,000 sat = 50 BTC |
| 132 | script length | `43` = 67 | |
| 133–199 | scriptPubKey | `41 04678a…5f ac` | pay-to-pubkey: `<65-byte key> OP_CHECKSIG` |
| 200–203 | locktime | `00000000` | none |

The 77-byte coinbase field consists of three data pushes:

1. `04 ffff001d`: push 4 bytes. Read little-endian they are `0x1d00ffff`, the block's bits value. Early software put it there out of habit; it carries no meaning.
2. `01 04`: push one byte, `0x04`. This was an extranonce-like counter in the original software.
3. `45 5468…6b73`: push 69 bytes (`0x45`), which decode as ASCII to the Times headline.

The output locks 50 BTC directly to a public key (P2PK, the oldest script form; see [[script]]). The hash of that key gives the familiar address `1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa`.

**Consensus rules specific to the coinbase:**

- It must be the first transaction in the block, and no other transaction may look like one.
- Its input must have the null previous outpoint (32 zero bytes, index `0xffffffff`).
- Its scriptSig must be between **2 and 100 bytes** long.
- Its total output value must stay within the limit in ②.
- Its outputs cannot be spent for 100 blocks (⑤).
- Since BIP34 (2013), its scriptSig must begin with the block height (③).

### ② The value rule: subsidy plus fees, never more

Every node computes the maximum the coinbase may pay and rejects the whole block if it pays more:

$$
\begin{gathered}
\sum_{j} \text{out}_j^{\text{coinbase}} \;\le\; \text{subsidy}(h) + \sum_{i=1}^{n} \Big( \sum \text{in}_i - \sum \text{out}_i \Big),
\\
\text{subsidy}(h) = \left\lfloor \frac{50 \times 10^8}{2^{\lfloor h/210{,}000 \rfloor}} \right\rfloor \text{ sat}
\end{gathered}
$$

- $\text{out}_j^{\text{coinbase}}$: the value of the coinbase's $j$-th output;
- $h$: the block's height;
- $\text{subsidy}(h)$: 50 BTC halved once per 210,000 blocks, rounded down to whole satoshis ([[supply]]);
- the inner sum over $i$: the fee of each of the other $n$ transactions in the block, which is inputs minus outputs.

> [!EXAMPLE] Block 968,645 (late Sept 2026)
> $\lfloor 968{,}645 / 210{,}000 \rfloor = 4$ halvings, so the subsidy is $5{,}000{,}000{,}000 / 2^4 = 312{,}500{,}000$ sat = 3.125 BTC. Fees averaged about 0.022 BTC per block in Sept 2026, so take $\sum \text{fees} = 2{,}200{,}000$ sat. The coinbase may pay at most
> $$312{,}500{,}000 + 2{,}200{,}000 = 314{,}700{,}000\ \text{sat} = 3.147\ \text{BTC}$$
> Fees are only $2{,}200{,}000 / 314{,}700{,}000 \approx 0.7\%$ of that, matching the under-1% fee share measured over the same period.

Two edge cases:

- **Paying more is fatal.** A coinbase claiming even 1 sat too much makes the entire block invalid (Bitcoin Core's error is `bad-cb-amount`). The miner's work is wasted, because every node on the network does this arithmetic independently. This is Key ③ at its purest: miners propose, nodes check.
- **Paying less is allowed, and the difference is gone forever.** If a miner claims less than the maximum, whether by bug or on purpose, the unclaimed satoshis are never created. This has happened on mainnet more than once. It is one reason the true final supply is slightly below the 20,999,999.9769 BTC the schedule allows.

> [!HISTORY] 15 August 2010: 184 billion bitcoin
> In block 74,638 someone published a transaction with two outputs of 92,233,720,368.54277039 BTC each. The software added output values in a signed 64-bit integer, and the sum overflowed: it wrapped around to a small **negative** number, which looked smaller than the inputs, so the check “outputs ≤ inputs” passed. Over 184 billion bitcoin had been created. A fixed client, adding range checks on every amount, was released within about five hours; miners switched to it, and the corrected chain overtook the bad one at block 74,691 the next day. The bad transaction was not in a coinbase, but it broke the very promise the coinbase rule protects: **no money from nothing**. Try the arithmetic yourself below.

::demo[coinbase-overflow]

Today every amount must satisfy $0 \le v \le 21{,}000{,}000 \times 10^8$ sat (Core's `MoneyRange`), both for each output and for every running total, so no sum can ever reach the overflow point of $2^{63}$ sat.

### ③ What goes in the coinbase field

The coinbase field is the one piece of a block where the miner can write almost anything. Three things usually go there, and one of them is mandatory.

**The block height (BIP34).** Since BIP34 activated in 2013 (height 227,931), the field must begin with a push of the block's height, encoded as a minimal little-endian script number:

$$
\text{scriptSig} = \underbrace{\texttt{03}\ \ \text{LE}_3(h)}_{\text{height push}} \ \big\|\ \underbrace{\cdots}_{\text{extranonce, tag}}
$$

- $\texttt{03}$: “push the next 3 bytes”;
- $\text{LE}_3(h)$: the height as 3 little-endian bytes;
- $\|$: concatenation; everything after the height is free.

**Encoding height 968,645.** $968{,}645 = \text{0x0EC7C5}$. Little-endian, that is `c5 c7 0e`, so every block at this height starts its coinbase field with `03 c5 c7 0e`. The height stays a 3-byte push until block 8,388,608, when the top bit would clash with the sign bit: roughly 140 years from now.

Why was BIP34 needed? Before it, two coinbases could be byte-for-byte identical (same payout, same field), and therefore have the **same txid**. That actually happened: the coinbases of blocks 91,842 and 91,880 duplicated those of blocks 91,812 and 91,722, and the newer ones overwrote the older unspent outputs in the database, so 2 × 50 BTC effectively vanished. BIP30 (2012) banned transactions that duplicate an unspent txid, and BIP34 made coinbases unique by including the height. A few old coinbases happen to begin with bytes that look like large future heights, so a duplicate becomes theoretically possible again around block 1,983,702, roughly two decades away. The proposed BIP54 “consensus cleanup” would close that gap by requiring the coinbase's locktime to equal the height minus one. As of Sept 2026, BIP54 is not activated.

**The extranonce.** As [[block-header]] showed, a modern ASIC exhausts the header's 32-bit nonce in microseconds. Changing a few extranonce bytes here changes the coinbase txid, which changes the Merkle root, which yields a fresh header. In pooled mining, the pool assigns part of the extranonce to each connection and the miner rolls the rest ([[mining-pools]]).

**Tags and messages.** Pools usually write a short tag such as `/SomePool/` so explorers can attribute blocks. Some write messages. The genesis headline is the most famous example.

### ④ The witness commitment

SegWit moved signatures out of the part of a transaction that the txid covers ([[segwit]]). But the header's Merkle root is built from txids, so it no longer commits to the signatures. SegWit's soft-fork trick was to put a **second Merkle root**, over wtxids, inside the coinbase, which the header already commits to:

$$
\begin{gathered}
\text{commitment} = \HASH\big(\text{witness root} \,\|\, \text{reserved value}\big), \\
\text{scriptPubKey} = \texttt{6a24aa21a9ed} \,\|\, \text{commitment}
\end{gathered}
$$

- witness root: the Merkle root of all wtxids in the block, with the coinbase's own wtxid defined as 32 zero bytes (it cannot include itself);
- reserved value: a 32-byte value placed in the coinbase input's witness (all zeros today, reserved for future upgrades);
- `6a` = `OP_RETURN` (the output is unspendable), `24` = push 36 bytes, `aa21a9ed` = a fixed 4-byte marker, followed by the 32-byte commitment.

<figure>
<svg viewBox="0 0 700 240" role="img" aria-label="Two Merkle trees: txids committed in the header, wtxids committed in the coinbase">
<defs><marker id="coinbase-en-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="250" y="12" width="200" height="36" rx="8" class="fx-hl"/><text x="350" y="35" text-anchor="middle" class="fx-t-b">Block header: Merkle root</text>
<line x1="350" y1="48" x2="350" y2="70" class="fx-line"/>
<circle cx="350" cy="78" r="8" class="fx-fill-orange"/>
<line x1="350" y1="86" x2="230" y2="118" class="fx-line"/><line x1="350" y1="86" x2="470" y2="118" class="fx-line"/>
<rect x="150" y="120" width="160" height="40" rx="6" class="fx-box"/><text x="230" y="137" text-anchor="middle" class="fx-t-sm">coinbase txid</text><text x="230" y="152" text-anchor="middle" class="fx-t-sm">(covers its outputs)</text>
<rect x="390" y="120" width="160" height="40" rx="6" class="fx-box"/><text x="470" y="137" text-anchor="middle" class="fx-t-sm">Alice's txid</text><text x="470" y="152" text-anchor="middle" class="fx-t-sm">(no signatures inside)</text>
<rect x="20" y="186" width="250" height="44" rx="6" class="fx-ok"/><text x="145" y="204" text-anchor="middle" class="fx-t-sm">coinbase output: OP_RETURN aa21a9ed</text><text x="145" y="221" text-anchor="middle" class="fx-t-sm">+ commitment to the witness root</text>
<line x1="200" y1="160" x2="170" y2="184" class="fx-line-ok" marker-end="url(#coinbase-en-ah2)"/>
<rect x="400" y="186" width="280" height="44" rx="6" class="fx-blue"/><text x="540" y="204" text-anchor="middle" class="fx-t-sm">witness tree over wtxids:</text><text x="540" y="221" text-anchor="middle" class="fx-t-sm">0000…0000 (coinbase) and Alice's wtxid</text>
<line x1="400" y1="208" x2="273" y2="208" class="fx-line-blue fx-dash" marker-end="url(#coinbase-en-ah2)"/>
</svg>
<figcaption>Figure 2 · SegWit's nested commitment. The header commits to txids; one of those txids is the coinbase's, whose output commits to the root of a second tree over wtxids. Change any signature and that second root changes, then the coinbase txid, then the header.</figcaption>
</figure>

> [!EXAMPLE] A block with just the coinbase and Alice's transaction
> The witness tree has two leaves: `0000…0000` for the coinbase and Alice's wtxid `a5464cd0…6ab366`. Its root is `599bc885…150ff6`. Hashing that root together with 32 zero bytes gives the commitment `8c272be1c9a07e17…e86ea2e2`, so the coinbase output script is `6a24aa21a9ed8c272be1…e86ea2e2`. The demo's “Build one” tab computes exactly these bytes.

Old nodes see only an `OP_RETURN` output they don't care about, which is why SegWit could be a soft fork. The commitment is required only when at least one transaction in the block carries witness data. If several outputs match the pattern, the one with the highest index counts.

### ⑤ Maturity: why the reward waits 100 blocks

A coinbase output can't be spent right away. It must **mature**: a transaction spending a coinbase created at height $h$ may appear only in a block at height $h + 100$ or later.

The reason is reorgs ([[fifty-one]]). If a block is replaced by a competing one, its ordinary transactions usually just go back to the mempool and get mined again elsewhere, since their inputs still exist. A coinbase can't be re-mined: its coins exist **only** in that block. Had anyone spent them already, every transaction downstream would suddenly be spending coins that never existed. A 100-block wait makes that practically impossible, since natural reorgs are one or two blocks deep.

> [!EXAMPLE] When can Carol spend?
> Carol's pool mines block 968,645. The earliest block that may contain a transaction spending its coinbase is $968{,}645 + 100 = 968{,}745$, about 16.7 hours later at 10 minutes per block. That is why `generatetoaddress 101` is the first command in so many regtest tutorials ([[rpc]]): after 101 blocks, the very first coinbase is spendable in the next block.

### ⑥ State of play: the paycheck of proof of work

- **The genesis coinbase is unspendable.** The genesis block was hard-coded into the software and never added to the database of spendable outputs, so its 50 BTC can never move. Coins that people later sent to the same address as tributes are ordinary outputs and are, in principle, spendable by that key.
- **Fees are small, for now.** As of Sept 2026, fees were about 0.7% of miner revenue (about 22 BTC out of 3,172 BTC over 1,008 blocks). They spike during busy periods: on the halving day in April 2024, when Runes launched, fees were about 75% of miner revenue for that day. As the subsidy keeps halving, the fee side of the coinbase must eventually carry more of the load ([[security-budget]]).
- **One coinbase, many payees.** Nothing limits a coinbase to one output. Some pools pay their miners directly in coinbase outputs instead of through a separate payout transaction, which avoids the pool ever holding the funds ([[mining-pools]]).
- **The name stuck.** The US exchange Coinbase took its name from this transaction.

## @analogy
The coinbase transaction is **the mint's receipt stapled to the front of each page of the ledger**.

Every other line on the page moves money from one person to another, and each line needs a signature from the person paying. The receipt on top is different: it records money that nobody paid, because it is newly minted, plus the tips everyone on the page left for the clerk who wrote it up. The clerk fills out the receipt themselves, but everyone who reads the ledger recalculates it: “This page is number 968,645, so the mint allows 3.125 coins; the tips on this page add up to 0.022; you claimed 3.147. Correct.” Write 3.148 and the whole page is torn out, not just the receipt.

The receipt also has a free-text box. The clerk must write the page number there, can scribble a counter they keep changing while they search for a lucky seal ([[block-header]]), and may sign it with their shop's name. On the very first page, someone wrote that morning's newspaper headline.

Where the analogy breaks: a receipt normally shows money that already existed changing hands. Here the minting and the payment are the same act, and there is no mint office at all, only a formula every reader applies. And the clerk can't cash the receipt right away: it only becomes spendable 100 pages later, in case this page is replaced by a rival page.

## @misconceptions
- **“Miners receive the reward in a separate payment from the network.”** — There is no sender. The miner writes the payment to itself as the block's first transaction, and every node checks that the amount is within the limit.
- **“A miner can pay itself as much as it likes, since it writes the coinbase.”** — Claiming even one satoshi over subsidy plus fees makes the entire block invalid, and the whole network rejects it.
- **“Fees are paid to the miner through an output in each transaction.”** — A fee is the unassigned difference between a transaction's inputs and outputs. The miner collects all of them in the coinbase.
- **“A new block reward can be spent in the next block.”** — Coinbase outputs must wait 100 blocks, about 17 hours, because a reorg could erase the block that created them.
- **“Satoshi's 50 BTC from the genesis block could move someday.”** — The genesis coinbase output was never added to the spendable-output database. It is unspendable by the software's rules, no matter who holds the key.

## @takeaways
- The coinbase is the first and only input-less transaction in each block: its input points at a null outpoint, and its 2–100-byte field is free apart from the mandatory height.
- It may pay out at most **subsidy(h) + all fees in the block**; paying more invalidates the block, and paying less destroys the difference forever.
- Since BIP34 the field begins with the block height, which keeps coinbase txids unique; the rest holds the extranonce and tags.
- For SegWit blocks, a coinbase output `OP_RETURN aa21a9ed…` commits to the Merkle root of all wtxids, so the header covers signatures too.
- Coinbase outputs mature after 100 blocks, so a reorg can never un-create coins that have already been spent.

## @quiz
1. A miner builds block 968,645 with 2,200,000 sats of fees and writes a coinbase paying 314,700,001 sats. What happens?
   - [ ] The block is accepted and the extra satoshi is burned
   - [ ] The block is accepted, since 1 sat is below the dust limit
   - [x] Every node rejects the whole block, because the coinbase exceeds subsidy plus fees
   - [ ] Nodes accept the block but remove the coinbase
   > The limit is $312{,}500{,}000 + 2{,}200{,}000 = 314{,}700{,}000$ sats. Exceeding it by any amount makes the block invalid (`bad-cb-amount`), so the miner's proof of work is wasted.
2. A miner accidentally pays itself 1 BTC less than allowed. What happens to that 1 BTC?
   - [ ] It is added to the next block's reward
   - [ ] It goes back to the users who paid fees
   - [x] It is never created; total supply ends up permanently slightly lower
   - [ ] The block is invalid
   > Under-claiming is valid. The unclaimed amount simply never comes into existence, which is one reason the final supply will be slightly below the schedule's maximum.
3. Why must a coinbase output wait 100 blocks before it can be spent?
   - [ ] To give the miner time to verify the block
   - [x] Because if its block is replaced in a reorg, those coins cease to exist and could not be re-mined elsewhere
   - [ ] Because difficulty is recalculated in the meantime
   - [ ] To stop miners from selling too quickly and crashing the price
   > Ordinary transactions from a reorged block can be re-included elsewhere, since their inputs still exist. A coinbase's coins exist only in that block. The maturity rule keeps any spend of them far away from reorg depth.
4. What problem did BIP34's rule, “the coinbase field must start with the block height”, solve?
   - [ ] It stopped miners from choosing their own difficulty
   - [ ] It made the extranonce unnecessary
   - [x] It made each coinbase unique, preventing duplicate txids like the ones in blocks 91,842 and 91,880
   - [ ] It let nodes find blocks by height without an index
   > Without the height, two coinbases paying the same address with the same field could be identical, so they would share a txid. That happened twice in 2010, and the older outputs were overwritten. Adding the height makes every coinbase different.
5. In a SegWit block, where is the commitment to transaction signatures?
   - [ ] In a new field of the block header
   - [x] In a coinbase output `OP_RETURN aa21a9ed…`, which commits to a Merkle root of wtxids and is itself covered by the header via the coinbase txid
   - [ ] In each transaction's locktime
   - [ ] Nowhere: signatures are not committed to
   > The header's Merkle root covers txids, which exclude witnesses. SegWit adds a second tree over wtxids and stores its root in the coinbase. Since the coinbase txid is a leaf of the header's tree, the header commits to the signatures indirectly.

## @further
- [learnmeabitcoin: Coinbase transaction](https://learnmeabitcoin.com/technical/mining/coinbase-transaction/) — the structure, with real examples and the maturity rule.
- [BIP34: Block v2, height in coinbase](https://github.com/bitcoin/bips/blob/master/bip-0034.mediawiki) — the rule that made coinbases unique.
- [BIP141: Segregated Witness (consensus layer)](https://github.com/bitcoin/bips/blob/master/bip-0141.mediawiki) — the exact witness-commitment format.
- [Bitcoin Wiki: Value overflow incident](https://en.bitcoin.it/wiki/Value_overflow_incident) — the 2010 bug and the emergency fix, hour by hour.
- [BIP30: Duplicate transactions](https://github.com/bitcoin/bips/blob/master/bip-0030.mediawiki) — the rule introduced after the duplicate coinbases of 2010.
- [Bitcoin Optech: Consensus cleanup soft fork](https://bitcoinops.org/en/topics/consensus-cleanup-soft-fork/) — BIP54, including the proposed fix for future duplicate coinbases.

## @next
A single miner with today's hardware would wait decades for its own coinbase: the Poisson lottery from [[block-timing]] is brutal at small scale. So miners band together, share the work, and split the coinbase. The next lesson, [[mining-pools]], shows how pools prove who did how much work, and what pooling does to decentralization.
