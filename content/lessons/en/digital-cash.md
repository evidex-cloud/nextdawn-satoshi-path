---
id: digital-cash
prereqs: money, fiat
demo: digital-cash
---

# The Digital-Cash Problem: Copies, Double-Spends and Middlemen

## @hook
Copying a file on the internet costs nothing, and neither does copying a “digital banknote”. Without a middleman keeping the books, how do you stop the same coin being spent twice? From 1982 to 2008 a generation of cryptographers each placed one piece of the puzzle; the last piece arrived only with Bitcoin.

## @bridge
[[fiat]] concluded that money on someone else's ledger can be changed by them. So why not drop the middleman and pass digital money around directly? This lesson explains why that is so hard: the **double-spend problem**, the price of hiring a record-keeper, six attempts before Bitcoin, and two old puzzles from distributed systems (the Byzantine Generals and Sybil attacks). This is the root problem the whole course is about. It shows why Key ① — Ownership (signatures) is not enough on its own and why Key ② — Order is needed too. Next, [[whitepaper]] shows how Satoshi Nakamoto supplied the missing piece.

## @intuition
### A banknote you can copy forever

Physical cash has a built-in property: a banknote can be in only one person's hand at a time. When I give it to you, it leaves my pocket.

Digital information lacks that property. Send a photo to ten thousand people and every copy is identical to the original, which is still on my phone. If a “digital banknote” were just a file, Mallory could send the same file to Bob and then to Carol, and both would believe they had been paid. That is **double-spending**: the same money spent twice.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Double-spending without and with a shared ledger">
<defs><marker id="dc-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="170" y="24" text-anchor="middle" class="fx-t-b">No shared ledger</text>
<text x="510" y="24" text-anchor="middle" class="fx-t-b">One ledger everyone accepts</text>
<line x1="340" y1="10" x2="340" y2="240" class="fx-grid"/>
<rect x="105" y="40" width="130" height="44" rx="8" class="fx-bad"/><text x="170" y="67" text-anchor="middle" class="fx-t-b">Mallory's coin #7</text>
<rect x="20" y="160" width="120" height="44" rx="8" class="fx-ok"/><text x="80" y="187" text-anchor="middle" class="fx-t">Bob: paid</text>
<rect x="200" y="160" width="120" height="44" rx="8" class="fx-ok"/><text x="260" y="187" text-anchor="middle" class="fx-t">Carol: paid</text>
<line x1="150" y1="84" x2="90" y2="157" class="fx-line" marker-end="url(#dc-en-ah1)"/>
<line x1="190" y1="84" x2="250" y2="157" class="fx-line" marker-end="url(#dc-en-ah1)"/>
<text x="170" y="230" text-anchor="middle" class="fx-t-bad">the same coin spent twice</text>
<rect x="445" y="40" width="130" height="44" rx="8" class="fx-bad"/><text x="510" y="67" text-anchor="middle" class="fx-t-b">Mallory's coin #7</text>
<rect x="440" y="105" width="140" height="36" rx="8" class="fx-hl"/><text x="510" y="128" text-anchor="middle" class="fx-t-b">Ledger: #7 → Bob</text>
<rect x="360" y="160" width="120" height="44" rx="8" class="fx-ok"/><text x="420" y="187" text-anchor="middle" class="fx-t">Bob: paid</text>
<rect x="540" y="160" width="130" height="44" rx="8" class="fx-bad"/><text x="605" y="187" text-anchor="middle" class="fx-t">Carol: rejected</text>
<line x1="510" y1="84" x2="510" y2="102" class="fx-line" marker-end="url(#dc-en-ah1)"/>
<line x1="490" y1="141" x2="440" y2="157" class="fx-line" marker-end="url(#dc-en-ah1)"/>
<line x1="530" y1="141" x2="590" y2="157" class="fx-line fx-dash" marker-end="url(#dc-en-ah1)"/>
<text x="510" y="230" text-anchor="middle" class="fx-t-ok">the ledger honors only the first</text>
</svg>
<figcaption>Figure 1 · The heart of double-spending: data doesn't remember “I have already been spent”. Only a ledger everyone accepts can say which payment counts. The hard part: who keeps that ledger?</figcaption>
</figure>

### Signatures don't stop it

Most people's first reaction is: use cryptography, add a signature. Digital signatures are powerful. They prove that “this transfer was signed with Mallory's private key and nobody altered it”, and nobody else can forge one.

The trouble is that Mallory can **sign twice**. “Coin #7 to Bob” and “Coin #7 to Carol” are two different messages, both signatures are genuine, and both verify. A signature proves “Mallory authorized this payment”, not “Mallory hasn't paid the same coin to someone else”. **Cryptography prevents forgery; it doesn't prevent reuse.** That is why Key ① — Ownership isn't enough on its own.

### The standard answer: hire a record-keeper

For decades there was only one way to prevent double-spending: find a middleman everyone trusts and let it keep a master ledger. When Bob is paid, the bank or PayPal checks the ledger: coin #7 is unspent, so it is assigned to Bob. When Carol shows up, the ledger says it has already been spent, and the payment is refused.

It works, and nearly all electronic payments today rely on it. But the previous lesson listed its costs:

- **Fees:** the middleman has to make money, and cross-border payments are especially expensive;
- **Reversibility:** payments can be charged back, merchants carry fraud risk, and so they demand more personal information;
- **Censorship:** the middleman can freeze accounts and refuse certain payments;
- **Identity:** to comply with regulation, the middleman needs to know who you are (KYC);
- **A single point of failure:** if the middleman is hacked, goes bankrupt or shuts down, everyone is affected at once.

The main demo below lets Mallory try a double-spend in three worlds: no ledger at all, a central ledger, and a broadcast network with no ordering rule.

## @mechanics
### ① The double-spend problem, stated precisely

Write a digital coin as a record: “output $o$ belongs to public key $K$”. Spending it means signing, with the private key that matches $K$, a message “$o \to$ recipient”. Anyone can check the signature with $K$.

A double-spend is Mallory signing two **valid** messages, $o \to \text{Bob}$ and $o \to \text{Carol}$. Preventing it requires every participant to agree on two things:

1. **Uniqueness:** each $o$ can be spent only once;
2. **Order:** of two conflicting messages, **which came first**; the other becomes void.

And that verdict must be **impossible to change later**. Otherwise Mallory could collect Bob's goods and then “rewrite history” so that the payment to Carol becomes the first one.

What makes this hard is that there is no global clock. In a real network, messages travel different paths with different delays. Nodes near Bob see “to Bob” first; nodes near Carol see “to Carol” first. Every node honestly applies “first come, first served”, and the network still splits into two camps. **Broadcasting alone, without an ordering rule, leaves even honest nodes unable to agree.**

<figure>
<svg viewBox="0 0 680 210" role="img" aria-label="Two honest nodes see messages in different orders">
<defs><marker id="dc-en-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="255" y="20" width="170" height="40" rx="8" class="fx-bad"/><text x="340" y="45" text-anchor="middle" class="fx-t-b">Mallory sends both</text>
<rect x="30" y="120" width="200" height="60" rx="10" class="fx-blue"/><text x="130" y="145" text-anchor="middle" class="fx-t-b">Node A (near Bob)</text><text x="130" y="167" text-anchor="middle" class="fx-t-sm">sees #7→Bob, then #7→Carol</text>
<rect x="450" y="120" width="200" height="60" rx="10" class="fx-purple"/><text x="550" y="145" text-anchor="middle" class="fx-t-b">Node B (near Carol)</text><text x="550" y="167" text-anchor="middle" class="fx-t-sm">sees #7→Carol, then #7→Bob</text>
<line x1="300" y1="60" x2="160" y2="117" class="fx-line-blue" marker-end="url(#dc-en-ah2)"/>
<line x1="380" y1="60" x2="520" y2="117" class="fx-line" marker-end="url(#dc-en-ah2)"/>
<text x="210" y="85" class="fx-t-sm">30 ms</text><text x="440" y="85" class="fx-t-sm">30 ms</text>
<line x1="230" y1="150" x2="447" y2="150" class="fx-line fx-dash"/>
<text x="340" y="142" text-anchor="middle" class="fx-t-bad">who is right?</text>
<text x="340" y="200" text-anchor="middle" class="fx-t-sm">both nodes honestly apply “first come, first served” and reach opposite verdicts</text>
</svg>
<figcaption>Figure 2 · Without a global clock, “first” is relative. To make the whole network accept only one payment, you need an ordering method everyone can check and nobody can change.</figcaption>
</figure>

### ② Six attempts before Bitcoin

From the 1980s on, cryptographers and “cypherpunks” kept trying to build electronic cash. Each attempt solved part of the problem and left a gap.

<figure>
<svg viewBox="0 0 700 190" role="img" aria-label="Timeline of electronic-cash attempts">
<defs><marker id="dc-en-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="20" y1="95" x2="685" y2="95" class="fx-axis" marker-end="url(#dc-en-ah3)"/>
<circle cx="50" cy="95" r="6" class="fx-fill-blue"/><text x="50" y="70" text-anchor="middle" class="fx-t-b">1982</text><text x="50" y="120" text-anchor="middle" class="fx-t-sm">blind sigs</text><text x="50" y="136" text-anchor="middle" class="fx-t-sm">Byzantine gen.</text>
<circle cx="140" cy="95" r="6" class="fx-fill-blue"/><text x="140" y="70" text-anchor="middle" class="fx-t-b">1989</text><text x="140" y="120" text-anchor="middle" class="fx-t-sm">DigiCash</text>
<circle cx="230" cy="95" r="6" class="fx-fill-muted"/><text x="230" y="70" text-anchor="middle" class="fx-t-b">1996</text><text x="230" y="120" text-anchor="middle" class="fx-t-sm">e-gold</text>
<circle cx="310" cy="95" r="6" class="fx-fill-orange"/><text x="310" y="70" text-anchor="middle" class="fx-t-b">1997</text><text x="310" y="120" text-anchor="middle" class="fx-t-sm">Hashcash</text>
<circle cx="390" cy="95" r="6" class="fx-fill-orange"/><text x="390" y="70" text-anchor="middle" class="fx-t-b">1998</text><text x="390" y="120" text-anchor="middle" class="fx-t-sm">b-money</text>
<circle cx="470" cy="95" r="6" class="fx-fill-orange"/><text x="470" y="70" text-anchor="middle" class="fx-t-b">2004</text><text x="470" y="120" text-anchor="middle" class="fx-t-sm">RPOW</text>
<circle cx="550" cy="95" r="6" class="fx-fill-orange"/><text x="550" y="70" text-anchor="middle" class="fx-t-b">2005</text><text x="550" y="120" text-anchor="middle" class="fx-t-sm">bit gold</text>
<circle cx="640" cy="95" r="8" class="fx-fill-green"/><text x="640" y="70" text-anchor="middle" class="fx-t-b">2008</text><text x="640" y="120" text-anchor="middle" class="fx-t-ok">Bitcoin</text>
<text x="350" y="175" text-anchor="middle" class="fx-t-sm">blue: centralized private e-cash · grey: centralized digital gold · orange: scarcity from computing cost</text>
</svg>
<figcaption>Figure 3 · 1982 to 2008. The early systems all had a central server; the later ones used computing cost to create scarcity but never solved decentralized ordering.</figcaption>
</figure>

| System | Who / when | What it solved | What was missing |
|---|---|---|---|
| eCash / DigiCash | David Chaum; blind signatures proposed 1982, company 1989–1998 | Payment privacy: coins signed by the bank can't be traced to the user | A central mint recorded spent coins; the company went bankrupt in 1998 and the system vanished |
| e-gold | 1996–2009 | Digital gold accounts with worldwide transfers | Fully centralized; its operators were later prosecuted for unlicensed money transmission, and it closed |
| Hashcash | Adam Back, 1997 | Proof of work: expensive to produce, cheap to verify, used against spam | Single-use “stamps” that can't be transferred; not money |
| b-money | Wei Dai, 1998 | Every participant keeps the ledger; new money created by solving computational puzzles | No clear way for anonymous participants to agree on one ledger |
| RPOW | Hal Finney, 2004 | Transferable proof-of-work tokens | Relied on one server running inside secure hardware: still a single point |
| bit gold | Nick Szabo; conceived 1998, published 2005 | Proof-of-work puzzles chained and timestamped into “digital gold” | Ownership registry relied on a quorum of servers voting, which is vulnerable to Sybil attacks |

The very first reference in the Bitcoin whitepaper is b-money, and its proof-of-work section cites Hashcash. Every piece of the puzzle was on the table; what was missing was a way to fit them together without a center.

> [!HISTORY] One of the first Bitcoin users
> Hal Finney built RPOW and was among Bitcoin's earliest supporters. On 12 January 2009, the first person-to-person bitcoin transfer was Satoshi paying him 10 BTC in block 170 ([[whitepaper]] decodes that transaction).

### ③ The Byzantine Generals Problem

In 1982 Lamport, Shostak and Pease published a paper that described the hardest class of failures in distributed systems with a parable. Several Byzantine generals surround a city with their armies. They can communicate only by messenger, and they must **all attack or all retreat**; acting separately means defeat. The catch: some generals are traitors who tell different people different things.

They proved a classic result. If messages are unsigned (a messenger can relay them in any form), agreement in the presence of $f$ traitors requires the total number of generals to satisfy

$$
n \ge 3f + 1
$$

- $n$: the total number of participants (generals);
- $f$: how many of them may be traitors or faulty;
- in words: traitors must be **fewer than one-third** for the honest ones to be guaranteed to agree.

> [!EXAMPLE] How many traitors can a group of generals tolerate?
> Four generals can tolerate one traitor ($4 \ge 3 \times 1 + 1$). With three generals, a single traitor makes agreement impossible to guarantee. Seven generals tolerate at most two traitors, since $7 \ge 7$, while three traitors would need at least ten generals.

Signed messages relax this bound, but all classical protocols of this kind share one assumption: **the list of participants is known and fixed**. Everyone knows how many generals there are and who they are. That is natural among a company's servers and false in an open network that anyone can join at any time.

### ④ Sybil attacks: why “one person, one vote” fails online

On the internet, identities are almost free. Mallory can run ten thousand nodes on ten thousand IP addresses, each looking like an independent participant. If the network decided which transaction came first by counting nodes, Mallory alone could assemble a majority.

This is a **Sybil attack**, named in 2002 by John Douceur of Microsoft Research after a book about a woman with multiple personalities. An open network has three options for voting:

- **A fixed list:** only known institutions vote. That brings back a group of trusted middlemen.
- **Real-name identity:** one person, one identity. That needs an authority to issue identities: another middleman.
- **Make votes cost something:** each vote consumes a real resource from outside the network, so extra nodes are useless; your voting power depends only on how much of the resource you are willing to burn.

<figure>
<svg viewBox="0 0 680 200" role="img" aria-label="Sybil attack versus proof of work">
<text x="170" y="24" text-anchor="middle" class="fx-t-b">Vote by node count</text>
<text x="510" y="24" text-anchor="middle" class="fx-t-b">Vote by computation (proof of work)</text>
<line x1="340" y1="10" x2="340" y2="190" class="fx-grid"/>
<circle cx="50" cy="70" r="14" class="fx-ok"/><circle cx="90" cy="70" r="14" class="fx-ok"/><circle cx="130" cy="70" r="14" class="fx-ok"/>
<circle cx="190" cy="60" r="10" class="fx-bad"/><circle cx="215" cy="60" r="10" class="fx-bad"/><circle cx="240" cy="60" r="10" class="fx-bad"/><circle cx="265" cy="60" r="10" class="fx-bad"/><circle cx="290" cy="60" r="10" class="fx-bad"/>
<circle cx="190" cy="85" r="10" class="fx-bad"/><circle cx="215" cy="85" r="10" class="fx-bad"/><circle cx="240" cy="85" r="10" class="fx-bad"/><circle cx="265" cy="85" r="10" class="fx-bad"/><circle cx="290" cy="85" r="10" class="fx-bad"/>
<text x="90" y="115" text-anchor="middle" class="fx-t-ok">3 honest people</text>
<text x="240" y="115" text-anchor="middle" class="fx-t-bad">Mallory's 10 fake identities</text>
<text x="170" y="160" text-anchor="middle" class="fx-t-bad">fake identities are free: Mallory wins</text>
<rect x="380" y="50" width="180" height="30" rx="4" class="fx-ok"/><text x="470" y="70" text-anchor="middle" class="fx-t">honest hashpower 75%</text>
<rect x="560" y="50" width="60" height="30" rx="4" class="fx-bad"/><text x="590" y="70" text-anchor="middle" class="fx-t">25%</text>
<text x="510" y="115" text-anchor="middle" class="fx-t-sm">1 node or 10, Mallory still has 25% of the hashpower</text>
<text x="510" y="160" text-anchor="middle" class="fx-t-ok">votes = computation spent: fakes don't help</text>
</svg>
<figcaption>Figure 4 · In an open network identities are free to create, but computation can't be conjured from nothing. Tie voting power to a cost that can't be faked, and Sybil attacks stop working.</figcaption>
</figure>

The tool for the third option already existed: Adam Back's **Hashcash** from 1997. It requires the sender to find a number such that the hash of “message details + that number” begins with $k$ zero bits. Hash outputs behave like random numbers, and each attempt succeeds with probability $2^{-k}$, so

$$
\mathbb{E}[\text{tries}] = 2^{k}
$$

- $k$: the number of leading zero bits required, chosen by the verifier;
- $2^{-k}$: the chance that a single attempt meets the requirement;
- $\mathbb{E}[\text{tries}]$: the average number of attempts. Verifying takes **one** hash.

> [!EXAMPLE] How much work is a 20-bit stamp?
> With $k = 20$, it takes on average $2^{20} = 1{,}048{,}576$ attempts. A browser computes roughly 500,000 SHA-256 hashes a second, so that is about 2 seconds, while the recipient verifies with a single hash. Two seconds per email is nothing to a normal user; for a spammer sending a million emails it is 2 million seconds, about 23 days. **Expensive to produce, cheap to verify**: that is the whole idea of proof of work.

::demo[digital-cash-hashcash]

In the whitepaper Satoshi summed up the idea as “one-CPU-one-vote”: voting power follows computing power, not IP addresses or identities. [[mining]] shows how Bitcoin turns Hashcash into a never-ending lottery, and [[consensus]] shows how nodes settle the order by following the chain with the most accumulated work.

### ⑤ The missing piece

By 2008 these parts were on the table:

- **Digital signatures** to prove ownership (Key ①), see [[signatures]];
- **Hash chains and timestamping**, proposed by Haber and Stornetta in 1991, linking documents into a chain that can't be altered, see [[ledger]];
- **Proof of work**: Hashcash, a cost that can't be faked;
- **P2P networks** that spread messages without servers;
- **The idea of minting money with computation**: b-money and bit gold.

What was missing was a mechanism that lets a group of **anonymous participants who come and go freely and don't trust each other** agree on the order of transactions, with no membership list and no server, in a way that is hard to overturn afterwards. Bitcoin's answer: pack transactions into blocks; require each block to carry proof of work and point to the previous block; have every node follow the chain with the most accumulated work; and let whoever writes a block collect a reward. That is the subject of the next lesson, [[whitepaper]].

> [!FACT] Chaum's idea is back (as of Sept 2026)
> DigiCash's blind signatures never disappeared. Ecash systems such as Cashu and Fedimint build Chaum-style blind signatures on top of bitcoin: payments are very private, but the mint is still a party you must trust (Fedimint spreads that trust across a federation). Both are under active development, and there are no reliable usage figures yet. [[l2-spectrum]] places them on the trust spectrum.

> [!THINK] If the network had one universally trusted, perfectly honest timestamp server, would double-spending still be hard?
> Think first: what would that solve, and what would it introduce?
> ---
> Technically it would be easy: send every transaction to that server, and whatever order it announces is the order. But the server is a new middleman: it can censor, be shut down, be bribed or quietly reorder things. RPOW and DigiCash both fell at exactly this point. Bitcoin's idea is to **replace that “server” with a lottery anyone can enter and whose result anyone can check**.

## @analogy
Imagine a ferry with **one seat left**. Mallory holds the ticket and sells it, in two different group chats, to both Bob and Carol.

If the ticket is just a screenshot, both show up at the gangway with it, and neither can convince the other. Signatures don't help: Mallory's signature on both screenshots is genuine.

The old solution is a **ticket office**: every transfer must be registered there, and the office honors only the first. That works, but the office can charge what it likes, refuse to sell to certain people, close, or be bribed.

Without a ticket office, people tried letting the passengers vote on who gets the seat. But Mallory can bring a hundred “friends” to vote, because recruiting online costs nothing.

Bitcoin's approach goes like this: every ten minutes, anyone who wants to takes part in a laborious puzzle, and whoever solves it first may write on the public noticeboard “who bought which seats during this period”. Everyone can immediately check that entry. To overturn anything already on the board, you would have to redo every later puzzle faster than everyone else combined.

Where the analogy breaks: in real Bitcoin the “puzzles” are solved by specialized machines, they require no cleverness at all, only enormous numbers of repeated guesses; and seats (coins) don't need to be registered in advance, because every transfer carries a signature anyone can verify.

## @misconceptions
- **“Stronger encryption would prevent double-spending.”** — Encryption and signatures prevent forgery, not reuse. Mallory's messages to Bob and to Carol are both genuine; someone has to make a verdict on the order that everyone accepts.
- **“Satoshi invented all of Bitcoin's parts.”** — Signatures, hash chains, proof of work and P2P networks all existed already. Bitcoin's novelty was how it combined them so that ordering could be settled without a center.
- **“Just let the nodes take a majority vote.”** — In an open network identities are free, so Mallory can create any number of nodes. That is a Sybil attack; voting power has to be tied to a cost that can't be faked.
- **“DigiCash failed because the technology didn't work.”** — Blind signatures worked well, and a bank even trialed the system. Its weakness was that a single company ran it: when the company went bankrupt in 1998, the system was gone.
- **“In Bitcoin, a double-spend means the same coin is spent twice and both payments stay valid.”** — The rules ensure a coin is spent only once on the chain. A real double-spend attack shows a merchant one payment and then tries to get a conflicting transaction into the final chain instead, reversing the first. Whether that succeeds depends on hashpower and confirmations; see [[fifty-one]].

## @takeaways
- Copying digital information is free, so a “digital banknote” can be spent twice by nature; data doesn't remember whether it has already been spent.
- Signatures prevent forgery, not reuse: stopping double-spends requires network-wide agreement on **order** that can't be changed afterwards.
- The traditional answer is a trusted central ledger, at the cost of fees, reversibility, censorship, identity requirements and a single point of failure.
- Classical consensus needs a fixed membership list (Byzantine fault tolerance requires $n \ge 3f+1$); in an open network identities are free, so counting heads falls to Sybil attacks.
- Hashcash makes votes cost something: $k$ zero bits take $2^k$ tries on average and one hash to verify. Before Bitcoin, the missing piece was a way to combine these parts and settle order without a center.

## @quiz
1. Mallory signs both “coin #7 to Bob” and “coin #7 to Carol”, and both signatures verify. What is missing?
   - [ ] A longer private key
   - [ ] A stronger hash function
   - [x] An agreed, unchangeable way to decide which payment came first
   - [ ] Signatures from Bob and Carol
   > The signatures only prove that Mallory authorized both payments. To void one of them, the whole network must agree on the order, and that verdict must be unchangeable. That is the job of Key ② — Order.
2. A new digital currency lets its nodes decide transaction order by “one IP address, one vote”. What is the biggest risk?
   - [ ] Voting is too slow
   - [x] An attacker can cheaply spin up thousands of nodes and assemble a majority
   - [ ] There are too many honest nodes to reach agreement
   - [ ] IP addresses reveal users' identities
   > That is a Sybil attack. Identities are nearly free in an open network, so counting heads hands control to whoever fakes the most identities. Proof of work ties votes to real computing cost.
3. A Hashcash stamp requires 16 leading zero bits. How many hashes does the producer need on average, and how many does the verifier need?
   - [ ] 16 and 16
   - [ ] 65,536 and 65,536
   - [x] About 65,536 and 1
   - [ ] 1 and about 65,536
   > Each attempt succeeds with probability $2^{-16}$, so the producer needs $2^{16} = 65{,}536$ tries on average; the verifier computes one hash and checks the 16 zero bits. Expensive to produce, cheap to verify is the key property of proof of work.
4. By the classical Byzantine fault-tolerance result (unsigned messages), how many traitors can seven generals tolerate at most?
   - [ ] 1
   - [x] 2
   - [ ] 3
   - [ ] 6
   > It needs $n \ge 3f + 1$. For $f = 2$, $3 \times 2 + 1 = 7 \le 7$ holds; $f = 3$ would need at least ten generals.
5. RPOW could already transfer proof-of-work tokens. Why wasn't it Bitcoin?
   - [ ] It used no cryptography
   - [ ] Its tokens couldn't be verified
   - [x] It relied on one central server (running in secure hardware) to prevent double-spends, so it was still a single point
   - [ ] It could only be used for email
   > RPOW used publicly auditable secure hardware to reduce how much the server had to be trusted, but the server was still a center: it could go offline or be shut down. Removing that center is exactly what Bitcoin did.

## @further
- [Adam Back: the Hashcash paper (2002)](http://www.hashcash.org/papers/hashcash.pdf) — the classic description of proof of work, cited directly by the Bitcoin whitepaper.
- [Wei Dai: b-money (1998)](http://www.weidai.com/bmoney.txt) — the whitepaper's first reference; barely a page long and worth reading in full.
- [Nick Szabo: Bit Gold (2005)](https://unenumerated.blogspot.com/2005/12/bit-gold.html) — the “digital gold” proposal that chains proofs of work together.
- [Lamport, Shostak and Pease: The Byzantine Generals Problem (1982)](https://lamport.azurewebsites.net/pubs/byz.pdf) — the founding paper of distributed consensus.
- [Wikipedia: Sybil attack](https://en.wikipedia.org/wiki/Sybil_attack) — definition and common defenses.
- [Wikipedia: DigiCash](https://en.wikipedia.org/wiki/DigiCash) — the rise and bankruptcy of Chaum's electronic-cash company.

## @next
Every part was on the table; what was missing was a mechanism to settle order without a center. On 31 October 2008, someone signing as “Satoshi Nakamoto” wrote the answer down in nine pages. The next lesson, [[whitepaper]], reads it section by section.
