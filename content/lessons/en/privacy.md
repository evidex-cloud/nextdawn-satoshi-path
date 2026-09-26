---
id: privacy
prereqs: utxo, fees, p2p
demo: privacy
---

# On-Chain Privacy: Pseudonymous, Not Anonymous

## @hook
Not one byte of Alice's payment to Bob spells Alice's name. Yet once Eve knows that a single address belongs to Alice, the public ledger lets Eve work out which other coins Alice holds, whom Alice paid, and where the change went. This lesson takes Eve's tricks apart — and shows how to stop handing Eve clues.

## @bridge
[[bitcoin-world]] looked at who holds how much bitcoin; this stage turns to what the chain itself reveals about holders. In [[utxo]], transactions were digital banknotes changing hands; in [[fees]], Alice's wallet combined two coins to pay Bob. That flow of coins is public to the whole world and kept forever. This lesson asks: **from that public graph alone, how much can a stranger learn about you?** It looks at the other side of Key ① — Ownership: the ledger must prove who may spend a coin without also saying who that person is. It also touches Key ③ — Rules: coins that can be traced can be treated differently, which erodes the principle that one coin is as good as any other (fungibility).

## @intuition
### A public ledger with hidden names

A bank's ledger is **private but full of names**: every transfer you make sits under your account name, visible only to the bank and regulators. Bitcoin flips both: the ledger is **completely public but has no names**. Anyone who opens mempool.space can see the amount, inputs, outputs, and time of every transaction — but not “this is Jane's money”.

This is called **pseudonymity**. An address is like a pen name: while nobody knows who is behind it, you are invisible; once someone matches the pen name to you, everything you ever wrote under it — and everything you will write — is attributed to you. Bitcoin's ledger cannot be edited, so that match, **once made, is permanent**. A transfer nobody cares about today may be tied to you ten years from now by a data breach or a new analysis technique.

What Eve can read straight off Alice's transaction:

| Public on chain | Not on chain |
|---|---|
| Two inputs: 80,000 and 45,000 sats, with their addresses | Alice's name |
| Two outputs: 100,000 and 23,955 sats, with their addresses | That the money bought a camera |
| Fee 1,045 sats, fee rate 5 sat/vB, confirmation time | Alice's IP address (though the network layer may leak it — see below) |
| Where each coin came from: which earlier transaction created it | Which output is the change (Eve can only guess) |

The second column is what Eve fills in by reasoning. Eve has a few rules that work most of the time, called **heuristics**: not proofs, just rules of thumb that usually hold.

### Eve's first trick: all inputs of a transaction share one owner

Alice's transaction spends two coins: the 80,000-sat coin withdrawn from an exchange, and the 45,000-sat coin Alice's brother paid back. Spending a coin takes a signature from that address's private key. Both inputs are signed, and the simplest explanation is that **one wallet holds both keys**.

This is the **common-input-ownership heuristic**: all inputs of a transaction are assumed to belong to one owner. Eve therefore groups `bc1qt4ym…` and `bc1q2ahc…` together. If the exchange — or anyone who buys the exchange's data — knows that `bc1qt4ym…` is Alice's real-name withdrawal address, the coin from Alice's brother is now tied to Alice too.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Eve clusters Alice's addresses">
<defs><marker id="privacy-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="105" y="40" text-anchor="middle" class="fx-t-sm">from an exchange (KYC)</text>
<rect x="30" y="50" width="150" height="44" rx="8" class="fx-hl"/><text x="105" y="70" text-anchor="middle" class="fx-t-b">A1 · 80,000</text><text x="105" y="86" text-anchor="middle" class="fx-mono">bc1qt4ym…</text>
<rect x="30" y="150" width="150" height="44" rx="8" class="fx-hl"/><text x="105" y="170" text-anchor="middle" class="fx-t-b">A2 · 45,000</text><text x="105" y="186" text-anchor="middle" class="fx-mono">bc1q2ahc…</text>
<text x="105" y="214" text-anchor="middle" class="fx-t-sm">brother's repayment</text>
<rect x="262" y="92" width="130" height="64" rx="10" class="fx-box2"/><text x="327" y="118" text-anchor="middle" class="fx-t-b">Alice's tx</text><text x="327" y="138" text-anchor="middle" class="fx-mono">b8f86e…a99b</text>
<line x1="180" y1="72" x2="260" y2="112" class="fx-line-hl" marker-end="url(#privacy-en-ah1)"/>
<line x1="180" y1="172" x2="260" y2="136" class="fx-line-hl" marker-end="url(#privacy-en-ah1)"/>
<text x="218" y="130" text-anchor="middle" class="fx-t-hl">①</text>
<rect x="490" y="50" width="160" height="44" rx="8" class="fx-blue"/><text x="570" y="70" text-anchor="middle" class="fx-t-b">Bob · 100,000</text><text x="570" y="86" text-anchor="middle" class="fx-t-sm">round → payment?</text>
<rect x="490" y="150" width="160" height="44" rx="8" class="fx-hl"/><text x="570" y="170" text-anchor="middle" class="fx-t-b">change · 23,955</text><text x="570" y="186" text-anchor="middle" class="fx-mono">bc1qnrg5…</text>
<line x1="392" y1="112" x2="488" y2="74" class="fx-line" marker-end="url(#privacy-en-ah1)"/>
<line x1="392" y1="136" x2="488" y2="170" class="fx-line-hl" marker-end="url(#privacy-en-ah1)"/>
<text x="442" y="172" text-anchor="middle" class="fx-t-hl">②</text>
<text x="340" y="236" text-anchor="middle" class="fx-t">orange = one person in Eve's eyes: ① common input ② change detection</text>
</svg>
<figcaption>Figure 1 · Starting from one KYC withdrawal address, two heuristics chain three of Alice's addresses together. Bob's address is not in the cluster, but Eve now knows Alice paid it 100,000 sats.</figcaption>
</figure>

### Eve's second trick: guess which output is the change

A UTXO must be spent whole, so nearly every payment has a **change output** returning to the payer ([[utxo]]). If Eve guesses the change correctly, Eve adds it to Alice's cluster and watches where it goes next.

In Alice's transaction two clues point at 23,955 sats: 100,000 is round, which looks like a price a person chose; and 23,955 is smaller than both inputs — had it been the payment, the 45,000-sat coin alone would have covered it, and the wallet would not have added a second coin. The small experiment below parses the raw bytes of Alice's transaction and lays out each of Eve's clues.

::demo[privacy-change]

> [!ALICE] Bob is watching too
> Chain analysis isn't only for professional firms. Bob knows which output is Bob's own, so at a glance Bob can tell that the remaining 23,955-sat output is Alice's change, and that Alice held at least 125,000 sats. If Alice pays rent with that change next month, Bob can watch it happen on a block explorer. Pay cash for a used camera and the seller never learns how much is left in your wallet.

> [!THINK] Alice doesn't want anyone to know both coins are Alice's. Could Alice have paid with just one of them?
> Do the arithmetic before revealing the answer.
> ---
> No. Payment plus fee is $100{,}000 + 1{,}045 = 101{,}045$ sats; neither 80,000 nor 45,000 is enough, so both coins had to be spent together — which exposes them as one owner's. Every workaround costs something: paying Bob in two transactions still lets timing and amounts be matched; or Alice could wait until Bob supports PayJoin, where Bob adds one of Bob's own coins to the transaction and breaks the “all inputs share an owner” premise. The next lesson, [[privacy-tools]], is about exactly these tools.

## @mechanics
### ① Clustering: assembling addresses into “entities”

The core algorithm of chain analysis is simple. Treat each address as a node; whenever a heuristic says “these two belong to one person”, connect them. Each connected group is a **cluster**, which the analyst treats as one entity: a person, an exchange, a merchant. In practice it is a union-find data structure, and a single server can process hundreds of millions of addresses.

The common-input heuristic is the strongest, and it was spotted early. Satoshi's whitepaper already warns in section 10 that multi-input transactions necessarily reveal that their inputs had the same owner, and that this linking can't be avoided; the suggested partial remedy is a fresh key pair for every transaction. In 2013, Meiklejohn et al.'s paper “A Fistful of Bitcoins” combined common-input and change detection to cluster the chain, then labelled clusters by transacting with exchanges and merchants — the basic playbook the industry still follows.

Clusters snowball. One **consolidation**, in which a wallet sweeps 50 small UTXOs into a single transaction, links 50 addresses in one stroke — addresses that may have come from a salary, a friend's transfer, and a second-hand sale.

The heuristic can also be wrong. **CoinJoin** (many people put inputs into one transaction) and **PayJoin** (the recipient contributes an input too) both break the “all inputs share an owner” premise. Analysts try to recognize CoinJoins, for instance by counting equal outputs; a PayJoin looks exactly like an ordinary payment and is much harder to spot. In the game under “Try it yourself” after this section, T6 and T7 are these two cases.

### ② Change detection: every clue is a probability

Common change clues:

- **Round amounts**: payments tend to be round numbers a person picked (100,000 sats, or USD 100); change is whatever is left over.
- **Unnecessary input**: an output smaller than every input looks like change — had it been the payment, the wallet wouldn't have needed so many coins.
- **Script type**: wallets usually send change to the same address type as their inputs. If the inputs are P2WPKH and one output is P2TR, the P2TR output is more likely the recipient's.
- **Fresh vs reused addresses**: an address never seen on chain before looks like change; recipients sometimes reuse addresses.
- **Wallet fingerprints**: the transaction version, nSequence, nLockTime, output ordering, fee-rate precision, signature length and similar details reveal which wallet software built the transaction. The change will usually be spent by that same software later.

Each clue is only a probability. The principled way to combine them is Bayes' rule in odds form:

$$
\frac{P(C_1 \mid E)}{P(C_0 \mid E)} = \frac{P(C_1)}{P(C_0)} \times \prod_{i} \frac{P(E_i \mid C_1)}{P(E_i \mid C_0)}
$$

- $C_1$, $C_0$: the two hypotheses “output 1 is the change” and “output 0 is the change”;
- $E_i$: the $i$-th clue (say, “output 0 is a round amount”); $E$ is all the clues together;
- $\dfrac{P(C_1)}{P(C_0)}$: the prior odds before any clue — usually 1 for two outputs;
- $\dfrac{P(E_i \mid C_1)}{P(E_i \mid C_0)}$: clue $i$'s **likelihood ratio** — how many times more likely this clue is if output 1 is the change than if it isn't. Multiplying them assumes the clues are independent, which is only roughly true.

> [!EXAMPLE] How sure can Eve be about Alice's transaction?
> For illustration, say the round-amount clue has likelihood ratio 4 and the unnecessary-input clue has ratio 3 (real values would be estimated by analysis firms from large datasets; these are only examples). Both outputs are P2WPKH, so script type has ratio 1 and tells Eve nothing.
> $$\begin{aligned} \text{posterior odds} &= 1 \times 4 \times 3 \times 1 = 12 \\ \Rightarrow\quad P(\text{23,955 is change}) &= \frac{12}{1 + 12} \approx 92.3\% \end{aligned}$$
> Two crude clues already make Eve more than 90% sure.

To measure how much uncertainty is left, use entropy:

$$
H = -\sum_{i} p_i \log_2 p_i \qquad |S|_{\text{eff}} = 2^{H}
$$

- $p_i$: the probability Eve assigns to candidate $i$ (here, “which output is the change”);
- $H$: the remaining uncertainty in bits; 1 bit equals one fair coin flip;
- $|S|_{\text{eff}}$: the **effective anonymity set** — the number of equally likely candidates Eve would effectively be guessing among.

Before the clues, the two outputs are 50/50: $H = 1$ bit and the effective set is 2. After them, $p = 0.923$:

$$
\begin{gathered}
H = -(0.923 \log_2 0.923 + 0.077 \log_2 0.077) \approx 0.39\ \text{bits}, \\
2^{0.39} \approx 1.3
\end{gathered}
$$

Of the two candidates, only about 1.3 effectively remain. Privacy tools exist to push that number back up.

### ③ Address reuse, amounts, and timing

**Address reuse** is the cheapest leak of all. Give one receive address to ten people and those ten payments are linked on chain for everyone to see; anyone can total up what you received. Reuse also has a security cost: the first spend from an address reveals its public key, and any coins still sitting there stay exposed — the quantum lesson explains why that matters ([[quantum]]). HD wallets hand out a fresh address for every payment automatically ([[hd-wallets]]); it is the cheapest good habit there is.

A **dust attack** exploits consolidation. The attacker sends a tiny amount (a few hundred sats) to thousands of addresses, then waits: whenever a wallet spends that dust together with other coins, the common-input heuristic links the addresses.

> [!WARN] Don't rush to spend a tiny deposit from nowhere
> A few hundred unexpected sats may well be a dust attack. Most modern wallets can **freeze** a UTXO — mark it “do not spend” — so automatic coin selection never mixes it into another transaction.

**Amounts and timing** link transactions too. Withdraw 0.12345678 BTC from an exchange and have an address receive about 0.1234 BTC minutes later, and the two are probably the same person. A payment worth an exact number of dollars reveals the exchange rate at the time, and therefore roughly the date. Sending at the same hours every day reveals your time zone. A **peel chain** is another classic pattern: a large coin pays out a small amount, the change moves on, pays out another, and so on — the analyst simply follows the change down the chain.

### ④ Off-chain leaks: the network, light wallets, and KYC

The on-chain graph isn't the only source of data.

**The network layer.** When your node tells its neighbors about a new transaction, they see your IP. Spy nodes connect to thousands of nodes at once: whoever announces a transaction **first** is the most likely originator. BIP324 encrypted transport (on by default since Core 27.0) stops passive eavesdroppers on the wire, but not a directly connected peer that is itself a spy ([[p2p]]). Running your node behind Tor or I2P is what separates a transaction from your IP.

**Light wallets.** A wallet that doesn't run its own node has to ask someone “any news for these addresses?” Connecting to an Electrum server hands the operator all your addresses together with your IP. The old BIP37 Bloom filters were meant to hide your addresses and barely did. BIP157/158 compact block filters turn it around: the client downloads filters and decides locally which blocks matter, so the server never learns your addresses ([[node-types]]). The complete fix is connecting to your own node ([[run-node]]).

**KYC and counterparties.** A KYC exchange ties your identity to your withdrawal and deposit addresses; those databases can be subpoenaed or breached. Counterparties like Bob, and any web page where you once posted an address, are further ways in. One is enough: once a single address is identified, the whole cluster's past and future activity is exposed with it.

<figure>
<svg viewBox="0 0 680 260" role="img" aria-label="Four layers of privacy leaks and their defenses">
<text x="170" y="22" text-anchor="middle" class="fx-t-b">Where it leaks</text>
<text x="510" y="22" text-anchor="middle" class="fx-t-b">Main defenses</text>
<rect x="20" y="34" width="300" height="46" rx="8" class="fx-hl"/><text x="170" y="54" text-anchor="middle" class="fx-t-b">Transaction graph</text><text x="170" y="71" text-anchor="middle" class="fx-t-sm">common inputs, change, address reuse</text>
<rect x="20" y="88" width="300" height="46" rx="8" class="fx-purple"/><text x="170" y="108" text-anchor="middle" class="fx-t-b">Amounts and timing</text><text x="170" y="125" text-anchor="middle" class="fx-t-sm">round amounts, habits, peel chains</text>
<rect x="20" y="142" width="300" height="46" rx="8" class="fx-blue"/><text x="170" y="162" text-anchor="middle" class="fx-t-b">Network layer</text><text x="170" y="179" text-anchor="middle" class="fx-t-sm">IP, first broadcaster, address queries</text>
<rect x="20" y="196" width="300" height="46" rx="8" class="fx-bad"/><text x="170" y="216" text-anchor="middle" class="fx-t-b">Off-chain identity</text><text x="170" y="233" text-anchor="middle" class="fx-t-sm">exchange KYC, counterparties, posted addresses</text>
<rect x="360" y="34" width="300" height="46" rx="8" class="fx-box"/><text x="510" y="62" text-anchor="middle" class="fx-t">fresh addresses, coin control, CoinJoin, PayJoin</text>
<rect x="360" y="88" width="300" height="46" rx="8" class="fx-box"/><text x="510" y="116" text-anchor="middle" class="fx-t">Lightning for small payments; don't merge</text>
<rect x="360" y="142" width="300" height="46" rx="8" class="fx-box"/><text x="510" y="170" text-anchor="middle" class="fx-t">your own node, Tor / I2P, compact filters</text>
<rect x="360" y="196" width="300" height="46" rx="8" class="fx-box"/><text x="510" y="224" text-anchor="middle" class="fx-t">keep KYC coins separate from the rest</text>
<line x1="320" y1="57" x2="358" y2="57" class="fx-line fx-dash"/><line x1="320" y1="111" x2="358" y2="111" class="fx-line fx-dash"/><line x1="320" y1="165" x2="358" y2="165" class="fx-line fx-dash"/><line x1="320" y1="219" x2="358" y2="219" class="fx-line fx-dash"/>
</svg>
<figcaption>Figure 2 · Privacy is a barrel whose water level is set by its shortest stave. Perfect on-chain habits don't help if you receive to a KYC exchange address or broadcast in the clear.</figcaption>
</figure>

### ⑤ The analysis industry, fungibility, and good habits (as of 2026)

Chain analysis is a business. Firms sell clustering and labels to exchanges, payment companies and law enforcement; exchanges use these tools for “transaction monitoring” and give each deposit a risk score. There are legitimate uses, such as tracing stolen funds and investigating ransomware. There is also a cost: heuristics misfire, and ordinary users can have funds frozen or questioned because of something that happened several hops back. When a coin is treated differently because of its history, it is no longer fully interchangeable with other coins — **fungibility** suffers.

Protecting financial privacy and obeying the law are not in conflict. Salaries, business dealings and medical bills were never meant to be browsable by the neighbors; in Bitcoin there is an extra layer of **personal safety**, because letting strangers know how much you hold can invite extortion or a home invasion ([[security]]). Laws on privacy tools differ between countries; paying your taxes and keeping records of where your funds came from is necessary everywhere.

> [!FACT] As of Sept 2026
> Of roughly 25,000 reachable nodes, about half are served over Tor. Bitcoin Core 31.0 (April 2026) added a `-privatebroadcast` option that broadcasts your own transactions only over Tor/I2P; 31.1 fixed an IP leak in that feature.

A few practical, entirely lawful habits:

1. **Use a fresh address for every payment you receive.** HD wallets do this by default; don't post the same address everywhere.
2. **Label your coins and use coin control.** Keep coins withdrawn from KYC exchanges apart from coins of other origins, and don't merge them casually to save on fees.
3. **Freeze unexplained tiny deposits** to defeat dust attacks.
4. **Connect to your own node, or go through Tor;** with light wallets, prefer compact block filters.
5. **Make small, frequent payments over Lightning** ([[lightning]]); they don't touch the chain.
6. **Assume all on-chain data is public and permanent.** Before posting an address, think about what it will tie to you.

These habits stop most casual snooping. They can't stop structural leaks like “both coins must be spent together”. Breaking Eve's heuristics on purpose needs the dedicated tools of the next lesson.

## @analogy
Bitcoin's ledger is like a city blanketed with public license-plate cameras. Every car (coin) wears a plate (address) with no owner's name on it; but everything the cameras record — which plate, what time, from where to where — can be looked up by anyone, and it is kept forever.

If someone sees you get into a particular car outside your home (an exchange's KYC record), they can pull up every trip that car has ever made and ever will make. Drive two cars out together and park them in the same garage (two inputs in one transaction), and they will conclude both cars are yours. Swap in a new plate for every trip (a fresh address each time) and tracking gets harder — but if your two cars always travel together, or you always leave at the same hour, new plates won't save you.

The analogy breaks in two places. First, cars don't split and merge, but coins do: one coin splits into a payment and change, and several coins merge into one — and those splits and merges are exactly the clues analysts love. Second, real traffic cameras are for the police; Bitcoin's “footage” is open to everyone on Earth, including curious neighbors and would-be robbers.

## @misconceptions
- **“Bitcoin is anonymous.”** — It is pseudonymous. The ledger is fully public; once an address is linked to an identity, the whole history is exposed and can't be deleted.
- **“If I use a new address every time, nobody can trace me.”** — New addresses stop only the simplest linking. Merged inputs, change detection, amounts and timing can tie new addresses back to you.
- **“Only people doing something wrong need privacy.”** — Salaries, business deals and medical bills are private by nature; leaked holdings invite extortion and robbery. Privacy is also the basis of fungibility.
- **“A chain-analysis result is proof.”** — Heuristics only give probabilities. CoinJoin and PayJoin make the common-input heuristic misfire, and ordinary users can be caught up in false matches.
- **“With a VPN, my on-chain privacy is fine.”** — A VPN at most hides your IP at the network layer. The transaction graph, amounts, timing and KYC records are untouched.

## @takeaways
- Bitcoin's ledger is public, permanent, and nameless: it offers **pseudonymity**, and once one address is identified, the whole cluster's past and future are exposed.
- The two strongest heuristics are **common-input ownership** (a transaction's inputs share an owner) and **change detection**; they let Eve pick out Alice's change with about 92% confidence.
- Heuristics are probabilities: combine them with Bayesian odds, and measure what is left with the entropy $H$ and the effective anonymity set $2^H$.
- Leaks come in four layers — transaction graph, amounts and timing, network, off-chain identity — and your privacy is set by the weakest one.
- Fresh addresses, coin control, frozen dust, your own node over Tor, and Lightning for small payments are the cheapest and fully lawful defenses.

## @quiz
1. Eve sees Alice's transaction with two inputs (80,000 and 45,000 sats) and two outputs (100,000 and 23,955 sats). Using only the common-input heuristic, what can Eve conclude?
   - [ ] The 23,955-sat output is the change
   - [x] The two input addresses belong to the same owner
   - [ ] Bob contributed one of the inputs
   - [ ] The transaction is a CoinJoin
   > The common-input heuristic is only about inputs: signing both at once is most simply explained by one wallet holding both keys. Picking out the change is a different heuristic (change detection).
2. 23,955 sats is smaller than both inputs. Why does that make Eve more confident it is the change?
   - [ ] Because change is always smaller than the payment
   - [ ] Because small outputs pay lower fees
   - [x] Because if it were the payment, the 45,000-sat coin alone would have sufficed, and the wallet had no reason to add another coin
   - [ ] Because the protocol requires change to come last
   > This is the unnecessary-input clue: wallets usually take only as many coins as needed. Change isn't always smaller than the payment (think of paying a small amount from one big coin), and the protocol doesn't dictate output order.
3. Eve starts at 50/50 on which output is change. The round-amount clue has likelihood ratio 4, the unnecessary-input clue 3, and the script-type clue 1. Roughly how confident is Eve in the end?
   - [ ] 58%
   - [ ] 80%
   - [x] 92%
   - [ ] 100%
   > Posterior odds $= 1 \times 4 \times 3 \times 1 = 12$, so the probability is $12/13 \approx 92.3\%$. A clue with ratio 1 changes nothing; more clues push toward, but never reach, 100%.
4. After the payment, what extra can Bob (rather than Eve) learn about Alice from the chain?
   - [ ] Nothing — addresses carry no names
   - [ ] Alice's private key
   - [x] Bob can tell the other output is Alice's change and see the address of Alice's other coin, so Bob can watch where those coins go
   - [ ] Alice's IP address
   > Bob knows which output is Bob's own, so the remaining one is obviously change, and Bob also sees both of Alice's inputs. That is precisely what a cash payment wouldn't reveal and an on-chain payment does.
5. Alice always uses fresh addresses and never merges unrelated coins, but broadcasts from a home node over the clear internet. What major leak remains?
   - [ ] The transaction hash encodes Alice's name
   - [x] A spy node connected to many peers can match the transaction to Alice's IP by seeing who announced it first
   - [ ] Miners can derive Alice's identity from the signature
   - [ ] None — Alice is fully private
   > On-chain habits don't reach the network layer. The first node to announce a transaction is its likely origin, and BIP324 encryption doesn't stop a directly connected spy. The fix is Tor/I2P or an option such as `-privatebroadcast`.

## @further
- [Bitcoin whitepaper §10, Privacy](https://bitcoin.org/bitcoin.pdf) — Satoshi's own one-paragraph account of the pseudonymous model and the multi-input leak.
- [Meiklejohn et al., A Fistful of Bitcoins (2013)](https://cseweb.ucsd.edu/~smeiklejohn/files/imc13.pdf) — the classic paper on clustering with common inputs plus change detection, one of the starting points of the analysis industry.
- [Bitcoin Wiki: Privacy](https://en.bitcoin.it/wiki/Privacy) — the most complete list of privacy heuristics and countermeasures, from the transaction graph to the network layer.
- [BIP324: v2 encrypted P2P transport](https://github.com/bitcoin/bips/blob/master/bip-0324.mediawiki) — what node-to-node encryption does and doesn't protect against.
- [BIP157: compact block filters](https://github.com/bitcoin/bips/blob/master/bip-0157.mediawiki) — how a light wallet can sync without revealing its addresses.

## @next
Good habits only mean fewer clues; they can't stop structural leaks like “both coins must be spent together”. Can Eve's heuristics be broken on purpose? The next lesson, [[privacy-tools]], looks at three dedicated tools: CoinJoin, where many people build one transaction together; PayJoin, where the recipient adds an input too; and silent payments, where elliptic-curve Diffie–Hellman gives one static address a brand-new output every time.
