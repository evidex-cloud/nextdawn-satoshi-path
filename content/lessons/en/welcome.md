---
id: welcome
prereqs:
demo: welcome
short: true
---

# Bitcoin on One Page: The Map of This Course

## @hook
Alice wants to buy Bob's used camera online for 100,000 sats. They have never met, no bank sits between them, and nobody has to approve the payment. For that to work, four questions need answers first. Bitcoin answers each with a different “key”, and this course forges those four keys one at a time.

## @bridge
This is where the path begins. This page unfolds the whole map: the seven stations Alice's payment passes through, the question each station raises, and the part of the course that answers it. Next, [[money]] and [[digital-cash]] explain *why* Bitcoin was needed, and [[tx-journey]] walks the seven stations in more detail. This page names all four keys: ① Ownership, ② Order, ③ Rules and ④ Incentives.

## @intuition
### A payment that looks simple

Alice finds Bob's used camera on a forum. The price is **100,000 sats** (the sat is bitcoin's smallest unit; more on that below). They live in different countries and have never met.

The usual way is a card, a bank transfer or PayPal. Every one of these has a **middleman** behind it: a bank or payment company subtracts USD 100 from Alice's balance in its own ledger and adds it to Bob's. The middleman solves every problem for both of them, and in return it can charge fees, delay, reverse or simply refuse the payment.

Take the middleman away, and Bob has to check four things without anyone's help:

1. **Is this money really Alice's to give?** Could someone be impersonating Alice?
2. **Did Alice already pay the same money to someone else?** Digital files copy for free, so the same “coin” might be spent twice.
3. **Did this money follow rules everyone accepts?** Did anyone create money out of thin air?
4. **Why would the record-keepers keep honest records?** With no boss paying salaries, who does the work?

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="The four keys of Bitcoin">
<rect x="20" y="20" width="310" height="100" rx="12" class="fx-hl"/>
<text x="40" y="52" class="fx-t-b">① Ownership · who may spend it?</text>
<text x="40" y="78" class="fx-t">private keys, signatures, Script</text>
<text x="40" y="100" class="fx-t-sm">Bob checks: only Alice's key could sign this</text>
<rect x="350" y="20" width="310" height="100" rx="12" class="fx-blue"/>
<text x="370" y="52" class="fx-t-b">② Order · which came first?</text>
<text x="370" y="78" class="fx-t">blocks, hashing, proof of work</text>
<text x="370" y="100" class="fx-t-sm">one network-wide answer to “paid whom first”</text>
<rect x="20" y="135" width="310" height="100" rx="12" class="fx-ok"/>
<text x="40" y="167" class="fx-t-b">③ Rules · what counts as valid?</text>
<text x="40" y="193" class="fx-t">every node checks every rule itself</text>
<text x="40" y="215" class="fx-t-sm">a block that mints extra coins is rejected</text>
<rect x="350" y="135" width="310" height="100" rx="12" class="fx-purple"/>
<text x="370" y="167" class="fx-t-b">④ Incentives · why play fair?</text>
<text x="370" y="193" class="fx-t">block reward, fees, fixed supply</text>
<text x="370" y="215" class="fx-t-sm">honest record-keeping pays better than cheating</text>
</svg>
<figcaption>Figure 1 · The four keys. All four are needed: leave any one unanswered and electronic cash without a middleman falls apart.</figcaption>
</figure>

These four questions are the spine of the whole course. Bitcoin answers them with four keys: **① Ownership** through cryptographic signatures, **② Order** through proof of work, **③ Rules** through nodes that everyone can run, and **④ Incentives** through rewards and a supply cap written into the code. Every lesson from here on tells you which key it forges.

### Units: BTC and sats

Bitcoin's unit of account is the BTC, but one BTC splits into a hundred million parts. The smallest part is called a **satoshi** (sat for short), after Bitcoin's pseudonymous inventor, Satoshi Nakamoto:

$$
1\ \text{BTC} = 10^{8}\ \text{sat} = 100{,}000{,}000\ \text{sat}
$$

- $\text{BTC}$: what people call “one bitcoin”;
- $\text{sat}$: the whole-number unit the protocol actually counts in;
- $10^8$: one hundred million. Every amount inside the protocol is a whole number of sats, with no fractions.

> [!EXAMPLE] What is Alice's camera worth?
> The camera costs 100,000 sats, which is $100{,}000 / 10^8 = 0.001$ BTC.
> To keep the arithmetic friendly, this course **assumes** 1 BTC = USD 100,000 (a round teaching number, not a market quote and not a forecast). Then 1 sat = USD 0.001, and the camera costs
> $$100{,}000\ \text{sat} \times 0.001\ \text{USD/sat} = 100\ \text{USD}$$

::demo[welcome-units]

### Seven stations for one payment

Between Alice pressing “Send” and Bob shipping the camera with confidence, the payment passes seven stations. Here is the whole picture first; each station gets unpacked later.

<figure>
<svg viewBox="0 0 700 300" role="img" aria-label="Bitcoin at a glance: the seven stations of one payment">
<defs><marker id="welcome-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="30" width="150" height="62" rx="10" class="fx-hl"/><text x="85" y="56" text-anchor="middle" class="fx-t-b">1 Keys</text><text x="85" y="78" text-anchor="middle" class="fx-t-sm">Alice's wallet</text>
<rect x="190" y="30" width="150" height="62" rx="10" class="fx-hl"/><text x="265" y="56" text-anchor="middle" class="fx-t-b">2 Build and sign</text><text x="265" y="78" text-anchor="middle" class="fx-t-sm">2 inputs → 2 outputs</text>
<rect x="370" y="30" width="150" height="62" rx="10" class="fx-ok"/><text x="445" y="56" text-anchor="middle" class="fx-t-b">3 Broadcast</text><text x="445" y="78" text-anchor="middle" class="fx-t-sm">nodes pass it on</text>
<rect x="550" y="30" width="140" height="62" rx="10" class="fx-ok"/><text x="620" y="56" text-anchor="middle" class="fx-t-b">4 Mempool</text><text x="620" y="78" text-anchor="middle" class="fx-t-sm">checked, then waits</text>
<rect x="550" y="170" width="140" height="62" rx="10" class="fx-blue"/><text x="620" y="196" text-anchor="middle" class="fx-t-b">5 Mining</text><text x="620" y="218" text-anchor="middle" class="fx-t-sm">Carol's pool finds a block</text>
<rect x="340" y="170" width="170" height="62" rx="10" class="fx-ok"/><text x="425" y="196" text-anchor="middle" class="fx-t-b">6 Validation</text><text x="425" y="218" text-anchor="middle" class="fx-t-sm">Dave's node checks all rules</text>
<rect x="120" y="170" width="180" height="62" rx="10" class="fx-purple"/><text x="210" y="196" text-anchor="middle" class="fx-t-b">7 Confirmations</text><text x="210" y="218" text-anchor="middle" class="fx-t-sm">Bob sees 1 → 6 confirmations</text>
<line x1="160" y1="61" x2="187" y2="61" class="fx-line" marker-end="url(#welcome-en-ah1)"/>
<line x1="340" y1="61" x2="367" y2="61" class="fx-line" marker-end="url(#welcome-en-ah1)"/>
<line x1="520" y1="61" x2="547" y2="61" class="fx-line" marker-end="url(#welcome-en-ah1)"/>
<line x1="620" y1="92" x2="620" y2="167" class="fx-line" marker-end="url(#welcome-en-ah1)"/>
<line x1="550" y1="201" x2="513" y2="201" class="fx-line" marker-end="url(#welcome-en-ah1)"/>
<line x1="340" y1="201" x2="303" y2="201" class="fx-line" marker-end="url(#welcome-en-ah1)"/>
<text x="85" y="122" text-anchor="middle" class="fx-t-hl">①</text><text x="265" y="122" text-anchor="middle" class="fx-t-hl">①</text>
<text x="445" y="122" text-anchor="middle" class="fx-t-ok">③</text><text x="620" y="122" text-anchor="middle" class="fx-t-ok">③ ④</text>
<text x="620" y="260" text-anchor="middle" class="fx-t-blue">② ④</text><text x="425" y="260" text-anchor="middle" class="fx-t-ok">③</text><text x="210" y="260" text-anchor="middle" class="fx-t-blue">② ④</text>
<text x="350" y="288" text-anchor="middle" class="fx-t-sm">circled numbers = which key each station mainly relies on</text>
</svg>
<figcaption>Figure 2 · Bitcoin at a glance. The top row is Alice's side (signing, spreading the word); the bottom row is the network's side (ordering, checking, piling up confirmations). Notice that no box is labeled “bank”.</figcaption>
</figure>

The main demo turns this picture into a clickable map. Click a station to see the real data of Alice's transaction at that point, the question it raises, and which lesson answers it.

> [!THINK] When can Bob safely ship the camera? The moment Alice presses “Send”?
> Make a guess before revealing the answer.
> ---
> No. When Alice presses “Send”, the transaction has only been broadcast; it is not in any block yet, and in principle Alice could still broadcast a conflicting transaction that spends the same coins. Once it is packed into a block (1 confirmation) it is on the ledger, and every block stacked on top makes rewriting it more expensive. For a USD 100 camera, 1–2 confirmations are usually plenty; bigger amounts deserve more. [[send-receive]] and [[fifty-one]] show how to reason about it.

## @mechanics
### ① Seven stations and the course map

Every station raises a question, and each part of the course answers one of them.

| Station | What happens | The question it raises | Answered in |
|---|---|---|---|
| 1 Keys | Alice's two coins (80,000 and 45,000 sats) are locked to two addresses | What makes these coins Alice's? | [[keys-addresses]], [[signatures]] |
| 2 Build and sign | The wallet picks both coins, pays Bob 100,000 sats, returns 23,955 sats of change, pays a 1,045-sat fee | What exactly is inside a transaction, and what does the signature sign? | [[utxo]], [[raw-transaction]], [[fees]] |
| 3 Broadcast | The 371-byte transaction goes to a few neighboring nodes and crosses the network in seconds | With no server, how does news spread? | [[p2p]] |
| 4 Mempool | Each node checks the rules, then puts it in its own waiting room | Who decides which transaction boards first? | [[mempool]] |
| 5 Mining | Carol's pool includes it and finds a small enough hash | Who gets to write the next page, and why is writing it costly? | [[mining]], [[difficulty]] |
| 6 Validation | Dave's full node at home checks every rule of the new block on its own | Who enforces the rules? | [[consensus]], [[node-types]] |
| 7 Confirmations | Blocks stack on top, and Bob's wallet counts confirmations | How many confirmations are enough? | [[send-receive]], [[fifty-one]] |

This table is the table of contents for the course. You don't need to understand it all on a first read. Just remember: **Bitcoin is not one thing but seven steps that lock together.** None of the parts is new on its own; what was new was fitting them into one working whole with no middleman.

### ② How the four keys lock together

The four keys depend on each other. Remove any one and the system fails.

- **① without ②:** Alice's signature is genuine, but the same key can sign the same coin twice, once to Bob and once to Carol. Both signatures verify. A signature alone cannot stop a double-spend, which is exactly the problem [[digital-cash]] explores.
- **② without ③:** Everyone agrees on an order, but if nobody checks the content, whoever does the ordering could slip in “pay myself 100 BTC out of nowhere”.
- **③ without ④:** The rules are clear, but writing a new page costs real money and nobody has a reason to do it, or somebody does and finds that cheating pays better.
- **All four together:** signatures prove ownership, proof of work fixes a single order, every node checks the rules for itself, and the rewards make the orderers prefer honesty.

> [!KEY] Bitcoin in one sentence
> Bitcoin is a public ledger that **anyone can read, anyone can verify, and nobody can cheaply rewrite**, plus a set of incentives that makes strangers want to maintain it honestly.

### ③ How to use this course

The course has 13 stages (Stage 0 to Stage 12) in four tiers: **Beginner** (why it exists, how to use it, the big picture), **Principles** (math and cryptography, transactions, mining), **Systems** (network, wallet engineering, protocol upgrades, Layer 2) and **Mastery** (incentives and economics, the frontier, building it yourself).

Every lesson has the same shape:

- **A one-line hook and a bridge:** where we are in the story and which key the lesson forges.
- **Intuition:** everyday words, pictures and examples only. The “intuition only” toggle folds the technical parts away, so a first pass can stop here.
- **Mechanics:** the precise machinery, formulas and bytes. Every formula comes with a symbol legend and a real worked number.
- **Try it yourself:** one main demo and one or two small inline demos per lesson. The hashes, signatures and probabilities in them are really computed, not animated.
- **Analogy, misconceptions, takeaways, quiz and further reading:** ways to check that the idea really landed.

On the home page you can pick a learning goal: **Curious**, **Investor**, **Self-custodian** or **Developer**. Lessons less relevant to your goal are dimmed but still readable. Everyone should finish the Beginner tier (Stages 0–2). If you want to hold your own coins, focus on [[wallets]], [[security]] and Stage 7. Developers can go all the way to [[build-tx]], and finally follow Alice's payment through every layer in [[capstone]].

> [!WARN] The teaching wallets are public
> Alice's and Bob's mnemonics, addresses and transaction in this course are real and reproducible, but the mnemonics are **printed in the course for everyone to see**. Anyone can use them to take funds, so **never send real coins to these addresses**.

### ④ Bitcoin right now (as of Sept 2026)

> [!FACT] As of Sept 2026
> Block height is about 969,000. A little over 20 million BTC have been mined, about 95.7% of the 21 million cap. Each new block's subsidy is 3.125 BTC, and the next halving comes at block 1,050,000, around April 2028. Network hashrate is about 0.9 ZH/s (it briefly passed 1 ZH/s in late 2025). There are about 25,000 reachable public nodes, roughly half of them reached over Tor.

Those numbers change, and the course dates every “current” figure. Another kind of number never changes: the 21 million cap, a halving every 210,000 blocks, a block every 10 minutes on average, and 1 BTC = one hundred million sats. They live in the rules every node runs, and [[supply]] shows how they are enforced.

One last thing, stated plainly: this course explains **how Bitcoin works**. It gives no investment advice and makes no price predictions. The “1 BTC = USD 100,000” you will see everywhere is only there to make the arithmetic easy.

## @analogy
Picture Bitcoin as a **public ledger copied by hand into thousands of households**.

Every household holds the full book, and every copy is identical. Someone who wants to pay writes a note (a transaction) and hands it to a neighbor, who hands it to their neighbors, and within seconds the whole village knows. The note carries a signature only the payer could have written (ownership).

Who copies the notes onto the next page? Every ten minutes the village runs a lottery: whoever first solves a laborious puzzle may write the next page and collects a prize (incentives). Each finished page is glued to the previous one and carries the previous page's “fingerprint”, so changing an old page means re-solving the puzzle for every page after it (order). When a new page arrives, every household checks it: are the signatures right, did anyone spend money that wasn't theirs, did the page-writer take too big a prize? A page that breaks the rules goes straight in the bin (rules).

The analogy breaks in two places. First, the real “village” is tens of thousands of computers around the world, with no mayor and nobody who can announce “the rules change today”. Second, “solving the puzzle” is not a contest of cleverness but of how much electricity and hardware you are willing to spend on blind guessing. It is a lottery you enter with computation, as [[mining]] explains.

## @misconceptions
- **“My bitcoin is stored in my wallet.”** — The coins are recorded on the shared ledger. The wallet stores the private keys that can move them. Losing the wallet app is fine; losing the keys (and their backup) is what loses the coins.
- **“You have to buy a whole bitcoin.”** — One BTC splits into a hundred million sats, and Alice's camera costs 100,000 of them. The protocol counts in whole sats anyway.
- **“Some company runs Bitcoin.”** — None does. The software is open source, and the rules are enforced by tens of thousands of independently run nodes. No person or company can change the rules on its own or freeze someone's coins.
- **“Press send and the money has arrived, irreversibly.”** — A freshly broadcast transaction is not in a block yet; it waits in nodes' mempools. Only after it enters a block does it start collecting confirmations, and each one makes it harder to undo.
- **“Bitcoin is completely anonymous.”** — Every transaction is public on the ledger. Addresses carry no names, but they can be traced and linked. Bitcoin is pseudonymous, not anonymous; see [[privacy]].

## @takeaways
- Electronic cash without a middleman must answer four questions, and Bitcoin answers them with four keys: ① Ownership, ② Order, ③ Rules, ④ Incentives.
- 1 BTC = $10^8$ sats. The course assumes 1 BTC = USD 100,000 (only for easy math), so Alice's 100,000-sat camera is about USD 100.
- A payment passes seven stations: keys → build and sign → broadcast → mempool → mining → validation → confirmations, and each station maps to a part of the course.
- Bitcoin's novelty lies in no single part, but in fitting the parts together into one working whole without a middleman.
- The course's example mnemonics are public. Never send real coins to those addresses.

## @quiz
1. Alice pays Bob 100,000 sats. At the course's illustrative price (1 BTC = USD 100,000), roughly how much is that?
   - [ ] USD 1
   - [ ] USD 10
   - [x] USD 100
   - [ ] USD 1,000
   > 100,000 sats = 0.001 BTC, and 0.001 × USD 100,000 = USD 100. Or use 1 sat = USD 0.001 directly. Remember the price is only there to make the arithmetic easy.
2. Alice's signature is perfectly genuine. Why is Key ② — Order still needed?
   - [ ] Because signatures can be forged
   - [x] Because Alice can sign the same coin to two people, both signatures verify, and someone has to decide which payment came first
   - [ ] Because signatures are too big to fit in a block
   - [ ] Because Bob cannot read signatures
   > A signature proves “Alice authorized this” but not “Alice didn't also pay the same coin to someone else”. Deciding which came first, so the whole network accepts only one, is the job of the order key.
3. A miner builds a block that pays itself an extra 100 BTC of reward. What is most likely to happen?
   - [ ] If the block's proof of work is valid, everyone accepts it
   - [ ] Developers meet and vote on it
   - [x] Every node checking the rules sees the excess reward and rejects the block
   - [ ] The other miners split the 100 BTC
   > This is Key ③ — Rules: every node checks every rule independently. However much work a block carries, a rule-breaking block is worthless.
4. Which of these is **not** a station a bitcoin payment passes through?
   - [ ] Waiting in nodes' mempools
   - [ ] Being packed into a block by a miner
   - [x] Being reviewed and approved by an issuing bank
   - [ ] Being independently validated by full nodes
   > Nowhere along the path is there an institution that approves payments. Broadcasting, waiting, packing and validating are all done by independent nodes and miners.
5. Which statement about wallets is correct?
   - [ ] The wallet app contains the bitcoin itself, so losing the phone loses the coins
   - [x] The wallet keeps private keys; as long as their backup survives, the coins can be restored in another wallet
   - [ ] A wallet is an account that a Bitcoin company issues to users
   - [ ] Each wallet can receive only one payment
   > The coins live on the public ledger; the wallet manages the private keys that can sign them away. That is why the backup (usually a mnemonic phrase) is the thing to protect; see [[wallets]] and [[security]].

## @further
- [The Bitcoin whitepaper](https://bitcoin.org/bitcoin.pdf) — nine pages; the last lesson of Stage 0 walks through it section by section.
- [Mastering Bitcoin, 3rd edition (open source)](https://github.com/bitcoinbook/bitcoinbook) — the most complete technical introduction, a good companion to this course.
- [learnmeabitcoin](https://learnmeabitcoin.com/) — richly illustrated explanations of the technical details, great alongside the Principles tier.
- [mempool.space block explorer](https://mempool.space/) — watch the mempool, blocks and fees live; visit each station as you learn it.
- [Bitcoin Wiki](https://en.bitcoin.it/wiki/Main_Page) — a community-maintained technical encyclopedia for terms and history.

## @next
The map is on the table, but one more basic question hasn't been asked: **what is money in the first place?** Shells, gold and paper have all served as money. Why did people accept them, and where did each one fall short? The next lesson, [[money]], starts there.
