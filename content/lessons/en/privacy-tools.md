---
id: privacy-tools
prereqs: privacy, elliptic-curves, taproot
demo: privacy-tools
---

# Privacy Tools: CoinJoin, PayJoin and Silent Payments

## @hook
Good habits only mean fewer clues. To break Eve's heuristics on purpose there are three dedicated tools: CoinJoin puts many people into one transaction, PayJoin has the recipient add an input, and silent payments let Bob publish a single address yet never receive twice on the same output. None of them needs a consensus change; all of them use math you have already learned.

## @bridge
In [[privacy]], common inputs and change detection let Eve identify Alice's change with over 90% confidence. This lesson looks at which heuristic each of three countermeasures breaks, what it costs, and where each stood legally and in software during 2024–2026. It keeps forging Key ① — Ownership: silent payments turn the point multiplication of [[elliptic-curves]] into a key exchange, and their outputs are ordinary single-key [[taproot]] outputs. It also touches Key ③ — Rules: every one of these tools is built on the existing rules, and none needs a soft fork.

## @intuition
### Three tools, three heuristics

| Tool | Heuristic it breaks | Cost | As of Sept 2026 |
|---|---|---|---|
| CoinJoin | the link between inputs and outputs | needs participants and coordination; careless follow-up undoes it | several coordinators shut down; individual software lives on |
| PayJoin | common-input ownership | the recipient's wallet must support it; both sides interact | BIP77 merged, far from the default |
| Silent payments | address reuse | the recipient must scan the chain, which is compute-heavy | several wallets support it; no released Bitcoin Core version does |

### CoinJoin: everyone boards the same bus

Five people each bring a coin of a different size and sign one transaction together. It creates five new coins of **exactly the same amount** — say 100,000 sats each — plus each person's change. Looking at it, Eve knows every equal output belongs to one of the five, but not which one.

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="Structure of a CoinJoin">
<text x="110" y="22" text-anchor="middle" class="fx-t-b">inputs (one each)</text>
<text x="570" y="22" text-anchor="middle" class="fx-t-b">outputs</text>
<rect x="30" y="34" width="160" height="30" rx="6" class="fx-hl"/><text x="110" y="54" text-anchor="middle" class="fx-t">Alice · 130,000</text>
<rect x="30" y="72" width="160" height="30" rx="6" class="fx-box"/><text x="110" y="92" text-anchor="middle" class="fx-t">Carol · 250,000</text>
<rect x="30" y="110" width="160" height="30" rx="6" class="fx-box"/><text x="110" y="130" text-anchor="middle" class="fx-t">Dave · 110,000</text>
<rect x="30" y="148" width="160" height="30" rx="6" class="fx-box"/><text x="110" y="168" text-anchor="middle" class="fx-t">? · 400,000</text>
<rect x="260" y="60" width="140" height="92" rx="10" class="fx-box2"/><text x="330" y="100" text-anchor="middle" class="fx-t-b">one transaction</text><text x="330" y="120" text-anchor="middle" class="fx-t-sm">each signs only their input</text>
<line x1="190" y1="49" x2="258" y2="86" class="fx-line"/><line x1="190" y1="87" x2="258" y2="98" class="fx-line"/><line x1="190" y1="125" x2="258" y2="114" class="fx-line"/><line x1="190" y1="163" x2="258" y2="128" class="fx-line"/>
<rect x="480" y="34" width="180" height="26" rx="6" class="fx-ok"/><text x="570" y="52" text-anchor="middle" class="fx-t">100,000</text>
<rect x="480" y="64" width="180" height="26" rx="6" class="fx-ok"/><text x="570" y="82" text-anchor="middle" class="fx-t">100,000</text>
<rect x="480" y="94" width="180" height="26" rx="6" class="fx-ok"/><text x="570" y="112" text-anchor="middle" class="fx-t">100,000</text>
<rect x="480" y="124" width="180" height="26" rx="6" class="fx-ok"/><text x="570" y="142" text-anchor="middle" class="fx-t">100,000</text>
<rect x="480" y="160" width="180" height="46" rx="6" class="fx-bad"/><text x="570" y="178" text-anchor="middle" class="fx-t">4 change outputs (all different)</text><text x="570" y="196" text-anchor="middle" class="fx-t-sm">may be traced back to inputs</text>
<line x1="400" y1="90" x2="478" y2="47" class="fx-line-ok"/><line x1="400" y1="98" x2="478" y2="77" class="fx-line-ok"/><line x1="400" y1="106" x2="478" y2="107" class="fx-line-ok"/><line x1="400" y1="114" x2="478" y2="137" class="fx-line-ok"/><line x1="400" y1="130" x2="478" y2="180" class="fx-line-bad fx-dash"/>
<text x="340" y="222" text-anchor="middle" class="fx-t-sm">green equal outputs: Eve can't tell whose is whose · red change: unequal, handle with care</text>
</svg>
<figcaption>Figure 1 · A CoinJoin's value lies entirely in its equal outputs. Each person signs only if their own output is really there, so nobody — the coordinator included — can run off with anyone's coins.</figcaption>
</figure>

Two points matter. First, **no custody**: each participant signs only their own input, and that signature commits to all the transaction's outputs (SIGHASH_ALL from [[sighash]]); if their output were altered, the signature would be void. Second, the **anonymity set** decides how well it works: the more people you are mixed with who haven't been unmasked, the harder Eve's guess. The small experiment below shows that a nominal “20-person mix” often protects you with far fewer.

::demo[privacy-tools-coinjoin]

### PayJoin: the recipient chips in a coin

The common-input heuristic hides an assumption: only the payer puts money in. PayJoin breaks it on purpose. When Alice pays, Bob's wallet adds one of Bob's own coins to the same transaction and adds its value to Bob's own payment output. On chain it still looks like an ordinary multi-input payment; Eve applies the usual heuristics and reaches a conclusion that **looks perfectly reasonable and is completely wrong**.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="An ordinary payment compared with a PayJoin">
<text x="170" y="20" text-anchor="middle" class="fx-t-b">Ordinary payment</text>
<text x="510" y="20" text-anchor="middle" class="fx-t-b">PayJoin</text>
<rect x="20" y="34" width="120" height="30" rx="6" class="fx-hl"/><text x="80" y="54" text-anchor="middle" class="fx-t">A · 80,000</text>
<rect x="20" y="72" width="120" height="30" rx="6" class="fx-hl"/><text x="80" y="92" text-anchor="middle" class="fx-t">A · 45,000</text>
<rect x="200" y="34" width="130" height="30" rx="6" class="fx-blue"/><text x="265" y="54" text-anchor="middle" class="fx-t">Bob · 100,000</text>
<rect x="200" y="72" width="130" height="30" rx="6" class="fx-hl"/><text x="265" y="92" text-anchor="middle" class="fx-t">A · 23,955</text>
<line x1="140" y1="49" x2="198" y2="49" class="fx-line"/><line x1="140" y1="87" x2="198" y2="87" class="fx-line"/>
<rect x="360" y="34" width="120" height="30" rx="6" class="fx-hl"/><text x="420" y="54" text-anchor="middle" class="fx-t">A · 80,000</text>
<rect x="360" y="72" width="120" height="30" rx="6" class="fx-hl"/><text x="420" y="92" text-anchor="middle" class="fx-t">A · 45,000</text>
<rect x="360" y="110" width="120" height="30" rx="6" class="fx-blue"/><text x="420" y="130" text-anchor="middle" class="fx-t">Bob · 50,000</text>
<rect x="540" y="34" width="130" height="30" rx="6" class="fx-blue"/><text x="605" y="54" text-anchor="middle" class="fx-t">Bob · 150,000</text>
<rect x="540" y="72" width="130" height="30" rx="6" class="fx-hl"/><text x="605" y="92" text-anchor="middle" class="fx-t">A · 23,615</text>
<line x1="480" y1="49" x2="538" y2="49" class="fx-line"/><line x1="480" y1="87" x2="538" y2="87" class="fx-line"/><line x1="480" y1="125" x2="538" y2="56" class="fx-line-blue"/>
<rect x="20" y="160" width="310" height="70" rx="8" class="fx-box2"/><text x="175" y="185" text-anchor="middle" class="fx-t">Eve: all inputs are Alice's; Alice paid 100,000</text><text x="175" y="210" text-anchor="middle" class="fx-t-ok">correct</text>
<rect x="360" y="160" width="310" height="70" rx="8" class="fx-box2"/><text x="515" y="185" text-anchor="middle" class="fx-t">Eve: Alice had 175,000 and paid 150,000</text><text x="515" y="210" text-anchor="middle" class="fx-t-bad">wrong twice</text>
</svg>
<figcaption>Figure 2 · In a PayJoin, Bob's 50,000 sats enter the transaction too. Orange coins are Alice's, blue are Bob's. Applying the common-input heuristic as usual, Eve counts Bob's coin as Alice's and misreads the payment by 50,000 sats.</figcaption>
</figure>

PayJoin's trick is that it is **inconspicuous**. A CoinJoin has telltale equal outputs; a PayJoin looks like any payment. Once some share of payments are PayJoins, Eve can no longer treat the common-input heuristic as law — which helps even people who never use PayJoin.

### Silent payments: one static address, always a fresh output

Bob runs an online shop and wants to post a payment address on the shop's page. Post an ordinary address and every customer pays into the same one: anyone can total up Bob's income — the address-reuse leak from [[privacy]]. Handing out a new address each time needs a server that is always online.

**Silent payments** (BIP352) let Bob publish one static address starting with `sp1`. Each payer combines **the private keys of their own inputs** with the public keys inside Bob's address to compute a one-time Taproot output that only Bob can recognize. Bob's published address never appears on chain; each payment lands on an unrelated `bc1p…`. Bob scans new blocks and uses Bob's private scan key to check each transaction: “is this one mine?”

<figure>
<svg viewBox="0 0 680 240" role="img" aria-label="The silent-payment flow">
<defs><marker id="privacy-tools-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="240" y="14" width="200" height="50" rx="10" class="fx-blue"/><text x="340" y="36" text-anchor="middle" class="fx-t-b">Bob publishes sp1…</text><text x="340" y="54" text-anchor="middle" class="fx-t-sm">holds B_scan and B_spend</text>
<rect x="20" y="96" width="200" height="60" rx="10" class="fx-hl"/><text x="120" y="118" text-anchor="middle" class="fx-t-b">Alice (payer)</text><text x="120" y="138" text-anchor="middle" class="fx-t-sm">a·B_scan → one-time P</text>
<rect x="240" y="170" width="200" height="54" rx="10" class="fx-box2"/><text x="340" y="192" text-anchor="middle" class="fx-t-b">On chain: one bc1p output</text><text x="340" y="210" text-anchor="middle" class="fx-t-sm">like any Taproot output</text>
<rect x="460" y="96" width="200" height="60" rx="10" class="fx-ok"/><text x="560" y="118" text-anchor="middle" class="fx-t-b">Bob (scanning)</text><text x="560" y="138" text-anchor="middle" class="fx-t-sm">b_scan·A → the same P</text>
<path d="M240,48 C170,52 130,70 124,94" class="fx-line" marker-end="url(#privacy-tools-en-ah1)"/>
<path d="M124,158 C130,190 180,198 238,198" class="fx-line-hl" marker-end="url(#privacy-tools-en-ah1)"/>
<path d="M442,198 C500,198 552,190 556,158" class="fx-line-ok" marker-end="url(#privacy-tools-en-ah1)"/>
<text x="120" y="80" text-anchor="middle" class="fx-t-sm">reads the address</text>
<text x="170" y="222" text-anchor="middle" class="fx-t-sm">broadcast</text>
<text x="545" y="222" text-anchor="middle" class="fx-t-sm">scans every new block</text>
</svg>
<figcaption>Figure 3 · Payer and recipient each use one of their own private keys and one of the other's public keys to reach the same shared secret. The published address itself never touches the chain.</figcaption>
</figure>

> [!THINK] Alice could just ask Bob for a fresh address. What problem do silent payments solve?
> Think of situations where “ask for a new address” isn't possible.
> ---
> When both sides can talk in real time, asking for a fresh address each time is simplest, and most wallets do exactly that. Silent payments target **non-interactive** cases: a donation address on a web page, a payment code printed on a business card, a creator who gives the same address to many people. There the payer can't ask first, and the recipient doesn't want every payment piling onto one address.

## @mechanics
### ① Elliptic-curve Diffie–Hellman: both sides compute the same secret

At the heart of silent payments is an idea from 1976, implemented in the group from [[elliptic-curves]]. Alice has private key $a$ and public key $A = aG$; Bob has private key $b$ and public key $B = bG$.

$$
a \cdot B = a \cdot (b \cdot G) = b \cdot (a \cdot G) = b \cdot A
$$

- $G$: secp256k1's generator point;
- $a, b$: each person's private key (a 256-bit integer), known only to them;
- $A, B$: the public keys, safe to publish;
- both sides are the same point on the curve, called the **shared secret**. Scalar multiplication commutes, so the two can each compute it without meeting and without sending any secret.

With small numbers: take $a = 7$ and $b = 11$. Alice takes Bob's public key $B = 11G$ and computes $7 \cdot 11G = 77G$; Bob takes Alice's $A = 7G$ and computes $11 \cdot 7G = 77G$. Both reach the same point, $77G$. Eve holds only $7G$ and $11G$; to get $77G$, Eve would first need to extract 7 from $7G$. Real private keys are 256-bit numbers, and the best known method takes about $2^{128}$ steps — the elliptic-curve discrete-logarithm problem.

### ② Silent payments step by step (BIP352)

Bob's silent-payment address carries two public keys: a **scan key** $B_{\text{scan}} = b_{\text{scan}} G$ and a **spend key** $B_{\text{spend}} = b_{\text{spend}} G$. The payer adds up the private keys of their inputs to get $a$ (the matching sum of public keys is $A$, visible to everyone once the transaction is on chain) and computes the $k$-th output to Bob. First the simplified version, details stripped:

$$
P_k = B_{\text{spend}} + \Hash\big(a \cdot B_{\text{scan}} \,\|\, k\big) \cdot G
$$

- $a \cdot B_{\text{scan}}$: the shared secret, computed on the payer's side;
- $k$: which output to Bob within this transaction (0, 1, 2…), so several outputs differ;
- $\Hash(\cdot)$: hashes the secret and the counter into a scalar $t_k$; BIP352 uses tagged SHA-256;
- $P_k$: the output's Taproot key, written into a `bc1p…` output.

Bob lacks $a$ but has $b_{\text{scan}}$, and $A$ is right there on chain. Bob computes the same secret as $b_{\text{scan}} \cdot A$, gets the same $t_k$ and $P_k$, and any on-chain output whose key equals $P_k$ belongs to Bob. The private key that spends it is

$$
d_k = b_{\text{spend}} + t_k \pmod n, \qquad d_k \cdot G = B_{\text{spend}} + t_k G = P_k
$$

- $n$: the order of the curve group;
- $d_k$: computable only by someone who knows both $b_{\text{spend}}$ and $t_k$ — that is, only Bob.

Real BIP352 adds one more ingredient, **input_hash**: $\text{input\_hash} = \Hash_{\text{BIP0352/Inputs}}(\text{outpoint}_L \,\|\, A)$, where $\text{outpoint}_L$ is the lexicographically smallest input reference in the transaction. The shared secret becomes $\text{input\_hash} \cdot a \cdot B_{\text{scan}}$. Each UTXO can be spent only once, so even if the same person pays again with the same key, the output never repeats.

> [!EXAMPLE] If Alice paid Bob's silent-payment address with those two coins
> This lesson's demo derives Bob's scan and spend keys from the course's public teaching mnemonic (paths m/352'/0'/0'/1'/0 and m/352'/0'/0'/0'/0); Bob's address is the 116-character `sp1qq2yd93m4…fs2pjqcku5j50xd`. Alice uses the two inputs of the real camera transaction: $a$ is the sum of the two private keys, and $A$'s compressed encoding starts `03c71ead…`. The resulting output is
> `bc1p83wmwa34js6xn24ptpkuumhf067h86cnrgy7x5a07zar07f44jwshnu9y4`.
> Bob independently derives the same address from $b_{\text{scan}} \cdot A$ and checks that $d_0 G = P_0$. This is a teaching implementation of BIP352's core steps; it has not been checked against the official test vectors, and it omits labels, the input-eligibility rules and the negation of Taproot inputs.

Why two keys? Scanning must be online and does a lot of computation; spending happens only now and then. Bob can keep $b_{\text{scan}}$ on an internet-connected device, or even hand it to a scanning server: the server can recognize which payments are Bob's **but cannot spend them**, because spending also needs $b_{\text{spend}}$ in cold storage. The price is that the server learns what Bob receives.

**Scanning cost** is silent payments' biggest engineering challenge. Bob must do one elliptic-curve multiplication for every transaction that **could** be paying Bob. In this course's JavaScript engine one takes about 2 ms; a block with a few thousand candidate transactions takes several seconds; an optimized C library (libsecp256k1) is far faster. Light wallets typically download precomputed “tweak data” $\text{input\_hash} \cdot A$ for each transaction (33 bytes each) from an index server, then do the last multiplication and comparison locally.

> [!DEEP] Labels, change, and Taproot details
> Bob may want to tell “paid via the shop” from “paid via the donation page”. BIP352's **labels** replace $B_{\text{spend}}$ with $B_{\text{spend}} + \Hash(b_{\text{scan}} \,\|\, m) G$, and one extra point addition while scanning recognizes label $m$; label $m = 0$ is reserved for change. Inputs must be types whose public key can be read — P2TR, P2WPKH, P2SH-P2WPKH or P2PKH; a Taproot input's key is only an x-coordinate, and if its y is odd the payer negates the private key first. The output itself is a Taproot key-path output, so it looks exactly like any single-key output — and, like every key-path output, it puts a public key on chain, which matters for the [[quantum]] discussion.

### ③ The CoinJoin anonymity set: nominal versus real

A CoinJoin round with $N$ equal outputs has a nominal anonymity set of $N$. But Eve can cross some names off the list:

$$
|S| = N - s - c, \qquad H = \log_2 |S|
$$

- $N$: the number of equal outputs (participants);
- $s$: inputs Eve secretly contributed (a **Sybil attack**) — of course Eve knows which outputs are Eve's own;
- $c$: careless participants unmasked afterward, for example by spending their mixed coin together with their change;
- $|S|$: the candidates Alice's output is truly hidden among; $H$: how many bits of uncertainty Eve has left.

Work through a 20-person round: $N = 20$, Eve secretly adds 3 inputs ($s = 3$), and 3 other people later spend their mixed coin together with their change ($c = 3$). Alice's anonymity set is $20 - 3 - 3 = 14$, so $H = \log_2 14 \approx 3.81$ bits rather than the nominal $\log_2 20 \approx 4.32$ bits. If Alice is careless too, $|S|$ drops straight to 1.

So the discipline after mixing matters more than the mix itself: **never spend a mixed equal coin together with change, or several mixed coins together**; treat change (unequal amounts that arithmetic can tie back to an input) as an unmixed coin. Repeated rounds (remixing) can compound anonymity sets, but only if no round is unmasked.

Coordination comes in two broad forms. One uses a **coordinator**: a server collects inputs and outputs, assembles the transaction, and the parties then sign. Good designs use cryptographic credentials (such as blind signatures) so that even the coordinator can't link inputs to outputs, though it still sees network metadata and can refuse some users. The other is a **JoinMarket**-style market with no central coordinator: “makers” offer their coins for mixing and earn a small fee, while a “taker” pays to start a round.

### ④ PayJoin: BIP78 and asynchronous BIP77

PayJoin runs on PSBTs ([[psbt]]):

1. Alice's wallet builds and signs an ordinary payment (the “original transaction”), but instead of broadcasting it, sends it to Bob's wallet;
2. Bob's wallet adds one of its own inputs, increases its payment output by the same amount, and sends it back;
3. Alice checks that Bob's net payment is unchanged and that any extra fee Alice pays is within the limit Alice allowed, then signs and broadcasts;
4. If Bob never answers, Bob can simply broadcast the original transaction, and Alice's payment goes through as usual.

> [!ALICE] Paying for the camera with PayJoin
> Bob adds a 50,000-sat coin. One extra P2WPKH input makes the transaction 68 vB bigger, which at 5 sat/vB costs 340 more sats; here Alice covers it, so Alice's change drops from 23,955 to 23,615. On chain: inputs $80{,}000 + 45{,}000 + 50{,}000 = 175{,}000$, outputs $150{,}000 + 23{,}615$, and a fee of $1{,}385$ sats (still 5 sat/vB × 277 vB).

What Bob actually received is found by subtracting Bob's own input:

$$
v_{\text{pay}} = v_{\text{Bob, out}} - v_{\text{Bob, in}} = 150{,}000 - 50{,}000 = 100{,}000\ \text{sats}
$$

- $v_{\text{Bob, out}}$: the output paying Bob;
- $v_{\text{Bob, in}}$: the input Bob contributed;
- only Alice and Bob know which input is Bob's; Eve can't see it.

Eve's story is “Alice owned 175,000 sats and paid 150,000”: wrong about ownership and wrong about the amount. There's a bonus too: every time Bob is paid, Bob folds an old coin into the new output, saving the fee of consolidating it later.

BIP78 requires the recipient to run an online server (think of a merchant on BTCPay Server). **BIP77 (asynchronous PayJoin, often called v2)** uses a “directory” server that only relays encrypted messages, via Oblivious HTTP, so the two sides needn't be online at the same time — ordinary phone wallets can use it with each other.

### ⑤ The other layers: coin control, Lightning, and the network

Beyond the dedicated tools, a few layers matter just as much:

- **Coin control and labels.** Every UTXO in your wallet deserves a note (“exchange withdrawal”, “friend repaid”). BIP329 defines an export format for labels so they survive a change of wallet. Coin control lets you decide which coins are spent together — the foundation every privacy tool rests on.
- **Lightning.** Payments move inside channels, off chain; routing uses onion encryption, so an intermediate node knows only the previous and next hop ([[lightning]]). Payer privacy is good, receiver privacy weaker: a plain invoice reveals the receiving node, while BOLT12 offers support blinded paths to hide it. Opening and closing channels are still on-chain transactions.
- **The network.** Broadcast over Tor/I2P, with BIP324 encrypting traffic between nodes ([[p2p]]).

### ⑥ State of play and the legal climate (as of Sept 2026)

> [!FACT] As of Sept 2026
> **Silent payments:** no released Bitcoin Core version can send or receive them. PR #35301, which adds the protocol primitives and test vectors, was merged into the master branch around 2026-09-23 but includes no wallet features; the receiving and sending PRs are still open, and none of it is in 32.0. libsecp256k1 0.8.0 ships a silent-payments module. Wallets: Cake Wallet has supported full send and receive since May 2024; BitBox02 and Wasabi can send; Sparrow added sending in 2.3.0 and receiving in 2.5.0. `sp()` descriptors (BIP392) are still a draft.
> **PayJoin:** BIP77 was merged into the BIPs repository in June 2025; Payjoin Dev Kit 1.0 was released around August 2026; Bull Bitcoin and Cake Wallet support BIP77. It is still not the default way to pay across the ecosystem.

The world of CoinJoin changed sharply in 2024. In **April 2024**, US authorities arrested the two founders of Samourai Wallet and seized the service, and its Whirlpool mixing disappeared with it. In **July 2025**, both pleaded guilty to conspiracy to operate an unlicensed money-transmitting business; in **November 2025**, the judge sentenced Keonne Rodriguez to 5 years and William Hill to 4 years in prison. zkSNACKs, the company behind Wasabi, shut down its default coordinator on **2024-06-01**; the Wasabi wallet is still maintained, and users now choose a third-party coordinator. JoinMarket's original repository was archived on **2026-04-27** and marked as not recommended for use; activity moved to a community fork, JoinMarket-NG, and the Jam interface (details of the fork are still unverified).

> [!WARN] How to read these cases
> The Samourai charges targeted people and a company **operating** a mixing service, and the outcome was a plea agreement — not a precedent that “all CoinJoin is illegal”; individual use of CoinJoin was not what that case charged. But laws differ between countries, and exchanges may apply extra scrutiny to mixed coins or refuse them. Before using any privacy tool, learn the rules where you live, keep records of where your funds came from, and pay your taxes. This lesson is not legal advice.

## @analogy
The three tools are like three ways to shake off someone following you.

**CoinJoin** is like a group agreeing to walk into a shopping mall at the same time; at the door everyone puts on an identical grey coat, and then they leave through different exits. The follower knows you are one of the grey coats coming out, but not which one. The bigger the crowd the better — but if a few people take off their coat the moment they step outside (carelessly merging change), or the crowd contains the follower's accomplices (Sybils), fewer people are really covering for you.

**PayJoin** is like you and the shopkeeper putting both your money into the same envelope and mailing it to the bank. The follower sees the envelope, assumes all the money inside is yours, and gets the amount you paid wrong too. Its power is that this envelope looks exactly like any other, so the follower can never again trust the rule “one envelope, one person's money”.

**Silent payments** are like a recipient who only accepts mail through “code mailboxes”. The recipient posts the design of a padlock at the door; each sender combines their own key with that design to build a brand-new mailbox on the spot. New mailboxes pop up all over the street every day, and only the recipient, trying a private key on each, knows which ones are meant for them.

Every one of these images breaks somewhere: Bitcoin's mall, envelopes and mailboxes are all public and permanent, and a follower can come back years later with better methods — so a slip made today can still be uncovered later.

## @misconceptions
- **“CoinJoin means handing your coins to a mixing service.”** — A well-designed CoinJoin is non-custodial: each person signs only their own input, the signature covers every output, and the coordinator can't take anyone's coins.
- **“Mix once and you're safe forever.”** — Spend a mixed coin together with change, or several mixed coins together, and the anonymity set collapses back to 1. Discipline after mixing matters as much as the mix.
- **“PayJoins are easy to spot.”** — Looking like an ordinary payment is the whole design goal. Its value lies in being inconspicuous: it makes the common-input heuristic unreliable for every transaction.
- **“Silent payments hide the amount and the payer.”** — They only guarantee that the recipient's outputs are unlinkable to each other. Amounts, the payer's inputs and the payer's change are still on chain, and Eve's other heuristics still work on the payer's side.
- **“After the Samourai case, individual CoinJoin use is illegal everywhere.”** — That case ended in pleas by the operators; it is not a precedent about individual users. Laws differ by place: follow local rules and keep records.

## @takeaways
- CoinJoin breaks the link between inputs and outputs; its real strength is the anonymity set $|S| = N - s - c$, and mixed coins must never be merged with change afterward.
- PayJoin has the recipient add an input so the common-input heuristic reaches the wrong answer; because it looks like an ordinary payment, it protects everyone.
- Silent payments use ECDH ($aB = bA$) so one static `sp1` address always receives brand-new Taproot outputs; the cost is scanning, and as of Sept 2026 no released Bitcoin Core version supports them.
- All these tools are built on existing rules — no soft fork needed; coin control, labels, Tor and Lightning are their foundation.
- In 2024–2026 several mixing coordinators were shut down or prosecuted, and laws vary by place: use these tools lawfully and keep records.

## @quiz
1. Which of Eve's inferences does PayJoin mainly defeat?
   - [ ] The change is always the smallest output
   - [x] All inputs of a transaction belong to the same person
   - [ ] Address reuse links incoming payments together
   - [ ] The first node to broadcast a transaction is its originator
   > In a PayJoin the recipient contributes an input too, so “all inputs belong to the payer” no longer holds. Since it looks like an ordinary payment, Eve can't know which transactions to exclude.
2. Bob gives $b_{\text{scan}}$ to a scanning server and keeps $b_{\text{spend}}$ on a hardware wallet. What can the server do?
   - [ ] Recognize Bob's payments and spend them
   - [x] Recognize Bob's payments, but not spend them
   - [ ] Nothing, because scanning also needs $b_{\text{spend}}$
   - [ ] Forge transactions paying Bob
   > Scanning needs only the shared secret $b_{\text{scan}} \cdot A$; spending needs the private key $d_k = b_{\text{spend}} + t_k$. So the server learns what Bob receives (a privacy cost) but can't move the money.
3. A CoinJoin round has 30 equal outputs. Eve secretly controls 5 of the inputs, and 10 other participants later spend their mixed coin together with their change. Alice is careful. What is Alice's anonymity set?
   - [ ] 30
   - [ ] 25
   - [x] 15
   - [ ] 1
   > $|S| = 30 - 5 - 10 = 15$, about $\log_2 15 \approx 3.9$ bits. Eve knows Eve's own outputs and can cross off the unmasked careless ones; only the rest truly cover Alice.
4. Alice has just finished a CoinJoin round and holds one 100,000-sat equal coin plus 30,000 sats of change. Alice needs to pay 120,000 sats. Which option is worst for Alice's privacy?
   - [ ] Pay part with the equal coin alone and the rest at another time
   - [ ] Send the equal coin through another round first
   - [x] Spend the equal coin and the change together in one transaction
   - [ ] Pay with another coin unrelated to the mix that is already publicly Alice's
   > Merging them lets the common-input heuristic tie the mixed coin to Alice's change, and arithmetic ties the change back to Alice's original input — the round was for nothing.
5. The same payer pays Bob's silent-payment address twice. Why do the two on-chain outputs differ?
   - [ ] Because Bob switches to a new sp1 address each time
   - [ ] Because miners add randomness to outputs
   - [x] Because the shared secret includes input_hash, which depends on the inputs actually spent, and a UTXO can be spent only once
   - [ ] Because the signature algorithm uses a different random nonce each time
   > input_hash is computed from the smallest outpoint and $A$; different transactions spend different inputs, so the shared secret, $t_k$ and $P_k$ all differ. Several outputs within one transaction are told apart by the counter $k$.

## @further
- [BIP352: Silent Payments](https://github.com/bitcoin/bips/blob/master/bip-0352.mediawiki) — the specification, including labels, input eligibility, and scanning.
- [Bitcoin Optech: Silent payments](https://bitcoinops.org/en/topics/silent-payments/) — a running summary of library, wallet and Bitcoin Core progress.
- [BIP78: PayJoin](https://github.com/bitcoin/bips/blob/master/bip-0078.mediawiki) — the synchronous protocol and the checks a sender must perform.
- [Bitcoin Optech: Payjoin](https://bitcoinops.org/en/topics/payjoin/) — progress on asynchronous BIP77 and the Payjoin Dev Kit.
- [Bitcoin Optech: Coinjoin](https://bitcoinops.org/en/topics/coinjoin/) — an index of CoinJoin designs and research.
- [US Department of Justice: Samourai Wallet founders sentenced](https://www.justice.gov/usao-sdny/pr/founders-samourai-wallet-cryptocurrency-mixing-service-sentenced-five-and-four-years) — the official account of the case; more precise than second-hand summaries.

## @next
The privacy debate asks what others can *read* from the blockchain. The next debate asks what people may *write* into it: inscriptions, Runes and OP_RETURN have put images and tokens into blocks. The next lesson, [[data-on-chain]], prices that data byte by byte and sets out the strongest arguments on both sides of the 2025–2026 “spam filter” fight.
