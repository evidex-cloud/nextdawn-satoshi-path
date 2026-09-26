---
id: p2p
prereqs: tx-journey, consensus, block-timing
demo: p2p
---

# The P2P Network: A Gossip Net with No Server

## @hook
When Alice presses “send”, the payment isn't uploaded to anyone's server — there isn't one. It is whispered to a handful of neighbors, who check it and whisper it on. **About 25,000 listening computers pass every transaction and block along like gossip**, and within seconds almost all of them have it. How does news spread so fast with nobody in charge, and how does the network resist liars?

## @bridge
[[fifty-one]] closed Stage 5 assuming a new block reaches every miner instantly. In [[tx-journey]] we followed Alice's payment through seven stations; the third one, “broadcast”, was a single arrow. In [[consensus]] every node checked every rule by itself. But how do those nodes find each other and hear about new transactions and blocks in the first place? This lesson opens the arrow. It supports Key ③ — Rules (nodes can only enforce rules on data that reaches them) and Key ② — Order (the faster blocks travel, the fewer stale blocks and accidental forks, see [[block-timing]]).

## @intuition
### No switchboard, just neighbors

Picture a village without phones or newspapers. News travels because everyone tells the few people they talk to every day. Nobody runs the gossip, nobody can switch it off, and news still reaches every house within an hour.

Bitcoin's network works the same way. Each **node** — a computer running Bitcoin software such as Bitcoin Core — keeps a few open connections to other nodes, called **peers**. There is no central server and no member list. Every node is both a client and a server: it downloads from its peers and uploads to them. This is a **peer-to-peer (P2P) network**.

When Dave's home node hears something new, it tells its peers; they tell theirs. If every node passes news to 8 others, the audience multiplies by about 8 at each step:

<figure>
<svg viewBox="0 0 680 190" role="img" aria-label="Gossip fan-out: one node reaches thousands in five hops">
<defs><marker id="p2p-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="14" y="60" width="74" height="54" rx="10" class="fx-ok"/><text x="51" y="84" text-anchor="middle" class="fx-t-b">1</text><text x="51" y="102" text-anchor="middle" class="fx-t-sm">hop 0</text>
<rect x="124" y="60" width="74" height="54" rx="10" class="fx-hl"/><text x="161" y="84" text-anchor="middle" class="fx-t-b">8</text><text x="161" y="102" text-anchor="middle" class="fx-t-sm">hop 1</text>
<rect x="234" y="60" width="74" height="54" rx="10" class="fx-hl"/><text x="271" y="84" text-anchor="middle" class="fx-t-b">64</text><text x="271" y="102" text-anchor="middle" class="fx-t-sm">hop 2</text>
<rect x="344" y="60" width="74" height="54" rx="10" class="fx-hl"/><text x="381" y="84" text-anchor="middle" class="fx-t-b">512</text><text x="381" y="102" text-anchor="middle" class="fx-t-sm">hop 3</text>
<rect x="454" y="60" width="84" height="54" rx="10" class="fx-hl"/><text x="496" y="84" text-anchor="middle" class="fx-t-b">4,096</text><text x="496" y="102" text-anchor="middle" class="fx-t-sm">hop 4</text>
<rect x="574" y="60" width="92" height="54" rx="10" class="fx-blue"/><text x="620" y="84" text-anchor="middle" class="fx-t-b">32,768</text><text x="620" y="102" text-anchor="middle" class="fx-t-sm">hop 5</text>
<line x1="88" y1="87" x2="121" y2="87" class="fx-line" marker-end="url(#p2p-en-ah1)"/><line x1="198" y1="87" x2="231" y2="87" class="fx-line" marker-end="url(#p2p-en-ah1)"/><line x1="308" y1="87" x2="341" y2="87" class="fx-line" marker-end="url(#p2p-en-ah1)"/><line x1="418" y1="87" x2="451" y2="87" class="fx-line" marker-end="url(#p2p-en-ah1)"/><line x1="538" y1="87" x2="571" y2="87" class="fx-line" marker-end="url(#p2p-en-ah1)"/>
<text x="340" y="40" text-anchor="middle" class="fx-t">each newly informed node tells about 8 more (×8 per hop)</text>
<text x="340" y="150" text-anchor="middle" class="fx-t-sm">≈ 25,000 reachable nodes are covered by hop 5 — the reach grows exponentially,</text>
<text x="340" y="168" text-anchor="middle" class="fx-t-sm">so the number of hops only grows with the logarithm of the network size</text>
</svg>
<figcaption>Figure 1 · Idealized fan-out. Real networks waste some messages on nodes that already heard the news, but the lesson holds: a few hops cover tens of thousands of nodes.</figcaption>
</figure>

Two design choices make this village gossip trustworthy and cheap.

**Check before you repeat.** A node never forwards something it hasn't verified itself. If Mallory invents a transaction that spends coins Mallory doesn't own, the first honest node that hears it runs the rules, sees the bad signature, and drops it. The lie reaches Mallory's direct neighbors and dies there. Gossip in Bitcoin carries only things every honest node has checked.

**Announce first, send on request.** Nodes don't push the whole transaction at every neighbor. They first send a tiny note — “I have transaction `b8f86e…`” — and a neighbor that hasn't seen it asks for it. Every node downloads each transaction once; the duplicates are just 61-byte notes.

> [!ALICE] Alice's payment on the wire
> Alice's wallet hands the 371-byte transaction (txid `b8f86e…a99b`) to one node. That node checks it, then announces it to its peers with an `inv` message of 61 bytes. Dave's node, one of those peers, replies `getdata`, receives the full `tx` message (371 bytes plus a 24-byte header), checks every signature and input itself, puts it in its [[mempool]], and announces it onward. A few seconds later, thousands of nodes — including those of miners such as Carol — hold a copy. Nobody asked permission, and nobody could have stopped it without controlling every path.

::demo[p2p-hops]

### Why nobody can switch it off

Because every node is equal and connections are chosen at random, there is no hub to unplug. Knock out a thousand nodes and the rest reconnect to others. To stop a transaction you would need to control *every* path between its sender and the miners. To fool a particular node you would need to control *every one* of its connections — the **eclipse attack** we meet below. One honest peer is enough to break it.

## @mechanics
### ① Finding peers: DNS seeds, address gossip and the address book

A freshly installed node knows nobody. It bootstraps in three layers:

1. **DNS seeds.** Bitcoin Core ships with a short list of domain names run by independent, well-known community members. Looking one up returns a batch of IP addresses of nodes that are currently online. This is the only moment that leans on a small set of operators, which is why there are several, from different people.
2. **Fixed seeds.** If DNS is blocked or lies, the software carries a hardcoded list of long-lived node addresses (including Tor and I2P ones) as a fallback.
3. **Address gossip.** Once connected, nodes trade addresses with `addr`/`addrv2` messages (`addrv2`, BIP155, carries Tor v3, I2P and CJDNS addresses). The node files everything in its **address manager** (“addrman”, saved as `peers.dat`), so on the next start it rarely needs the seeds at all.

The address manager is also a defense. It keeps two tables: a **new** table (1,024 buckets × 64 slots) for addresses it has only heard about, and a **tried** table (256 buckets × 64 slots) for addresses it has actually connected to. Which bucket an address lands in depends on a secret key and on the address's network group (its /16 IPv4 prefix, or its autonomous system if an ASMap file is used). An attacker who controls many IPs in a few network groups can therefore fill only a few buckets, not the whole book.

### ② Connections: slots, handshake and message format

Dave's node, with Bitcoin Core's defaults, keeps these connections:

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Dave's connection slots, and the same node under an eclipse attack">
<rect x="10" y="10" width="330" height="230" rx="12" class="fx-box2"/>
<text x="175" y="32" text-anchor="middle" class="fx-t-b">Normal: diverse, random peers</text>
<line x1="175" y1="135" x2="60" y2="70" class="fx-line-hl"/><line x1="175" y1="135" x2="100" y2="58" class="fx-line-hl"/><line x1="175" y1="135" x2="150" y2="52" class="fx-line-hl"/><line x1="175" y1="135" x2="200" y2="52" class="fx-line-hl"/><line x1="175" y1="135" x2="250" y2="58" class="fx-line-hl"/><line x1="175" y1="135" x2="290" y2="70" class="fx-line-hl"/><line x1="175" y1="135" x2="305" y2="110" class="fx-line-hl"/><line x1="175" y1="135" x2="45" y2="110" class="fx-line-hl"/>
<line x1="175" y1="135" x2="70" y2="190" class="fx-line-blue fx-dash"/><line x1="175" y1="135" x2="280" y2="190" class="fx-line-blue fx-dash"/>
<line x1="175" y1="135" x2="130" y2="212" class="fx-line fx-dash"/><line x1="175" y1="135" x2="225" y2="212" class="fx-line"/>
<circle cx="60" cy="70" r="7" class="fx-fill-orange"/><circle cx="100" cy="58" r="7" class="fx-fill-orange"/><circle cx="150" cy="52" r="7" class="fx-fill-orange"/><circle cx="200" cy="52" r="7" class="fx-fill-orange"/><circle cx="250" cy="58" r="7" class="fx-fill-orange"/><circle cx="290" cy="70" r="7" class="fx-fill-orange"/><circle cx="305" cy="110" r="7" class="fx-fill-orange"/><circle cx="45" cy="110" r="7" class="fx-fill-orange"/>
<circle cx="70" cy="190" r="7" class="fx-fill-blue"/><circle cx="280" cy="190" r="7" class="fx-fill-blue"/><circle cx="130" cy="212" r="6" class="fx-fill-muted"/><circle cx="225" cy="212" r="6" class="fx-fill-muted"/>
<circle cx="175" cy="135" r="16" class="fx-blue"/><text x="175" y="140" text-anchor="middle" class="fx-t-b">Dave</text>
<text x="175" y="90" text-anchor="middle" class="fx-t-hl">8 outbound full-relay</text>
<text x="175" y="172" text-anchor="middle" class="fx-t-blue">2 block-relay-only</text>
<text x="92" y="232" text-anchor="middle" class="fx-t-sm">feeler (brief)</text><text x="262" y="232" text-anchor="middle" class="fx-t-sm">inbound (up to 125 total)</text>
<rect x="350" y="10" width="320" height="230" rx="12" class="fx-box2"/>
<text x="510" y="32" text-anchor="middle" class="fx-t-b">Eclipsed: every slot is Mallory's</text>
<line x1="510" y1="135" x2="430" y2="80" class="fx-line-bad"/><line x1="510" y1="135" x2="470" y2="62" class="fx-line-bad"/><line x1="510" y1="135" x2="550" y2="62" class="fx-line-bad"/><line x1="510" y1="135" x2="590" y2="80" class="fx-line-bad"/><line x1="510" y1="135" x2="610" y2="130" class="fx-line-bad"/><line x1="510" y1="135" x2="410" y2="130" class="fx-line-bad"/><line x1="510" y1="135" x2="450" y2="190" class="fx-line-bad"/><line x1="510" y1="135" x2="570" y2="190" class="fx-line-bad"/>
<circle cx="430" cy="80" r="7" class="fx-fill-red"/><circle cx="470" cy="62" r="7" class="fx-fill-red"/><circle cx="550" cy="62" r="7" class="fx-fill-red"/><circle cx="590" cy="80" r="7" class="fx-fill-red"/><circle cx="610" cy="130" r="7" class="fx-fill-red"/><circle cx="410" cy="130" r="7" class="fx-fill-red"/><circle cx="450" cy="190" r="7" class="fx-fill-red"/><circle cx="570" cy="190" r="7" class="fx-fill-red"/>
<circle cx="510" cy="135" r="16" class="fx-blue"/><text x="510" y="140" text-anchor="middle" class="fx-t-b">Dave</text>
<text x="510" y="225" text-anchor="middle" class="fx-t-bad">Dave sees only what Mallory relays</text>
</svg>
<figcaption>Figure 2 · Left: Dave's default slots. The 2 block-relay-only links carry only blocks, never transactions or addresses, which makes them hard for a spy to discover and a good lifeline. Right: an eclipse needs all of them.</figcaption>
</figure>

- **8 outbound full-relay** connections that Dave's node opens itself, to addresses drawn at random from its address book, at most one per network group;
- **2 outbound block-relay-only** connections (since 2019) that exchange blocks and headers but no transactions or addresses — nothing observable reveals they exist;
- **feeler** connections every couple of minutes, opened just long enough to test whether an address is alive, then closed;
- **inbound** connections from others, if Dave's node is reachable (listening), up to 125 connections in total.

Every connection starts with a handshake (`version` → `verack`) in which the two sides state their software version, best height and features. After that they speak in messages. In the original (v1) protocol each message has a 24-byte header: 4 magic bytes (`f9beb4d9` on mainnet), a 12-byte command name such as `inv` or `headers`, a 4-byte payload length and a 4-byte checksum.

### ③ Relaying transactions: inv → getdata → tx, with deliberate delays

A transaction travels one hop in three messages:

<figure>
<svg viewBox="0 0 680 260" role="img" aria-label="Message sequence for relaying a transaction across two hops">
<defs><marker id="p2p-en-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="40" y="10" width="140" height="30" rx="8" class="fx-ok"/><text x="110" y="30" text-anchor="middle" class="fx-t-b">Node A (has tx)</text>
<rect x="270" y="10" width="140" height="30" rx="8" class="fx-blue"/><text x="340" y="30" text-anchor="middle" class="fx-t-b">Dave's node</text>
<rect x="500" y="10" width="140" height="30" rx="8" class="fx-box"/><text x="570" y="30" text-anchor="middle" class="fx-t-b">Node E</text>
<line x1="110" y1="40" x2="110" y2="250" class="fx-grid"/><line x1="340" y1="40" x2="340" y2="250" class="fx-grid"/><line x1="570" y1="40" x2="570" y2="250" class="fx-grid"/>
<line x1="110" y1="62" x2="336" y2="72" class="fx-line-hl" marker-end="url(#p2p-en-ah2)"/><text x="220" y="58" text-anchor="middle" class="fx-t-hl">inv (61 B)</text>
<line x1="340" y1="92" x2="114" y2="102" class="fx-line" marker-end="url(#p2p-en-ah2)"/><text x="225" y="112" text-anchor="middle" class="fx-t-sm">getdata (61 B)</text>
<line x1="110" y1="122" x2="336" y2="132" class="fx-line-hl" marker-end="url(#p2p-en-ah2)"/><text x="220" y="146" text-anchor="middle" class="fx-t-hl">tx (395 B)</text>
<rect x="290" y="150" width="100" height="26" rx="6" class="fx-ok"/><text x="340" y="168" text-anchor="middle" class="fx-t-sm">validate, then wait</text>
<line x1="340" y1="190" x2="566" y2="198" class="fx-line-hl" marker-end="url(#p2p-en-ah2)"/><text x="455" y="186" text-anchor="middle" class="fx-t-hl">inv</text>
<line x1="570" y1="212" x2="344" y2="220" class="fx-line" marker-end="url(#p2p-en-ah2)"/><text x="455" y="232" text-anchor="middle" class="fx-t-sm">getdata</text>
<line x1="340" y1="238" x2="566" y2="246" class="fx-line-hl" marker-end="url(#p2p-en-ah2)"/><text x="620" y="236" text-anchor="middle" class="fx-t-sm">tx</text>
</svg>
<figcaption>Figure 3 · One hop costs 1.5 round trips plus a random wait. If Node E had already heard the transaction from someone else, it would simply ignore the second inv.</figcaption>
</figure>

Three details make this more than naive flooding:

- **Validate first.** Before relaying, a node checks the transaction fully: inputs exist and are unspent, scripts and signatures pass, amounts add up — plus its local relay policy (minimum feerate and so on, see [[policy-vs-consensus]]).
- **Deliberate random delays (“trickling”).** A node doesn't announce the instant it learns something. Bitcoin Core batches announcements on random Poisson timers — on average about 2 seconds for outbound peers and 5 seconds for inbound ones. Without this, Eve could connect to thousands of nodes, note who announced first, and guess that the first announcer's IP address is the sender's. The delays blur that “first spy” signal ([[privacy]]).
- **Announce by wtxid, filter by fee.** Since BIP339, peers announce transactions by their witness txid, so two versions with different witnesses are not confused. With `feefilter` (BIP133) a peer says “don't bother announcing anything below X sat/vB”, which saves bandwidth when its mempool is full.

How many hops does a transaction need? If each newly informed node reaches about $d$ new peers, then after $h$ hops about $d^h$ nodes know. Setting $d^h = N$ gives

$$
h \approx \log_d N = \frac{\ln N}{\ln d}
$$

- $N$: the number of nodes to reach;
- $d$: the effective fan-out — how many *new* nodes each informed node reaches;
- $h$: the number of hops until everyone has it.

The time per hop is roughly the average random wait $\bar w$ plus three one-way network delays $\ell$ (inv, getdata, tx):

$$
t \approx h \times (\bar w + 3\ell)
$$

> [!EXAMPLE] How long for Alice's payment to reach the edge of the network?
> With $N = 25{,}000$ reachable nodes and $d = 8$: $h \approx \ln 25{,}000 / \ln 8 = 10.13 / 2.08 \approx 4.9$, so about 5 hops. Quadrupling the network to $100{,}000$ adds only $\ln 4 / \ln 8 \approx 0.7$ of a hop.
> With $\bar w \approx 2\ \text{s}$ and $\ell \approx 0.08\ \text{s}$: $t \approx 5 \times (2 + 0.24) \approx 11\ \text{s}$ for the most distant nodes. Most nodes are closer and hear it in a few seconds. The random waits, not the wires, dominate — on purpose.

Flooding announcements over every link still costs bandwidth: each transaction is announced across nearly every connection. **Erlay** (BIP330) is a proposal to replace most of those announcements with periodic *set reconciliation* — two peers compare compact sketches of what they have and exchange only the difference. It is a proposal; check Bitcoin Optech for its current status.

### ④ Relaying blocks: headers first, then compact blocks

Blocks are urgent in a way transactions aren't. While a new block is still traveling, other miners keep working on the old tip, and if one of them finds a competing block, one of the two becomes **stale** ([[block-timing]]): with propagation delay $\tau$, the stale chance is about $1 - e^{-\tau/600}$, so 2 seconds of delay means about 0.33% and 0.2 seconds about 0.03%. Faster relay means fewer stale blocks, and less advantage for large, well-connected miners.

Nodes announce new blocks by header (`headers`, BIP130), and since 2016 transfer them as **compact blocks** (BIP152). The insight: when a block arrives, the receiver has usually seen nearly all of its transactions already, in its own mempool. So instead of 1.6 MB of transactions, the sender transmits the 80-byte header, an 8-byte random nonce, and a **6-byte short ID** for each transaction (a SipHash of the txid, keyed by the header and nonce). The receiver rebuilds the block from its mempool and asks only for what it's missing (`getblocktxn` → `blocktxn`).

$$
B_{\text{cmpct}} \approx 80 + 8 + 6n + B_{\text{coinbase}}
$$

- $n$: the number of transactions in the block;
- $6n$: the short IDs;
- $B_{\text{coinbase}}$: the coinbase transaction, sent in full (“prefilled”) because nobody could have it yet.

> [!EXAMPLE] A typical Sept 2026 block
> Raw blocks grow about 7 GB a month, roughly 4,380 blocks, so a block is about 1.6 MB. With $n = 3{,}000$ transactions and a coinbase of about 250 bytes: $B_{\text{cmpct}} \approx 88 + 18{,}000 + 250 \approx 18.3\ \text{kB}$ — about **1% of the full block**.
> Could two transactions share a 6-byte short ID? With $m = 50{,}000$ transactions in the receiver's mempool, the chance of any clash in a block is about $\dfrac{n\,m}{2^{48}} = \dfrac{3{,}000 \times 50{,}000}{2.81 \times 10^{14}} \approx 5 \times 10^{-7}$. The per-block key stops an attacker from pre-computing clashes, and if one does happen the node just falls back to a full fetch.

::demo[p2p-compact]

Each node picks up to **3 high-bandwidth peers** that push a compact block the moment they receive it, even before they have finished validating it (they check the header's proof of work first). That delivers a block in half a round trip. Other peers use low-bandwidth mode: announce, request, send — 1.5 round trips.

### ⑤ Attacks on the gossip: Sybil and eclipse

Anyone can run nodes, so an attacker can run many: a **Sybil attack**. In a voting system that would be fatal. In Bitcoin it mostly isn't, because nodes don't vote. A node accepts a block because it checked it, not because many peers vouched for it.

> [!THINK] Mallory spins up 10,000 nodes — roughly 40% of all reachable ones. Can that get the network to accept a block that pays Mallory 100 BTC out of nothing?
> Predict before you reveal.
> ---
> No. Every honest node validates the block and throws it away, no matter how many of Mallory's nodes relay it; relaying is not voting ([[consensus]]). What Mallory *can* try is to become all of one victim's peers. Then Mallory decides what that victim sees: hiding transactions, delaying blocks, or showing a stale chain. That is an eclipse attack, and it needs every connection of the victim, not a share of the network.

In an **eclipse attack**, the victim's entire view of the network passes through the attacker. It lets the attacker double-spend against an eclipsed merchant who accepts unconfirmed or lightly confirmed payments, split miners' hashrate, or censor a Lightning node's time-critical transactions. A 2015 paper by Heilman, Kendler, Zohar and Goldberg showed that a botnet of a few thousand IP addresses could eclipse a Bitcoin Core node of that era by flooding its address book and waiting for it to restart. Most of their countermeasures were adopted:

- **Bucketing by network group** and a secret key in addrman, so floods fill only a few buckets;
- **Test-before-evict**: a tried address is only replaced after the old one fails a connection test;
- **Feeler connections** that keep the tried table full of live, honest addresses;
- **Outbound diversity**: at most one outbound peer per network group, and optionally an **ASMap** so groups follow real network operators — a response to attackers who control routing, such as the 2020 “Erebus” research;
- **Block-relay-only connections and anchors**: the 2 block-relay-only peers are saved to `anchors.dat` and reconnected first after a restart, so a reboot can't hand all slots to the attacker.

The rule of thumb: **Bitcoin's P2P security needs one honest peer, not an honest majority**. As long as one real connection survives, the victim sees the most-work valid chain.

### ⑥ Encryption and anonymity networks

Original (v1) P2P traffic is plaintext. Anyone on the path — an internet provider, a café Wi-Fi owner, a state firewall — can see that you run Bitcoin and exactly which transactions you relay first.

**BIP324 (v2 transport)** encrypts the connection. The two nodes exchange ephemeral keys encoded with *ElligatorSwift* so that even the handshake looks like random bytes, derive shared secrets by elliptic-curve Diffie–Hellman ([[elliptic-curves]]), and then encrypt every message with ChaCha20-Poly1305. The whole stream is indistinguishable from random noise, which makes passive surveillance and simple protocol blocking much harder.

> [!DEEP] What BIP324 does and does not promise
> It defeats **passive** observers. It is unauthenticated, so an active man-in-the-middle can still sit between two peers — but it would have to do so on every connection, and two operators can detect it by comparing the connection's **session ID** out of band. Byte counts per message: v1 spends a 24-byte header per message; v2 spends 3 bytes of encrypted length, 1 header byte, a 1-byte short message type for common messages, and a 16-byte authentication tag — 21 bytes. Encryption costs almost nothing in bandwidth.

For anonymity, nodes can also run over **Tor** and **I2P**. Your peers then see an onion or I2P address instead of your IP.

> [!FACT] As of Sept 2026
> About **25,500 nodes are reachable** (accepting inbound connections): roughly 13,100 on clearnet and 12,400 on Tor, so **about half are onion services**. Many more nodes don't accept inbound connections and aren't counted. BIP324 v2 transport has been **on by default since Bitcoin Core 27.0** (April 2024). **Core 31.0** (April 2026) added `-privatebroadcast`, which sends your own transactions out only over Tor or I2P; 31.1 fixed an IP-leak bug in that option.

What protects Alice best is to combine them: Alice's wallet talks to a node Alice runs ([[node-types]], [[run-node]]), and that node relays over Tor with BIP324 encryption. Then neither the internet provider nor a spying peer can easily link the payment to Alice.

## @analogy
The network is a **village with no post office, where every household trades news over the fence**.

Nobody owns the gossip. When Alice's household learns news, it leans over the fence to a few neighbors and says, “I've got news about a camera sale — want it?” Those who haven't heard say yes and get the details. They check that the story holds up — are those really Alice's coins, is the signature real? — and only then pass it on. A tall tale from Mallory dies at the first fence, because the neighbors check before repeating. Within minutes the whole village knows, and there was never a switchboard anyone could cut.

A block is a bigger parcel, but the neighbors already know most of its contents, so the courier only brings a list of short codes: “items 17, 204 and 3,991 from what you already have”. Unpacking takes seconds.

Mallory's best trick isn't shouting louder. It's building a wall of Mallory-owned houses around Dave's house so that every fence Dave talks over belongs to Mallory. Then Mallory decides what Dave hears. The defense is to keep friends in many different streets, some of whom Mallory doesn't even know about.

The analogy breaks in one place. Village gossip gets garbled and people believe the majority story. Bitcoin nodes never trust the majority: each one verifies the data itself. That is why a single honest fence is enough.

## @misconceptions
- **“Transactions go to a Bitcoin server, or straight to the miners.”** — There is no server. A transaction goes to one or a few peers and spreads hop by hop. Miners are ordinary nodes that hear it the same way (unless someone submits to them directly, out of band).
- **“If Mallory runs most of the nodes, Mallory controls Bitcoin.”** — Nodes don't vote. Every node checks every rule itself, so a flood of Sybil nodes can't make invalid data valid. The real danger is eclipsing a specific victim, which requires all of that victim's connections.
- **“Nodes relay anything they receive.”** — Every node validates first and applies its own relay policy. Invalid data dies at the first honest node.
- **“Block DNS seeds and new nodes can't join.”** — Seeds are only a convenience at first start. Hardcoded fixed seeds, manually added peers, and address gossip all work without them, and restarted nodes use their saved address book.
- **“BIP324 makes Bitcoin traffic anonymous.”** — It encrypts traffic and hides *what* you relay from passive observers, but your peers still see your IP address. For network anonymity you need Tor or I2P.
- **“The network is only as fast as its slowest link.”** — Gossip follows every path at once, so the fastest route to each node wins. Adding more random connections shortens the typical path.

## @takeaways
- Bitcoin's network is a flat P2P mesh: about 25,000 reachable nodes (about half on Tor, as of Sept 2026), no servers, no membership list.
- Transactions hop as inv → getdata → tx; every node validates before relaying, so invalid data dies at the first honest node.
- Reach grows exponentially with hops, $h \approx \ln N / \ln d$: about 5 hops cover the reachable network; random announcement delays trade a few seconds for privacy.
- Compact blocks (BIP152) send about 6 bytes per transaction instead of the transaction itself — about 1% of the block — because peers already hold the transactions.
- The main network-level threat is the eclipse attack; Bitcoin Core's defenses (addrman buckets, diversity, block-relay-only anchors) aim to preserve **at least one honest peer**, which is all a node needs.

## @quiz
1. Why does a node first send a 61-byte `inv` instead of immediately pushing the whole transaction to every peer?
   - [ ] Because peers must approve a transaction before it can be relayed
   - [x] So that each node downloads each transaction only once; the redundant messages are tiny announcements
   - [ ] Because `inv` messages are encrypted and transactions are not
   - [ ] To give miners time to reserve block space
   > Many peers will hear about the same transaction from several neighbors. Announcing first means the duplicates are 61-byte notes, and the full data crosses each node's link only once, on request.
2. Mallory runs 10,000 nodes. Which of these can Mallory realistically achieve?
   - [ ] Get honest nodes to accept a block that creates coins from nothing
   - [ ] Outvote honest nodes and change the block-size limit
   - [x] Control what one particular node sees, by occupying every one of that node's connections
   - [ ] Reverse a confirmed transaction by relaying the reverse message fast enough
   > Relaying isn't voting: each node validates by itself, so a Sybil flood can't make invalid data valid. What many nodes buy is a better shot at eclipsing a victim, which only works if the attacker holds all of its connections.
3. The number of reachable nodes grows tenfold, from 25,000 to 250,000. With a fan-out of about 8, how many more gossip hops does it take to reach everyone?
   - [ ] About ten times as many hops
   - [ ] About twice as many hops
   - [x] About one more hop
   - [ ] None — hop counts don't depend on network size
   > $h \approx \ln N / \ln d$, so ten times more nodes adds $\ln 10 / \ln 8 \approx 1.1$ hops. Exponential reach means logarithmic hop counts.
4. Why is a compact block only about 1% of the size of the full block?
   - [ ] It is compressed with a zip-like algorithm
   - [ ] It includes only the transactions that pay the highest fees
   - [x] The receiver already has nearly all the transactions in its mempool, so 6-byte short IDs are enough to rebuild the block
   - [ ] It omits the witness data, which the receiver never needs
   > BIP152 exploits the fact that transactions were gossiped before the block. The block needs only a header, a nonce, short IDs, the coinbase, and any transactions the receiver is missing.
5. Why does Bitcoin Core wait a random couple of seconds before announcing a new transaction to its peers?
   - [ ] To wait for the transaction's first confirmation
   - [ ] To reduce CPU load from signature checks
   - [x] So a spy connected to many nodes can't reliably tell which node announced it first, and thus where it came from
   - [ ] Because the protocol only allows one message per peer every few seconds
   > If nodes relayed instantly, the first announcer would very likely be the originator, linking the transaction to an IP address. Random Poisson timers blur that signal at the cost of a few seconds.
6. What does BIP324 v2 transport protect against?
   - [ ] Every kind of man-in-the-middle, because peers are authenticated with certificates
   - [x] Passive eavesdroppers such as an internet provider reading which transactions you relay
   - [ ] Your peers learning your IP address
   - [ ] Invalid blocks from dishonest peers
   > BIP324 encrypts and disguises the byte stream, defeating passive observation. It is unauthenticated (session IDs can be compared out of band to detect a man-in-the-middle), it doesn't hide your IP from peers (use Tor or I2P for that), and validity is still checked by the node itself.

## @further
- [Bitcoin whitepaper §5, Network](https://bitcoin.org/bitcoin.pdf) — Satoshi's six-step description of how nodes broadcast transactions and blocks.
- [BIP152: Compact Block Relay](https://github.com/bitcoin/bips/blob/master/bip-0152.mediawiki) — short IDs, high- and low-bandwidth modes, and the collision analysis.
- [BIP324: Version 2 P2P Encrypted Transport Protocol](https://github.com/bitcoin/bips/blob/master/bip-0324.mediawiki) — the design of Bitcoin's encrypted, pseudorandom byte stream.
- [Heilman et al., “Eclipse Attacks on Bitcoin's Peer-to-Peer Network” (2015)](https://eprint.iacr.org/2015/263) — the paper that shaped Bitcoin Core's address-manager defenses.
- [Bitcoin Optech: eclipse attacks](https://bitcoinops.org/en/topics/eclipse-attacks/) — a running list of defenses and related changes.
- [Bitcoin Wiki: Protocol documentation](https://en.bitcoin.it/wiki/Protocol_documentation) — the byte layout of every P2P message.
- [Bitnodes](https://bitnodes.io/) — a live crawl of reachable nodes by country, network and software.

## @next
We've treated every node as the same: download everything, check everything. But a phone can't store 770 GB, and many wallets never touch the P2P network at all. What exactly does a pruned node, a light client, or an Electrum wallet verify — and what does it quietly trust? [[node-types]] draws the map.
