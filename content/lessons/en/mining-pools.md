---
id: mining-pools
prereqs: mining, difficulty, block-timing, coinbase
demo: mining-pools
---

# Mining Pools: Turning Lottery Tickets into a Salary

## @hook
Mining alone, one modern machine would find a block about once every 54 years. Nobody pays a power bill with that. Pools fix it without changing the odds: thousands of miners share the work and split each block by provable effort. Expected income stays the same; the wild swings vanish. The price is subtler: a handful of pool operators choose what goes into most blocks.

## @bridge
In [[mining]] we saw that your chance of winning the next block equals your share of the hashrate, and in [[block-timing]] that blocks arrive as a memoryless Poisson process. [[coinbase]] showed that a block's entire reward is paid out by that block's own coinbase transaction. Put those together and a small miner's income is a lottery ticket. This lesson shows how pools turn the ticket into a salary using *shares*, cheap proofs that you really did the hashing, and what that convenience costs the system. It works on Key ④ — Incentives (steady pay keeps honest miners in business) and touches Key ③ — Rules, because whoever builds the block template decides which valid transactions get in.

## @intuition
### Right on average, wrong almost every month

Meet Carol. Carol runs a mid-sized mining operation of about 100 PH/s, roughly three hundred current-generation machines. As of Sept 2026 the whole network runs at about 900 EH/s, which is 900,000 PH/s. So Carol controls about one nine-thousandth of all hashing.

The network produces 144 blocks a day. Carol's expected haul is therefore $144 / 9{,}000 = 0.016$ blocks a day: one block every 62.5 days, or about 5.8 blocks a year. Each block pays 3.125 BTC of new coins plus, lately, about 0.02 BTC of fees.

On paper that is a decent business. In practice the average hides the pain. Blocks do not arrive on a schedule; each hash is an independent draw, so Carol's wins arrive at random (the Poisson process from [[block-timing]]). In any given 30-day month, the chance that Carol finds **no block at all** is about 62%. Meanwhile the electricity bill arrives every single month. Over a whole year Carol might find 3 blocks or 9; each of those outcomes is about as likely as one in seven.

Shrink the miner and it gets absurd. One modern machine at about 318 TH/s would wait **about 54 years** on average for a block. A hobby device at 1 TH/s would wait about 17,000 years. Every now and then a tiny solo miner does win a whole block and makes the news. That is pure luck, not a secret technique: per hash, everyone's odds are identical.

### The fix: share the tickets, share the prize

A **mining pool** is a club of miners who all work on the same block, a block whose reward is paid to the pool. Whenever anyone in the pool finds the winning hash, the pool collects the reward and splits it among members in proportion to the work each contributed.

<figure>
<svg viewBox="0 0 680 210" role="img" aria-label="Solo income versus pool income over thirty days">
<line x1="110" y1="95" x2="650" y2="95" class="fx-axis"/>
<line x1="110" y1="175" x2="650" y2="175" class="fx-axis"/>
<text x="16" y="80" class="fx-t-b">Solo</text>
<text x="16" y="98" class="fx-t-sm">all or nothing</text>
<text x="16" y="160" class="fx-t-b">In a pool</text>
<text x="16" y="178" class="fx-t-sm">a little every day</text>
<rect x="488" y="30" width="12" height="65" rx="2" class="fx-fill-orange"/>
<text x="494" y="22" text-anchor="middle" class="fx-t-hl">one block: 3.125 BTC + fees</text>
<rect x="110" y="167" width="12" height="8" class="fx-fill-green"/><rect x="128" y="167" width="12" height="8" class="fx-fill-green"/><rect x="146" y="167" width="12" height="8" class="fx-fill-green"/><rect x="164" y="167" width="12" height="8" class="fx-fill-green"/><rect x="182" y="167" width="12" height="8" class="fx-fill-green"/><rect x="200" y="167" width="12" height="8" class="fx-fill-green"/><rect x="218" y="167" width="12" height="8" class="fx-fill-green"/><rect x="236" y="167" width="12" height="8" class="fx-fill-green"/><rect x="254" y="167" width="12" height="8" class="fx-fill-green"/><rect x="272" y="167" width="12" height="8" class="fx-fill-green"/><rect x="290" y="167" width="12" height="8" class="fx-fill-green"/><rect x="308" y="167" width="12" height="8" class="fx-fill-green"/><rect x="326" y="167" width="12" height="8" class="fx-fill-green"/><rect x="344" y="167" width="12" height="8" class="fx-fill-green"/><rect x="362" y="167" width="12" height="8" class="fx-fill-green"/>
<rect x="380" y="167" width="12" height="8" class="fx-fill-green"/><rect x="398" y="167" width="12" height="8" class="fx-fill-green"/><rect x="416" y="167" width="12" height="8" class="fx-fill-green"/><rect x="434" y="167" width="12" height="8" class="fx-fill-green"/><rect x="452" y="167" width="12" height="8" class="fx-fill-green"/><rect x="470" y="167" width="12" height="8" class="fx-fill-green"/><rect x="488" y="167" width="12" height="8" class="fx-fill-green"/><rect x="506" y="167" width="12" height="8" class="fx-fill-green"/><rect x="524" y="167" width="12" height="8" class="fx-fill-green"/><rect x="542" y="167" width="12" height="8" class="fx-fill-green"/><rect x="560" y="167" width="12" height="8" class="fx-fill-green"/><rect x="578" y="167" width="12" height="8" class="fx-fill-green"/><rect x="596" y="167" width="12" height="8" class="fx-fill-green"/><rect x="614" y="167" width="12" height="8" class="fx-fill-green"/><rect x="632" y="167" width="12" height="8" class="fx-fill-green"/>
<text x="380" y="130" text-anchor="middle" class="fx-t-sm">same expected total, completely different cash flow</text>
<text x="110" y="200" class="fx-t-sm">day 1</text>
<text x="650" y="200" text-anchor="end" class="fx-t-sm">day 30</text>
</svg>
<figcaption>Figure 1 · A miner with 1/4,320 of the hashrate expects exactly one block a month. Solo, the whole month's pay lands as one lump on a random day, and about 37% of months it never lands at all. In a pool, the same expected income arrives in small daily pieces.</figcaption>
</figure>

The obvious question: how does the pool know how much work each member did? Hashes that miss the target leave no trace, and nobody can watch another person's machine. The answer is a clever trick called a **share**.

The pool sets a second, much easier target just for its members. A hash that beats this easy target, but not the real one, is a "near miss". It is worthless to the network, yet it proves something: to find a near miss of that quality you must, on average, have done a known amount of hashing. So members submit their near misses, the pool counts them, and pay is split by the count. Once in a long while a near miss is so good that it also beats the real target. That share is a real block, and the pool broadcasts it.

::demo[mining-pools-shares]

> [!KEY] A pool changes the variance, not the expectation
> Joining a pool does not make Carol's machines find more blocks; the pool's fee even trims the expected income a little. What Carol buys is **predictability**: instead of a 62% chance of an empty month, roughly the same amount arrives every day. For a business with monthly bills, that is worth paying for.

## @mechanics
### ① Why solo mining is a lottery: the variance formula

Let $h$ be your hashrate and $H$ the network's, so your share is $s = h/H$. Each block is yours with probability $s$, and the network makes 144 blocks a day, so

$$
\mathbb{E}[\text{blocks per day}] = 144 \times s
$$

- $144$: blocks per day ($24 \times 60 / 10$);
- $s$: your fraction of the total hashrate.

Carol: $144 \times \tfrac{1}{9{,}000} = 0.016$ blocks a day, one every 62.5 days.

Because block discovery is a Poisson process, the number of blocks $N$ you find in $d$ days is Poisson-distributed with mean $\lambda = 144\, s\, d$. A Poisson variable has standard deviation $\sqrt{\lambda}$, so the typical relative swing of your income, the **coefficient of variation**, is

$$
\text{CV} = \frac{\sigma_N}{\mathbb{E}[N]} = \frac{\sqrt{\lambda}}{\lambda} = \frac{1}{\sqrt{144\, s\, d}}, \qquad P(N = 0) = e^{-144\, s\, d}
$$

- $\sigma_N$: the standard deviation of how many blocks you find;
- $d$: the number of days you are looking at;
- $P(N=0)$: the chance of finding nothing at all in that period.

> [!EXAMPLE] Carol's month and Carol's year
> One month ($d = 30$): $\lambda = 144 \times \tfrac{1}{9{,}000} \times 30 = 0.48$, so $\text{CV} = 1/\sqrt{0.48} \approx 1.44$ and $P(N=0) = e^{-0.48} \approx 62\%$. Carol's monthly income swings by more than its own size.
> One year ($d = 365$): $\lambda = 5.84$, $\text{CV} = 1/\sqrt{5.84} \approx 0.41$. A typical year lands 41% above or below plan, and $P(N=0) = e^{-5.84} \approx 0.3\%$.

The formula says the swing shrinks only with the square root of your size. To halve your income's relative wobble, you must quadruple your hashrate, or quadruple the time you are willing to wait.

| Miner (network ≈ 900 EH/s) | Blocks per year | Average wait | $P(\text{no block in a year})$ | CV over a year |
|---|---|---|---|---|
| Hobby device, 1 TH/s | 0.00006 | ≈ 17,000 years | ≈ 99.99% | ≈ 131 |
| One modern machine, 318 TH/s | 0.019 | ≈ 54 years | ≈ 98% | ≈ 7.3 |
| Carol, 100 PH/s | 5.8 | ≈ 62 days | ≈ 0.3% | ≈ 0.41 |
| Large public miner, 10 EH/s | 584 | ≈ 15 hours | ≈ 0 | ≈ 0.04 |
| A pool with 25% of hashrate | 13,140 | ≈ 40 minutes | 0 | ≈ 0.009 |

Only operations the size of a large public company can live with solo variance. Everyone else pools.

### ② Shares: proving work with near misses

A pool gives each member an easier **share target** $T_{\text{share}}$, usually described by a **share difficulty** $d_{\text{share}} = T_{\max} / T_{\text{share}}$, on the same scale as the network difficulty from [[difficulty]]. Every hash that lands at or below $T_{\text{share}}$ is a share. Because the real target $T$ is far smaller, the winning zone for blocks sits inside the winning zone for shares.

<figure>
<svg viewBox="0 0 680 200" role="img" aria-label="Share target and block target on the hash number line">
<defs><marker id="mining-pools-en-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="40" y1="110" x2="640" y2="110" class="fx-axis" marker-end="url(#mining-pools-en-ah2)"/>
<rect x="40" y="94" width="210" height="32" rx="4" class="fx-blue"/>
<rect x="40" y="94" width="28" height="32" rx="4" class="fx-hl"/>
<circle cx="54" cy="110" r="6" class="fx-fill-orange"/>
<circle cx="102" cy="110" r="5" class="fx-fill-blue"/><circle cx="151" cy="110" r="5" class="fx-fill-blue"/><circle cx="196" cy="110" r="5" class="fx-fill-blue"/><circle cx="231" cy="110" r="5" class="fx-fill-blue"/>
<circle cx="292" cy="110" r="5" class="fx-fill-muted"/><circle cx="351" cy="110" r="5" class="fx-fill-muted"/><circle cx="418" cy="110" r="5" class="fx-fill-muted"/><circle cx="470" cy="110" r="5" class="fx-fill-muted"/><circle cx="533" cy="110" r="5" class="fx-fill-muted"/><circle cx="589" cy="110" r="5" class="fx-fill-muted"/>
<text x="40" y="84" class="fx-t-hl">block zone [0, T]</text>
<text x="150" y="150" text-anchor="middle" class="fx-t-blue">share zone [0, T_share]</text>
<text x="150" y="168" text-anchor="middle" class="fx-t-sm">blue dots: shares, counted for pay</text>
<text x="445" y="150" text-anchor="middle" class="fx-t-sm">grey dots: ordinary misses, forgotten</text>
<text x="360" y="40" text-anchor="middle" class="fx-t">orange dot: a share that is also a real block</text>
<text x="360" y="192" text-anchor="middle" class="fx-t-sm">not to scale: in 2026 the share zone is often ~100 million times wider</text>
</svg>
<figcaption>Figure 2 · Two targets on one number line. Every block is also a share, but only about one share in a hundred million is a block. Shares are frequent enough to measure each miner's work precisely.</figcaption>
</figure>

A share at difficulty $d_{\text{share}}$ takes, on average, $d_{\text{share}} \times 2^{32}$ hashes, the same rule as for blocks. So each share is a receipt for a known amount of work, and the chance that a given share is also a block is

$$
P(\text{share is a block}) = \frac{T}{T_{\text{share}}} = \frac{d_{\text{share}}}{D}
$$

- $T$, $D$: the network target and difficulty;
- $T_{\text{share}}$, $d_{\text{share}}$: the pool's share target and share difficulty.

> [!EXAMPLE] One machine, one day, in numbers
> Say the pool assigns Carol's 318 TH/s machine a share difficulty of 1,000,000. One share takes about $10^6 \times 2^{32} \approx 4.3 \times 10^{15}$ hashes, so the machine submits $\dfrac{318 \times 10^{12} \times 60}{4.3 \times 10^{15}} \approx 4.4$ shares per minute, about 6,400 a day. With $D \approx 1.33 \times 10^{14}$, each share is a block with probability $\dfrac{10^6}{1.33 \times 10^{14}} \approx 7.5 \times 10^{-9}$, about one in 133 million.

Pools tune $d_{\text{share}}$ separately for each connection (“vardiff”): a big machine gets a harder share target so it sends a few shares per minute, not thousands a second. The choice changes only the bookkeeping resolution, not anyone's expected pay.

How does the pool check a share, and why can't a miner cheat? In the classic protocol the pool sends each miner a job: the previous block hash, the version, the time and bits, the Merkle branch for the block's transactions, and the [[coinbase]] transaction cut into two halves. The miner may fill only a small gap between those halves, the *extranonce*, plus the header's nonce. The pool rebuilds the exact header from the returned values and hashes it once. Checking costs one hash; faking a share would cost the full work.

> [!THINK] Carol's machine finds a hash that beats the real network target. Can Carol quietly keep the block reward?
> Think about what the hash commits to.
> ---
> No. The header contains the Merkle root, and the Merkle root commits to the coinbase transaction, whose output pays **the pool's** address. If Carol edits the coinbase to pay Carol's own address, the Merkle root changes, the header changes, and the lucky hash is gone; all the work would have to be redone for a new header. The one thing Carol *can* do is throw the winning share away. That hurts the pool without helping Carol, and it is called **block withholding** (more in [[mining-attacks]]).

### ③ Payout schemes: who carries the luck?

A pool finds blocks at random too, just much more often. The payout scheme decides who absorbs the pool's own luck.

**PPS and FPPS (pay per share).** The pool pays a fixed price for every accepted share, immediately, whether or not blocks are coming in:

$$
\text{pay per share} = (1 - f) \times \frac{d_{\text{share}}}{D} \times \left(\text{subsidy} + \bar F\right)
$$

- $f$: the pool's fee, as a fraction;
- $d_{\text{share}}/D$: the chance that one share is a block, from ②;
- $\text{subsidy}$: 3.125 BTC per block today ([[supply]]);
- $\bar F$: the average fees per block. Classic PPS leaves fees out; **FPPS** (“full pay per share”) includes them.

> [!EXAMPLE] What one share is worth
> $d_{\text{share}} = 10^6$, $D = 1.3276 \times 10^{14}$, $\text{subsidy} + \bar F \approx 3.125 + 0.022 = 3.147$ BTC:
> $$\frac{10^6}{1.3276 \times 10^{14}} \times 3.147\ \text{BTC} \approx 2.37 \times 10^{-8}\ \text{BTC} \approx 2.37\ \text{sat}$$
> Carol's machine sends about 6,400 shares a day, so it earns about 15,000 sats a day before the fee. With an assumed fee of $f = 2\%$, about 14,900 sats.

Under FPPS the miner's income is nearly smooth, and the **pool** carries the risk of an unlucky month. That is why FPPS pools charge more and must hold reserves; a small FPPS pool that runs out of reserves during a dry spell can fail.

**PPLNS (pay per last N shares).** The pool pays only when it actually finds a block. The reward of that block is split among the last $N$ shares submitted:

$$
\text{pay}_i = (1 - f) \times R_{\text{block}} \times \frac{n_i}{N}
$$

- $R_{\text{block}}$: what this particular block actually paid (subsidy plus its real fees);
- $n_i$: how many of the last $N$ shares came from miner $i$;
- $N$: the window size, chosen by the pool.

If Carol owns 2% of the last $N$ shares when the pool finds a block worth 3.2 BTC, Carol receives $0.98 \times 3.2 \times 0.02 \approx 0.063$ BTC (again with an assumed 2% fee). Miners now share the pool's luck, so fees are lower. How bumpy is it? For a pool with share $S$ of the network, the relative swing of *your* income follows the same formula as before with the pool's size in place of yours: $1/\sqrt{144\, S\, d}$. A pool with 2.5% of the hashrate finds about 3.6 blocks a day; its members see about ±53% day to day but only about ±10% month to month.

**Proportional pay and pool hopping.** The earliest pools split each block among the shares of the current “round” (since the previous block). That design has a flaw: early in a round, each share is worth more, because the round may end soon. “Pool hoppers” mined only early in rounds and left when rounds ran long, taking value from loyal members. Meni Rosenfeld's 2011 analysis made this precise, and PPLNS-style windows were the fix: a share's value no longer depends on when the current round started.

| Scheme | Who carries the luck | Typical fee | Income for the miner |
|---|---|---|---|
| Solo | the miner | none (or a small fee at a “solo pool”) | lottery |
| PPS / FPPS | the pool | highest | nearly flat |
| PPLNS | shared by members | lower | bumpy day to day, smooth over months |
| Proportional (historical) | members, exploitable | varied | invites pool hopping |

> [!WARN] A pool is also a counterparty
> Most pools keep your earnings in their own wallet until they reach a payout threshold, so you trust the pool to pay. Some designs pay miners directly in the coinbase outputs, which removes that custody but costs block space. Either way, a pool that stops paying costs you only unpaid earnings. It cannot touch your machines or the coins you already withdrew.

### ④ Stratum and the template question

Who decides which transactions go into the block the pool's members are hashing? That list, together with the header fields, is the **block template**, and it is where pools touch Key ③.

**Stratum V1 (2012).** Almost every pool still speaks the Stratum protocol introduced by Slush's pool in 2012: plain-text JSON messages over TCP. The pool builds the template with its own node and sends every connected machine the same job. Miners only roll nonces and extranonces. It is simple and very bandwidth-efficient, but it has two weaknesses. The pool alone chooses the transactions, and the connection is unencrypted: an attacker on the network path can read or even redirect a miner's work. In 2014 researchers documented a routing hijack that did exactly that. An older alternative, `getblocktemplate` (BIP22/23, 2012), let miners build templates themselves, but it saw little use. So did P2Pool (2011), a decentralized pool with its own share chain.

**Stratum V2** has two separate layers, and it matters not to confuse them:

1. **SV2 transport** is a binary, encrypted and authenticated protocol (built on the Noise protocol framework). It stops eavesdropping and hashrate hijacking, and it needs less bandwidth. As of Sept 2026 it is in production: Braiins OS+ firmware speaks it (transport only), and the open-source Bitaxe firmware (ESP-Miner/AxeOS) added native SV2 transport in v2.14.0, released 2026-06-04.
2. **Job Declaration (JD)** lets the *miner* build the template on the miner's own node and declare it to the pool; the pool still counts shares and pays. The **first Job Declaration block on mainnet was block 955,318 on 2026-06-25**: GoMining built the template and mined it through the DMND pool. Some press called it the “first Stratum V2 block”, which is wrong, since SV2 transport already existed. As of Sept 2026, JD is still niche and hand-assembled, and DMND (launched Nov 2025) is effectively the only pool honoring it in production.

**DATUM** is a separate route. The OCEAN pool launched in Nov 2023. On 2024-09-29 it announced DATUM, and the first DATUM block followed on 2024-09-30. With DATUM the miner runs a full node and a small gateway that builds templates locally, while the machines keep speaking Stratum V1 to that gateway. **DATUM is not Stratum V2**; it reaches a similar goal by a different path.

Bitcoin Core itself did not embed a Stratum V2 template server. Instead, Core 30.0 shipped an experimental IPC mining interface that lets external software, such as a Stratum V2 template provider, get templates from an unmodified Core node.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Who builds the block template in three pool designs">
<defs><marker id="mining-pools-en-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="10" y="18" class="fx-t-b">① Classic pool (Stratum V1)</text>
<rect x="10" y="26" width="100" height="44" rx="8" class="fx-box"/><text x="60" y="53" text-anchor="middle" class="fx-t">ASICs</text>
<line x1="112" y1="48" x2="258" y2="48" class="fx-line" marker-start="url(#mining-pools-en-ah3)" marker-end="url(#mining-pools-en-ah3)"/><text x="185" y="40" text-anchor="middle" class="fx-t-sm">Stratum V1, plain text</text>
<rect x="260" y="26" width="220" height="44" rx="8" class="fx-hl"/><text x="370" y="46" text-anchor="middle" class="fx-t-b">template: the pool</text><text x="370" y="62" text-anchor="middle" class="fx-t-sm">pool's node picks transactions</text>
<line x1="480" y1="48" x2="518" y2="48" class="fx-line" marker-end="url(#mining-pools-en-ah3)"/>
<rect x="520" y="26" width="150" height="44" rx="8" class="fx-box2"/><text x="595" y="53" text-anchor="middle" class="fx-t">pool pays by shares</text>
<text x="10" y="102" class="fx-t-b">② OCEAN with DATUM (since 2024)</text>
<rect x="10" y="110" width="100" height="44" rx="8" class="fx-box"/><text x="60" y="137" text-anchor="middle" class="fx-t">ASICs</text>
<line x1="112" y1="132" x2="258" y2="132" class="fx-line" marker-start="url(#mining-pools-en-ah3)" marker-end="url(#mining-pools-en-ah3)"/><text x="185" y="124" text-anchor="middle" class="fx-t-sm">V1 to a local gateway</text>
<rect x="260" y="110" width="220" height="44" rx="8" class="fx-ok"/><text x="370" y="130" text-anchor="middle" class="fx-t-b">template: the miner</text><text x="370" y="146" text-anchor="middle" class="fx-t-sm">miner's own full node</text>
<line x1="480" y1="132" x2="518" y2="132" class="fx-line" marker-end="url(#mining-pools-en-ah3)"/>
<rect x="520" y="110" width="150" height="44" rx="8" class="fx-box2"/><text x="595" y="137" text-anchor="middle" class="fx-t">pool pays by shares</text>
<text x="10" y="186" class="fx-t-b">③ Stratum V2 with Job Declaration (first block 2026)</text>
<rect x="10" y="194" width="100" height="44" rx="8" class="fx-box"/><text x="60" y="221" text-anchor="middle" class="fx-t">ASICs</text>
<line x1="112" y1="216" x2="258" y2="216" class="fx-line" marker-start="url(#mining-pools-en-ah3)" marker-end="url(#mining-pools-en-ah3)"/><text x="185" y="208" text-anchor="middle" class="fx-t-sm">SV2, encrypted</text>
<rect x="260" y="194" width="220" height="44" rx="8" class="fx-ok"/><text x="370" y="214" text-anchor="middle" class="fx-t-b">template: the miner</text><text x="370" y="230" text-anchor="middle" class="fx-t-sm">declared to the pool</text>
<line x1="480" y1="216" x2="518" y2="216" class="fx-line" marker-end="url(#mining-pools-en-ah3)"/>
<rect x="520" y="194" width="150" height="44" rx="8" class="fx-box2"/><text x="595" y="221" text-anchor="middle" class="fx-t">pool pays by shares</text>
</svg>
<figcaption>Figure 3 · Payout pooling and template building are separate jobs. Classic pools do both; DATUM and Job Declaration hand template building back to the miners while keeping pooled payouts.</figcaption>
</figure>

### ⑤ State of play (2026): concentration and what it does and doesn't mean

> [!FACT] Pool shares, one-week window ending 2026-09-26 (978 blocks, mempool.space)
> Foundry USA 24.7%, AntPool 21.1%, F2Pool 15.5%, ViaBTC 9.1%, SpiderPool 8.1%, MARA 5.3%, SECPOOL 4.0%, Luxor 3.0%, OCEAN 2.6%, Binance Pool 1.8%. The top three produce about 61% of blocks. The ranking shifts from week to week; the durable picture is “the top 2–3 pools make roughly half to 60% of blocks, and Foundry alone about a quarter”.

What could a large pool operator do with that power? Because it builds the template, it could **censor**: leave certain valid transactions out of its blocks. It could point its members' hashrate at attack strategies such as selfish mining ([[mining-attacks]]). And several colluding top pools together could, in principle, cross the majority line discussed in [[fifty-one]].

Three things limit that power. First, **a pool is not the owner of the hashrate**. Thousands of independent miners point their machines at it and can repoint them in minutes. Second, censorship by one pool only delays a transaction: any other miner who includes it collects its fee. Third, pools depend on their reputation and their members' trust, so openly abusive behavior is self-defeating. None of this is a guarantee, which is why template-building protocols like DATUM and Job Declaration matter: they let the miners who own the hashrate, not only the operators who aggregate it, decide what goes into blocks.

> [!HISTORY] When one pool crossed the line
> In June 2014 the pool GHash.io briefly approached, and by some measurements exceeded, half of the network's hashrate. No attack followed, but the community reacted loudly; miners moved their machines elsewhere and the pool publicly pledged to stay below 40%. The episode showed both the risk and the remedy: concentration can happen quickly, and so can the exodus.

A 2026 example shows why template choice is more than theory. When the BIP-110 soft-fork attempt reached its mandatory-signaling window on 2026-08-08, AntPool mined a non-signaling block 961,632, while the miner Roughnecks, mining through OCEAN, produced a signaling version of the same height. The BIP-110 chain made exactly two blocks and stalled ([[governance]] tells the full story). Whatever you think of that proposal, the choice of what a block signals and contains was made by whoever held the template.

## @analogy
A mining pool is an **office lottery syndicate**.

Each colleague buys tickets (hashes) with their own money (electricity). Alone, a colleague might play for decades without winning. So the office pools its tickets: whoever holds the winning ticket hands the jackpot to the syndicate, and the syndicate pays out by how many tickets each person bought. Nobody's odds per ticket improved; the office now simply wins far more often, and each person's pay becomes a small, regular trickle.

The syndicate needs proof of who bought how many tickets. Our office has an odd rule: every ticket that comes *close* to the winning numbers (matches four digits, say) must be handed in. Near-misses are common enough that counting them measures each person's purchases accurately, and they cannot be faked without actually buying tickets. Those are shares. And because the jackpot is printed to the syndicate's name on every ticket, a colleague who draws the winner cannot cash it privately.

Where the analogy breaks: in a real lottery the organizer only collects money. In Bitcoin the pool organizer also chooses the *numbers on everyone's tickets*, the block template, which decides which transactions get recorded. It is as if the syndicate's organizer also got to decide what the winning ticket says about the world. That second power is why pool concentration matters, and why protocols that let each member fill in their own ticket are a big deal.

## @misconceptions
- **“Joining a pool makes you earn more.”** — Your expected number of block-equivalents is set by your hashrate share alone. A pool lowers the *variance* of your income, and its fee lowers the expectation slightly.
- **“A share is a small block.”** — A share is a hash that beats the pool's easy target. It is useless to the network and exists only as a receipt for work. Only the rare share that also beats the network target is a block.
- **“A long dry spell means the pool is due for a block.”** — Mining has no memory. Every hash is an independent draw, so after a week without blocks the next block is exactly as likely per hash as ever.
- **“The biggest pool owns a quarter of all mining machines.”** — A pool aggregates hashrate from many independent miners who can switch pools in minutes. Its share measures who is routing work through it right now, not who owns the machines.
- **“Stratum V2 means miners now choose their own transactions.”** — SV2 *transport* (encryption) is in production, but *Job Declaration* is a separate feature. As of Sept 2026 it is niche: the first Job Declaration block was mined on 2026-06-25 and effectively one pool supports it in production.
- **“A pool member who finds a block can keep it.”** — The coinbase that pays the pool is committed in the header through the Merkle root. Changing the payee changes the hash, so the lucky result disappears; a member can only destroy the block (withholding), not steal it.

## @takeaways
- Solo income is Poisson: with hashrate share $s$ over $d$ days, you expect $144\,s\,d$ blocks, and the relative swing is $1/\sqrt{144\,s\,d}$. Only very large miners can live with that.
- Pools split rewards by **shares**, hashes below an easier target. Each share proves about $d_{\text{share}} \times 2^{32}$ hashes, and a fraction $d_{\text{share}}/D$ of them are real blocks.
- Payout schemes decide who carries luck: FPPS pays a fixed price per share (pool takes the risk), PPLNS splits real blocks over the last $N$ shares (members share the risk, lower fee).
- Pooling payouts and building templates are separate jobs. Stratum V1 gives both to the pool; DATUM and Stratum V2 Job Declaration give template building back to miners, but as of Sept 2026 they carry a small share of hashrate.
- The top 2–3 pools make roughly half to 60% of blocks. That is a real censorship and coordination risk, limited mainly by miners' ability to leave.

## @quiz
1. Carol has about 1/9,000 of the network hashrate and mines solo. Which statement about Carol's next 30 days is correct?
   - [ ] Carol will find about 0.48 blocks, so at least part of a block is guaranteed
   - [x] The chance of finding no block at all is about 62%
   - [ ] If Carol found nothing last month, a block this month is more likely
   - [ ] Carol's chance is zero because only pools can find blocks
   > $\lambda = 144 \times 30 / 9{,}000 = 0.48$ and $P(N=0) = e^{-0.48} \approx 62\%$. Blocks come whole or not at all, and mining is memoryless, so last month's bad luck changes nothing.
2. What does a pool gain by counting shares instead of just waiting for blocks?
   - [ ] Shares are small blocks that the network also rewards
   - [ ] Shares let the pool mine faster than the network difficulty allows
   - [x] Shares are frequent, unforgeable receipts for work, so the pool can measure each member's contribution accurately
   - [ ] Shares prove the miner holds a private key
   > A share needs about $d_{\text{share}} \times 2^{32}$ hashes on average, so its count measures work. The network ignores shares; only a share that also beats the real target becomes a block.
3. A pool raises a miner's share difficulty from 1 million to 2 million. What happens to that miner's expected pay?
   - [ ] It halves, because the miner submits half as many shares
   - [ ] It doubles, because each share is harder
   - [x] It stays the same: half as many shares, each worth twice as much
   - [ ] It drops to zero until the miner upgrades hardware
   > Pay per share is proportional to $d_{\text{share}}/D$. Doubling $d_{\text{share}}$ doubles each share's value and halves their number, so only the bookkeeping resolution changes.
4. Which payout scheme puts the pool's own luck risk on the pool operator rather than on the members?
   - [ ] PPLNS
   - [x] FPPS (full pay per share)
   - [ ] Solo mining
   - [ ] Proportional pay per round
   > FPPS pays a fixed price per share immediately, including expected fees, whether or not blocks arrive. The pool absorbs dry spells, so it charges a higher fee and must hold reserves.
5. In Stratum V2, what exactly did block 955,318 (2026-06-25) demonstrate for the first time on mainnet?
   - [ ] The first use of encrypted SV2 transport
   - [x] A block whose template was built by the miner and declared to the pool (Job Declaration)
   - [ ] The first block mined by a pool
   - [ ] The first block with more than 50% of fees in revenue
   > SV2 transport was already in production. Block 955,318 was the first Job Declaration block: GoMining built the template and mined it through DMND.
6. Why can't a pool member redirect the reward of a winning share to their own address?
   - [ ] Pools check members' identity documents
   - [ ] The network only accepts blocks from registered pools
   - [x] The coinbase paying the pool is committed through the Merkle root, so changing it changes the header and destroys the winning hash
   - [ ] The pool's signature is required on every block
   > The header commits to all transactions, including the coinbase. A different payee means a different header, which needs brand-new work. Withholding the block is possible; stealing it is not.

## @further
- [Bitcoin Wiki: Mining pool reward FAQ](https://en.bitcoin.it/wiki/Mining_pool_reward_FAQ) — plain-language definitions of PPS, FPPS, PPLNS and friends.
- [Meni Rosenfeld: Analysis of Bitcoin Pooled Mining Reward Systems (2011)](https://arxiv.org/abs/1112.4980) — the classic paper on pool hopping and why PPLNS-style schemes resist it.
- [Stratum V2 specification](https://stratumprotocol.org/) — transport, mining channels and Job Declaration, from the project itself.
- [mempool.space mining dashboard](https://mempool.space/mining) — live pool shares by block count over different windows.
- [OCEAN: DATUM announcement](https://ocean.xyz/docs/datum-press-release) — how miner-built templates work with Stratum V1 hardware.
- [Bitcoin Optech: pooled mining](https://bitcoinops.org/en/topics/pooled-mining/) — technical newsletter coverage of pools, templates and withholding.

## @next
A pool smooths a miner's income, but is that income bigger than the power bill? The next lesson, [[mining-economics]], prices a terahash: what a machine earns per day, what electricity it burns, the breakeven power price, and what the 2028 halving will do to all of it.
