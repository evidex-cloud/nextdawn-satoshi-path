---
id: governance
prereqs: consensus, mining-pools, node-types, policy-vs-consensus, forks
demo: governance
noformula: true
---

# Who Controls Bitcoin? Developers, Miners, Nodes and Users

## @hook
Nobody can change Bitcoin alone. Developers write code that nobody is obliged to run; miners order transactions but cannot change the rules; node operators and the businesses that accept bitcoin decide which rules they enforce; holders decide what they value. **Every group holds a veto and none holds the pen.** A change happens only when all the vetoes step aside, which is why it is slow, and why many people think that is the point.

## @bridge
[[forks]] showed *how* rules can change: soft forks, hard forks, signaling thresholds and user-activated deadlines. This lesson asks *who* decides whether they do. We map the powers of each group, walk through the proposal process, and replay three real fights: the block-size war, Taproot and the failed BIP-110 of 2026. It forges Key ③ — Rules (who writes and who enforces them) and Key ④ — Incentives (why each group plays along).

## @intuition
### A thought experiment: Carol wants 22 million coins

Carol runs a large mining pool. Fees are low, so Carol decides Bitcoin should issue 1 million extra coins to pay miners. What would it take?

1. **Carol writes the code**, or pays someone to. Fine, but nobody has to run it.
2. **Carol's pool mines a block that pays Carol an extra 50 BTC.** Dave's node, and every other node, rejects it on the spot: the coinbase breaks a consensus rule ([[consensus]]). Carol loses the 3.125 BTC block reward that block would otherwise have earned. Hashrate buys the right to *order* transactions, not to rewrite the rules.
3. **Carol persuades the Bitcoin Core maintainers to merge it.** Suppose they did. Every node operator must still choose to install that release. Many would refuse. Others would keep running the previous version or switch to another implementation. Exchanges would have to decide which chain they credit as "BTC".
4. **The result is a hard fork** ([[forks]]): a new chain with Carol's rules and the new coins, and the old chain with the old rules. Which one people call Bitcoin, and what each is worth, is settled by holders and markets, not by Carol.

So "control" in Bitcoin is not one lever. It is **a set of vetoes spread over different groups**, and a change has to get past all of them.

<figure>
<svg viewBox="0 0 700 300" role="img" aria-label="Power map of Bitcoin governance">
<defs><marker id="governance-en-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<ellipse cx="350" cy="150" rx="105" ry="50" class="fx-hl"/>
<text x="350" y="146" text-anchor="middle" class="fx-t-b">The consensus rules</text>
<text x="350" y="166" text-anchor="middle" class="fx-t-sm">run on every node</text>
<rect x="20" y="20" width="200" height="72" rx="10" class="fx-blue"/>
<text x="120" y="44" text-anchor="middle" class="fx-t-b">Developers</text>
<text x="120" y="63" text-anchor="middle" class="fx-t-sm">propose, write, review</text>
<text x="120" y="80" text-anchor="middle" class="fx-t-bad">can't force anyone to run it</text>
<rect x="480" y="20" width="200" height="72" rx="10" class="fx-purple"/>
<text x="580" y="44" text-anchor="middle" class="fx-t-b">Miners and pools</text>
<text x="580" y="63" text-anchor="middle" class="fx-t-sm">order transactions, signal</text>
<text x="580" y="80" text-anchor="middle" class="fx-t-bad">can't change the rules</text>
<rect x="20" y="208" width="200" height="72" rx="10" class="fx-ok"/>
<text x="120" y="232" text-anchor="middle" class="fx-t-b">Economic nodes</text>
<text x="120" y="251" text-anchor="middle" class="fx-t-sm">exchanges, custodians, merchants</text>
<text x="120" y="268" text-anchor="middle" class="fx-t-ok">enforce; pick the chain they accept</text>
<rect x="480" y="208" width="200" height="72" rx="10" class="fx-teal"/>
<text x="580" y="232" text-anchor="middle" class="fx-t-b">Users and holders</text>
<text x="580" y="251" text-anchor="middle" class="fx-t-sm">run nodes, choose software</text>
<text x="580" y="268" text-anchor="middle" class="fx-t-sm">decide what they value</text>
<line x1="220" y1="72" x2="268" y2="116" class="fx-line fx-dash" marker-end="url(#governance-en-ah)"/>
<text x="232" y="112" class="fx-t-sm">propose</text>
<line x1="480" y1="72" x2="432" y2="116" class="fx-line fx-dash" marker-end="url(#governance-en-ah)"/>
<text x="468" y="112" text-anchor="end" class="fx-t-sm">signal</text>
<line x1="220" y1="228" x2="266" y2="186" class="fx-line-ok" marker-end="url(#governance-en-ah)"/>
<text x="238" y="200" class="fx-t-ok">enforce</text>
<line x1="480" y1="244" x2="224" y2="244" class="fx-line fx-dash" marker-end="url(#governance-en-ah)"/>
<text x="350" y="236" text-anchor="middle" class="fx-t-sm">demand: where they buy, sell, get paid</text>
<line x1="580" y1="208" x2="580" y2="95" class="fx-line fx-dash" marker-end="url(#governance-en-ah)"/>
<text x="592" y="160" class="fx-t-sm">price pays</text>
<text x="592" y="174" class="fx-t-sm">the miners</text>
</svg>
<figcaption>Figure 1 · Only one arrow into the rules is solid: enforcement by nodes, weighted by how much economic activity they validate. Developers propose and miners signal (dashed); users and holders act through the nodes they run and the coins they choose to value.</figcaption>
</figure>

### Every group holds a veto, nobody holds the pen

| Group | Can | Cannot |
|---|---|---|
| Developers and maintainers | write, review and merge code; choose defaults (including policy); publish releases | make anyone upgrade; change the rules on nodes that don't run their code |
| Miners and pools | choose and order transactions; delay or censor within their share of blocks; signal readiness; stall a miner-activated soft fork | make invalid blocks valid; create coins; spend other people's coins |
| Economic nodes (exchanges, custodians, payment processors, merchants) | decide which rules they enforce and which chain they credit as "bitcoin" | force miners to mine for them; stop others running different software |
| Users and holders | run their own node; choose wallets and software; buy, sell and hold | set rules directly: they act through their nodes and through the market |

::demo[governance-powers]

The key word is *enforce*. A rule exists because nodes reject blocks that break it. But not all nodes weigh the same. A node that nobody pays through protects its owner, but it does not decide what the market calls bitcoin. The nodes behind exchanges, custodians and merchants do, because they decide which coins they will accept and credit. That diffuse group is called the **economic majority**. It is not counted anywhere, and it tends to reveal itself only in a crisis.

> [!THINK] Suppose every Bitcoin Core maintainer agreed to merge the 22-million change and shipped it in the next release. What would most likely happen?
> Decide before revealing.
> ---
> The release would be a hard fork. Nodes that don't upgrade would reject the first block with extra coins, and most operators would simply not upgrade, or would switch to another implementation or a fork of the code without the change. Exchanges would likely keep crediting the old-rules chain as BTC. The maintainers would have spent their credibility and changed nothing but their own project's reputation. Their power is the power to propose and to set defaults, and it only works while people trust them.

## @mechanics
### ① The proposal process: BIPs

Changes start as **Bitcoin Improvement Proposals** (BIPs). Anyone can write one. The process runs in public: on the bitcoindev mailing list, on the Delving Bitcoin forum, and in pull requests to the BIPs repository on GitHub. Bitcoin Optech's weekly newsletter summarizes the discussion.

- **BIP editors** assign numbers and check format and completeness. They do *not* judge whether an idea is good.
- A BIP moves through statuses; the repository currently uses labels such as **Draft**, **Complete**, **Deployed** and **Closed**. Complete means the specification is finished. **It does not mean activated.**
- Many BIPs never touch consensus: wallet standards such as BIP32, BIP39 and BIP84 ([[bip39]]) spread just because wallets adopt them.
- Consensus proposals are often tested on signet through **Bitcoin Inquisition**, a fork of Core that enables proposed soft forks. Running on signet is not the same as being on mainnet.

Status snapshot, as of Sept 2026: BIP54 (Consensus Cleanup) is Complete but has no mainnet activation parameters; OP_CAT (BIP347) is Complete with no activation client; CTV (BIP119), CSFS (BIP348), APO (BIP118) and the quantum drafts BIP360 and BIP361 are Drafts; OP_VAULT (BIP345) was withdrawn in May 2025; BIP-110 was marked Closed on 2026-08-09.

### ② Implementations and maintainers

**Bitcoin Core** is the reference implementation. A small group of maintainers holds merge rights, but merges follow review: contributors test, comment and leave "ACK" or "NACK", and controversial changes stall. Anyone can join that review; [[contribute]] shows how. Core ships a major release roughly every six months, in April and October; as of Sept 2026 the latest release is 31.1 and 32.0 is in release-candidate testing.

As of Sept 2026, about 83% of reachable nodes run Core and about 17% run **Bitcoin Knots**, Luke Dashjr's Core derivative with stricter policy defaults ([[policy-vs-consensus]]). Independent implementations such as btcd, libbitcoin and Floresta together account for well under 1%. The concentration is real, and it has a reason: consensus code must match Core's behavior bug for bug, including quirks such as the off-by-one in the difficulty retarget. The 2013 split ([[forks]]) happened between two versions of the *same* software.

Concentration of code is not concentration of control. Core is open source, so anyone can take the code and ship a different release, as Knots does. And a release changes nothing until operators install it. That is exactly why Core's maintainers avoid shipping consensus changes without broad agreement: a contested release would split the network and their own user base.

Developers are paid by grant-making non-profits (Brink and OpenSats, for example) and by companies (Spiral and Chaincode Labs, among others) that hire them. Critics watch funding as a possible channel of influence; supporters answer that the funders are many, independent of each other, and cannot push code past public review.

### ③ Miners: ordering power, not rule-making power

Miners hold real power, just a different kind. As of Sept 2026 the top three pools find about 55–60% of blocks, and Foundry alone about 25% ([[mining-pools]]). Pools choose which transactions go into their block templates, so they can delay or refuse transactions in proportion to their share, and they can sell direct inclusion (MARA's Slipstream opened to the public on 2026-08-03). In miner-activated soft forks they also hold a veto: at a 95% threshold, a little over 5% of hashrate can block activation by not signaling.

What miners cannot do is make an invalid block valid. Carol's extra-coins block is rejected whatever Carol's hashrate. And miners depend on the coin keeping its value: their income is paid in bitcoin, and their machines are worth only what bitcoin mining pays. So in a real split, hashrate tends to follow the price, and the price follows the economic majority ([[game-theory]] works through those incentives).

There is also an effort to move template power away from pool operators. DATUM (first block 2024-09-30) and Stratum V2's Job Declaration (first mainnet JD block 955,318 on 2026-06-25) let individual miners build their own templates.

### ④ Nodes and the economic majority: why node counts are not votes

About 25,000 nodes accept inbound connections as of Sept 2026 (roughly half via Tor), and many more don't. It is tempting to treat those numbers as a poll. They are not: running an extra node costs a few hundred dollars of hardware, so anyone can spin up a thousand and "vote" a thousand times. That is a Sybil attack, the same problem proof of work solves for ordering ([[digital-cash]]).

What counts is **economic weight**: whose acceptance decides what coins are worth. When a split looms, the exchanges, custodians and payment processors decide which chain they credit as BTC, and the market prices both sides. In 2017, exchange-listed futures for the proposed SegWit2x coin traded at a small fraction of the price of the coin that kept the existing rules, a signal that preceded the plan's cancellation. Node-share changes (such as Knots rising to about a quarter of reachable nodes in September 2025 and easing to about 17% by Sept 2026) are sentiment worth watching, but they are not the economic majority.

### ⑤ Three fights, and who actually decided

<figure>
<svg viewBox="0 0 700 200" role="img" aria-label="Timeline of governance episodes">
<line x1="30" y1="100" x2="680" y2="100" class="fx-axis"/>
<circle cx="80" cy="100" r="7" class="fx-fill-muted"/><text x="80" y="80" text-anchor="middle" class="fx-t-b">2015–16</text><text x="80" y="124" text-anchor="middle" class="fx-t-sm">XT, Classic:</text><text x="80" y="140" text-anchor="middle" class="fx-t-sm">hard forks fizzle</text>
<circle cx="210" cy="100" r="7" class="fx-fill-orange"/><text x="210" y="80" text-anchor="middle" class="fx-t-b">2017</text><text x="210" y="124" text-anchor="middle" class="fx-t-sm">UASF → SegWit;</text><text x="210" y="140" text-anchor="middle" class="fx-t-sm">BCH splits; 2X cancelled</text>
<circle cx="350" cy="100" r="7" class="fx-fill-green"/><text x="350" y="80" text-anchor="middle" class="fx-t-b">2021</text><text x="350" y="124" text-anchor="middle" class="fx-t-sm">Taproot via</text><text x="350" y="140" text-anchor="middle" class="fx-t-sm">Speedy Trial</text>
<circle cx="480" cy="100" r="7" class="fx-fill-blue"/><text x="480" y="80" text-anchor="middle" class="fx-t-b">2025</text><text x="480" y="124" text-anchor="middle" class="fx-t-sm">Core 30 OP_RETURN;</text><text x="480" y="140" text-anchor="middle" class="fx-t-sm">Knots rises</text>
<circle cx="620" cy="100" r="7" class="fx-fill-red"/><text x="620" y="80" text-anchor="middle" class="fx-t-b">2026</text><text x="620" y="124" text-anchor="middle" class="fx-t-sm">BIP-110 fails;</text><text x="620" y="140" text-anchor="middle" class="fx-t-sm">CTV client at 0%</text>
<text x="350" y="185" text-anchor="middle" class="fx-t-sm">no soft fork has activated since 2021-11-14</text>
</svg>
<figcaption>Figure 2 · A decade of governance in five dots. The only change that activated smoothly, Taproot, was the one with the broadest agreement; the rest show a veto at work.</figcaption>
</figure>

| Episode | What was proposed | Who backed it | What happened | Who decided |
|---|---|---|---|---|
| Block-size war (2015–2017) | a 2 MB hard fork (XT, Classic, then SegWit2x under the 2017 New York Agreement) | many large businesses and most hashrate | SegWit activated as a soft fork (2017-08-24); Bitcoin Cash split off (2017-08-01); SegWit2x was cancelled in November 2017 | users and the economic majority, who refused the hard fork; miners then followed |
| Taproot (2018–2021) | Schnorr signatures and Taproot outputs (BIP340–342) | broad technical agreement | activation method was fought over (LOT true vs false); Speedy Trial at 90% locked in June 2021; active at block 709,632 on 2021-11-14 | nearly everyone agreed, so the fight was only about the procedure |
| BIP-110 (2025–2026) | a temporary soft fork limiting data, activated by users with mandatory signaling | a vocal minority of node operators, many running Knots | peak signaling 2.53% against 55%; on 2026-08-08 the enforcing chain produced two blocks and stalled; about 99.85% of hashrate stayed; Closed on 2026-08-09 | the economic majority, by not enforcing it; miners stayed where the value was |

> [!HISTORY] Why the 2017 UASF worked and the 2026 one did not
> BIP148's threat in 2017 was credible because a large part of the economy and most active developers wanted SegWit, and SegWit already had a finished, reviewed implementation. Miners faced a real risk that the UASF chain would be the one the market valued, so they activated SegWit through BIP91 before the deadline. BIP-110 used a similar mechanism but lacked the economic backing: with 2.53% of hashrate signaling and little of the economy enforcing, ignoring it cost miners nothing. **A UASF is not a magic wand. It is a bet that the economy will follow, and it only works if the economy does.** [[block-size-war]] tells the 2017 story in detail.

Some BIP-110 supporters then floated changing the proof-of-work algorithm. That would make their chain a separate coin with its own miners, not a version of Bitcoin: the exit option every open-source project has.

### ⑥ State of play (2026): the ossification debate

> [!FACT] As of Sept 2026
> No soft fork has activated since Taproot on 2021-11-14, nearly five years. BIP54 and OP_CAT are Complete but not activated; the CTV-only activation client (2026-02-09) has shown 0.00% signaling in every tracked period. Core's latest release is 31.1, with 32.0 in release-candidate testing. Knots runs on roughly one in six reachable nodes.

That quiet has revived an old question: should Bitcoin's base layer **ossify**, and stop changing altogether?

The strongest case **for ossification**: predictability *is* the product. People hold bitcoin because its rules are hard to change, and every change carries risk: new bugs, unforeseen interactions, and a precedent that makes the next change easier. A system that can be changed can be pressured, whether by governments, by large custodians or by well-funded companies. The rules people bought into should be the rules they keep.

The strongest case **for continued careful upgrades**: some known problems can only be fixed by consensus changes. The timewarp attack and slow worst-case blocks need something like BIP54 ([[mining-attacks]]); if large quantum computers arrive, coins with exposed public keys will need a migration path ([[quantum]]); and scaling to many more users through layer 2 may need covenant opcodes for vaults, channel factories and Ark ([[covenants]]). Knowledge of how to ship a soft fork safely also fades if nobody does it for a decade, and fixing a problem later, under pressure, is worse than fixing it early and calmly.

Many people sit in between: finish a few conservative, widely reviewed upgrades, then let the base layer harden. Whichever way it goes, the process in this lesson is how it will be decided: proposals in the open, review, code that people choose to run, and an economy that chooses which chain it values.

## @analogy
Bitcoin governance works like the **English language**.

Nobody owns English. Dictionary editors (developers) study usage, propose spellings and publish new editions, but they cannot make anyone use them. Publishers and printers (miners) decide what gets set in type today, yet a printer who invents words will find its books unsold. Schools, courts, banks and employers (economic nodes) decide which forms they accept in contracts and exams. Everyday speakers (users and holders) decide what they actually say. A change like "email" for "e-mail" spreads only when all of these drift the same way, and a decree from any one of them, even the most respected dictionary, fails if the others ignore it.

The analogy breaks in one important place. Languages tolerate variation: British and American spelling live side by side, and everyone still understands each other. Bitcoin does not. A node either accepts a block or rejects it, with no room for accents. When groups disagree about the rules, Bitcoin doesn't get a dialect, it gets a **chain split**, and two currencies. That is why changes need far broader agreement than language change does, and why the default outcome of a disagreement is "nothing changes".

## @misconceptions
- **"Bitcoin Core's developers control Bitcoin."** — They control what goes into one software project. Operators choose whether to install each release, other implementations and forks of the code exist, and a contested consensus change would split the network rather than bind it.
- **"Miners decide the rules because they have the hashrate."** — Hashrate orders valid transactions. A block that breaks the rules is rejected by every node whatever work is behind it, and in a split, hashrate tends to follow the coin the economy values.
- **"Whoever runs the most nodes wins."** — Node counts are trivially inflated (a Sybil attack). What matters is economic weight: which chain exchanges, custodians and merchants accept and credit.
- **"A BIP number means the change was approved."** — A number means the proposal was recorded in the right format. Even "Complete" only means the specification is finished; activation is a separate step that most proposals never reach.
- **"Bitcoin can never change."** — It has changed many times through soft forks, most recently Taproot in 2021. It changes only when broad agreement exists, which is rare by design.
- **"Governance means voting."** — There is no formal vote. Agreement is rough, and it is revealed by what people run, what miners signal and what the economy accepts.

## @takeaways
- No group can change Bitcoin alone: developers propose, miners order and signal, nodes enforce, and holders decide what they value. Each holds a veto.
- A BIP number or "Complete" status is not activation; code in a release is not adoption; what counts is what nodes run and what the economy accepts.
- Miners can delay transactions and stall miner-activated soft forks, but cannot make invalid blocks valid; in a split, hashrate tends to follow price.
- Node counts are not votes (Sybil); the economic majority (exchanges, custodians, merchants) decides which chain is credited as bitcoin.
- The 2017 UASF worked because the economy backed it; BIP-110 in 2026 failed at 2.53% signaling because it didn't.
- As of Sept 2026 nothing has activated since Taproot; whether the base layer should ossify or take a few more careful upgrades is an open, two-sided debate.

## @quiz
1. A pool with 30% of the hashrate mines a block whose coinbase pays it 50 BTC more than allowed. What happens?
   - [ ] The block is accepted, because 30% of hashrate is a large share
   - [ ] The block is accepted only if other pools build on it
   - [x] Every node rejects the block and the pool loses its reward for it
   - [ ] Developers must release a patch to reverse it
   > The coinbase limit is a consensus rule checked by every node. Hashrate cannot make an invalid block valid; the pool simply wasted the work it spent on that block.
2. Bitcoin Core's maintainers release a version that raises the supply cap, but most operators and exchanges don't install it. What is the most likely outcome?
   - [ ] Everyone is forced onto the new rules at the next difficulty adjustment
   - [x] Upgraded nodes split onto their own chain; the old rules remain "bitcoin" for most of the economy
   - [ ] Old nodes automatically download the update
   - [ ] Miners vote to decide which version wins
   > Raising the cap is a hard fork. Old nodes reject the new blocks, and nobody can make them upgrade. The chain most of the economy keeps accepting keeps the name and the value.
3. Why isn't the share of reachable nodes running a given implementation a vote on the rules?
   - [ ] Because nodes behind Tor can't be counted
   - [ ] Because only miners' nodes count
   - [x] Because anyone can run many nodes cheaply, and what decides a split is which chain the economy accepts and values
   - [ ] Because node software can't enforce consensus rules
   > Counting nodes invites Sybil attacks. Economic weight (exchanges, custodians, merchants and holders) is what makes a chain "bitcoin" in practice.
4. What does the failure of BIP-110 in August 2026 show about user-activated soft forks?
   - [ ] UASFs can never work
   - [x] A UASF works only if enough of the economy enforces it that miners would lose by ignoring it; with 2.53% signaling and little economic backing, its chain stalled after two blocks
   - [ ] Knots nodes automatically enforced BIP-110
   - [ ] Core developers blocked the UASF by releasing a patch
   > The 2017 UASF succeeded because the economy backed SegWit. BIP-110 used a similar mechanism without that backing, so miners stayed on the chain the market valued.
5. Which argument is made by those who favor more careful soft-fork upgrades rather than ossification?
   - [ ] Predictability is the product, so the rules should never change
   - [ ] Every change sets a precedent that makes the next one easier
   - [x] Known problems such as the timewarp attack or future quantum risk can only be fixed by consensus changes
   - [ ] A system that can be changed can be pressured by governments
   > The other three are the ossification side's arguments. The upgrade side points to problems that policy or layer 2 cannot fix, and to the risk of forgetting how to upgrade safely.

## @further
- [The BIPs repository](https://github.com/bitcoin/bips) — every proposal, its status and the process rules, in one place.
- [Bitcoin Core lifecycle](https://bitcoincore.org/en/lifecycle/) — how releases, maintenance and end-of-life work.
- [Bitcoin Optech: soft fork activation](https://bitcoinops.org/en/topics/soft-fork-activation/) — the history of activation debates, including Taproot's LOT fight.
- [BIP-110 text](https://github.com/bitcoin/bips/blob/master/bip-0110.mediawiki) — the 2026 UASF's rules, parameters and closing note.
- [CoinDesk: BIP-110 mines two blocks, then stops](https://www.coindesk.com/tech/2026/08/09/controversial-bitcoin-fork-bip-110-mines-two-blocks-then-stops) — contemporaneous reporting on the split.
- [Coin Dance node counts](https://coin.dance/nodes) — reachable nodes by implementation; useful sentiment, not a vote.
- [mempool.space mining dashboard](https://mempool.space/mining) — live pool shares, to see how concentrated block production is.

## @next
This stage has followed the ledger through the network: how transactions travel, which rules apply where, and who can change them. Next we turn to the tools you use to hold your own keys safely. [[bip39]] starts with the 12 words that back up a whole wallet, and why only 1 in 16 random 12-word phrases is valid.
