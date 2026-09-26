---
id: difficulty
prereqs: block-header, mining
demo: difficulty
---

# Target and Difficulty: The Self-Correcting Clock

## @hook
“The hash must start with lots of zeros” is only the intuition. The real rule is: **the block header's hash must be no greater than a target number.** Hashrate never stops changing, so every 2016 blocks the protocol looks back and loosens or tightens the target automatically, keeping blocks at about one every 10 minutes on average.

## @bridge
In [[block-header]] miners hashed the same 80 bytes over and over, changing little more than the nonce; in [[mining]] we called that a lottery. Two questions were left open: **what exactly is the winning number, and who decides how hard it is to hit?** This lesson answers both. It forges Key ② — Order (a steady block rhythm is what makes history hard to rewrite), and it props up Key ④ — Incentives (a predictable issuance schedule, see [[supply]]).

## @intuition
### A lottery on a number line

Read the output of SHA256d as a number between $0$ and $2^{256}$ — a range about $1.16 \times 10^{77}$ wide (see [[math-toolkit]] for how big that is). A good hash function spreads its outputs **evenly** across the whole line, so each attempt is like throwing a dart at a random spot.

The protocol marks off a tiny stretch at the far left, $[0, T]$. The number $T$ is called the **target**. Land a dart inside that stretch and you have mined a block; land anywhere else and you change the nonce and throw again.

<figure>
<svg viewBox="0 0 680 190" role="img" aria-label="The hash number line and the target zone">
<defs><marker id="difficulty-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="40" y1="100" x2="640" y2="100" class="fx-axis" marker-end="url(#difficulty-en-ah1)"/>
<rect x="40" y="84" width="46" height="32" rx="4" class="fx-hl"/>
<text x="63" y="140" text-anchor="middle" class="fx-t-hl">[0, T]</text>
<text x="63" y="160" text-anchor="middle" class="fx-t-sm">winning zone</text>
<text x="40" y="76" text-anchor="middle" class="fx-t-sm">0</text>
<text x="640" y="76" text-anchor="end" class="fx-t-sm">2²⁵⁶</text>
<circle cx="160" cy="100" r="5" class="fx-fill-muted"/><circle cx="251" cy="100" r="5" class="fx-fill-muted"/><circle cx="318" cy="100" r="5" class="fx-fill-muted"/><circle cx="402" cy="100" r="5" class="fx-fill-muted"/><circle cx="497" cy="100" r="5" class="fx-fill-muted"/><circle cx="566" cy="100" r="5" class="fx-fill-muted"/><circle cx="604" cy="100" r="5" class="fx-fill-muted"/>
<circle cx="71" cy="100" r="6" class="fx-fill-orange"/>
<text x="360" y="40" text-anchor="middle" class="fx-t">each hash = one random dart on the line</text>
<text x="360" y="140" text-anchor="middle" class="fx-t-sm">grey darts missed: change the nonce and try again</text>
<text x="170" y="170" class="fx-t-sm">smaller target T → narrower zone → harder to mine</text>
</svg>
<figcaption>Figure 1 · The real test is “hash value ≤ T”. The winning zone sits at the far left of the line, which is why winning hashes written in hex begin with a long run of zeros.</figcaption>
</figure>

“Lots of leading zeros” is just what “a very small number” looks like. Each extra leading zero in hex makes the number 16 times smaller — and the chance of hitting it 16 times smaller too. Counting zeros is only an estimate; **the actual rule is a comparison of two numbers**.

::demo[difficulty-target]

### Difficulty: a friendlier way to say it

A target is a 64-hex-digit monster that nobody wants to read. So people describe it with a ratio instead, called the **difficulty**:

$$
D = \frac{T_{\max}}{T}
$$

- $T_{\max}$: the easiest target the protocol allows — the one used at genesis, defined as “difficulty 1”;
- $T$: today's target;
- $D$: how many times harder mining is now than at its easiest.

As of Sept 2026 the difficulty is about $1.33 \times 10^{14}$ (roughly 133 T): today's winning zone is more than a hundred trillion times narrower than in 2009.

### Automatic recalibration: a thermostat

If the target never moved, more machines would simply mean faster blocks. Bitcoin's hashrate grew from one laptop to about 0.9 ZH/s today (roughly $9 \times 10^{20}$ hashes per second); with a fixed target, blocks would have raced out of control long ago.

Bitcoin's fix is simple: **after every 2016 blocks, each node looks back at how long those 2016 blocks actually took.** The ideal is $2016 \times 10$ minutes $= 14$ days.

- Faster than 14 days → hashrate went up → shrink the target (raise the difficulty);
- Slower than 14 days → hashrate went down → enlarge the target (lower the difficulty).

<figure>
<svg viewBox="0 0 680 210" role="img" aria-label="The negative feedback loop of difficulty adjustment">
<defs><marker id="difficulty-en-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="30" width="150" height="54" rx="10" class="fx-blue"/><text x="95" y="62" text-anchor="middle" class="fx-t-b">Hashrate rises</text>
<rect x="265" y="30" width="150" height="54" rx="10" class="fx-bad"/><text x="340" y="55" text-anchor="middle" class="fx-t-b">Blocks speed up</text><text x="340" y="73" text-anchor="middle" class="fx-t-sm">say, 9 min each</text>
<rect x="510" y="30" width="150" height="54" rx="10" class="fx-hl"/><text x="585" y="55" text-anchor="middle" class="fx-t-b">At block 2016</text><text x="585" y="73" text-anchor="middle" class="fx-t-sm">difficulty × 10/9</text>
<rect x="265" y="140" width="150" height="54" rx="10" class="fx-ok"/><text x="340" y="165" text-anchor="middle" class="fx-t-b">Back to ~10 min</text><text x="340" y="183" text-anchor="middle" class="fx-t-sm">until the next change</text>
<line x1="170" y1="57" x2="262" y2="57" class="fx-line" marker-end="url(#difficulty-en-ah2)"/>
<line x1="415" y1="57" x2="507" y2="57" class="fx-line" marker-end="url(#difficulty-en-ah2)"/>
<path d="M585,84 C585,150 480,167 418,167" class="fx-line" marker-end="url(#difficulty-en-ah2)"/>
<path d="M265,167 C160,167 95,140 95,87" class="fx-line fx-dash" marker-end="url(#difficulty-en-ah2)"/>
<text x="112" y="130" class="fx-t-sm">more miners keep arriving…</text>
</svg>
<figcaption>Figure 2 · A negative feedback loop: the bigger the deviation, the bigger the next correction. When hashrate falls, the whole loop runs in reverse.</figcaption>
</figure>

That is **negative feedback**: brake when too fast, ease off when too slow. There is no vote and no manual setting. Every node applies the same formula and gets the same answer on its own; a block that claims a different target is rejected by everyone ([[consensus]]).

> [!THINK] Overnight, total hashrate doubles and stays doubled. Will blocks come every 5 minutes forever?
> Try to predict it before revealing the answer.
> ---
> No. For the rest of the current 2016-block window, blocks arrive about every 5 minutes, so the window finishes in roughly a week. When it ends, nodes see “2016 blocks in ~7 days” and multiply the difficulty by about 2. Then ~10 minutes returns. The extra hashrate buys **a higher difficulty**, not faster blocks and not more new coins.

## @mechanics
### ① The target: a 256-bit threshold

Hash the block header twice with SHA-256 and you get 32 bytes. Nodes read those bytes **as a little-endian** 256-bit unsigned integer $h$ (which is why explorers display block hashes byte-reversed; see [[math-toolkit]]). Bitcoin Core's check (`CheckProofOfWork` in `pow.cpp`) is one line of logic:

$$
\text{block passes the work check} \iff h = \HASH(\text{header}) \le T
$$

Because $h$ is close to uniform on $[0, 2^{256})$, the chance that one attempt succeeds is

$$
p = \frac{T + 1}{2^{256}}
$$

- $T + 1$: how many integers lie inside the winning zone;
- $2^{256}$: how many hash values are possible at all.

Attempts are independent, so the number of tries until success follows a geometric distribution with mean $1/p$.

> [!EXAMPLE] How many hashes does one block take today?
> As of Sept 2026 the difficulty is $D \approx 1.3276 \times 10^{14}$. Section ② shows that $\mathbb{E}[\text{tries}] \approx D \times 2^{32}$:
> $$1.3276 \times 10^{14} \times 4.295 \times 10^{9} \approx 5.7 \times 10^{23}\ \text{tries}$$
> Those tries are done in 600 seconds on average, so the network runs about $5.7 \times 10^{23} / 600 \approx 9.5 \times 10^{20}$ H/s — about 0.95 ZH/s, consistent with the 0.8–0.95 ZH/s estimated from block speed. In bits, $5.7 \times 10^{23} \approx 2^{79}$: today's target demands roughly **79 leading zero bits**.

### ② Three ways to write one threshold: target, bits, difficulty

The **target** is the real threshold, but it is 32 bytes long and the block header only has 4 bytes for it. So it is squeezed into a kind of scientific notation called **bits** (also nBits or “compact”):

$$
T = M \times 256^{\,E - 3}
$$

- $E$: the top byte of bits — how many bytes long the number is;
- $M$: the low three bytes — the mantissa (significant digits).

The genesis block's bits are `0x1d00ffff`: $E = \text{0x1d} = 29$ and $M = \text{0x00ffff}$, so

$$
T_{\max} = \text{0xffff} \times 256^{26} = \text{0xffff} \times 2^{208} \approx 2^{224}
$$

In hex that is `00000000ffff0000…0000`: 8 leading zero digits, or 32 leading zero bits. That is “difficulty 1”.

<figure>
<svg viewBox="0 0 680 150" role="img" aria-label="Structure of the compact bits encoding">
<rect x="40" y="30" width="120" height="44" rx="6" class="fx-hl"/><text x="100" y="58" text-anchor="middle" class="fx-mono">1d</text>
<rect x="160" y="30" width="360" height="44" rx="6" class="fx-blue"/><text x="340" y="58" text-anchor="middle" class="fx-mono">00 ff ff</text>
<text x="100" y="96" text-anchor="middle" class="fx-t-hl">E = 29 bytes</text>
<text x="340" y="96" text-anchor="middle" class="fx-t-blue">M = 0x00ffff (mantissa)</text>
<text x="340" y="130" text-anchor="middle" class="fx-t">T = M × 256^(E−3) = 0xffff followed by 26 zero bytes</text>
</svg>
<figcaption>Figure 3 · The four bytes of the bits field: a 1-byte exponent and a 3-byte mantissa. The mantissa's top bit is treated as a sign bit, which is why genesis uses 0x00ffff rather than 0xffffff.</figcaption>
</figure>

The **difficulty** is the ratio from before, $D = T_{\max}/T$. Connecting it to the expected number of tries:

$$
\mathbb{E}[\text{tries}] = \frac{2^{256}}{T+1} \approx \frac{2^{256}}{T_{\max}} \times \frac{T_{\max}}{T} \approx \underbrace{2^{32}}_{\text{at difficulty 1}} \times D
$$

Since $T_{\max} \approx 2^{224}$, we get $2^{256}/T_{\max} \approx 2^{32} \approx 4.3$ billion. **Each unit of difficulty adds about 4.3 billion hashes to the average cost of a block.**

| Form | Genesis block (2009) | Around Sept 2026 (example) |
|---|---|---|
| bits | `0x1d00ffff` | about `0x17021ec1` (derived from difficulty 132.76 T) |
| leading hex zeros in target | 8 | 19 |
| difficulty $D$ | 1 | about $1.33 \times 10^{14}$ |
| expected hashes per block | about $4.3 \times 10^{9}$ | about $5.7 \times 10^{23}$ |

Keep one chain in mind: **smaller target ⟺ smaller number encoded by bits ⟺ larger difficulty ⟺ harder to mine**.

> [!DEEP] Why does the genesis hash have 43 leading zero bits?
> Difficulty 1 only asks for about 32 zero bits, yet the genesis hash `000000000019d668…` has 43. The threshold says “at least this small”, and now and then a hash lands far below it. Genesis simply beat the threshold by a wide margin; the rule never required 43 zeros.

### ③ The retarget formula, the 4× clamp, and an off-by-one

Whenever a new block's height is divisible by 2016 ($h \bmod 2016 = 0$), nodes compute a new target:

$$
T_{\text{new}} = T_{\text{old}} \times \frac{t_{\text{actual}}}{2016 \times 600\ \text{s}}
$$

- $T_{\text{old}}$: the target used during the window that just ended;
- $t_{\text{actual}}$: the timestamp of the window's last block minus that of its first block, in seconds;
- $2016 \times 600\ \text{s} = 1{,}209{,}600\ \text{s}$, i.e. 14 days.

In terms of difficulty the direction flips:

$$
D_{\text{new}} = D_{\text{old}} \times \frac{14\ \text{days}}{t_{\text{actual}}}
$$

Two safety valves apply:

1. **The 4× clamp.** $t_{\text{actual}}$ is first limited to $[3.5\ \text{days},\ 56\ \text{days}]$, so one adjustment can move difficulty at most ×4 or ×¼. This blocks wild jumps from extreme swings or manipulated timestamps.
2. **The floor.** The new target may never be easier than $T_{\max}$, so difficulty never drops below 1.

> [!EXAMPLE] One retarget with the real pace of Sept 2026
> As of 2026-09-26, blocks in the current window averaged about 621 seconds instead of 600. At that pace the whole window takes $2016 \times 621\ \text{s} \approx 14.5$ days, so
> $$D_{\text{new}} \approx D_{\text{old}} \times \frac{600}{621} \approx D_{\text{old}} \times 0.966$$
> The next retarget was expected to **lower difficulty by about 3.3%**, matching mempool.space's estimate at the time.

**The off-by-one.** A window holds 2016 blocks, but the time between its first and last timestamps spans only **2015** intervals — while the formula compares it against 2016 intervals. So the protocol really aims for “2015 intervals in 14 days”, an average of

$$
\frac{2016 \times 600}{2015} \approx 600.3\ \text{seconds}
$$

per block. The error is 0.05% and hardly matters for block speed. Fixing it would take a hard fork, so it was never fixed. Once a consensus rule ships, its bugs are part of the rule too. Looking only at the first and last block of each window also leaves room for the **time-warp attack**: miners who control the last timestamp of every window could push difficulty lower and lower. [[mining-attacks]] covers that attack and how the proposed BIP54 consensus cleanup patches it. As of Sept 2026, BIP54 has not been activated.

> [!WARN] Timestamps are not precise
> A block's timestamp only has to satisfy two loose rules: it must be greater than the median of the previous 11 blocks' timestamps (median-time-past), and no more than 2 hours ahead of the node's own clock. So a single timestamp can be an hour or two off, and can even be earlier than its parent's. The retarget only uses the time between the ends of a whole window, which dilutes this noise over two weeks.

### ④ The loop through history: from one CPU to about 1 ZH/s

The mechanism is a textbook control loop, with two features worth noticing:

- **It lags.** A change in hashrate is only corrected at the end of the current window — up to about two weeks later. While hashrate keeps growing, blocks run a little faster than 10 minutes. If hashrate grows by a fraction $g$ per window, the average interval is roughly $600/(1+g)$ seconds; with $g = 5\%$ that is about 571 seconds.
- **It controls rhythm, not quantity.** Difficulty decides *how often* a block appears; the halving rule decides *how many* new coins each block may create ([[supply]]). The two are independent, and together they let anyone compute Bitcoin's issuance curve a century in advance.

A few big tests:

| Event | What happened | How the loop reacted |
|---|---|---|
| 2009–2010 | A handful of CPUs; difficulty sat at 1 for a long time | The target was already the loosest allowed, $T_{\max}$; it could not go lower |
| GPUs → ASICs (2010–2013) | Hashrate jumped by orders of magnitude | Difficulty rose window after window; blocks quickly returned to ~10 minutes |
| China's mining ban, 2021 | About half the hashrate vanished within weeks; blocks slowed noticeably | A roughly −28% adjustment in July 2021, the largest drop on record |
| October 2025 | Hashrate around 1.1 ZH/s | Difficulty hit an all-time high of about 155.97 T (block 921,312) |

> [!FACT] As of Sept 2026
> Difficulty is about 132.76 T (set at block 967,680). Network hashrate is about 0.8–0.95 ZH/s (sources disagree). The next retarget falls around block 969,696, with an expected change of −3.3%. For live numbers, see mempool.space's difficulty-adjustment panel.

Some blockchains recompute difficulty on every block (for example, the ASERT algorithm used by some Bitcoin forks). That reacts faster, but it is also easier to game with timestamps or with miners hopping between chains. Bitcoin adjusts once every two weeks: slow, but simple and sturdy, and it has worked for well over a decade.

## @analogy
The difficulty adjustment is a **thermostat** whose set point is “one block every 10 minutes”.

When more people crowd into the room (hashrate rises), the temperature climbs (blocks speed up). This thermostat doesn't react every second. Every two weeks it reads the average temperature, then turns the air conditioning up a notch (raises the difficulty). If half the people leave (hashrate drops), at the next check it turns the cooling down (lowers the difficulty). The crowd keeps changing, yet the average temperature stays near the set point.

The analogy breaks in one place. A real thermostat can adjust at any moment; Bitcoin's only moves every 2016 blocks. If most of the crowd walks out between two checks, the room stays cold for a while (blocks are slow) until the next check. That is exactly the chilly stretch everyone lived through during the hashrate crash of 2021.

## @misconceptions
- **“Developers or miners vote on the difficulty.”** — No. Every node computes the new target from on-chain timestamps with the same formula. A block whose bits don't match the formula's result is rejected by every node.
- **“If hashrate doubles, blocks get faster forever.”** — Only until the current window ends (at most about two weeks). The next retarget doubles the difficulty too, and ~10 minutes returns.
- **“The number of leading zeros is the difficulty.”** — Leading zeros are only a rough look. The rule compares the hash, as an integer, against the target; difficulty is a ratio and can be any real number, such as 132.76 T.
- **“Higher difficulty means fewer (or more) coins per block.”** — Difficulty has no effect on the block reward. The reward depends only on height: it halves every 210,000 blocks and is 3.125 BTC today.
- **“If half the hashrate disappears, Bitcoin stops.”** — It slows down; it doesn't stop. Blocks take about 20 minutes until the window ends, then the next retarget cuts the difficulty sharply. The 2021 crash played out exactly this way.

## @takeaways
- The real mining test is **header hash (as an integer) ≤ target $T$**; leading zeros are just what a small number looks like.
- Difficulty is $D = T_{\max}/T$. A block takes about $D \times 2^{32}$ hashes on average, so difficulty lets you estimate total hashrate.
- Every 2016 blocks, $D_{\text{new}} = D_{\text{old}} \times 14\ \text{days} / t_{\text{actual}}$, limited to ×4 or ×¼ per step.
- It is a negative feedback loop: however hashrate moves, average block time is pulled back to about 10 minutes, with a lag of up to about two weeks.
- Difficulty sets *how often* blocks come; the halving sets *how much* each block issues. The two independent rules together lock in a predictable issuance curve.

## @quiz
1. A block header's hash starts with 18 hex zeros; the current target starts with 19. What is true about this block?
   - [ ] It is valid, because 18 zeros is plenty
   - [x] Its hash, as a number, is larger than the target, so the work check fails
   - [ ] It depends on whether the nonce is large enough
   - [ ] It is valid as long as most miners accept it
   > One fewer leading zero makes the number roughly 16 times larger, so it exceeds the target $T$. The rule is $h \le T$; neither the nonce's size nor miners' opinions come into it.
2. A 2016-block window actually took 12 days. The new difficulty is about how many times the old one?
   - [ ] 0.86×
   - [ ] 1.00×
   - [x] 1.17×
   - [ ] 4×
   > $D_{\text{new}} = D_{\text{old}} \times 14/12 \approx 1.17\, D_{\text{old}}$. Blocks came too fast, so difficulty rises about 17% — nowhere near the ×4 cap.
3. At difficulty $D$, how many hashes does a block take on average?
   - [ ] $D$
   - [ ] $2^{256}/D$
   - [x] About $D \times 2^{32}$
   - [ ] $600 \times D$
   > Difficulty 1 corresponds to $T_{\max} \approx 2^{224}$, which takes about $2^{256}/2^{224} = 2^{32}$ tries. At difficulty $D$ the target is $D$ times smaller, so the expected count is $D \times 2^{32}$.
4. Why is Bitcoin's average block time slightly longer than 600 seconds (about 600.3 s)?
   - [ ] Because network propagation takes time
   - [x] Because the retarget measures only 2015 intervals across 2016 blocks but treats them as 2016
   - [ ] Because timestamps always run late
   - [ ] Because the 4× clamp is always active
   > This is the famous off-by-one: the protocol effectively targets “2015 intervals = 14 days”, about $2016 \times 600 / 2015 \approx 600.3$ seconds per block. Fixing it would require a hard fork, so it stayed.
5. One day, 75% of the hashrate suddenly disappears for good. What is most likely to happen next?
   - [ ] The chain halts until developers lower the difficulty by hand
   - [ ] Block speed is unaffected
   - [x] The rest of the window runs at about 40 minutes per block; at its end, difficulty drops by up to ¼ and ~10 minutes returns
   - [ ] The block reward doubles automatically to lure miners back
   > With a quarter of the hashrate left, the average interval becomes about 40 minutes. When the window closes, it took about 4 times the ideal, which hits the ¼ limit exactly; difficulty falls to a quarter and blocks recover. The block reward has nothing to do with difficulty.

## @further
- [Bitcoin whitepaper §4, Proof-of-Work](https://bitcoin.org/bitcoin.pdf) — Satoshi's original two paragraphs on a “moving average” target.
- [learnmeabitcoin: Target and Difficulty](https://learnmeabitcoin.com/technical/mining/target/) — bits encoding and difficulty with interactive diagrams.
- [Bitcoin Core source: pow.cpp](https://github.com/bitcoin/bitcoin/blob/master/src/pow.cpp) — `CalculateNextWorkRequired` and `CheckProofOfWork` are under 100 lines and worth reading line by line.
- [mempool.space difficulty-adjustment panel](https://mempool.space/mining) — live window progress, average block time and the expected change.
- [Bitcoin Optech: consensus cleanup soft fork](https://bitcoinops.org/en/topics/consensus-cleanup-soft-fork/) — the proposed fix for the time-warp attack (BIP54).

## @next
Blocks come every 10 minutes *on average*, yet one may arrive after a minute and the next after more than an hour. What law governs that randomness? The next lesson, [[block-timing]], works it out with the Poisson process — and explains why waiting for a block always seems to take longer than 10 minutes.
