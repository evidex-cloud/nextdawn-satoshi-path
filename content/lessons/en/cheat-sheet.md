---
id: cheat-sheet
prereqs: capstone, contribute
demo: cheat-sheet
short: true
---

# Appendix: Key Numbers and Formulas

## @hook
The whole course on one page: the consensus constants that never change, each lesson's core formulas, and live numbers as of Sept 2026. Every row links back to the lesson that teaches it, and the calculators below let you plug numbers into any formula on the spot.

## @bridge
You have walked all the way from [[welcome]] to [[contribute]]. This page teaches nothing new; it gathers the numbers and formulas scattered across the lessons and sorts them by the four keys: ① Ownership's cryptographic constants, ② Order's timing and difficulty, ③ Rules' sizes and policy limits, and ④ Incentives' issuance and fees. When you forget a number, come back here; when you want to understand it, follow the link back to its lesson.

## @intuition
### Six numbers to remember first

The whole course compresses into six numbers. Remember them and you can derive most of the rest:

<figure>
<svg viewBox="0 0 700 250" role="img" aria-label="Six key numbers of Bitcoin">
<rect x="10" y="20" width="220" height="100" rx="12" class="fx-hl"/><text x="120" y="60" text-anchor="middle" class="fx-t-b">10⁸</text><text x="120" y="84" text-anchor="middle" class="fx-t">1 BTC = 100,000,000 sats</text><text x="120" y="106" text-anchor="middle" class="fx-t-sm">units · ④</text>
<rect x="240" y="20" width="220" height="100" rx="12" class="fx-purple"/><text x="350" y="60" text-anchor="middle" class="fx-t-b">10 minutes</text><text x="350" y="84" text-anchor="middle" class="fx-t">average block interval</text><text x="350" y="106" text-anchor="middle" class="fx-t-sm">rhythm · ②</text>
<rect x="470" y="20" width="220" height="100" rx="12" class="fx-purple"/><text x="580" y="60" text-anchor="middle" class="fx-t-b">2016 blocks</text><text x="580" y="84" text-anchor="middle" class="fx-t">one difficulty retarget (~2 weeks)</text><text x="580" y="106" text-anchor="middle" class="fx-t-sm">calibration · ②</text>
<rect x="10" y="135" width="220" height="100" rx="12" class="fx-hl"/><text x="120" y="175" text-anchor="middle" class="fx-t-b">210,000 blocks</text><text x="120" y="199" text-anchor="middle" class="fx-t">one halving (~4 years)</text><text x="120" y="221" text-anchor="middle" class="fx-t-sm">issuance · ④</text>
<rect x="240" y="135" width="220" height="100" rx="12" class="fx-hl"/><text x="350" y="175" text-anchor="middle" class="fx-t-b">~21 million</text><text x="350" y="199" text-anchor="middle" class="fx-t">cap: 20,999,999.9769 BTC</text><text x="350" y="221" text-anchor="middle" class="fx-t-sm">supply · ④</text>
<rect x="470" y="135" width="220" height="100" rx="12" class="fx-teal"/><text x="580" y="175" text-anchor="middle" class="fx-t-b">4,000,000 WU</text><text x="580" y="199" text-anchor="middle" class="fx-t">weight limit per block</text><text x="580" y="221" text-anchor="middle" class="fx-t-sm">capacity · ③</text>
</svg>
<figcaption>Figure 1 · Six consensus constants. They interlock: 10 minutes × 2016 = two weeks; 10 minutes × 210,000 ≈ 4 years; 50 BTC × 210,000 × (1 + ½ + ¼ + …) ≈ 21 million.</figcaption>
</figure>

- **$10^8$:** 1 BTC = 100,000,000 sats. At the course's illustrative price of 1 BTC = USD 100,000, 1 sat = USD 0.001 ([[welcome]]).
- **10 minutes:** no rule says each block takes 10 minutes; the difficulty retarget pulls the *average* interval back to 10 minutes, while individual gaps are random ([[block-timing]]).
- **2016 blocks:** every 2016 blocks, the target is recomputed from the actual time taken, by at most ×4 or ×¼ per step ([[difficulty]]).
- **210,000 blocks:** the subsidy halves every 210,000 blocks; after the 4th halving on 2024-04-20 it is 3.125 BTC ([[supply]]).
- **~21 million:** all subsidies add up to 20,999,999.9769 BTC, a little under 21 million, because every right shift drops a remainder ([[contribute]]).
- **4,000,000 WU:** the block weight limit; witness bytes count 1 WU and all other bytes 4 WU ([[segwit]]).

> [!THINK] Which of these can a node operator change in a config file, and which would cause a fork if changed? The 0.1 sat/vB minimum relay fee, the 4,000,000 WU block weight limit, the 294-sat dust threshold, halving every 210,000 blocks.
> Sort them yourself before you reveal the answer.
> ---
> The minimum relay fee and the dust threshold are **policy**: each node sets its own, and they only affect what it relays, not whether blocks are valid. The weight limit and the halving interval are **consensus**: change them and your node disagrees with the rest of the network about which blocks are valid — a fork ([[policy-vs-consensus]], [[forks]]).

### How to use this page

Every table below has three columns: the number or formula, what it means, and the lesson that teaches it. **Consensus constants** have not changed since 2009, and changing one would take a fork; **policy defaults** change with Bitcoin Core versions; **live numbers** are only a Sept 2026 snapshot, so check the date when you read them.

## @mechanics
### ① Units and conversions

| Number / formula | Meaning | Lesson |
|---|---|---|
| $1\ \text{BTC} = 10^{8}\ \text{sat}$ | the smallest unit, the satoshi | [[welcome]] |
| 1 BTC = USD 100,000 | the course's illustrative price, **not** a market quote | [[welcome]] |
| $\text{USD} = \text{sats} \times P / 10^{8}$ | sats to dollars, with $P$ the price per BTC | [[send-receive]] |
| $\text{SF} = \text{stock} / \text{annual flow}$ | stock-to-flow, a measure of “hardness” | [[money]] |
| $P_t = P_0 / (1 + \pi)^t$ | purchasing power under inflation $\pi$ | [[fiat]] |

$$
\text{USD} = \text{sats} \times \frac{P}{10^{8}}
$$

- $\text{sats}$: the amount in sats; $P$: the price of one BTC (here the illustrative USD 100,000).

> [!EXAMPLE] A chain of conversions
> Alice's camera: $100{,}000 \times 100{,}000 / 10^8 = 100$ USD; the 1,045-sat fee is about USD 1.05. Stock-to-flow after the 2024 halving: annual flow $3.125 \times 52{,}560 = 164{,}250$ BTC against a stock of about 20.09 M gives $\text{SF} \approx 122$, and annual inflation of about $164{,}250 / 20{,}090{,}000 \approx 0.8\%$.

### ② Keys, hashes, and addresses (① Ownership)

| Number / formula | Meaning | Lesson |
|---|---|---|
| $p = 2^{256} - 2^{32} - 977$ | the size of secp256k1's finite field | [[elliptic-curves]] |
| $n \approx 1.158 \times 10^{77}$ | the curve's order; private keys lie in $[1, n-1]$ | [[keys-addresses]] |
| $Q = d \cdot G$ | public key = private key × generator | [[elliptic-curves]] |
| 33 / 65 / 32 bytes | compressed / uncompressed / x-only public key | [[schnorr]] |
| about 70–72 bytes + 1 | an ECDSA signature in DER, plus the sighash-type byte | [[signatures]] |
| 64 bytes | a Schnorr signature (BIP340) | [[schnorr]] |
| $s = k^{-1}(z + r d) \bmod n$ | the ECDSA signing equation | [[signatures]] |
| $sG = R + eP$ | the Schnorr verification equation | [[schnorr]] |
| 32 / 20 bytes | SHA256d output / HASH160 output | [[hashing]] |
| $P \approx 1 - e^{-k^2 / 2N}$ | birthday collision odds; SHA-256 collisions take about $2^{128}$ tries | [[hashing]] |
| $2^{-32}$ | chance that Base58Check misses a random error | [[address-types]] |
| 42 / 62 / 62 characters | P2WPKH, P2WSH, and P2TR address lengths | [[address-types]] |
| $\text{CS} = \text{ENT}/32$, words $= (\text{ENT} + \text{CS})/11$ | BIP39: 12 words = 128 + 4 bits | [[bip39]] |
| 2,048 words, 2,048 rounds | the wordlist size; PBKDF2-HMAC-SHA512 iterations | [[bip39]] |
| $i' = i + 2^{31}$ | a BIP32 hardened index | [[derivation-paths]] |
| $k_i = (I_L + k) \bmod n$ | child private key derivation | [[hd-wallets]] |

### ③ Transactions and fees (③ Rules)

| Number / formula | Meaning | Lesson |
|---|---|---|
| $w = 3 \times \text{base} + \text{total}$ | transaction weight (WU) | [[raw-transaction]] |
| $\text{vsize} = \lceil w / 4 \rceil$ | virtual bytes | [[fees]] |
| $\text{fee} = \sum \text{in} - \sum \text{out}$ | the fee has no field; it is the difference | [[utxo]] |
| 68 / 57.5 / 148 vB | typical P2WPKH / P2TR / P2PKH input sizes | [[fees]] |
| 31 / 43 / 34 vB | P2WPKH / P2TR or P2WSH / P2PKH output sizes | [[fees]] |
| 0.1 sat/vB | Core's default minimum relay fee (since 29.1; policy) | [[mempool]] |
| 294 / 330 / 546 sats | P2WPKH / P2TR / P2PKH dust thresholds (policy) | [[policy-vs-consensus]] |
| 400,000 WU | the weight limit for one standard transaction (policy) | [[policy-vs-consensus]] |
| $r_{\text{pkg}} = \dfrac{f_p + f_c}{v_p + v_c}$ | CPFP package fee rate | [[fees]] |
| < 500,000,000 | below this, nLockTime is a block height; otherwise Unix time | [[timelocks]] |
| 512 seconds, 16 bits | relative-timelock time unit and value width; at most about 388 days | [[timelocks]] |
| 100 blocks | coinbase maturity (consensus) | [[coinbase]] |

$$
\text{fee} = r \times \left\lceil \frac{3 \times \text{base} + \text{total}}{4} \right\rceil
$$

- $r$: the fee rate (sat/vB); $\text{base}$: bytes without the witness; $\text{total}$: all bytes.

For Alice's transaction ([[capstone]]): $5 \times \lceil (3 \times 154 + 371)/4 \rceil = 5 \times 209 = 1{,}045$ sats.

### ④ Blocks, mining, and supply (② Order · ④ Incentives)

| Number / formula | Meaning | Lesson |
|---|---|---|
| 80 bytes | block header: version 4 + previous hash 32 + Merkle root 32 + time 4 + bits 4 + nonce 4 | [[block-header]] |
| $\HASH(\text{header}) \le T$ | the proof-of-work test | [[mining]] |
| $T_{\max} = \text{0xffff} \times 2^{208}$ | the difficulty-1 target | [[difficulty]] |
| $D = T_{\max} / T$ | difficulty | [[difficulty]] |
| $\mathbb{E}[\text{hashes}] \approx D \times 2^{32}$ | average hashes per block | [[difficulty]] |
| $D_{\text{new}} = D_{\text{old}} \times 14\ \text{days} / t$ | retarget every 2016 blocks, limited to ×4 / ×¼ | [[difficulty]] |
| $\text{work} = 2^{256} / (T + 1)$ | work per block, summed into chainwork | [[consensus]] |
| $32 \lceil \log_2 n \rceil$ bytes | the size of a Merkle proof | [[merkle-trees]] |
| coinbase outputs $\le$ subsidy + fees | the most a miner may claim | [[coinbase]] |
| $P(\text{win next block}) = h / H$ | your share of the network hashrate | [[mining]] |
| hashprice $= (\text{subsidy} + \bar f) \times 144 \times P / H$ | revenue per unit of hashrate per day | [[mining-economics]] |

$$
\begin{gathered}
\text{subsidy}(h) = \left\lfloor \frac{50 \times 10^{8}}{2^{\lfloor h / 210000 \rfloor}} \right\rfloor\ \text{sat}, \\
S_{\max} = \sum_{i=0}^{32} 210{,}000 \times \left\lfloor \frac{50 \times 10^{8}}{2^{i}} \right\rfloor = 20{,}999{,}999.9769\ \text{BTC}
\end{gathered}
$$

- $h$: the block height; $i$: the “era” (one per 210,000 blocks); from the 33rd era on, the shift reaches 0.

<figure>
<svg viewBox="0 0 680 210" role="img" aria-label="The halving staircase">
<line x1="60" y1="170" x2="660" y2="170" class="fx-axis"/><line x1="60" y1="20" x2="60" y2="170" class="fx-axis"/>
<rect x="62" y="30" width="96" height="140" class="fx-hl"/><rect x="160" y="100" width="96" height="70" class="fx-hl"/><rect x="258" y="135" width="96" height="35" class="fx-hl"/><rect x="356" y="152" width="96" height="18" class="fx-hl"/><rect x="454" y="161" width="96" height="9" class="fx-fill-orange"/><rect x="552" y="165" width="96" height="5" class="fx-blue fx-dash"/>
<text x="110" y="24" text-anchor="middle" class="fx-t-b">50</text><text x="208" y="94" text-anchor="middle" class="fx-t-b">25</text><text x="306" y="129" text-anchor="middle" class="fx-t-b">12.5</text><text x="404" y="146" text-anchor="middle" class="fx-t-b">6.25</text><text x="502" y="155" text-anchor="middle" class="fx-t-hl">3.125</text><text x="600" y="159" text-anchor="middle" class="fx-t-blue">1.5625</text>
<text x="110" y="188" text-anchor="middle" class="fx-t-sm">0 · 2009</text><text x="208" y="188" text-anchor="middle" class="fx-t-sm">210k · 2012</text><text x="306" y="188" text-anchor="middle" class="fx-t-sm">420k · 2016</text><text x="404" y="188" text-anchor="middle" class="fx-t-sm">630k · 2020</text><text x="502" y="188" text-anchor="middle" class="fx-t-sm">840k · 2024</text><text x="600" y="188" text-anchor="middle" class="fx-t-sm">1.05M · ~2028</text>
<text x="30" y="100" text-anchor="middle" class="fx-t-sm">BTC</text>
<text x="360" y="206" text-anchor="middle" class="fx-t-sm">starting height · year (solid orange = the current era as of Sept 2026)</text>
</svg>
<figcaption>Figure 2 · The staircase of the per-block subsidy. The 5th halving is at block 1,050,000, around April 2028; each step's area (subsidy × 210,000 blocks) is half the one before.</figcaption>
</figure>

At the Sept 2026 height of 968,645: $\lfloor 968645/210000 \rfloor = 4$, so the subsidy is $5 \times 10^9 / 16 = 312{,}500{,}000$ sats = 3.125 BTC; about 20.09 M BTC have been issued, roughly 95.7% of the cap.

### ⑤ Time, probability, and security

| Number / formula | Meaning | Lesson |
|---|---|---|
| $P(\text{block within } t \text{ min}) = 1 - e^{-t/10}$ | waiting times between blocks are exponential | [[block-timing]] |
| $P(k) = \dfrac{\lambda^k e^{-\lambda}}{k!}$, $\lambda = t/10$ | chance of $k$ blocks in $t$ minutes (Poisson) | [[block-timing]] |
| $P(\text{stale}) \approx 1 - e^{-\tau/600}$ | stale rate from a propagation delay of $\tau$ seconds | [[block-timing]] |
| $q_z = (q/p)^z$ | chance of ever catching up from $z$ blocks behind | [[whitepaper]] |
| $\alpha > \dfrac{1 - \gamma}{3 - 2\gamma}$ | when selfish mining pays (1/3 at γ = 0) | [[mining-attacks]] |
| 1,916 / 2,016; 1,815 / 2,016 | BIP9's 95% threshold; Speedy Trial's 90% threshold | [[forks]] |
| $3p^2(1-p) + p^3$ | chance a 2-of-3 multisig loses two or more backups | [[security]] |
| $\text{fee} = \text{base} + \text{ppm} \times \text{amt} / 10^{6}$ | Lightning routing fee per hop | [[lightning]] |
| $\mathbb{E}[\text{attack}] = P V - C$ | an attacker's expected payoff | [[game-theory]] |

$$
P(q, z) = 1 - \sum_{k=0}^{z} \frac{\lambda^k e^{-\lambda}}{k!}\left(1 - \left(\frac{q}{p}\right)^{z-k}\right), \qquad \lambda = z\,\frac{q}{p}
$$

- $q$, $p = 1 - q$: the attacker's and honest miners' shares of the hashrate; $z$: confirmations already waited for ([[fifty-one]]).

With $q = 10\%$: 20.5% after 1 confirmation, 1.3% after 3, 0.024% after 6. The small calculator below answers “how long will $z$ confirmations take?”:

::demo[cheat-sheet-time]

### ⑥ Live numbers as of Sept 2026

> [!FACT] As of Sept 2026 (rounded; they will go stale)
> These come from public data around 2026-09-26 and are only meant to give a sense of scale. For live values, check an explorer such as mempool.space, or ask your own node.

| Item | Value | Lesson |
|---|---|---|
| Block height | about 969,000 (late Sept 2026) | [[ledger]] |
| Issued so far | a little over 20 M BTC (about 95.7%) | [[supply]] |
| Current subsidy / next halving | 3.125 BTC / block 1,050,000, around April 2028 | [[supply]] |
| Network hashrate | about 0.9 ZH/s (briefly above 1 ZH/s in late 2025) | [[mining]] |
| Difficulty | about 130 T (set to 132.76 T at block 967,680) | [[difficulty]] |
| Block data | about 770 GB, growing about 7 GB a month | [[node-types]] |
| UTXO set | about 165 million outputs | [[utxo]] |
| Reachable nodes | about 25,000, roughly half via Tor; Knots about one in six | [[p2p]], [[governance]] |
| Fees as a share of miner revenue | under 1% (about 0.7%), about 0.02 BTC per block | [[security-budget]] |
| Hashprice | about USD 30–40 per PH/s per day | [[mining-economics]] |
| Best new ASICs | about 10–13 J/TH | [[mining-economics]] |
| Pool concentration | the top 3 pools mine about 55–60% of blocks; Foundry about 25% | [[mining-pools]] |
| Lightning public capacity | about 3,700–3,800 BTC (end of Aug 2026) | [[lightning]] |
| US spot ETFs | about 1.3 M BTC, of which IBIT about 0.8 M | [[bitcoin-world]] |
| Bitcoin Core | latest release 31.1; 32.0 in release candidates | [[run-node]] |
| Last soft fork | Taproot, 2021-11-14, block 709,632 | [[taproot]] |
| Not activated | CTV, CSFS, OP_CAT, APO, BIP54, BIP360, BIP361, SHRINCS and others | [[covenants]], [[quantum-upgrades]] |

## @analogy
This page is a pilot's **quick-reference checklist**.

Pilots understand aerodynamics and can explain every instrument. Yet before takeoff they don't rely on memory: they pull out a card and check it line by line — flap setting, fuel quantity, transponder code. The card doesn't explain why. It only makes sure that under pressure and fatigue, no key number is misremembered.

This cheat sheet works the same way. To compute a fee you don't need to re-derive SegWit's weight formula; you look up $w = 3 \times \text{base} + \text{total}$. To decide how many confirmations to wait for, you don't need to reread section 11 of the whitepaper; you plug in $q$ and $z$.

Where the analogy falls short: a flight checklist is for people who are already trained. It helps you *remember*; it can't make you *understand*. If a row on this page looks unfamiliar, that is a sign to follow its link back to the lesson rather than memorize it. Behind every line of the checklist is a whole lesson's story.

## @misconceptions
- **“All of these numbers are hard-coded into the protocol.”** — Only the consensus constants (2016, 210,000, 4,000,000 WU, 100-block maturity and so on) are fixed without a fork. The minimum relay fee and dust thresholds are policy defaults that vary with Core versions and each node's settings; hashrate and difficulty are live numbers.
- **“The rules say one block every 10 minutes.”** — Ten minutes is the average the retarget aims for. Individual gaps are exponentially distributed, and an hour without a block happens now and then.
- **“There will be exactly 21 million coins.”** — All subsidies add up to 20,999,999.9769 BTC; subtract the unspendable 50 BTC of the genesis block and lost coins, and even fewer can circulate.
- **“USD 100,000 per BTC is the course's price.”** — It is only an illustrative number that keeps the arithmetic easy — not a quote and not a prediction. Nothing in this course is investment advice.

## @takeaways
- Six consensus constants hold the system up: $10^8$ sats, 10 minutes, 2016 blocks, 210,000 blocks, about 21 million, and 4,000,000 WU.
- Tell three kinds of numbers apart: consensus constants (change them and you fork), policy defaults (each node may adjust), and live numbers (check the date).
- The three most-used formulas: $\text{fee} = r \times \lceil w/4 \rceil$, $\mathbb{E}[\text{hashes}] \approx D \times 2^{32}$, and the whitepaper's $P(q, z)$.
- Every row links back to its lesson: look numbers up here, understand them there.

## @quiz
1. Which of these, if changed, would split your node from the network?
   - [ ] Raising the minimum relay fee from 0.1 to 1 sat/vB
   - [ ] Raising the dust threshold
   - [x] Changing the block weight limit to 8,000,000 WU
   - [ ] Growing the mempool from 300 MB to 1 GB
   > The weight limit is a consensus rule: your node would accept large blocks that others reject, and so follow a different chain. The other three are policy or local settings that only affect what your node relays and stores.
2. A transaction has 200 base bytes and 400 bytes in total, at 10 sat/vB. What is the fee?
   - [ ] 4,000 sats
   - [x] 2,500 sats
   - [ ] 2,000 sats
   - [ ] 1,000 sats
   > $w = 3 \times 200 + 400 = 1{,}000$ WU, $\text{vsize} = 250$ vB, and fee $= 10 \times 250 = 2{,}500$ sats. Pricing the total bytes gives 4,000, which ignores the witness discount.
3. What is the subsidy of a block at height 1,100,000?
   - [ ] 3.125 BTC
   - [x] 1.5625 BTC
   - [ ] 0.78125 BTC
   - [ ] It depends on the difficulty at the time
   > $\lfloor 1{,}100{,}000 / 210{,}000 \rfloor = 5$, and $50 / 2^5 = 1.5625$ BTC. The subsidy depends only on height, never on difficulty.
4. At a difficulty of about $1.33 \times 10^{14}$, how many hashes does a block take on average?
   - [ ] About $1.33 \times 10^{14}$
   - [ ] About $2^{256}$
   - [x] About $5.7 \times 10^{23}$
   - [ ] About 600
   > $\mathbb{E} \approx D \times 2^{32} = 1.33 \times 10^{14} \times 4.29 \times 10^{9} \approx 5.7 \times 10^{23}$. Answering just $D$ forgets that difficulty 1 itself takes about $2^{32}$ hashes.

## @further
- [The Bitcoin whitepaper](https://bitcoin.org/bitcoin.pdf) — the calculations and table in section 11 are the source of this page's probability formulas.
- [Bitcoin Wiki: Protocol rules](https://en.bitcoin.it/wiki/Protocol_rules) — a community summary of the consensus rules (the source code is authoritative).
- [learnmeabitcoin technical reference](https://learnmeabitcoin.com/technical/) — illustrated explanations of nearly every constant and field.
- [mempool.space](https://mempool.space/) — live block height, fee rates, difficulty adjustment, and pool data.
- [Bitcoin Core source](https://github.com/bitcoin/bitcoin) — `src/consensus/consensus.h` and `src/kernel/chainparams.cpp` are where many of these constants originally live.
