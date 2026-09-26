---
id: utxo
prereqs: keys-addresses, wallets, send-receive, tx-journey, signatures
demo: utxo
---

# The UTXO Model: No Balances, Only Digital Banknotes

## @hook
Bitcoin has no accounts and no balances. It has **coins**: each one is an amount plus a lock. A transaction destroys some coins whole and creates new ones, and the “balance” in your wallet is just a sum your software adds up. Once you see this, fees, change, double-spends, and privacy all make sense.

## @bridge
Stage 3 gave us the tools: hashes, keys, [[signatures]], and [[merkle-trees]]. Stage 4 opens up the transaction itself. In [[wallets]] we said a balance is “the sum of your UTXOs” without asking what a UTXO is, and in [[tx-journey]] we followed Alice's payment from the outside. Now we look inside it. This lesson forges Key ① — Ownership (every coin carries its own lock) and Key ③ — Rules (every node checks that the coins being spent exist and that no money is created), and it is where the double-spend problem from [[digital-cash]] finally dies.

## @intuition
### Coins, not a number

Your bank account is one number. Spend 30 out of 100 and the bank overwrites it with 70. Bitcoin has nothing like that. No file anywhere says “Alice: 125,000 sats”.

What exists instead is a big collection of separate **coins**. Each coin is an amount, locked so that only a specific key can open it. The technical name is **UTXO**, an *unspent transaction output*: a coin was created as an *output* of some earlier *transaction*, and it is still *unspent*.

> [!ALICE] Alice's wallet, before the camera purchase
> Alice's wallet shows “125,000 sats”. On chain, that is two separate coins: **80,000 sats** withdrawn from an exchange and **45,000 sats** Alice's brother paid back. Each is locked to a different one of Alice's addresses. The number 125,000 appears nowhere on the blockchain; the wallet adds $80{,}000 + 45{,}000$ by itself.

Coins behave like banknotes with two strict rules:

1. **You spend a coin whole or not at all.** You cannot tear 100,000 sats off an 80,000-sat coin, and you cannot take 20,000 out of it and leave the rest where it was.
2. **What you don't pay out comes back as change.** If the coins you hand in are worth more than the payment, you create a new coin for yourself with the difference.

### Alice pays Bob, drawn as coins

To pay Bob 100,000 sats, Alice's wallet has to use **both** coins, since neither is big enough alone. It hands in 125,000 sats of coins and creates two new ones: 100,000 for Bob and 23,955 back to a fresh address of Alice's. The remaining 1,045 sats are not written anywhere. That gap is the fee, and the miner who includes the transaction collects it.

<figure>
<svg viewBox="0 0 680 270" role="img" aria-label="Alice's transaction destroys two coins and creates two new ones">
<defs><marker id="utxo-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="105" y="24" text-anchor="middle" class="fx-t-sm">spent (destroyed)</text>
<text x="575" y="24" text-anchor="middle" class="fx-t-sm">created (new coins)</text>
<rect x="20" y="40" width="170" height="62" rx="10" class="fx-blue"/>
<text x="105" y="67" text-anchor="middle" class="fx-t-b">80,000 sats</text>
<text x="105" y="88" text-anchor="middle" class="fx-t-sm">coin c832…64b3:1</text>
<rect x="20" y="140" width="170" height="62" rx="10" class="fx-blue"/>
<text x="105" y="167" text-anchor="middle" class="fx-t-b">45,000 sats</text>
<text x="105" y="188" text-anchor="middle" class="fx-t-sm">coin bf41…934f:0</text>
<rect x="255" y="70" width="170" height="104" rx="12" class="fx-hl"/>
<text x="340" y="102" text-anchor="middle" class="fx-t-b">Alice's transaction</text>
<text x="340" y="124" text-anchor="middle" class="fx-mono">b8f86e…a99b</text>
<text x="340" y="148" text-anchor="middle" class="fx-t-sm">in 125,000 · out 123,955</text>
<line x1="190" y1="71" x2="252" y2="104" class="fx-line" marker-end="url(#utxo-en-ah1)"/>
<line x1="190" y1="171" x2="252" y2="140" class="fx-line" marker-end="url(#utxo-en-ah1)"/>
<rect x="490" y="36" width="170" height="60" rx="10" class="fx-ok"/>
<text x="575" y="62" text-anchor="middle" class="fx-t-b">Bob · 100,000</text>
<text x="575" y="82" text-anchor="middle" class="fx-t-sm">new coin b8f8…a99b:0</text>
<rect x="490" y="116" width="170" height="60" rx="10" class="fx-ok"/>
<text x="575" y="142" text-anchor="middle" class="fx-t-b">Alice · 23,955</text>
<text x="575" y="162" text-anchor="middle" class="fx-t-sm">change b8f8…a99b:1</text>
<rect x="490" y="202" width="170" height="50" rx="10" class="fx-box2"/>
<text x="575" y="224" text-anchor="middle" class="fx-t-b">fee · 1,045</text>
<text x="575" y="242" text-anchor="middle" class="fx-t-sm">not an output: the gap</text>
<line x1="425" y1="100" x2="487" y2="68" class="fx-line-ok" marker-end="url(#utxo-en-ah1)"/>
<line x1="425" y1="130" x2="487" y2="144" class="fx-line-ok" marker-end="url(#utxo-en-ah1)"/>
<line x1="425" y1="160" x2="487" y2="224" class="fx-line fx-dash" marker-end="url(#utxo-en-ah1)"/>
</svg>
<figcaption>Figure 1 · Alice's real transaction as a flow of coins. Two whole coins go in and die; two brand-new coins come out. The fee has no box of its own — it is whatever the outputs leave unclaimed.</figcaption>
</figure>

There is no “fee” field in a Bitcoin transaction. The fee is defined by subtraction:

$$
\text{fee} = \sum \text{inputs} - \sum \text{outputs}
$$

- $\sum \text{inputs}$: the total value of the coins being spent (read from the coins themselves, not from the transaction);
- $\sum \text{outputs}$: the total value of the new coins the transaction creates;
- $\text{fee}$: the difference, which the miner may claim. It can be zero, but it can never be negative.

> [!EXAMPLE] Alice's fee, computed
> $$\begin{aligned} \text{fee} &= (80{,}000 + 45{,}000) - (100{,}000 + 23{,}955) \\ &= 125{,}000 - 123{,}955 = 1{,}045\ \text{sat} \end{aligned}$$
> Alice's transaction is 209 virtual bytes long, so the **fee rate** is $1{,}045 / 209 = 5$ sat/vB. At the course's illustrative price of USD 100,000 per BTC, the fee is about USD 1.05.

> [!THINK] After paying Bob, Alice wants to pay Carol 30,000 sats. Which coins are left, and what will the transaction look like?
> Predict before you open the answer.
> ---
> Alice now owns exactly one coin: the 23,955-sat change. That is less than 30,000, so there is **no way** to pay Carol until more money arrives. The old 80,000 and 45,000 coins no longer exist; they were destroyed when Bob was paid. A wallet that still “saw” them would be trying to double-spend, and every node would refuse.

## @mechanics
### ① Anatomy of a coin, and of an input that spends it

Every output in every transaction has two fields:

- **value**: an 8-byte integer number of satoshis. Alice's first coin holds 80,000.
- **scriptPubKey**: the *lock*, a short program saying what it takes to spend the coin. Alice's first coin is locked by the 22 bytes `0014 5d49b61f…9668a6f6`, which means “whoever presents a public key hashing to `5d49…a6f6` plus a valid signature from it”. [[script]] explains how such locks run.

An output has no name tag of its own. It is identified by where it was born: the txid of the transaction that created it, plus its position in that transaction's output list. This pair is called an **outpoint** and is written `txid:vout`. Alice's first coin is `c832854b…359f64b3:1`, the second output (index 1) of transaction `c832…64b3`.

An **input** does not contain money. It contains a *pointer* to a coin and the *key* that opens it:

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="An input points to an earlier output by txid and index">
<defs><marker id="utxo-en-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="20" y="26" class="fx-t-b">earlier transaction c832…64b3</text>
<rect x="20" y="38" width="120" height="44" rx="6" class="fx-box2"/><text x="80" y="65" text-anchor="middle" class="fx-t-sm">output #0 …</text>
<rect x="150" y="38" width="120" height="44" rx="6" class="fx-blue"/><text x="210" y="58" text-anchor="middle" class="fx-t-b">output #1</text><text x="210" y="75" text-anchor="middle" class="fx-t-sm">the coin</text>
<rect x="290" y="38" width="160" height="44" rx="6" class="fx-blue"/><text x="370" y="58" text-anchor="middle" class="fx-t">value</text><text x="370" y="75" text-anchor="middle" class="fx-mono">80,000 sat</text>
<rect x="460" y="38" width="200" height="44" rx="6" class="fx-hl"/><text x="560" y="58" text-anchor="middle" class="fx-t">scriptPubKey (lock)</text><text x="560" y="75" text-anchor="middle" class="fx-mono">0014 5d49…a6f6</text>
<text x="20" y="140" class="fx-t-b">Alice's transaction b8f8…a99b · input #0</text>
<rect x="20" y="152" width="170" height="54" rx="6" class="fx-purple"/><text x="105" y="174" text-anchor="middle" class="fx-t">prev txid</text><text x="105" y="194" text-anchor="middle" class="fx-mono">c832…64b3</text>
<rect x="200" y="152" width="80" height="54" rx="6" class="fx-purple"/><text x="240" y="174" text-anchor="middle" class="fx-t">vout</text><text x="240" y="194" text-anchor="middle" class="fx-mono">1</text>
<rect x="290" y="152" width="250" height="54" rx="6" class="fx-ok"/><text x="415" y="174" text-anchor="middle" class="fx-t">witness (the key)</text><text x="415" y="194" text-anchor="middle" class="fx-t-sm">signature + public key</text>
<rect x="550" y="152" width="110" height="54" rx="6" class="fx-box2"/><text x="605" y="174" text-anchor="middle" class="fx-t">nSequence</text><text x="605" y="194" text-anchor="middle" class="fx-mono">fffffffd</text>
<path d="M150,152 C150,118 210,118 210,86" class="fx-line-hl" marker-end="url(#utxo-en-ah2)"/>
<text x="160" y="118" class="fx-t-hl">points to</text>
</svg>
<figcaption>Figure 2 · An input carries no amount. It names a coin by outpoint (txid + index) and supplies the key for that coin's lock. The node looks the amount up itself.</figcaption>
</figure>

Two consequences follow. First, **an input's value is never written in the spending transaction.** A node learns it by looking up the outpoint. (That is why hardware wallets must be told the amounts separately, a story for [[sighash]] and [[psbt]].) Second, coins form a graph: every coin was created by one transaction and can be destroyed by at most one later transaction. Follow the pointers backwards and every chain ends at a coinbase transaction, where new coins enter the system ([[coinbase]]).

### ② The UTXO set: all a node needs to validate

A full node keeps the whole chain, about 770 GB of blocks as of Sept 2026. To decide whether a *new* transaction is valid, though, it only needs a much smaller index: the list of every coin that currently exists. This is the **UTXO set**. Each entry maps an outpoint to its value, its lock, and the height it was created at.

When a transaction arrives, the node checks, among other rules:

1. every input points to an entry **in the UTXO set** (an existing, unspent coin);
2. no outpoint appears **twice** in the transaction, or in two transactions of the same block;
3. $\sum \text{outputs} \le \sum \text{inputs}$, and every value lies between 0 and 21 million BTC;
4. every input's key actually opens its coin's lock ([[script]]).

When a block is accepted, the set is updated in one move:

$$
U_{\text{new}} = \big(U_{\text{old}} \setminus \text{spent}\big) \cup \text{created}
$$

- $U_{\text{old}}$: the set of coins before the block;
- $\text{spent}$: every outpoint consumed by the block's inputs, which are deleted;
- $\text{created}$: every output of the block's transactions, which are inserted (except provably unspendable ones such as `OP_RETURN` outputs);
- $U_{\text{new}}$: the set the next block will be checked against.

For Alice's transaction: 2 coins leave, 2 enter, and the set's total value drops by exactly 1,045 sats, which reappears in the coinbase output that the miner writes.

<figure>
<svg viewBox="0 0 680 210" role="img" aria-label="The UTXO set before and after Alice's transaction is mined">
<defs><marker id="utxo-en-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="150" y="24" text-anchor="middle" class="fx-t-b">UTXO set before the block</text>
<text x="530" y="24" text-anchor="middle" class="fx-t-b">UTXO set after the block</text>
<rect x="30" y="38" width="240" height="34" rx="6" class="fx-blue"/><text x="150" y="60" text-anchor="middle" class="fx-t">c832…64b3:1 · Alice · 80,000</text>
<rect x="30" y="80" width="240" height="34" rx="6" class="fx-blue"/><text x="150" y="102" text-anchor="middle" class="fx-t">bf41…934f:0 · Alice · 45,000</text>
<rect x="30" y="122" width="240" height="34" rx="6" class="fx-box2"/><text x="150" y="144" text-anchor="middle" class="fx-t-sm">… ~166 million other coins …</text>
<rect x="410" y="38" width="240" height="34" rx="6" class="fx-bad"/><text x="530" y="60" text-anchor="middle" class="fx-t-bad">c832…64b3:1 deleted</text>
<rect x="410" y="80" width="240" height="34" rx="6" class="fx-bad"/><text x="530" y="102" text-anchor="middle" class="fx-t-bad">bf41…934f:0 deleted</text>
<rect x="410" y="122" width="240" height="34" rx="6" class="fx-ok"/><text x="530" y="144" text-anchor="middle" class="fx-t-ok">b8f8…a99b:0 · Bob · 100,000</text>
<rect x="410" y="164" width="240" height="34" rx="6" class="fx-ok"/><text x="530" y="186" text-anchor="middle" class="fx-t-ok">b8f8…a99b:1 · Alice · 23,955</text>
<line x1="285" y1="100" x2="398" y2="100" class="fx-line" marker-end="url(#utxo-en-ah3)"/>
<text x="340" y="90" text-anchor="middle" class="fx-t-sm">block</text>
</svg>
<figcaption>Figure 3 · A block edits the UTXO set: spent outpoints are deleted, new outputs inserted. A second transaction that points at c832…64b3:1 now fails rule 1, because that entry is gone.</figcaption>
</figure>

This is the whole answer to the double-spend. Nobody has to compare two payments and guess which is honest. The first one mined deletes the coin; the second then points at nothing. **Double-spend prevention is a lookup in a set**, and every node does it independently. What remains is agreeing on *which* transaction came first, and that is the job of mining ([[mining]]) and consensus.

::demo[utxo-validate]

> [!DEEP] When these checks had bugs
> Rule 3 was once incomplete. On 2010-08-15, block 74,638 contained a transaction whose outputs were so large that their sum overflowed a 64-bit integer and looked small, creating about 184 billion BTC. A fixed client was out within hours and the honest chain overtook the bad one the next day. In 2018 the duplicate-input check of rule 2 was found to have been skipped in one code path of some Bitcoin Core versions (CVE-2018-17144); it was patched and disclosed before anyone exploited it. Both are reminders that “no money from nothing” is only as strong as the code every node runs.

### ③ Change, fees, and dust

Because coins are spent whole, almost every payment has two outputs: one to the payee and one **change** output back to the payer. Good wallets send change to a **fresh address** (Alice's goes to `bc1qnrg5…qhc`), not back to the address the coin came from, for privacy reasons we come back to below.

> [!WARN] Forget the change and the miner keeps it
> The fee is whatever you leave unclaimed, so a transaction built by hand that pays Bob 100,000 from Alice's 125,000 **without** a change output pays a 25,000-sat fee, 24 times what Alice meant to pay. The network will happily accept it. People have lost large sums this way with hand-built transactions, which is why wallets warn about absurd fees and why Bitcoin Core refuses by default to broadcast a transaction whose fee rate looks absurdly high.

Which coins to spend is a real decision, because **inputs are the expensive part of a transaction**. A native SegWit (P2WPKH) input weighs about 68 vB; an output about 31 vB. So the fee depends mostly on how many coins you spend. That gives each coin an **effective value** at a given fee rate:

$$
v_{\text{eff}} = v - r \times s_{\text{in}}
$$

- $v$: the coin's value in sats;
- $r$: the fee rate you pay, in sat/vB;
- $s_{\text{in}}$: the size of one input spending that coin, in vB (68 for P2WPKH);
- $v_{\text{eff}}$: what the coin actually contributes to a payment once you pay for the space it takes.

> [!EXAMPLE] When a coin is worth less than nothing
> At $r = 5$ sat/vB, Alice's 80,000-sat coin contributes $80{,}000 - 5 \times 68 = 79{,}660$ sats. A 300-sat coin contributes $300 - 340 = -40$: spending it *costs* money. At $r = 1$ the same coin is worth $300 - 68 = 232$ and is worth spending again.

Coins too small to be worth spending are called **dust**. Bitcoin Core's relay policy refuses to relay transactions that *create* outputs below a dust threshold: 294 sats for a P2WPKH output and 546 sats for a P2PKH output (derived from a 3 sat/vB “dust relay fee”). That is policy, a local choice of nodes, not a consensus rule ([[policy-vs-consensus]]). Choosing which coins to spend, and the algorithms wallets use for it, are the subject of [[fees]].

### ④ UTXOs versus accounts, honestly compared

Ethereum and most later chains use the **account model**: the state is a table from addresses to balances (plus a counter called a nonce, and contract code and storage). A transaction says “move 30 from A to B”, and the network decreases one number and increases another. Neither design is simply better.

| | UTXO model (Bitcoin) | Account model (e.g. Ethereum) |
|---|---|---|
| What the state stores | a set of coins, each with value and lock | a balance (and nonce) per address |
| How a double-spend fails | the coin is no longer in the set | the nonce was already used, or the balance is too low |
| Paying one person | often 2+ inputs and a change output | one transfer, no change |
| Validating many transactions | independent coins can be checked in parallel | transactions touching one account must be ordered |
| Privacy by default | fresh address per coin and per change output is natural | activity piles up on one address |
| Programmable contracts | limited scripts attached to each coin | rich shared state that contracts can read and write |
| Wallet complexity | must track coins and choose which to spend | a single balance to read |

Bitcoin's choice fits its priorities: cheap, parallel, independent validation by many nodes, and simple rules about who owns what. The price is that contracts are harder to write, because every coin is a separate object with its own lock.

### ⑤ Why it matters now: set size and privacy

> [!FACT] The UTXO set as of Sept 2026
> There are about **166 million** UTXOs. The count peaked near 189 million in December 2024, during the wave of inscriptions and Runes that created huge numbers of tiny outputs, and has held around 165–169 million since mid-2025. Every one of them must be stored by every full node and looked up quickly, which is why node software caches as much of the set as it can in RAM.

That size is one reason the community cares about who creates outputs and how small they are. Each new output is a small permanent cost imposed on every node until someone spends it. SegWit's fee discount was partly designed to make *spending* coins, which shrinks the set, relatively cheaper than *creating* them ([[segwit]]). Research and tooling try to shrink the burden further: Bitcoin Core can load a UTXO snapshot to start a node faster (assumeUTXO), and proposals such as Utreexo would let nodes keep a compact cryptographic summary instead of the full set ([[node-types]]).

The coin model also shapes privacy. Look at Figure 1 as an outside observer, Eve. Two coins were spent together in one transaction, so Eve's first guess is that **both belonged to the same person**. That is the *common-input-ownership* heuristic. One output is a round 100,000 and the other an odd 23,955, so Eve guesses which is the payment and which is change. Chain-analysis firms run heuristics like these across the whole graph of coins; [[privacy]] shows how, and what defeats them.

## @analogy
Imagine a town where every banknote has a serial number and a small padlock, and anyone may print a note of any denomination. The town hall keeps a **public register** of every note still in circulation: its serial number, its amount, and which padlock is on it. It keeps no list of people's savings at all.

To pay, you bring your notes to the counter, open their padlocks in front of the clerk, and ask for them to be shredded. In exchange the clerk prints new notes: one for the person you are paying, locked with *their* padlock, and one for your change, locked with yours. The new notes add up to a little less than the shredded ones; the clerk keeps the difference as a fee. The register strikes out the old serial numbers and adds the new ones. If you come back later with a photocopy of a shredded note, the clerk looks up its serial number, finds it struck out, and sends you away. Nobody needs to remember what you did before.

Your “savings” are simply the notes whose padlocks you can open. Your wallet is the friend who counts them for you.

Where the analogy breaks: there is no town hall. Every full node keeps its own identical copy of the register and applies the same rules, so no clerk can be bribed or can freeze your notes. And the padlocks are not physical: they are small programs, and opening one means producing a digital signature, as the next lesson shows.

## @misconceptions
- **“My address holds a balance.”** — An address is a description of a lock. The chain stores individual coins locked with it; your balance is your wallet adding up the coins it can unlock.
- **“You can spend part of a UTXO and leave the rest.”** — A coin is spent whole. The part you don't pay out must come back as a new change output, or it becomes fee.
- **“The fee is a separate field that the network deducts.”** — No such field exists. The fee is $\sum\text{in} - \sum\text{out}$; leave out the change and the miner keeps it.
- **“The change goes back to the address I paid from.”** — Only if the wallet chooses so. Good wallets send change to a fresh address of yours; reusing addresses hurts your privacy.
- **“Nodes need the whole blockchain history in memory to catch double-spends.”** — They need only the UTXO set (about 166 million entries). A double-spend fails because the coin it points to is no longer in that set.
- **“Lots of small coins are as good as one big one.”** — Each coin costs about one input's worth of fees to spend. At high fee rates, small coins can be worth less than it costs to spend them.

## @takeaways
- Bitcoin's state is a **set of coins** (UTXOs), each with a value and a lock, identified by an outpoint `txid:vout`. There are no accounts or balances on chain.
- A transaction **destroys whole coins and creates new ones**; the difference $\sum\text{in} - \sum\text{out}$ is the fee (1,045 sats for Alice).
- Nodes validate by looking inputs up in the UTXO set and checking that no money is created; **a double-spend fails because its coin has already been deleted.**
- Inputs cost more space than outputs, so a coin's effective value is $v - r \times s_{\text{in}}$; tiny coins can become uneconomic dust.
- The UTXO model makes validation parallel and privacy easier, at the cost of harder-to-write contracts and wallets that must manage coins.

## @quiz
1. Alice owns two coins, 80,000 and 45,000 sats, and wants to pay Dave 50,000 sats. Which statement is true?
   - [ ] Alice can send 50,000 from the 125,000 balance and keep 75,000 in place
   - [x] Alice can spend the whole 80,000-sat coin and create a 50,000 output plus change, minus the fee
   - [ ] Alice must spend both coins because payments always use every coin in the wallet
   - [ ] Alice can split the 45,000 coin and add 5,000 from the other coin
   > Coins are spent whole. One 80,000-sat input is enough: 50,000 to Dave, the rest (minus the fee) as change. There is no on-chain balance to draw from, and nothing forces Alice to spend every coin.
2. A transaction spends coins of 80,000 and 45,000 sats and creates outputs of 100,000 and 23,955 sats. What fee does it pay?
   - [ ] 0, because the fee is set in a separate field
   - [ ] 23,955 sats
   - [x] 1,045 sats
   - [ ] 25,000 sats
   > The fee is implicit: $125{,}000 - 123{,}955 = 1{,}045$ sats. 25,000 would be the fee if the change output were forgotten.
3. After Alice's payment is mined, a transaction that spends the same 80,000-sat coin again reaches a node. Why is it rejected?
   - [ ] The node remembers Alice's IP address and blocks it
   - [ ] Miners vote to reject it
   - [x] Its input points to an outpoint that is no longer in the UTXO set
   - [ ] Its signature must be different from the first one
   > The first transaction deleted `c832…64b3:1` from the UTXO set. The new one points at nothing, so it fails the very first check, however valid its signature is.
4. A transaction has 1 input and 3 outputs, none of them `OP_RETURN`. When it is mined, how does the number of UTXOs change?
   - [ ] It shrinks by 1
   - [ ] It stays the same
   - [x] It grows by 2
   - [ ] It grows by 3
   > One coin is deleted and three are created: $-1 + 3 = +2$. Consolidating many coins into one does the opposite and shrinks the set.
5. At a fee rate of 5 sat/vB, why might a wallet refuse to spend a 300-sat P2WPKH coin?
   - [ ] Coins under 1,000 sats are invalid by consensus
   - [x] The input would add about 68 vB, costing 340 sats, more than the coin is worth
   - [ ] The coin's signature would be too large to fit in a block
   - [ ] Small coins can only be spent by miners
   > Effective value $= 300 - 5 \times 68 = -40$ sats. Spending it lowers the payment's value. At 1 sat/vB it becomes worth spending again. Consensus has no minimum coin size; dust limits are relay policy.

## @further
- [Bitcoin whitepaper §9, Combining and Splitting Value](https://bitcoin.org/bitcoin.pdf) — Satoshi's two-paragraph description of inputs, outputs, and change.
- [learnmeabitcoin: UTXO](https://learnmeabitcoin.com/technical/transaction/utxo/) — clear diagrams of outpoints, the UTXO set, and how transactions chain.
- [Mastering Bitcoin, chapter 6: Transactions](https://github.com/bitcoinbook/bitcoinbook/blob/develop/ch06_transactions.adoc) — inputs, outputs, and change in depth, with real examples.
- [Bitcoin Core: CVE-2018-17144 full disclosure](https://bitcoincore.org/en/2018/09/20/notice/) — the duplicate-input bug, told by the people who fixed it.
- [Bitcoin wiki: value overflow incident](https://en.bitcoin.it/wiki/Value_overflow_incident) — the 2010 bug that created 184 billion BTC for a day.

## @next
Every coin carries a lock, and every input carries a key. But what exactly is that lock, and how does a node decide that a key fits? The next lesson, [[script]], opens the lock: a tiny stack machine that every node runs — and we will run Satoshi's 2009 payment to Hal Finney through it, signature check included.
