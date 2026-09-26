---
id: tx-journey
prereqs: send-receive, ledger
demo: tx-journey
---

# A Transaction's Journey: From “Send” to Six Confirmations

## @hook
Alice taps “Send” to pay Bob 100,000 sats for a used camera. Within seconds, nodes all over the world know about the transaction; about 10 minutes later, on average, it is written into a block; after roughly an hour, six blocks sit on top of it. Along the way it passes seven stations, and at every station someone checks it and something can go wrong. This lesson walks the whole route — and uses it as the map of Stages 4 through 6.

## @bridge
In [[send-receive]] we watched this payment from Alice's wallet screen; in [[ledger]] we saw where it finally lands: a chain of blocks tied together by hashes. What happens in between? This lesson opens up the machinery. All four keys appear together here for the first time: a signature proves **ownership** (①), blocks provide **order** (②), every node checks the **rules** (③), and the fee supplies the **incentive** (④).

## @intuition
### Seven stations

Start with the big picture. Alice's transaction, whose txid begins `b8f86e…` and ends `…a99b`, lives through seven stations:

<figure>
<svg viewBox="0 0 700 300" role="img" aria-label="Swimlane diagram of a transaction's journey">
<defs><marker id="txj-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="20" width="680" height="60" rx="8" class="fx-box2"/><text x="20" y="40" class="fx-t-sm">Alice's wallet</text>
<rect x="10" y="88" width="680" height="60" rx="8" class="fx-box2"/><text x="20" y="108" class="fx-t-sm">Nodes</text>
<rect x="10" y="156" width="680" height="60" rx="8" class="fx-box2"/><text x="20" y="176" class="fx-t-sm">Miners</text>
<rect x="10" y="224" width="680" height="60" rx="8" class="fx-box2"/><text x="20" y="244" class="fx-t-sm">Bob's wallet</text>
<rect x="100" y="36" width="80" height="34" rx="8" class="fx-hl"/><text x="140" y="58" text-anchor="middle" class="fx-t-b">① Build</text>
<rect x="200" y="36" width="80" height="34" rx="8" class="fx-hl"/><text x="240" y="58" text-anchor="middle" class="fx-t-b">② Sign</text>
<rect x="250" y="104" width="80" height="34" rx="8" class="fx-blue"/><text x="290" y="126" text-anchor="middle" class="fx-t-b">③ Relay</text>
<rect x="350" y="104" width="96" height="34" rx="8" class="fx-blue"/><text x="398" y="126" text-anchor="middle" class="fx-t-b">④ Validate</text>
<rect x="420" y="172" width="80" height="34" rx="8" class="fx-purple"/><text x="460" y="194" text-anchor="middle" class="fx-t-b">⑤ Select</text>
<rect x="520" y="172" width="80" height="34" rx="8" class="fx-purple"/><text x="560" y="194" text-anchor="middle" class="fx-t-b">⑥ Block</text>
<rect x="590" y="240" width="92" height="34" rx="8" class="fx-ok"/><text x="636" y="262" text-anchor="middle" class="fx-t-b">⑦ Confirm</text>
<line x1="180" y1="53" x2="198" y2="53" class="fx-line" marker-end="url(#txj-en-ah1)"/>
<path d="M280,53 C300,53 290,80 290,102" class="fx-line" marker-end="url(#txj-en-ah1)"/>
<line x1="330" y1="121" x2="348" y2="121" class="fx-line" marker-end="url(#txj-en-ah1)"/>
<path d="M446,121 C470,121 460,150 460,170" class="fx-line" marker-end="url(#txj-en-ah1)"/>
<line x1="500" y1="189" x2="518" y2="189" class="fx-line" marker-end="url(#txj-en-ah1)"/>
<path d="M600,189 C630,189 636,215 636,238" class="fx-line" marker-end="url(#txj-en-ah1)"/>
<path d="M560,172 C560,140 520,121 470,121" class="fx-line fx-dash" marker-end="url(#txj-en-ah1)"/>
<text x="140" y="98" text-anchor="middle" class="fx-t-sm">offline, ~1 second</text>
<text x="330" y="166" text-anchor="middle" class="fx-t-sm">network-wide in seconds</text>
<text x="520" y="232" text-anchor="middle" class="fx-t-sm">~10 minutes on average</text>
<text x="600" y="100" text-anchor="middle" class="fx-t-sm">new block re-checked by every node</text>
</svg>
<figcaption>Figure 1 · Swimlanes: who does what at each station. The first two stations happen only on Alice's device, with no network needed. Stations ③ and ④ finish among thousands of nodes in seconds. Stations ⑤ and ⑥ wait for the miners' lottery to pay out. At station ⑦ Bob watches the confirmation count tick upward.</figcaption>
</figure>

| Station | What happens | Roughly how long | Question it raises | Answered in |
|---|---|---|---|---|
| ① Build | The wallet picks two coins, 80,000 and 45,000 sats, and writes an output to Bob and a change output to Alice | instant | What exactly is a coin? How is the fee set? | [[utxo]], [[fees]] |
| ② Sign | Each input gets a digital signature | instant | What exactly does a signature sign? | [[signatures]], [[sighash]] |
| ③ Relay | Nodes pass it along, peer to peer | seconds | With no server, how does a message spread? | [[p2p]] |
| ④ Validate | Every node checks it and, if valid, adds it to its own mempool | seconds | Who decides whether a transaction is relayed? | [[mempool]], [[policy-vs-consensus]] |
| ⑤ Select | Miners choose transactions by fee rate | depends on the queue | Why do higher bids go first? | [[mempool]] |
| ⑥ Block | A miner finds a valid block; the network checks it and attaches it | ~10 minutes on average | What does a block look like? | [[mining]], [[block-header]] |
| ⑦ Confirm | Each block on top makes a rewrite harder | ~1 hour for six | How many are enough? | [[consensus]], [[fifty-one]] |

This table is the table of contents for the next few stages: Stage 4 explains the first two stations (the transaction itself), Stage 6 the middle three (network and nodes), and Stage 5 the last two (mining and proof of work). Whenever you study a later lesson, come back here and ask which station it belongs to.

> [!ALICE] Every number in this transaction
> Inputs: 80,000 sats (withdrawn from an exchange) + 45,000 sats (repaid by Alice's brother) = 125,000 sats.
> Outputs: 100,000 sats to Bob and 23,955 sats of change back to Alice, 123,955 sats in total.
> The 1,045-sat difference is the fee; the transaction is 209 vB, so the fee rate is 5 sat/vB. At the course's illustrative price of 1 BTC = USD 100,000, the camera costs USD 100 and the fee is about USD 1.05.

### Why “sent” is not “received”

The moment Alice taps Send, Alice's wallet says “sent”. But at this point the transaction has only been handed to the network. It sits in nodes' mempools and is not yet in any block. What Bob holds is a **promise**, not a payment written into the ledger.

> [!THINK] Bob is selling the camera face to face. Alice's transaction has just appeared in Bob's wallet with “0 confirmations”. Should Bob hand over the camera now?
> Think: what could still overturn a 0-confirmation transaction?
> ---
> For USD 100 Bob can decide based on how much Bob trusts Alice, but should understand the risk: a 0-confirmation transaction is not in a block yet. If Alice (or someone who stole Alice's keys) immediately broadcasts a conflicting transaction that spends the same coin with a higher fee, Bitcoin Core as of Sept 2026 by default replaces the original with the higher bid (full RBF). The safe choice is to wait for 1 confirmation — about 10 minutes, though it can take longer. The larger the amount, the more confirmations are worth waiting for.

### Fast and slow on one timeline

<figure>
<svg viewBox="0 0 700 170" role="img" aria-label="Log-scale timeline of the journey">
<line x1="60" y1="100" x2="670" y2="100" class="fx-axis"/>
<line x1="60" y1="95" x2="60" y2="105" class="fx-axis"/><text x="60" y="122" text-anchor="middle" class="fx-t-sm">1 s</text>
<line x1="210" y1="95" x2="210" y2="105" class="fx-axis"/><text x="210" y="122" text-anchor="middle" class="fx-t-sm">10 s</text>
<line x1="330" y1="95" x2="330" y2="105" class="fx-axis"/><text x="330" y="122" text-anchor="middle" class="fx-t-sm">1 min</text>
<line x1="477" y1="95" x2="477" y2="105" class="fx-axis"/><text x="477" y="122" text-anchor="middle" class="fx-t-sm">10 min</text>
<line x1="593" y1="95" x2="593" y2="105" class="fx-axis"/><text x="593" y="122" text-anchor="middle" class="fx-t-sm">1 hour</text>
<rect x="333" y="84" width="200" height="12" rx="4" class="fx-hl"/>
<text x="433" y="76" text-anchor="middle" class="fx-t-hl">first confirmation: 80% within 1–23 min</text>
<circle cx="60" cy="100" r="6" class="fx-fill-orange"/><text x="60" y="60" text-anchor="middle" class="fx-t-sm">①② signed</text>
<circle cx="165" cy="100" r="6" class="fx-fill-blue"/><text x="165" y="60" text-anchor="middle" class="fx-t-sm">③④ everywhere</text>
<circle cx="477" cy="100" r="6" class="fx-fill-green"/><text x="477" y="150" text-anchor="middle" class="fx-t-sm">⑥ average block</text>
<circle cx="593" cy="100" r="6" class="fx-fill-green"/><text x="593" y="150" text-anchor="middle" class="fx-t-sm">⑦ average six</text>
</svg>
<figcaption>Figure 2 · A logarithmic timeline. The first four stations take seconds; the bottleneck is the block. The first confirmation takes 10 minutes on average, but 80% of the time it lands between about 1 and 23 minutes (the 10th and 90th percentiles of the exponential distribution), and occasionally it takes longer.</figcaption>
</figure>

## @mechanics
### ① Stations 1–2: done offline on Alice's device

**Build.** Bitcoin has no account balances, only individual coins of different sizes, called UTXOs ([[utxo]]). To pay 100,000 sats, Alice's wallet has to gather coins that add up to enough and spend each of them **whole**, sending the excess back to Alice as change. The fee is not written in any field of the transaction; it is a difference:

$$
\text{fee} = \sum \text{inputs} - \sum \text{outputs}
$$

- $\sum \text{inputs}$: the total value of the coins being spent;
- $\sum \text{outputs}$: the total value of the new coins being created;
- the difference goes to whichever miner mines the block.

> [!EXAMPLE] Alice's fee and fee rate
> $$\text{fee} = (80{,}000 + 45{,}000) - (100{,}000 + 23{,}955) = 1{,}045\ \text{sat}$$
> The transaction's virtual size is 209 vB, so the fee rate is $1{,}045 / 209 = 5$ sat/vB. Miners look at the rate, not the total: block space is priced per vB ([[fees]]).

**Sign.** Each of Alice's two coins is locked to an address. To spend them, Alice must present, for every input, a signature made with the matching private key ([[signatures]]). What gets signed is a digest of the whole transaction (the sighash, [[sighash]]): amounts, recipient, change — change any byte and the signature no longer fits. The signed transaction is 371 bytes, and its txid is the SHA256d of the non-witness part:

$$
\text{txid} = \text{reverse}\big(\HASH(\text{non-witness bytes})\big)
$$

- $\HASH$: SHA-256 applied twice;
- non-witness bytes: the transaction without its signature data, the witness ([[raw-transaction]]);
- reverse: the byte order is flipped for display, an old Bitcoin habit.

Alice's result is `b8f86e95…45dfea99b`. Both stations can run entirely offline — for example, signing on a hardware wallet — and the private keys never leave the device.

### ② Station 3: relay, one tells ten, ten tell a hundred

The signed transaction first goes to the node Alice's wallet talks to (ideally Alice's own). Each node that receives it checks it and, if it passes, forwards it to its neighbors, who forward it to theirs. This is called **gossip**. By default, Bitcoin Core opens 8 outbound full-relay connections and 2 block-relay-only connections, and also accepts inbound ones.

How many “hops” does a message need to cover the network? Roughly:

$$
\text{hops} \approx \log_d N
$$

- $N$: the number of nodes in the network;
- $d$: how many neighbors each node forwards the message to, on average.

> [!EXAMPLE] How many hops to reach 25,000 nodes?
> Take $N \approx 25{,}000$ (reachable nodes, Sept 2026) and $d = 8$:
> $$\log_8 25{,}000 = \frac{\ln 25{,}000}{\ln 8} \approx \frac{10.1}{2.08} \approx 4.9$$
> About five hops suffice. When relaying transactions, nodes also add a small random delay on purpose, making it harder for an observer to guess which IP address sent a transaction first — so the whole trip usually takes a few seconds. Message formats, encrypted transport (BIP324), and defenses against “eclipse attacks” are covered in [[p2p]].

### ③ Station 4: every node is a checkpoint

There is no central reviewer in the network. Every node checks each transaction itself, and the checks come in two kinds.

**Consensus rules** — break one and the transaction is invalid forever, and no block may include it:

- every input refers to a coin that exists in the UTXO set and hasn't been spent yet — this is what stops double-spends;
- every signature is valid and the public key matches the coin's lock;
- total inputs ≥ total outputs: no money from nowhere;
- timelocks and other conditions are met.

**Node policy** — each node's own rules about what it relays or keeps in its mempool; they don't affect validity:

- the fee rate must be at least the minimum relay fee rate, 0.1 sat/vB by default since Bitcoin Core 29.1;
- the transaction must have a “standard” form and not exceed size limits;
- when the mempool is full (300 MB by default), the bar rises and the lowest bids are pushed out.

The difference between the two, and the debates about policy, are the subject of [[policy-vs-consensus]]. A transaction that passes enters this node's own **mempool**. There is no single global mempool; each node's copy differs slightly.

If two conflicting spends of the same coin show up, a node keeps only one. As of Sept 2026 Bitcoin Core's default is **full RBF**: a new transaction that pays more and satisfies the replacement rules can replace the old one. It became the default in 28.0, and 29.0 removed the option to turn it off. So for a recipient, **0 confirmations means “not received yet”**.

### ④ Stations 5–6: miners select, the lottery pays out

Miners (or pools) run nodes and keep mempools too. When building the next block, a miner wants to fit the most fees into 4,000,000 weight units (about 1,000,000 vB), and the simple, effective way is to **fill it in order of fee rate, highest first**. Alice's transaction takes only 833 WU, about 0.02% of a block. Whether it makes the next block depends on whether higher-paying transactions ahead of it fill the block first. Queueing rules and block-building algorithms are in [[mempool]].

A block template still has to “win” before it becomes a real block: the miner keeps changing the nonce and hashing until the header's hash is below the target ([[mining]]). Someone on the network wins about every 10 minutes on average, but **the chance of a win is the same in every minute**, no matter how long you have waited. So the waiting time follows an exponential distribution:

$$
P(\text{no new block after } t \text{ minutes}) = e^{-t/10}
$$

- $t$: minutes waited so far;
- 10: the average block interval in minutes;
- $e \approx 2.718$: Euler's number.

> [!EXAMPLE] Half an hour without a confirmation — is that normal?
> $t = 30$: $e^{-3} \approx 0.05$. About 1 payment in 20 sees no block at all for half an hour — perfectly normal. Conversely, $1 - e^{-1} \approx 63\%$ of the time a block arrives within 10 minutes. And a counterintuitive result: **no matter when you broadcast, the average wait for the next block is 10 minutes**, not 5. The reason is explained in [[block-timing]].

The winning miner broadcasts the new block. Nodes relay it as a “compact block” that sends only short transaction IDs, since most of the transactions are already in everyone's mempool, so it crosses the network in seconds. Every node validates the whole block again and then removes its transactions from its own mempool. Alice's transaction now has its **first confirmation**, and the 1,045-sat fee goes to that miner together with 3.125 BTC of new coins ([[coinbase]]).

### ⑤ Station 7: the more confirmations, the harder to overturn

**Confirmations** = current tip height − height of the block containing the transaction + 1. Every block added on top means anyone trying to overturn the transaction must redo one more block's work while outrunning the network. How long do $z$ confirmations take? The probability of at least $z$ blocks within $t$ minutes is

$$
P(\text{at least } z \text{ blocks}) = 1 - \sum_{k=0}^{z-1} \frac{\lambda^k e^{-\lambda}}{k!}, \qquad \lambda = \frac{t}{10}
$$

- $\lambda$: the average number of blocks in $t$ minutes;
- $\frac{\lambda^k e^{-\lambda}}{k!}$: the Poisson probability of exactly $k$ blocks;
- subtracting the chance of “fewer than $z$” from 1 leaves “at least $z$”.

> [!EXAMPLE] Six confirmations within an hour?
> $t = 60$, $\lambda = 6$, $z = 6$:
> $$1 - e^{-6}\left(1 + 6 + \frac{6^2}{2} + \frac{6^3}{6} + \frac{6^4}{24} + \frac{6^5}{120}\right) \approx 1 - 0.446 = 55\%$$
> Only about 55%. Waiting 90 minutes gives about 88%; two hours, about 98%.

::demo[tx-journey-wait]

Why is six the convention? Section 11 of the whitepaper works it out: an attacker with 10% of the network's hashrate catches up from 6 blocks behind with probability about 0.024%, versus about 20% from 1 block behind. [[fifty-one]] derives this race in full. Six is not a magic number, just a common compromise between “affordable to wait” and “safe enough”: 1 confirmation is often fine for small amounts, and large amounts can wait for more.

One more common situation is not an attack at all: two miners find blocks almost at once and the network briefly splits into two branches ([[consensus]]). If the block holding Alice's transaction ends up abandoned, the transaction normally returns to the mempool and is included again in the next block, and the confirmation count starts over. That is why **1 confirmation is not yet final**.

### ⑥ What can go wrong at each station

| Station | What can go wrong | Symptom | Remedy |
|---|---|---|---|
| ① Build | Not enough funds, or change too small (dust) | Wallet error | Pick other coins or consolidate small ones ([[fees]]) |
| ② Sign | Wrong key, or content altered after signing | Nodes reject: invalid signature | Verify the address on the hardware wallet screen |
| ③ Relay | Your node is offline, or your IP is exposed | Transaction doesn't spread; privacy leak | Use your own node, route over Tor |
| ④ Validate | Fee rate below the floor, or a conflicting spend | Rejected, or replaced | Raise the fee rate; recipients wait for confirmations |
| ⑤ Select | Long queue, fee rate too low | Stays “unconfirmed” | Bump with RBF, or the recipient uses CPFP ([[mempool]]) |
| ⑥ Block | Its block is abandoned in a brief fork | Confirmations drop to 0 | Usually re-included automatically |
| ⑦ Confirm | Someone tries to rewrite history with massive hashrate | Deep reorganization | Wait for more confirmations on larger amounts ([[fifty-one]]) |

Transactions don't wait in the mempool forever either: by default, Bitcoin Core drops a transaction that hasn't been mined within two weeks, after which the wallet can rebroadcast it or replace it with a higher-paying one.

## @analogy
A bitcoin transaction's journey is like **mailing a public postcard stamped with a personal seal**.

At home, Alice writes the postcard: which old envelopes the money comes from, who it goes to, how much change comes back (build). Then Alice presses a seal no one else owns (sign) and hands the card to the mail carrier at the door, who copies it to the carrier in the next district, and so on — one tells ten, ten tell a hundred — until every post office in town has a copy within seconds (relay). Each post office first checks that the seal is genuine and that the money in those old envelopes is still there, untouched; cards that pass go into its “to be posted” tray (validate). Every so often one post office is picked at random; it takes the cards with the most stamps from its tray and pins them to a new row of the town's shared notice board (select and block). After that the board keeps growing row by row, and Alice's card ends up buried deeper and deeper. Anyone who wants to tear it down and rewrite it must re-pin every row above it (confirmations).

Where the analogy breaks: real post offices lose mail, but in Bitcoin, as long as a single honest node keeps the card, it isn't lost. And which “post office” pins the next row is decided by burning electricity on a lottery, not by taking turns.

## @misconceptions
- **“A transaction is sent to Bitcoin's company server for processing.”** — There is no such server. Transactions pass from node to node, and every node checks them and decides for itself whether to relay them.
- **“When the wallet says ‘sent’, the money has arrived.”** — It only means the transaction was handed to the network. Until it is in a block, it might wait a long time because its fee rate is low, or be replaced by a conflicting transaction that pays more.
- **“Miners include transactions first come, first served.”** — Miners usually choose by fee rate (sat/vB), highest first, to earn the most fees. If you're in a hurry, raise the fee rate.
- **“Six confirmations always take exactly one hour.”** — Blocks are random. Six confirmations take 60 minutes on average, but the chance of getting them within an hour is only about 55%, and sometimes it takes more than 90 minutes.
- **“There is one global mempool.”** — Every node has its own mempool, and their contents differ slightly because of network delays and node policies.
- **“Transactions are encrypted, so nobody else can see them.”** — Amounts and addresses are public to everyone. A signature proves authorization and integrity; it does not hide anything.

## @takeaways
- A transaction passes seven stations: build → sign → relay → validate → select → block → confirmations — the table of contents for Stages 4 through 6.
- The fee is an implicit difference, $\text{fee} = \sum \text{in} - \sum \text{out}$; Alice pays 1,045 sats = 5 sat/vB × 209 vB.
- Relay takes seconds (about $\log_d N$ hops); every node validates independently, and there is no single global mempool.
- Blocks are random: $P(\text{no block in } t \text{ minutes}) = e^{-t/10}$, so half an hour without a block happens about 5% of the time; six confirmations take an hour on average but arrive within an hour only about 55% of the time.
- 0 confirmations can be replaced, 1 confirmation can be undone by a brief fork, and each additional confirmation makes a rewrite much harder — wait for more on larger amounts.

## @quiz
1. Alice's transaction has 2 inputs (80,000 and 45,000 sats), 2 outputs (100,000 and 23,955 sats), and a virtual size of 209 vB. What fee rate do miners see?
   - [ ] 1,045 sat/vB
   - [x] 5 sat/vB
   - [ ] 0.5 sat/vB
   - [ ] Impossible to tell, because the transaction has no fee field
   > The fee is the difference $125{,}000 - 123{,}955 = 1{,}045$ sats; divided by 209 vB that is 5 sat/vB. There really is no “fee” field, but any node can compute it from the inputs and outputs.
2. When Dave's node receives Alice's transaction, which check is **node policy** rather than a consensus rule?
   - [ ] Both inputs refer to coins that exist and are unspent
   - [ ] Both signatures are valid
   - [ ] Total inputs are not less than total outputs
   - [x] The fee rate is at least the 0.1 sat/vB minimum relay fee rate
   > The minimum relay fee is each node's own anti-spam threshold; a 0-fee transaction is still valid if a miner puts it in a block. The other three are consensus rules — break one and the transaction is invalid forever.
3. Alice's transaction was broadcast 25 minutes ago and is not in a block yet, although fee rates are not congested. What is the most reasonable explanation?
   - [ ] The network must have dropped it
   - [x] Blocks are random: the chance of no block at all in 25 minutes is about 8%, which is not rare
   - [ ] Miners are deliberately censoring Alice
   - [ ] Alice should contact Bitcoin customer support to speed it up
   > $e^{-2.5} \approx 0.082$. The exponential distribution has a longer tail than intuition expects, and waits of half an hour or more happen. RBF or CPFP only matter when the mempool really is congested.
4. Why is the convention for large payments to wait for several confirmations, rather than relaxing at “0 confirmations”?
   - [ ] Because a transaction can't be spent until 6 blocks have passed
   - [ ] Because miners require 6 confirmations
   - [x] Because a 0-confirmation transaction can be replaced by a conflicting one that pays more, and each confirmation sharply increases the work and luck needed to rewrite history
   - [ ] Because every confirmation refunds part of the fee
   > Full RBF lets unconfirmed transactions be replaced; once in a block, overturning it means redoing the work of every block above it while outrunning the network. Only coinbase transactions have a 100-block maturity period; ordinary outputs can be spent after 1 confirmation.
5. Alice's transaction lands in a block at height $h$. A few minutes later, the branch containing another miner's block at the same height grows longer, and Alice's block is abandoned. What is the most likely outcome?
   - [ ] Alice's money disappears for good
   - [ ] The money Bob received is confiscated by miners
   - [x] The transaction returns to nodes' mempools and is usually soon included by a block on the new branch
   - [ ] The two branches coexist forever
   > As long as it is still valid and not in conflict, a transaction from an abandoned block goes back into the mempool and is usually picked up by the next block. So 1 confirmation is not final — but a brief fork doesn't mean lost money.

## @further
- [learnmeabitcoin: Transaction](https://learnmeabitcoin.com/technical/transaction/) — illustrated introduction to transaction structure, inputs, outputs, and fees.
- [mempool.space](https://mempool.space/) — watch the live mempool queue, fee-rate bands, and the projected next block.
- [The Bitcoin whitepaper](https://bitcoin.org/bitcoin.pdf) — section 5 (“Network”) describes the six steps by which transactions and blocks flow; section 11 computes attack odds versus confirmations.
- [Bitcoin Optech: Replace-by-fee](https://bitcoinops.org/en/topics/replace-by-fee/) — the history of RBF and the move to full RBF.
- [Bitcoin Core 29.1 release notes](https://bitcoincore.org/en/releases/29.1/) — the source for the default minimum relay fee rate dropping to 0.1 sat/vB.

## @next
At station ⑥, “a miner won the lottery” glossed over a great deal. What exactly is the lottery ticket? Why does winning take so much electricity? And why can't the winner simply write 100 BTC as the prize? The next lesson, [[mining]], answers the first two questions.
