---
id: run-node
prereqs: node-types, p2p, policy-vs-consensus, governance
demo: run-node
---

# Run Your Own Full Node

## @hook
Every day your wallet asks some computer: “Which coins are mine, and is this payment real?” Running a full node makes that computer yours. It checks every rule, starting from the genesis block, and believes nothing it hasn't checked itself. As of Sept 2026 that takes roughly a 2 TB SSD (roughly a dozen GB if you prune), a day or two of syncing, and a spare computer.

## @bridge
The previous stage closed with the five quantum lessons (the last is [[quantum-holder]]) and the other open questions Bitcoin is still arguing about; this stage turns from understanding to doing. In [[node-types]] we compared full, pruned and light nodes on paper; in [[p2p]] we watched nodes gossip. This lesson actually installs one. It forges Key ③ — Rules: a rule only binds you if someone checks it, and running a node puts you among the checkers (this is what the “economic majority” in [[governance]] means in practice). It also shores up Key ① — Ownership: from now on your wallet listens only to your own node.

## @intuition
### Who does your wallet actually believe?

Start with a concrete scene. Alice pays Bob 100,000 sats. A few minutes later Bob's phone wallet shows: “Received 100,000 sats, 1 confirmation.”

Where did that line come from? Most phone wallets don't download blocks themselves; they ask a server run by the wallet company. So Bob is quietly trusting three things at once:

1. The transaction exists and really is inside some block;
2. The two coins Alice spent (80,000 and 45,000 sats) were real and had not been spent before;
3. The block containing it follows every rule — for example, the miner didn't create extra coins and every signature is valid.

Whatever the server says, Bob has to believe. The server also learns all of Bob's addresses and Bob's IP address along the way.

> [!ALICE] What Dave's node saw
> Dave runs a full node at home. When Alice's transaction (txid `b8f86e95…a99b`) reached it, the node did the following: looked up Alice's two coins in its own UTXO set and confirmed both were unspent; computed the two BIP143 sighashes and verified both ECDSA signatures; checked that 80,000 + 45,000 = 100,000 + 23,955 + 1,045; and checked that the fee rate of 5 sat/vB was above its own minimum relay fee. Only then did it add the transaction to its mempool and pass it on to its peers. At no step did it need to ask anyone.

A **full node** is exactly that: a computer that checks everything itself. It downloads every block, validates each one against the same consensus rules everyone uses, keeps a complete UTXO set (about 166 million unspent outputs as of Sept 2026), and relays the data it has verified to its peers.

<figure>
<svg viewBox="0 0 680 300" role="img" aria-label="Architecture of a home full node and its wallets">
<defs><marker id="run-node-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="30" width="140" height="240" rx="12" class="fx-box2"/>
<text x="90" y="56" text-anchor="middle" class="fx-t-b">P2P network</text>
<text x="90" y="84" text-anchor="middle" class="fx-t-sm">~25,000 reachable nodes</text>
<circle cx="60" cy="130" r="14" class="fx-blue"/><circle cx="118" cy="120" r="14" class="fx-blue"/><circle cx="72" cy="190" r="14" class="fx-blue"/><circle cx="122" cy="206" r="14" class="fx-blue"/>
<text x="90" y="250" text-anchor="middle" class="fx-t-sm">blocks, txs, addresses</text>
<rect x="215" y="30" width="250" height="240" rx="12" class="fx-hl"/>
<text x="340" y="56" text-anchor="middle" class="fx-t-b">Your bitcoind</text>
<rect x="232" y="72" width="216" height="34" rx="6" class="fx-box"/><text x="340" y="94" text-anchor="middle" class="fx-t">Validation: every consensus rule</text>
<rect x="232" y="114" width="104" height="44" rx="6" class="fx-box"/><text x="284" y="134" text-anchor="middle" class="fx-t">UTXO set</text><text x="284" y="150" text-anchor="middle" class="fx-t-sm">~166 M entries</text>
<rect x="344" y="114" width="104" height="44" rx="6" class="fx-box"/><text x="396" y="134" text-anchor="middle" class="fx-t">Mempool</text><text x="396" y="150" text-anchor="middle" class="fx-t-sm">300 MB default</text>
<rect x="232" y="166" width="216" height="44" rx="6" class="fx-box"/><text x="340" y="186" text-anchor="middle" class="fx-t">Block files (~770 GB)</text><text x="340" y="202" text-anchor="middle" class="fx-t-sm">pruned: last ~550 MiB only</text>
<text x="340" y="240" text-anchor="middle" class="fx-t-sm">optional: wallet, tx index, filter index</text>
<rect x="520" y="30" width="140" height="64" rx="10" class="fx-ok"/><text x="590" y="58" text-anchor="middle" class="fx-t-b">Sparrow etc.</text><text x="590" y="78" text-anchor="middle" class="fx-t-sm">desktop wallets</text>
<rect x="520" y="118" width="140" height="64" rx="10" class="fx-teal"/><text x="590" y="146" text-anchor="middle" class="fx-t-b">Electrum server</text><text x="590" y="166" text-anchor="middle" class="fx-t-sm">→ phone wallets</text>
<rect x="520" y="206" width="140" height="64" rx="10" class="fx-purple"/><text x="590" y="234" text-anchor="middle" class="fx-t-b">Lightning node</text><text x="590" y="254" text-anchor="middle" class="fx-t-sm">RPC + ZMQ</text>
<line x1="160" y1="150" x2="212" y2="150" class="fx-line" marker-start="url(#run-node-en-ah1)" marker-end="url(#run-node-en-ah1)"/>
<line x1="465" y1="62" x2="517" y2="62" class="fx-line-ok" marker-start="url(#run-node-en-ah1)" marker-end="url(#run-node-en-ah1)"/>
<line x1="465" y1="150" x2="517" y2="150" class="fx-line-ok" marker-start="url(#run-node-en-ah1)" marker-end="url(#run-node-en-ah1)"/>
<line x1="465" y1="238" x2="517" y2="238" class="fx-line-ok" marker-start="url(#run-node-en-ah1)" marker-end="url(#run-node-en-ah1)"/>
<text x="491" y="290" text-anchor="middle" class="fx-t-sm">local machine or LAN only</text>
</svg>
<figcaption>Figure 1 · At one end, a network of strangers; at the other, the software you trust. The node in the middle is the only customs post: every block coming in must pass its checks, and your wallets listen only to it.</figcaption>
</figure>

Once Bob runs a node, Bob's wallet asks that node instead. None of the three things above needs to be taken on trust any more, because the answers come from a machine that has checked all of history itself. And Bob's addresses no longer leak to the wallet company's server.

### A full node is not a mining rig

Many people assume running a node means mining. The two jobs are in fact opposites. Miners **propose** the next block (burning electricity to hit a hash target); nodes **inspect** every block (using very little electricity to check the rules). A node's work for a whole day is far less than a mining machine's hashing in one second. A node earns no block reward and no fees. What it buys you are three things money can't:

- **Self-verification**: balances, confirmation counts and whether the rules were followed are all answered by your own software;
- **Privacy**: looking up your addresses no longer hands the list to someone else's server;
- **A say over the rules**: your node accepts only the rules you choose to enforce. This say is not a “vote” but a *refusal*: a block that breaks the rules is rejected by your node, no matter how much hashrate stands behind it.

> [!THINK] A pruned node keeps only the most recent ~550 MiB of blocks. A new block arrives containing a transaction that spends a coin created in 2012. Can the pruned node still tell whether this block is valid?
> Think first: does validating a transaction need old blocks, or something else?
> ---
> Yes. Validation needs only the **current UTXO set**: the node finds the 2012 coin in the set, reads its amount and locking script, and checks the signature. The old blocks were validated and used up long ago during sync. What a pruned node cannot do is different: serve old blocks to new nodes that are syncing, build a full index of long-past transactions, or rescan an old wallet over history it has deleted.

## @mechanics
### ① Hardware and growth: disk, memory, bandwidth

**Disk is the first hurdle.** As of Sept 2026, raw block data is about 771 GB and grows by roughly 7 GB a month. Over time it grows roughly linearly:

$$
S(t) \approx S_0 + g \times t
$$

- $S(t)$: the size of the block data $t$ months from now;
- $S_0$: today's size, about 771 GB (Sept 2026);
- $g$: monthly growth, about 7 GB;
- $t$: months from now.

> [!EXAMPLE] How long does a 1 TB drive last?
> Counting raw blocks only: $1000 = 771 + 7t$ gives $t \approx 33$ months — under three years. Undo data (the rev files), the UTXO database and optional indexes take tens of GB more, so it fills even sooner. With 2 TB: $(2000 - 771)/7 \approx 176$ months, about 14 years. That is where the common 2026 advice “buy a 2 TB SSD” comes from.

Growth has a hard ceiling. A block holds at most 4,000,000 weight units, about 4 MB if it is all witness data. There are about 52,560 blocks a year, so

$$
g_{\max} \approx 4\ \text{MB} \times 52{,}560 \approx 210\ \text{GB/year}
$$

The actual rate today is $7 \times 12 = 84$ GB/year, or about $84\ \text{GB} / 52{,}560 \approx 1.6$ MB per block on average. Even if every block were full from tomorrow on, 2 TB would still last about $(2000 - 771)/210 \approx 5.9$ years.

::demo[run-node-growth]

**Memory sets the sync speed.** The node caches part of the UTXO set in RAM; the size is set by `dbcache` (in MiB). As of Core 31.0 the default rose from 450 MiB to 1024 MiB when enough RAM is available. Raising it during the first sync (say `dbcache=4096` on a machine with 16 GB of RAM) cuts disk writes sharply; afterwards you can drop it back to the default.

**An SSD is close to mandatory.** Validating every input means random reads from the UTXO database. A spinning hard drive is hundreds of times slower at random access, and sync time stretches from a day or two to a very long time. A Raspberry Pi-class computer with an SSD works, but it syncs noticeably more slowly.

**Bandwidth.** The first sync downloads the whole chain once. After that, a node downloads roughly each block's data once more (mostly as transactions that arrive before the block), plus protocol overhead. Uploads depend on how many other nodes sync from you, and `maxuploadtarget` can cap them.

### ② Installing: verify the software you download

“Don't trust, verify” starts with the software itself. When you download Bitcoin Core from bitcoincore.org, also download `SHA256SUMS` and `SHA256SUMS.asc`:

```bash
# 1) check that the package's hash is on the list
sha256sum --ignore-missing --check SHA256SUMS
# 2) check that several independent builders signed the list
#    (import their keys first; see builder-keys in the guix.sigs repository)
gpg --verify SHA256SUMS.asc
```

Bitcoin Core uses Guix for **reproducible builds**: several developers compile the source independently, get byte-for-byte identical packages, and each signs the result. You are not trusting one person; you are trusting that several people independently got the same answer.

> [!FACT] Versions as of Sept 2026
> The latest release is **Bitcoin Core 31.1** (2026-07-08). **32.0 is in release-candidate (RC) testing** — rc1 was tagged on 2026-09-14 — and has not been released yet. Core ships a major version roughly every six months and maintains the three most recent majors (currently 31, 30 and 29). Since 30.0 there is also a `bitcoin` wrapper command (for example `bitcoin node`, `bitcoin rpc`). About one in six reachable nodes runs Bitcoin Knots, a fork of Core that differs mainly in its default relay policy.

There are two ways to start it: the background daemon `bitcoind -daemon`, or `bitcoin-qt` with a graphical interface. Data lives by default in `~/.bitcoin/` on Linux and `~/Library/Application Support/Bitcoin/` on macOS.

> [!WARN] Read the release notes before upgrading
> In January 2026 the Core team announced that 30.0 and 30.1 could delete a wallet directory in one specific combination (a custom wallet directory, pruning enabled, and migrating an unnamed legacy wallet). The binaries were pulled and 30.2 fixed the bug. Node software guards your money: spend five minutes on the release notes and back up your wallet before upgrading.

### ③ The first sync (IBD): walking through history yourself

On first start the node enters **initial block download** (IBD). It accepts no ready-made state from anyone; it replays all of history, starting from the genesis block:

<figure>
<svg viewBox="0 0 680 210" role="img" aria-label="The initial block download pipeline">
<defs><marker id="run-node-en-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="40" width="140" height="70" rx="10" class="fx-blue"/><text x="80" y="68" text-anchor="middle" class="fx-t-b">① Headers first</text><text x="80" y="90" text-anchor="middle" class="fx-t-sm">~969k × 80 bytes</text>
<rect x="180" y="40" width="140" height="70" rx="10" class="fx-box"/><text x="250" y="68" text-anchor="middle" class="fx-t-b">② Most-work chain</text><text x="250" y="90" text-anchor="middle" class="fx-t-sm">from headers alone</text>
<rect x="350" y="40" width="140" height="70" rx="10" class="fx-box"/><text x="420" y="68" text-anchor="middle" class="fx-t-b">③ Fetch blocks</text><text x="420" y="90" text-anchor="middle" class="fx-t-sm">in parallel, many peers</text>
<rect x="520" y="40" width="150" height="70" rx="10" class="fx-hl"/><text x="595" y="68" text-anchor="middle" class="fx-t-b">④ Validate each</text><text x="595" y="90" text-anchor="middle" class="fx-t-sm">update the UTXO set</text>
<line x1="150" y1="75" x2="177" y2="75" class="fx-line" marker-end="url(#run-node-en-ah2)"/>
<line x1="320" y1="75" x2="347" y2="75" class="fx-line" marker-end="url(#run-node-en-ah2)"/>
<line x1="490" y1="75" x2="517" y2="75" class="fx-line" marker-end="url(#run-node-en-ah2)"/>
<line x1="40" y1="160" x2="640" y2="160" class="fx-axis"/>
<rect x="40" y="148" width="430" height="24" rx="4" class="fx-box2"/>
<rect x="470" y="148" width="170" height="24" rx="4" class="fx-ok"/>
<text x="255" y="165" text-anchor="middle" class="fx-t-sm">before the assumevalid block: skip script checks, check the rest</text>
<text x="555" y="165" text-anchor="middle" class="fx-t-sm">after: check everything</text>
<text x="40" y="195" class="fx-t-sm">genesis</text>
<text x="470" y="195" text-anchor="middle" class="fx-t-sm">block fixed at release</text>
<text x="640" y="195" text-anchor="end" class="fx-t-sm">tip</text>
</svg>
<figcaption>Figure 2 · Headers-first sync: about 78 MB of headers settle which chain has the most accumulated work, and only then are the blocks themselves downloaded. The strip below shows that assumevalid skips exactly one thing: signature checks in old blocks.</figcaption>
</figure>

**What is assumevalid?** Every Core release hard-codes the hash of a block already buried under a lot of work. If the chain you download really contains that block, then for the blocks before it only **script and signature checks** are skipped; whether amounts balance, whether anything is double-spent, whether the proof of work is sufficient, and how the UTXO set changes are all still checked one by one. Signature checking is the most CPU-hungry part of sync, so this saves a lot of time. If you don't want it, set `assumevalid=0` and your node checks every signature.

**assumeUTXO** goes further: the `loadtxoutset` command loads a UTXO snapshot at some height (Core 28.0 added mainnet parameters for height 840,000, and 880,000 was added later), so the node can work on top of the snapshot quickly. Meanwhile it revalidates from genesis in the background and finally checks that the snapshot's hash matches. You trust the snapshot temporarily, but that trust is either confirmed or overturned in the background.

Sync must at least download all the data once, so your connection sets a floor:

$$
t_{\text{IBD}} \gtrsim \frac{S}{B}
$$

- $t_{\text{IBD}}$: the time the first sync takes;
- $S$: the amount of data to download (about 771 GB);
- $B$: your download bandwidth.

> [!EXAMPLE] A 100 Mbit/s home connection
> $$t \gtrsim \frac{771 \times 10^9 \times 8\ \text{bit}}{100 \times 10^6\ \text{bit/s}} \approx 61{,}700\ \text{s} \approx 17\ \text{hours}$$
> At 20 Mbit/s it takes about 3.6 days. That is only the download floor; with a slower disk or CPU, validation itself becomes the bottleneck. Check progress with `bitcoin-cli getblockchaininfo`: when `verificationprogress` is close to 1 and `initialblockdownload` turns `false`, you have caught up with the tip.

### ④ bitcoin.conf: pruning, indexes and privacy

All of a node's settings live in `bitcoin.conf` in the data directory. Here is an example for a node that backs your own desktop wallet:

```ini
# ~/.bitcoin/bitcoin.conf
server=1              # accept RPC commands (bitcoin-cli, wallet software)
dbcache=4096          # 4 GiB of RAM for the UTXO cache during sync; remove after
blockfilterindex=1    # build BIP158 filters so wallet rescans are fast
# privacy: outbound connections via Tor, inbound via an onion service
proxy=127.0.0.1:9050
listen=1
listenonion=1
```

The trade-offs of some common options:

| Option | What it does | Cost or limit |
|---|---|---|
| `prune=550` | delete old blocks after validation, keep the last ~550 MiB (the minimum) | can't serve old blocks; can't be combined with `txindex` |
| `txindex=1` | index every past transaction so any txid can be looked up | tens of GB more; full (unpruned) nodes only |
| `blockfilterindex=1` | BIP158 compact block filters for fast wallet scans | extra disk; with `peerblockfilters=1` also serves light clients |
| `proxy=` / `onlynet=onion` | connect via Tor and hide your IP | slower connections; Tor-only means less peer diversity |
| `privatebroadcast=1` | broadcast your own transactions only via Tor/I2P (since Core 31.0) | needs Tor or I2P; 31.1 fixed an IP leak in it |
| `maxuploadtarget=` | cap uploads per 24 hours (MiB) | serves fewer historical blocks to others once reached |
| `blocksonly=1` | don't relay transactions, only receive blocks | local mempool stays nearly empty, so fee estimates fail |

**A pruned node validates exactly as strongly as an unpruned one.** Both enforce the same consensus rules and walk through the same history; they differ only in whether they keep the old data afterwards.

<figure>
<svg viewBox="0 0 680 200" role="img" aria-label="Disk use of a full versus a pruned node">
<rect x="140" y="30" width="480" height="40" rx="6" class="fx-hl"/><text x="380" y="55" text-anchor="middle" class="fx-t">block files ~771 GB (all of history)</text>
<rect x="140" y="74" width="60" height="30" rx="6" class="fx-blue"/><text x="210" y="94" class="fx-t-sm">UTXO database, undo data, indexes: tens of GB more</text>
<text x="130" y="72" text-anchor="end" class="fx-t-b">Full node</text>
<rect x="140" y="130" width="6" height="40" rx="2" class="fx-hl"/><text x="154" y="148" class="fx-t-sm">last ~550 MiB of blocks</text>
<rect x="140" y="174" width="60" height="22" rx="6" class="fx-blue"/><text x="210" y="190" class="fx-t-sm">UTXO database (order of 10 GB)</text>
<text x="130" y="160" text-anchor="end" class="fx-t-b">Pruned node</text>
<text x="640" y="160" text-anchor="end" class="fx-t-ok">validation: identical</text>
</svg>
<figcaption>Figure 3 · Both nodes validate from genesis to the tip, and both must keep the complete UTXO set. Pruning throws away only evidence that has already been used — not the ability to validate.</figcaption>
</figure>

### ⑤ Connecting your wallet, and test networks for practice

Once the node is running, your wallet must actually use it, or all the benefits above are lost. There are four common setups:

1. **Core's own wallet**: as of 30.0, Core supports descriptor wallets only; old BDB wallets can only be converted with `migratewallet` (see [[descriptors]]).
2. **A desktop wallet talking to Core directly**: Sparrow, for example, can connect to your Core over RPC and keep a watch-only wallet inside the node to track your addresses.
3. **An Electrum server**: software such as Fulcrum or electrs builds an “address → transactions” index over your node, so phone and desktop wallets that speak the Electrum protocol can connect to it. Node bundles such as Umbrel, Start9 and RaspiBlitz usually package a node, an Electrum server and a Lightning node together and install them in a few clicks.
4. **A Lightning node**: LND, Core Lightning and others work with your node through RPC and ZMQ notifications (see [[lightning]]).

As [[privacy]] showed, chain analysis loves anything that links all of one person's addresses. Connecting to a public Electrum server hands over exactly that: your full address list, together with your IP. Connecting to your own node keeps the list at home; the remaining leak is the IP you reveal when broadcasting, which is what Tor and `privatebroadcast` are for.

Don't practice with real money. Bitcoin Core has several test networks built in, each one startup flag away:

| Network | Flag | Character |
|---|---|---|
| signet | `-signet` | blocks produced by designated signers at a steady pace; best for practice |
| testnet4 | `-testnet4` | added in Core 28.0 (BIP94), replacing the aging testnet3 |
| regtest | `-regtest` | a private chain on your own computer; mine as many blocks as you like; ideal for automated tests |

The next lesson, [[rpc]], walks through “mine coins — wait for maturity — send a transaction” on regtest, and then [[build-tx]] builds a transaction in code and hands it to the node for checking.

### ⑥ Why it matters: the rules you enforce (state of play, 2026)

As of Sept 2026 there are about **25,500 reachable nodes** (nodes that accept inbound connections), about half of them reachable only via Tor. Nodes that don't accept inbound connections are far more numerous but can't be counted precisely. Among reachable nodes, about 83% run Bitcoin Core and about 17% run Knots (a share that keeps fluctuating).

Node counts are not votes. Anyone can spin up ten thousand nodes on one server; counting heads that way means nothing (a Sybil attack, see [[digital-cash]]). What matters is **economic weight**: when exchanges, merchants, custodians and ordinary users receive money, each one's node decides whether the payment counts. A new rule becomes one of Bitcoin's rules only when enough of the people being paid enforce it.

BIP-110 in August 2026 is a ready-made example. It was a user-activated soft fork (UASF) attempt to temporarily tighten the rules on data in transactions, and it required blocks 961,632–963,647 to signal support. On 2026-08-08, block 961,632 was mined by a pool that did not signal; nodes running BIP-110 rejected it and followed a different chain. That chain produced only two blocks (961,632 and 961,633) and then stalled; signaling had peaked at just 2.53%, and about 99.85% of hashrate stayed on the original chain. Supporters argued that node operators should be able to enforce data limits themselves without waiting for miners or developers; critics argued that a UASF without an economic majority only strands a minority of nodes on an orphaned chain. Both sides agree on one thing: **your node enforces exactly the rules you installed.** That protects you — and it also means you own the consequences of your choice.

Policy choices are more everyday. For example, Core 30.0 raised the default `datacarriersize` to 100,000, lifting the limit on OP_RETURN data; operators who prefer the old behavior can set `datacarriersize=83`. That only affects what your node relays and mines, not which blocks it accepts ([[policy-vs-consensus]], [[data-on-chain]]).

## @analogy
Running a full node is like a small shop installing its own **banknote checker** — one that remembers every banknote ever issued.

A shop without a checker can only ask the person handing over the money: “This is real, right?” If they say yes, you take it. A light wallet works this way: it asks someone else's server “did the payment arrive?”, the server says yes, and you believe it.

With a checker, things change. Every note goes through the machine: are the security features right (the signatures), was this serial number really issued and has nobody spent it already (the UTXO set), do the amounts add up (conservation of value)? The machine doesn't care how impressive the customer looks; it only looks at the note. Pruning is like the checker keeping only the list of notes currently in circulation and throwing away each note's full history of hands. It can still check notes; it just can't lend the history to others any more.

The analogy breaks in two places. First, a real banknote checker follows a standard set by the central bank and updated by the vendor; a Bitcoin node's standard is whatever software you choose to install, and nobody can change your machine remotely. Second, one checker only protects your own shop — but when enough shops install checkers with the same standard, a fake note can't be spent anywhere in town. That is exactly how the network of nodes enforces the rules.

## @misconceptions
- **“Running a node is mining, and it earns coins.”** — No. A node only validates and relays; it doesn't produce blocks and earns neither block rewards nor fees. What it buys you is self-verification, privacy and a veto over rule changes.
- **“A pruned node is a crippled version with weaker security.”** — A pruned node validates every rule from genesis too, with the same security. It just doesn't keep old blocks, so it can't serve history to others or run `txindex`.
- **“Whichever side has more nodes can change the rules.”** — Node counts are easy to fake and aren't votes. The rules are enforced by the nodes of the people being paid, so economic weight is what counts; in 2026 the minority of BIP-110 nodes was left on a stalled chain.
- **“If I have a node at home, my wallet is automatically private.”** — Only if the wallet actually connects to your node; broadcasting can still reveal your IP unless you use Tor or settings such as `privatebroadcast`.
- **“assumevalid means blindly trusting the developers.”** — It skips only the signature checks before a fixed block; amounts, double-spends, proof of work and UTXO changes are all still checked, and that block hash sits in publicly reviewed code. Set `assumevalid=0` to check everything.
- **“During sync the node downloads a ready-made ledger from a developer server.”** — Blocks come from random peers on the network, and each one is revalidated locally; even with an assumeUTXO snapshot, the node revalidates from scratch in the background and checks the snapshot.

## @takeaways
- A full node personally checks every consensus rule from the genesis block and keeps the complete UTXO set; once your wallet connects to it, you no longer have to trust any server.
- As of Sept 2026, block data is about 771 GB and grows about 7 GB a month; a 2 TB SSD is the comfortable choice, and pruning cuts block storage to about 550 MiB with no loss of validation strength.
- The first sync can't be faster than data ÷ bandwidth (about 17 hours at 100 Mbit/s); an SSD and a larger `dbcache` decide whether validation keeps up with the download.
- Verify the package's hash and the signatures of several builders; the latest release is Core 31.1, with 32.0 in release-candidate testing.
- A node doesn't vote; it refuses. It enforces whichever rules you install, and rules get their force from many receivers' nodes enforcing them together.

## @quiz
1. A node with `prune=550` receives a new block containing a transaction that spends a coin created in 2012. Can the node validate it?
   - [ ] No, it must first download the 2012 block from another node
   - [x] Yes, validation only needs that coin's amount and locking script from the UTXO set
   - [ ] Yes, but it can only check the proof of work, not the signatures
   - [ ] No, pruned nodes only accept data from light clients
   > A pruned node keeps the complete UTXO set, and that unspent coin is in it. Validating a new transaction never requires looking back at old blocks. What a pruned node can't do is serve old blocks to others or index past transactions.
2. Block data is about 771 GB and grows about 7 GB a month. Counting raw blocks only, roughly when does a 1 TB (1,000 GB) drive fill up?
   - [ ] In about 3 months
   - [x] In about 33 months
   - [ ] In about 14 years
   - [ ] Never, because old blocks are deleted automatically
   > $(1000 - 771)/7 \approx 33$ months. Undo data, the UTXO database and indexes make it fill even sooner, which is why 2 TB is the usual advice in 2026. Old blocks are deleted only if you turn on pruning.
3. Which statement about assumevalid is correct?
   - [ ] It makes the node download a UTXO set provided by developers
   - [ ] It skips all checks before the hard-coded block
   - [x] It skips only script and signature checks before the hard-coded block; amounts, double-spends and proof of work are still checked
   - [ ] It only takes effect on pruned nodes
   > assumevalid is narrow: signature checking is the slowest part, so that is all it skips. Conservation of value, double-spends, proof of work and UTXO updates are all checked as usual — and if your chain doesn't contain that block, it has no effect at all.
4. Which pair of `bitcoin.conf` settings cannot work together?
   - [ ] `server=1` and `blockfilterindex=1`
   - [ ] `proxy=127.0.0.1:9050` and `listenonion=1`
   - [x] `prune=550` and `txindex=1`
   - [ ] `dbcache=4096` and `listen=1`
   > `txindex` records where every past transaction sits in the block files, and pruning deletes those files, so the two are mutually exclusive. The other pairs are common combinations.
5. In August 2026, nodes running the BIP-110 client rejected a non-signaling block (961,632). What happened to them next?
   - [ ] All hashrate was forced to switch over and BIP-110 activated
   - [ ] Developers remotely upgraded them back to the old rules
   - [x] They followed a chain that produced only two blocks and stalled, separated from nearly all hashrate and economic activity
   - [ ] Nothing, because a node's rules don't affect which blocks it accepts
   > A node enforces the rules it has installed. BIP-110 signaling peaked at only 2.53% and about 99.85% of hashrate stayed on the original chain, so the nodes insisting on the new rules were stuck on a chain with just two new blocks. Rules get their force from the economic majority, not from node counts or good intentions.

## @further
- [Bitcoin Core download and verification](https://bitcoincore.org/en/download/) — official packages, SHA256SUMS and the signature-checking steps.
- [Bitcoin Core 31.0 release notes](https://bitcoincore.org/en/releases/31.0/) — the primary source for cluster mempool, `privatebroadcast` and the new `dbcache` default.
- [Bitcoin Core docs: Tor support](https://github.com/bitcoin/bitcoin/blob/master/doc/tor.md) — full details on `proxy`, `onlynet` and `listenonion`.
- [Bitcoin Core docs: reducing traffic](https://github.com/bitcoin/bitcoin/blob/master/doc/reduce-traffic.md) — the trade-offs of `maxuploadtarget`, `blocksonly` and friends.
- [Bitcoin Optech: assumeUTXO](https://bitcoinops.org/en/topics/assumeutxo/) — how snapshot sync, background validation and its rollout work.
- [Bitnodes network statistics](https://bitnodes.io/) — live counts of reachable nodes, versions and the Tor share.

## @next
Your node is now quietly validating every block in the background — but it is a black box. How do you ask it “where is the tip?”, “is this transaction valid?” or “what fee gets into the next block”? The next lesson, [[rpc]], opens its console.
