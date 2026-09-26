---
id: send-receive
prereqs: keys-addresses, wallets
demo: send-receive
---

# Alice Pays Bob: Addresses, Fees and Confirmations

## @hook
Alice is buying Bob's used camera for 100,000 sats. Between Bob showing a QR code and the money being “safe” there are several steps: picking coins, setting a fee, signing, broadcasting, queuing, getting into a block, and piling up confirmations. This lesson lays each one out: **why is the fee 1,045 sats, and how many confirmations should Bob wait for before handing over the camera?**

## @bridge
[[keys-addresses]] covered who can sign, and [[wallets]] covered how a wallet finds coins and adds up a balance. Now we connect them and walk through Alice's payment to Bob from start to finish. Signing uses Key ① — Ownership; waiting for confirmations is our first real contact with Key ② — Order: how the whole network agrees that “this money has been paid”. The machinery behind each step is unpacked later in [[tx-journey]], [[utxo]], [[fees]] and [[mempool]].

## @intuition
### Step 1: Bob shows an address

Bob opens a wallet app and taps “Receive”. The wallet generates a **new address**, `bc1q7xrwzvr8rl04qw8hh6ss94zs8nse4ql7wplwa7`, and shows it as a QR code. The QR code can carry more than the address, such as an amount and a label:

`bitcoin:bc1q7xrwzvr8rl04qw8hh6ss94zs8nse4ql7wplwa7?amount=0.001&label=Camera`

This format is a **BIP21 URI**. Alice scans it, and Alice's wallet fills in the address and the amount of 0.001 BTC (100,000 sats) automatically; nobody copies 42 characters by hand.

### Step 2: Alice's wallet gathers coins and makes change

Alice has two coins: 80,000 sats and 45,000 sats. Bitcoin coins can't be “broken off”; they are spent whole, and the extra comes back to you. So the wallet puts both coins into the transaction and creates two new outputs:

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="Alice's transaction: two inputs, two outputs, plus a fee">
<defs><marker id="send-receive-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="30" width="170" height="54" rx="10" class="fx-blue"/>
<text x="105" y="54" text-anchor="middle" class="fx-t-b">80,000 sats</text>
<text x="105" y="73" text-anchor="middle" class="fx-t-sm">withdrawn from an exchange</text>
<rect x="20" y="120" width="170" height="54" rx="10" class="fx-blue"/>
<text x="105" y="144" text-anchor="middle" class="fx-t-b">45,000 sats</text>
<text x="105" y="163" text-anchor="middle" class="fx-t-sm">repaid by Alice's brother</text>
<rect x="270" y="55" width="140" height="100" rx="12" class="fx-hl"/>
<text x="340" y="95" text-anchor="middle" class="fx-t-b">Alice's tx</text>
<text x="340" y="117" text-anchor="middle" class="fx-t-sm">209 vB · two signatures</text>
<rect x="490" y="20" width="175" height="54" rx="10" class="fx-ok"/>
<text x="577" y="44" text-anchor="middle" class="fx-t-b">100,000 sats → Bob</text>
<text x="577" y="63" text-anchor="middle" class="fx-t-sm">bc1q7xrw…plwa7</text>
<rect x="490" y="90" width="175" height="54" rx="10" class="fx-purple"/>
<text x="577" y="114" text-anchor="middle" class="fx-t-b">23,955 sats → change</text>
<text x="577" y="133" text-anchor="middle" class="fx-t-sm">a new address of Alice's</text>
<rect x="490" y="160" width="175" height="54" rx="10" class="fx-box2"/>
<text x="577" y="184" text-anchor="middle" class="fx-t-b">1,045 sats → miner</text>
<text x="577" y="203" text-anchor="middle" class="fx-t-sm">not written; it's the gap</text>
<line x1="192" y1="57" x2="267" y2="90" class="fx-line" marker-end="url(#send-receive-en-ah1)"/>
<line x1="192" y1="147" x2="267" y2="120" class="fx-line" marker-end="url(#send-receive-en-ah1)"/>
<line x1="412" y1="80" x2="487" y2="47" class="fx-line" marker-end="url(#send-receive-en-ah1)"/>
<line x1="412" y1="105" x2="487" y2="117" class="fx-line" marker-end="url(#send-receive-en-ah1)"/>
<line x1="412" y1="130" x2="487" y2="185" class="fx-line fx-dash" marker-end="url(#send-receive-en-ah1)"/>
</svg>
<figcaption>Figure 1 · Two coins in, two new coins out. The inputs total 125,000 sats and the outputs 123,955 sats; the missing 1,045 sats are the fee, collected by whichever miner includes the transaction.</figcaption>
</figure>

### Step 3: the fee is charged by size, not by amount

Block space is limited, so fees are priced by how much space a transaction takes, in **sat/vB** (sats per virtual byte). The transaction is 209 vB and Alice picks a rate of 5 sat/vB:

$$
\text{fee} = 5 \times 209 = 1{,}045\ \text{sats}
$$

At the illustrative price of 1 BTC = USD 100,000, that's about USD 1.05. **Paying USD 100 or USD 1 million costs the same fee if the transaction has the same shape.** What makes fees expensive is the number of inputs and how crowded the network is.

### Step 4: broadcast, queue, block

Alice's wallet signs both inputs with Alice's private keys and sends the transaction to the Bitcoin network. Within seconds nodes all over the world have it, check it, and put it in their **mempool**, the waiting room. Bob's wallet now shows “received 100,000 sats, **unconfirmed**”.

Miners pick transactions from the waiting room, highest fee rate first, and pack them into the next block. A new block arrives every 10 minutes *on average*, but sometimes after one minute and sometimes after an hour. Once Alice's transaction is written into a block it has **1 confirmation**; every later block stacked on top adds one more.

<figure>
<svg viewBox="0 0 700 200" role="img" aria-label="Timeline of Alice's payment">
<defs><marker id="send-receive-en-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="20" y1="110" x2="680" y2="110" class="fx-axis" marker-end="url(#send-receive-en-ah2)"/>
<rect x="70" y="92" width="170" height="36" rx="6" class="fx-hl"/>
<text x="155" y="115" text-anchor="middle" class="fx-t-sm">waiting in mempools</text>
<circle cx="70" cy="110" r="7" class="fx-fill-orange"/>
<text x="70" y="70" text-anchor="middle" class="fx-t-b">broadcast</text>
<text x="70" y="160" text-anchor="middle" class="fx-t-sm">t ≈ 0</text>
<text x="150" y="45" text-anchor="middle" class="fx-t-sm">Bob sees “unconfirmed” in seconds</text>
<rect x="240" y="96" width="28" height="28" rx="4" class="fx-fill-green"/>
<text x="254" y="70" text-anchor="middle" class="fx-t-b">1 conf</text>
<text x="254" y="160" text-anchor="middle" class="fx-t-sm">~10 min on average, random</text>
<rect x="300" y="96" width="28" height="28" rx="4" class="fx-fill-muted"/>
<rect x="360" y="96" width="28" height="28" rx="4" class="fx-fill-muted"/>
<rect x="420" y="96" width="28" height="28" rx="4" class="fx-fill-muted"/>
<rect x="480" y="96" width="28" height="28" rx="4" class="fx-fill-muted"/>
<rect x="540" y="96" width="28" height="28" rx="4" class="fx-fill-green"/>
<text x="554" y="70" text-anchor="middle" class="fx-t-b">6 confs</text>
<text x="554" y="160" text-anchor="middle" class="fx-t-sm">~1 hour on average</text>
<text x="400" y="190" text-anchor="middle" class="fx-t-sm">each square is a new block; the taller the stack, the harder to rewrite the payment</text>
</svg>
<figcaption>Figure 2 · The timeline of a payment. From broadcast to the first confirmation, the transaction queues in nodes' mempools; after that, every new block adds one confirmation.</figcaption>
</figure>

> [!THINK] Suppose Alice used the same two coins to pay Bob 120,000 sats instead of 100,000. Would the fee change?
> Think first, then open the answer.
> ---
> No. The transaction still has 2 inputs and 2 outputs, it is still 209 vB, and at 5 sat/vB the fee is still 1,045 sats. Only the change drops, from 23,955 to 3,955 sats. The fee depends on space and congestion, not on the amount sent.

## @mechanics
### ① Receiving: fresh addresses, QR codes and BIP21

The receiver has very little to do: provide an address. Three good habits:

- **Use a new address every time.** Wallets generate them automatically. Reusing an address doesn't lose money, but it lets anyone stitch your payments into one ledger ([[privacy]]).
- **Pass addresses by QR code or BIP21 URI** to avoid copying mistakes. The BIP21 format is `bitcoin:<address>?amount=<amount in BTC>&label=<label>&message=<message>`, with the amount in BTC as a decimal. Many wallets also put a Lightning invoice into the same QR code so the payer can choose on-chain or Lightning.
- **Confirm the address over a trusted channel.** Addresses carry a checksum, so a typo or two makes the wallet refuse them; but if the address is **swapped wholesale** on its way to you, the checksum can't notice. Checking in person, by phone, or on a hardware wallet screen is what stops swaps ([[security]]).

::demo[send-receive-uri]

### ② Paying: coin selection, change and signing

Given the instruction “pay 100,000 sats to `bc1q7xrw…plwa7`”, the wallet does three things in order:

1. **Coin selection:** pick UTXOs whose total covers the payment plus the fee. Alice has only the 80,000 and 45,000 coins, so both must go in.
2. **Outputs:** one to Bob, and one returning the excess to Alice's own **change address** (path `m/84'/0'/0'/1/0`).
3. **Signing:** sign each of the two inputs with its own private key. Each input's witness holds a signature and a public key.

One identity must hold:

$$
\underbrace{80{,}000 + 45{,}000}_{\text{inputs } 125{,}000} = \underbrace{100{,}000}_{\text{Bob}} + \underbrace{23{,}955}_{\text{change}} + \underbrace{1{,}045}_{\text{fee}}
$$

- Inputs: the amounts of the two old coins being spent;
- Outputs: the two new coins created (Bob's and the change);
- Fee: not written anywhere in the transaction; nodes compute it as “total in − total out”.

> [!WARN] Forget the change and the miner keeps it
> The fee is implicit: whatever inputs exceed outputs by goes to the miner. If someone building a transaction by hand forgot the change output, all 23,955 sats would become fee. Proper wallets handle change automatically, which is one reason not to hand-craft transactions. The full model of whole coins and change is in [[utxo]].

### ③ The fee: rate times size

$$
\text{fee} = r \times v
$$

- $\text{fee}$: the fee, in sats;
- $r$: the fee rate in sat/vB, chosen by the payer;
- $v$: the transaction's virtual size (vsize) in vB, fixed by its structure: more inputs and outputs, more vB.

For a native SegWit (P2WPKH) transaction you can estimate the size with rules of thumb: about 10.5 vB of overhead, about 68 vB per input, and about 31 vB per output.

> [!EXAMPLE] Where Alice's 209 vB come from
> $$v \approx 10.5 + 2 \times 68 + 2 \times 31 = 208.5 \;\Rightarrow\; 209\ \text{vB}$$
> $$\text{fee} = 5\ \text{sat/vB} \times 209\ \text{vB} = 1{,}045\ \text{sats} \approx \text{USD } 1.05 \text{ (illustrative)}$$
> If Alice could spend a single coin, the transaction would have 1 input and 2 outputs, about 141 vB, and a fee of about 705 sats. More inputs cost more, which is why saving up many tiny coins and spending them all at once gets expensive.

::demo[send-receive-fee]

Which rate should you pick? Wallets usually offer tiers such as “fastest / 30 min / 1 hour / no rush”, based on an estimate of the mempool queue; you can also check a live fee histogram on sites like mempool.space. Conditions vary enormously. In calm periods, a few sat/vB or even less confirms quickly; in busy ones rates spike. On 2024-04-20, the halving day on which Runes launched, block 840,000 alone paid 37.7 BTC in fees. How vB and weight units are computed, and why signature data gets a discount, is in [[fees]].

> [!FACT] As of Sept 2026
> Since Bitcoin Core 29.1 (Sept 2025), the default minimum relay fee rate is 0.1 sat/vB; most nodes won't relay transactions below it. And since 29.0, an unconfirmed transaction can always be replaced by a new version paying a higher fee (“full RBF”).

### ④ Broadcast, mempool and the first confirmation

The signed transaction goes to one or a few nodes, which check it and tell their neighbors; within seconds it has spread across the network ([[p2p]]). Every node keeps it in its own mempool; there is no single global mempool ([[mempool]]).

Miners take transactions from their mempool in order of fee rate and fill a block. When a block appears is random: starting to wait at any moment, the chance that the next block arrives within $t$ minutes is

$$
P(\text{block within } t \text{ minutes}) = 1 - e^{-t/10}
$$

- $t$: minutes you wait from now;
- $10$: the average block interval, in minutes;
- $e \approx 2.718$: Euler's number. The formula follows from “every moment has the same chance of producing a block”.

Plugging in: about 63% within 10 minutes, about 95% within 30 minutes, about 99.75% within 60 minutes. Note that this is about *the next block*. **If your fee rate is too low to get into the next block, you keep waiting for later ones.** Why waiting always feels longer than 10 minutes is explained in [[block-timing]].

Before it is mined, the transaction has “0 confirmations”: Bob's wallet can see it, but it could still be replaced by a new transaction spending the same coins. Since full RBF is now the default, **a 0-confirmation payment should not be treated as received**, unless the amount is small enough that losing it doesn't matter.

### ⑤ How many confirmations are enough?

Each block on top means anyone trying to rewrite the payment has to redo one more block's worth of work. Section 11 of the whitepaper computes how quickly an attacker's chances fall: with 10% of the hashrate, the probability of catching up from $z$ blocks behind drops fast.

| Confirmations $z$ | 0 | 1 | 2 | 3 | 6 |
|---|---|---|---|---|---|
| Attacker success with 10% of hashrate | 100% | ~20% | ~5.1% | ~1.3% | ~0.024% |

(The full formula and its derivation are in [[fifty-one]].) This leads to common rules of thumb:

- **A coffee:** 0 confirmations can be fine, or use Lightning for instant, very cheap payments ([[lightning]]);
- **Bob's camera, about USD 100:** handing it over after 1 confirmation is reasonable; meeting in person, Alice can wait ten minutes or so;
- **Large amounts:** 3 to 6 confirmations; exchanges and merchants set their own counts depending on amount and risk appetite.

Confirmations are not a switch that flips to “absolutely safe” at 6; they are a smoothly falling risk curve. The larger the amount, the more blocks worth waiting for.

### ⑥ When things go wrong: stuck, bumped, looked up

**A stuck transaction.** If the rate is too low, the transaction keeps waiting in mempools. When a mempool is full (300 MB by default) the lowest-fee transactions are pushed out first, and after too long without being mined (about two weeks by default) nodes drop it; the coins are then back in Alice's wallet. Two ways to speed things up:

- **RBF (replace-by-fee):** Alice re-signs a transaction spending the same inputs with a higher fee, and nodes replace the old version. The replacement must pay more in fees.
- **CPFP (child pays for parent):** Bob immediately spends the unconfirmed coin just received, attaching a high fee to this “child”. To collect the child's fee, a miner must also include the “parent”.

The arithmetic of both is covered in [[fees]] and [[mempool]].

**Looking it up on a block explorer.** Paste the txid into an explorer such as mempool.space to see its status (unconfirmed / confirmed), fee rate, confirmations and block. Note that the lookup itself tells the website which transaction you care about; querying your own node is more private ([[run-node]]).

> [!ALICE] Alice's transaction ID
> The txid of Alice's payment is `b8f86e95fafa9057327eefce504d9beadc17f7d2894a0acf236c7dc45dfea99b`. It is a complete, validly signed, real transaction, but it spends fictional funds and was **never broadcast**, so no explorer will find it. Every byte of it is taken apart in [[raw-transaction]].

## @analogy
An on-chain payment is like **sending a registered letter and waiting for the post office to enter it in a public archive**.

Bob gives you a delivery address (the address). You put the money in an envelope, seal it with a stamp only you own (the signature), and add postage (the fee). Postage is priced by the envelope's size and thickness, not by how much money is inside. You drop the letter in a mailbox (broadcast); within seconds every post office in town knows about it, but it still sits in the “to be processed” tray (the mempool).

A clerk comes by roughly every 10 minutes (a new block) and can record only one page at a time, preferring letters with more postage. The moment your letter is written into the archive, it has its first confirmation; each page the archive grows after that makes it harder for anyone to tear out that page and swap in a different letter. If you underpaid the postage, the letter waits in the tray; you can send a replacement with more postage (RBF), or the recipient can attach a big stamp that carries both letters through together (CPFP).

Where the analogy breaks: the archive isn't kept by one post office but by thousands of independent “post offices”, each holding and checking its own copy; and the clerk's visits are random. “Every 10 minutes” is only the average.

## @misconceptions
- **“The more you send, the higher the fee.”** — Fees depend on transaction size and congestion, not on the amount. Sending 100 million sats or 10,000 sats costs the same if the inputs and outputs have the same shape.
- **“Once the wallet says ‘received’, the money has arrived.”** — An unconfirmed transaction can still be replaced. Wait for at least 1 confirmation, and more for larger amounts.
- **“It will definitely confirm within 10 minutes.”** — 10 minutes is only the average block interval, and a low fee rate may not fit into the next few blocks.
- **“If a transaction is stuck, the coins are lost.”** — The coins never left Alice's control. Alice can bump the fee with RBF, Bob can speed it up with CPFP, and if the transaction is eventually dropped, the coins are right where they were.
- **“Addresses have checksums, so I can't pay the wrong person.”** — Checksums only catch typos. An address swapped by malware or a scammer still has a valid checksum; confirm it over a trusted channel.

## @takeaways
- The receiver provides a fresh address (ideally as a QR code or BIP21 URI); the payer's wallet selects coins, makes change and signs.
- Inputs = outputs + fee: 125,000 = 100,000 + 23,955 + 1,045.
- Fee = fee rate × size: 5 sat/vB × 209 vB = 1,045 sats, regardless of the amount sent.
- Blocks are random: about 63% chance of a block within 10 minutes and 95% within 30; 0-confirmation payments can be replaced.
- More confirmations make rewriting harder: small payments via Lightning or 1 confirmation, large ones 3 to 6. Stuck transactions can be bumped with RBF or CPFP.

## @quiz
1. Alice's transaction has 2 inputs and 2 outputs and is 209 vB. If Alice raised the fee rate from 5 to 12 sat/vB, what would the fee be?
   - [ ] 1,045 sats — the rate doesn't affect the fee
   - [x] 2,508 sats
   - [ ] 12,000 sats
   - [ ] It depends on how much Alice pays Bob
   > Fee = rate × size = 12 × 209 = 2,508 sats. The size is set by the transaction's structure, not by the amount paid.
2. Why is the change in Alice's transaction 23,955 sats?
   - [ ] Bob refunded Alice's overpayment
   - [x] 125,000 − 100,000 − 1,045 = 23,955; the excess has to come back to Alice
   - [ ] Bitcoin requires change to be about a quarter of the payment
   - [ ] The miner computed the change for Alice
   > Coins are spent whole. The two coins total 125,000 sats; after 100,000 to Bob and a 1,045 fee, the remaining 23,955 must be written as a change output, or it would all become fee.
3. Right after Alice broadcasts, Bob's wallet shows “received 100,000 sats, unconfirmed”. Bob is selling a USD 100 camera. What is the most sensible move?
   - [ ] Hand it over now — the wallet says it's received
   - [x] Wait for at least 1 confirmation before handing it over
   - [ ] Wait for 100 confirmations
   - [ ] Ask Alice to pay again as a deposit
   > A 0-confirmation transaction can still be replaced by one spending the same coins. For a USD 100 item, 1 confirmation is a common and reasonable policy; only larger amounts call for more.
4. Starting from now, roughly how likely is the next block to arrive within 30 minutes?
   - [ ] 33%
   - [ ] 50%
   - [ ] 63%
   - [x] 95%
   > $1 - e^{-30/10} = 1 - e^{-3} \approx 95\%$. 63% is the chance within 10 minutes; an average interval of 10 minutes doesn't mean every block arrives within 10 minutes.
5. Alice's transaction is stuck in mempools because its fee rate is too low. Which of these would **not** help it confirm sooner?
   - [ ] Alice re-signs it with a higher fee using RBF
   - [ ] Bob spends the received coin with a high fee using CPFP
   - [x] Alice broadcasts the exact same transaction again
   - [ ] Waiting until the network is less busy
   > The identical transaction has the same fee rate, and nodes already have it, so rebroadcasting changes nothing. RBF and CPFP both raise the fee a miner can collect.

## @further
- [BIP21: the Bitcoin URI scheme](https://github.com/bitcoin/bips/blob/master/bip-0021.mediawiki) — how `bitcoin:` links and QR codes carry amounts and labels.
- [mempool.space](https://mempool.space/) — live fee-rate histograms, blocks, and the status of any transaction.
- [Bitcoin Optech: replace-by-fee](https://bitcoinops.org/en/topics/replace-by-fee/) — RBF rules, history, and the full-RBF discussion.
- [Bitcoin Optech: child pays for parent](https://bitcoinops.org/en/topics/cpfp/) — how a receiver can speed up a stuck transaction.
- [Bitcoin whitepaper §11](https://bitcoin.org/bitcoin.pdf) — the original source of the “how many confirmations” probability table.

## @next
Alice has paid. But is keeping coins in your own wallet really safer than leaving them on an exchange? And some say “buying an ETF is the same thing”. The next lesson, [[custody]], compares three ways to hold bitcoin and shows where each one puts the risk.
