---
id: block-timing
prereqs: mining, difficulty
demo: block-timing
---

# The Randomness of Blocks: Why “10 Minutes” Is Only an Average

## @hook
Difficulty keeps the *average* at ten minutes, but individual blocks are wildly irregular: two can land a few seconds apart, and then nothing happens for an hour. **Block discovery is a Poisson process, the same law that governs radioactive decay and raindrops.** Its math explains long waits, the “waiting-time paradox”, how long six confirmations really take, and why blocks sometimes collide.

## @bridge
In [[difficulty]] we saw how the protocol aims block production at one every ten minutes, and in [[block-header]] we saw that each attempt is an independent lottery draw on 80 bytes. This lesson asks the next question: **given that target, what does the actual stream of blocks look like, and how long should you expect to wait?** It forges Key ② — Order, from the user's side: confirmations are the unit of settlement, so knowing their timing tells you what “six confirmations” really buys (see [[send-receive]]). It also sets up the probability used by [[fifty-one]] and [[mining-pools]].

## @intuition
### A day of blocks is lumpy

Here are three hours of simulated blocks at exactly the right difficulty: one block every ten minutes on average, nothing else going on.

<figure>
<svg viewBox="0 0 700 180" role="img" aria-label="Three hours of simulated block arrivals">
<line x1="30" y1="100" x2="670" y2="100" class="fx-axis"/>
<text x="30" y="122" text-anchor="middle" class="fx-t-sm">0 h</text><text x="243" y="122" text-anchor="middle" class="fx-t-sm">1 h</text><text x="457" y="122" text-anchor="middle" class="fx-t-sm">2 h</text><text x="670" y="122" text-anchor="middle" class="fx-t-sm">3 h</text>
<line x1="243" y1="96" x2="243" y2="104" class="fx-axis"/><line x1="457" y1="96" x2="457" y2="104" class="fx-axis"/>
<rect x="31" y="70" width="3" height="30" class="fx-fill-orange"/><rect x="45" y="70" width="3" height="30" class="fx-fill-orange"/><rect x="66" y="70" width="3" height="30" class="fx-fill-orange"/><rect x="116" y="70" width="3" height="30" class="fx-fill-orange"/><rect x="270" y="70" width="3" height="30" class="fx-fill-orange"/><rect x="283" y="70" width="3" height="30" class="fx-fill-orange"/><rect x="321" y="70" width="3" height="30" class="fx-fill-orange"/><rect x="348" y="70" width="3" height="30" class="fx-fill-orange"/><rect x="375" y="70" width="3" height="30" class="fx-fill-orange"/><rect x="436" y="70" width="3" height="30" class="fx-fill-orange"/><rect x="441" y="70" width="3" height="30" class="fx-fill-orange"/><rect x="464" y="70" width="3" height="30" class="fx-fill-orange"/><rect x="495" y="70" width="3" height="30" class="fx-fill-orange"/><rect x="513" y="70" width="3" height="30" class="fx-fill-orange"/><rect x="544" y="70" width="3" height="30" class="fx-fill-orange"/><rect x="548" y="70" width="3" height="30" class="fx-fill-orange"/><rect x="552" y="70" width="3" height="30" class="fx-fill-orange"/><rect x="575" y="70" width="3" height="30" class="fx-fill-orange"/><rect x="620" y="70" width="3" height="30" class="fx-fill-orange"/>
<path d="M120,62 L120,54 L269,54 L269,62" class="fx-line-bad"/>
<text x="195" y="46" text-anchor="middle" class="fx-t-bad">43 minutes with no block</text>
<path d="M543,62 L543,54 L556,54 L556,62" class="fx-line-blue"/>
<text x="550" y="46" text-anchor="middle" class="fx-t-blue">3 blocks in 2 minutes</text>
<text x="350" y="20" text-anchor="middle" class="fx-t">19 blocks in 3 hours (18 expected) · difficulty perfectly calibrated</text>
<text x="350" y="150" text-anchor="middle" class="fx-t-sm">gaps in this run: 0.6, 4, 6, 14, 43, 4, 11, 8, 8, 17, 1.2, 7, 9, 5, 9, 0.9, 1, 7, 12.5 minutes</text>
</svg>
<figcaption>Figure 1 · A typical three hours. The average gap is close to 10 minutes, yet almost no individual gap is. Clusters and droughts are not signs of trouble; they are what honest randomness looks like.</figcaption>
</figure>

Why so lumpy? Remember what a miner does: it tries header after header, and each try is a lottery ticket with a tiny, fixed chance of winning. Three facts about that lottery shape everything:

1. **Tickets are independent.** A losing ticket tells you nothing about the next one. There is no “progress” toward a block.
2. **The rate is steady.** The whole network draws about the same number of tickets every second, so the chance that a block appears in the next second is always about the same: roughly 1 in 600.
3. **Tickets are astronomically many and each is astronomically unlikely.** About $10^{21}$ tries per second, each with a winning chance around $10^{-24}$.

A process with a constant chance per instant and no memory has a name: a **Poisson process**. Radioactive atoms decay this way; calls arrive at a big call center this way; blocks arrive this way.

### What “one every ten minutes” really promises

With a constant chance of 1 in 600 per second, the chance of *no* block in the next $t$ minutes shrinks smoothly, like this:

| Wait at most… | 1 min | 5 min | 10 min | 20 min | 30 min | 60 min |
|---|---|---|---|---|---|---|
| Chance a block has come | 9.5% | 39% | 63% | 86% | 95% | 99.75% |
| Chance you are still waiting | 90% | 61% | 37% | 14% | 5% | 0.25% |

Read the middle column carefully: **only 63% of the time does a block arrive within ten minutes.** One gap in twenty lasts more than half an hour. A gap of more than an hour happens about once in every 400 blocks, which means roughly **once every three days**. None of this indicates a problem.

The *typical* gap is also shorter than you might think. Half of all gaps are under 6.9 minutes (the median). The average is still 10 minutes, because a few long droughts pull it up.

> [!THINK] You are watching mempool.space. The last block was found 25 minutes ago. On average, how much longer until the next one?
> Predict before you reveal. Many people say “it's overdue, so any second now”.
> ---
> Still **10 minutes**. Mining has no memory: the 25 minutes of failed tries don't bring a block any closer, just as ten losing lottery tickets don't make the eleventh more likely to win. Every moment, the expected wait from *now* is 10 minutes. (If the network's hashrate had suddenly dropped, the wait would be longer. The lesson here is that the silence by itself tells you nothing.)

::demo[block-timing-paradox]

That demo shows the strangest consequence, the **waiting-time paradox**: if you show up at a random moment, the gap you land in averages **20 minutes**, not 10. The mechanics section explains why.

## @mechanics
### ① From trillions of lottery tickets to the exponential law

Let the network make $R$ attempts per second, each winning with probability $p$ (from [[difficulty]]: $p \approx 1/(D \times 2^{32})$). The chance that none of the $Rt$ attempts in $t$ seconds wins is $(1-p)^{Rt}$. Because $p$ is tiny, this is extremely close to an exponential:

$$
\begin{aligned}
P(\text{no block within } t) &= (1-p)^{Rt} \approx e^{-pRt} = e^{-t/\mu} \\
P(\text{block within } t) &= 1 - e^{-t/\mu}
\end{aligned}
$$

- $t$: how long you wait, from any moment you choose;
- $\mu = 1/(pR)$: the mean time between blocks, which difficulty steers toward 600 s = 10 minutes;
- $e \approx 2.718$: the base of natural logarithms; $e^{-x}$ is “what survives after $x$ average lifetimes”.

> [!EXAMPLE] Plugging in Sept 2026
> Difficulty $D \approx 1.33 \times 10^{14}$ gives $p \approx 1/(5.7 \times 10^{23})$. At about $9.5 \times 10^{20}$ H/s, $pR \approx 9.5 \times 10^{20} / 5.7 \times 10^{23} \approx 1/600$ per second, so $\mu \approx 600$ s. The chance of a block within 10 minutes is $1 - e^{-600/600} = 1 - e^{-1} \approx 63.2\%$; within 30 minutes, $1 - e^{-3} \approx 95.0\%$. The chance of waiting more than an hour is $e^{-6} \approx 0.25\%$; with 144 blocks a day, that is $144 \times 0.0025 \approx 0.36$ such gaps per day, or one every 2.8 days.

The gap $T$ between blocks therefore follows an **exponential distribution** with density

$$
f(t) = \frac{1}{\mu}\, e^{-t/\mu}, \qquad \mathbb{E}[T] = \mu, \quad \operatorname{SD}(T) = \mu, \quad \operatorname{median}(T) = \mu \ln 2
$$

- $f(t)$: how likely gaps near $t$ are (the curve in Figure 2);
- $\mathbb{E}[T]$ and $\operatorname{SD}(T)$: the mean and the standard deviation, both equal to $\mu$, so gaps are as spread out as they are long;
- $\mu \ln 2$: the midpoint, $10 \times 0.693 = 6.93$ minutes.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Exponential density of block gaps with shaded probabilities">
<line x1="60" y1="200" x2="650" y2="200" class="fx-axis"/><line x1="60" y1="30" x2="60" y2="200" class="fx-axis"/>
<polygon points="60,200 60.0,40.0 74.5,55.2 89.0,69.0 103.5,81.5 118.0,92.7 132.5,103.0 147.0,112.2 161.5,120.5 176.0,128.1 190.5,134.9 205.0,141.1 205,200" class="fx-hl"/>
<polygon points="495,200 495.0,192.0 509.5,192.8 524.0,193.5 538.5,194.1 553.0,194.7 567.5,195.2 582.0,195.6 596.5,196.0 611.0,196.4 625.5,196.8 640.0,197.1 640,200" class="fx-bad"/>
<polyline points="60.0,40.0 74.5,55.2 89.0,69.0 103.5,81.5 118.0,92.7 132.5,103.0 147.0,112.2 161.5,120.5 176.0,128.1 190.5,134.9 205.0,141.1 219.5,146.7 234.0,151.8 248.5,156.4 263.0,160.5 277.5,164.3 292.0,167.7 306.5,170.8 321.0,173.6 335.5,176.1 350.0,178.3 364.5,180.4 379.0,182.3 393.5,184.0 408.0,185.5 422.5,186.9 437.0,188.1 451.5,189.2 466.0,190.3 480.5,191.2 495.0,192.0 509.5,192.8 524.0,193.5 538.5,194.1 553.0,194.7 567.5,195.2 582.0,195.6 596.5,196.0 611.0,196.4 625.5,196.8 640.0,197.1" class="fx-line-blue"/>
<line x1="160.5" y1="120" x2="160.5" y2="200" class="fx-line fx-dash"/>
<text x="60" y="218" text-anchor="middle" class="fx-t-sm">0</text><text x="205" y="218" text-anchor="middle" class="fx-t-sm">10</text><text x="350" y="218" text-anchor="middle" class="fx-t-sm">20</text><text x="495" y="218" text-anchor="middle" class="fx-t-sm">30</text><text x="640" y="218" text-anchor="middle" class="fx-t-sm">40</text>
<text x="350" y="240" text-anchor="middle" class="fx-t-sm">gap between consecutive blocks (minutes)</text>
<text x="215" y="80" class="fx-t-hl">63% of gaps are ≤ 10 min</text>
<text x="165" y="112" class="fx-t-sm">median 6.9 min</text>
<text x="560" y="178" text-anchor="middle" class="fx-t-bad">5% are &gt; 30 min</text>
<text x="400" y="130" class="fx-t-blue">f(t) = e^(−t/10) / 10</text>
</svg>
<figcaption>Figure 2 · The exponential density. The tallest point is at zero: very short gaps are the single most likely outcome. The long, thin tail stretching toward 40 minutes and beyond is where hour-long droughts live.</figcaption>
</figure>

> [!DEEP] Why the exponential law is exact enough
> Strictly, the number of tries until success is geometric, and time comes in discrete hashes. But with about $10^{21}$ tries per second, the discreteness is invisible: the difference between $(1-p)^{Rt}$ and $e^{-pRt}$ is on the order of $p^2 R t$, around $10^{-26}$. Just as important is that mining is **progress-free**: no miner is ever “closer” to a block. That is why a miner with 10% of the hashrate finds about 10% of the blocks, rather than the fastest miner winning every race. Designs where work accumulates (a sequential puzzle, say) would hand every block to the single fastest machine.

### ② Counting blocks: the Poisson distribution

Turn the question around: in a window of length $t$, how many blocks arrive? The count $N_t$ follows a **Poisson distribution**:

$$
P(N_t = k) = \frac{\lambda^k e^{-\lambda}}{k!}, \qquad \lambda = \frac{t}{\mu}
$$

- $k$: the number of blocks you ask about (0, 1, 2, …);
- $\lambda$: the expected number of blocks in the window, e.g. $\lambda = 6$ for one hour;
- $k!$: $1 \times 2 \times \dots \times k$, which counts the orderings that don't matter.

**One hour, one day.** For one hour, $\lambda = 60/10 = 6$. Then $P(0) = e^{-6} \approx 0.25\%$, $P(6) = 6^6 e^{-6}/720 \approx 16.1\%$, and $P(5)$ is also 16.1%. So even the single most likely count happens only about one hour in six. At least ten blocks in an hour happens about 8% of the time; two or fewer about 6%. For one day, $\lambda = 144$ and the standard deviation is $\sqrt{144} = 12$; about 96% of days produce between 120 and 168 blocks.

A Poisson count has **variance equal to its mean**, so its relative spread is $1/\sqrt{\lambda}$: ±41% over an hour, ±8% over a day, ±2.2% over a 2016-block retarget window. That last number is why the retarget, which averages over two weeks, can steer the rate precisely even though single blocks are so erratic.

::demo[block-timing]

### ③ No memory, and the waiting-time paradox

The exponential law has a property no other continuous waiting time has, **memorylessness**:

$$
P(T > s + t \mid T > s) = \frac{e^{-(s+t)/\mu}}{e^{-s/\mu}} = e^{-t/\mu} = P(T > t)
$$

- $s$: how long you have already waited without a block;
- $t$: how much longer you are asking about;
- $\mid$: “given that”.

However long it has been, the future looks exactly like it did at the start. After 25 silent minutes, the chance of a block in the next 10 is still 63%, and the expected remaining wait is still 10 minutes.

Now the paradox. Arrive at a random moment. Your wait forward to the next block averages $\mu$ = 10 minutes. By the same argument run backwards, the time since the previous block also averages 10 minutes. So the gap you landed in averages 20 minutes, twice the average gap. How can that be?

Because you are **more likely to land in a long gap than a short one**. A 40-minute gap covers four times as much of the timeline as a 10-minute gap, so a random moment hits it four times as often. Weighting each gap by its length gives

$$
\mathbb{E}[\text{gap containing a random moment}] = \frac{\mathbb{E}[T^2]}{\mathbb{E}[T]} = \frac{2\mu^2}{\mu} = 2\mu
$$

- $\mathbb{E}[T^2]$: the average squared gap, which for the exponential law is $2\mu^2$;
- dividing by $\mathbb{E}[T]$: the length-weighting that a random arrival imposes.

With $\mu = 10$ minutes, the gap you land in averages **20 minutes**. The same bias explains why buses always seem to come late and why your checkout line always seems slowest.

> [!ALICE] Alice's first confirmation
> Alice broadcasts the payment to Bob at a random moment, paying 5 sat/vB, enough to make the next block. Alice's expected wait for the first confirmation is **10 minutes**, not 5, even though “on average we're halfway through a gap”. There is a 37% chance the wait exceeds 10 minutes and a 5% chance it exceeds 30. If the fee rate were too low for the next block, Alice would wait for several blocks instead; that is a mempool question ([[mempool]], [[fees]]), not a timing one.

### ④ Waiting for z confirmations: the Erlang distribution

Merchants often wait for several confirmations. The time $T_z$ until the $z$-th block is the sum of $z$ independent exponential gaps. It follows the **Erlang distribution**, and its CDF comes straight from the Poisson count: “$z$ blocks within $t$” is the same event as “at least $z$ arrivals in $t$”.

$$
P(T_z \le t) = 1 - \sum_{k=0}^{z-1} \frac{\lambda^k e^{-\lambda}}{k!}, \qquad \lambda = \frac{t}{\mu}, \qquad \mathbb{E}[T_z] = z\mu, \quad \operatorname{SD}(T_z) = \sqrt{z}\,\mu
$$

- $z$: the number of confirmations you wait for;
- the sum: the chance of fewer than $z$ blocks in time $t$;
- $\sqrt{z}\,\mu$: the spread grows only like the square root of $z$, so the relative spread $1/\sqrt z$ shrinks.

> [!EXAMPLE] How long do six confirmations take?
> The mean is $6 \times 10 = 60$ minutes and the SD is $\sqrt 6 \times 10 \approx 24.5$ minutes. Within an hour: $\lambda = 6$, and $1 - \sum_{k=0}^{5} 6^k e^{-6}/k! \approx 55.4\%$, only a bit better than a coin flip. Within 90 minutes: 88.4%. Within two hours: 98.0%, so **about one time in fifty, six confirmations take longer than two hours**.

| Probability of having $z$ confirmations within… | 10 min | 30 min | 60 min | 2 h |
|---|---|---|---|---|
| $z = 1$ | 63.2% | 95.0% | 99.8% | ≈ 100% |
| $z = 3$ | 8.0% | 57.7% | 93.8% | 99.9% |
| $z = 6$ | 0.1% | 8.4% | 55.4% | 98.0% |

Why wait for $z$ at all? Each extra block buried on top of a payment makes reversing it exponentially harder for an attacker; [[fifty-one]] turns that into the whitepaper's §11 table. The Erlang law tells you what that safety costs in time.

### ⑤ Races and stale blocks

Blocks don't reach everyone instantly. Suppose Carol's pool finds block $n$ at time 0 and it takes $\tau$ seconds to reach the other miners. During those $\tau$ seconds they are still mining on block $n-1$, and if one of them finds a competing block, the network briefly has two tips. Whichever gets extended first wins; the other becomes a **stale block**, and its reward vanishes. (People often say “orphan block”; strictly, orphan used to mean a block whose parent was unknown.)

<figure>
<svg viewBox="0 0 680 220" role="img" aria-label="A block race: two competing blocks, one becomes stale">
<defs><marker id="block-timing-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="200" y="22" width="140" height="160" rx="6" class="fx-box2"/>
<text x="270" y="16" text-anchor="middle" class="fx-t-sm">τ: Carol's block still spreading</text>
<rect x="30" y="85" width="80" height="40" rx="6" class="fx-box"/><text x="70" y="110" text-anchor="middle" class="fx-t">block n−1</text>
<rect x="210" y="40" width="90" height="40" rx="6" class="fx-bad"/><text x="255" y="58" text-anchor="middle" class="fx-t-b">n (Carol)</text><text x="255" y="73" text-anchor="middle" class="fx-t-sm">becomes stale</text>
<rect x="255" y="130" width="80" height="40" rx="6" class="fx-blue"/><text x="295" y="148" text-anchor="middle" class="fx-t-b">n′</text><text x="295" y="163" text-anchor="middle" class="fx-t-sm">other pool</text>
<rect x="450" y="130" width="90" height="40" rx="6" class="fx-ok"/><text x="495" y="155" text-anchor="middle" class="fx-t-b">n+1</text>
<line x1="210" y1="60" x2="113" y2="98" class="fx-line" marker-end="url(#block-timing-en-ah1)"/>
<line x1="255" y1="150" x2="113" y2="112" class="fx-line" marker-end="url(#block-timing-en-ah1)"/>
<line x1="450" y1="150" x2="338" y2="150" class="fx-line" marker-end="url(#block-timing-en-ah1)"/>
<text x="560" y="70" text-anchor="middle" class="fx-t-bad">3.125 BTC + fees lost</text>
<text x="560" y="88" text-anchor="middle" class="fx-t-sm">its transactions go back</text>
<text x="560" y="104" text-anchor="middle" class="fx-t-sm">to the mempool</text>
<line x1="30" y1="200" x2="650" y2="200" class="fx-axis" marker-end="url(#block-timing-en-ah1)"/>
<text x="620" y="192" class="fx-t-sm">time</text>
</svg>
<figcaption>Figure 3 · A race. If a competing block appears within the propagation delay τ, the network briefly splits; the branch that is extended first wins, and the other block becomes stale.</figcaption>
</figure>

The chance that someone else finds a block during the delay is just the exponential law with $t = \tau$:

$$
P(\text{stale}) \approx 1 - e^{-\tau/\mu} \approx \frac{\tau}{\mu}
$$

- $\tau$: how long a new block takes to reach the rest of the hashrate, in seconds;
- $\mu$: the mean block interval, 600 s;
- the approximation $1 - e^{-x} \approx x$ holds when $x$ is small.

**Why ten minutes is a comfortable choice.** With $\tau = 2$ s: $2/600 \approx 0.33\%$ of blocks go stale. With $\tau = 10$ s: $1.65\%$. Keep $\tau = 2$ s but shrink the block interval to one minute and the stale rate jumps tenfold to $3.3\%$; at 15-second blocks it is $12.5\%$. A long interval relative to network delay keeps races rare, which keeps the chain stable and keeps the reward fair.

::demo[block-timing-stale]

Stale blocks matter for fairness, too. A miner never races against itself, so a pool with share $s$ only loses races to the other $1 - s$ of hashrate: roughly $P \approx 1 - e^{-(1-s)\tau/\mu}$. **The bigger the pool, the fewer blocks it loses**, a quiet pressure toward centralization. That is why fast block relay matters so much: compact blocks (BIP152) let peers rebuild a block from transactions they already hold, so a block usually spreads in a few seconds or less, and stale blocks are rare today. It is also why block-size increases were argued partly on propagation grounds ([[block-size-war]]), and why deliberately withholding a found block can be a strategy ([[mining-attacks]]). [[p2p]] covers how blocks actually travel.

### ⑥ Where the simple model bends

The Poisson model is an excellent first approximation, and historical block-interval data fit the exponential shape closely. Four effects bend it:

- **Hashrate drifts between retargets.** The rate is really $R(t)/(D \times 2^{32})$, which changes as machines switch on and off. If hashrate falls after a retarget, blocks slow down until the next one.
- **Timestamps are not arrival times.** Miners write their own timestamps, which can be off by an hour or even run backwards ([[block-header]]). Measure gaps by when blocks reach your node, not by their labels.
- **The protocol's aim is 600.3 s, not 600 s,** because of the retarget's off-by-one ([[difficulty]]).
- **Your own block is much rarer than the network's.** A solo miner with share $s$ sees its own blocks as a Poisson process with mean $\mu/s$. That is the whole reason pools exist ([[mining-pools]]).

> [!FACT] As of Sept 2026
> Blocks in the retarget window running at the time averaged about 621 seconds rather than 600, because hashrate had dipped since the last retarget; the next retarget (around block 969,696) was expected to lower difficulty by about 3.3%. At 621 s, one hour holds $\lambda = 3600/621 \approx 5.8$ blocks instead of 6: a small shift that the Poisson math handles with the same formulas.

**One long gap is not news.** An hour without a block happens about every three days by pure chance. Before concluding that “miners went offline” or “the network is under attack”, compare with the numbers above. A real hashrate drop shows up as a *sustained* change in the rate over many blocks, not as one drought.

## @analogy
Watching blocks is like **watching for shooting stars on a good night**.

Say the sky produces one meteor every ten minutes on average. They don't arrive on a schedule: sometimes two streak past within seconds, sometimes you stare at an empty sky for forty minutes. The sky has no memory. If you have seen nothing for half an hour, the next meteor is still, on average, ten minutes away; nothing is “building up”. Walk outside at a random moment and you will wait ten minutes on average for the next one, and the last one you missed was, on average, ten minutes before you arrived. You stepped into a twenty-minute gap, because long gaps take up more of the night.

Wait for six meteors and you will usually be out for about an hour, but one night in fifty it will take more than two. Count them over a whole night and the total becomes predictable, even though no single wait is.

Where the analogy breaks: the meteor rate is set by nature, while Bitcoin's is set by a feedback loop, and between retargets it drifts with hashrate. Meteors also never collide over who gets counted. Blocks can: two found within a few seconds of each other race, and one loses. That race, and its cost, has no counterpart in the night sky.

## @misconceptions
- **“A block comes every 10 minutes.”** — Blocks come *on average* every 10 minutes. Only 63% of gaps are 10 minutes or less; 5% exceed half an hour, and an hour-long gap occurs about every three days.
- **“After 30 minutes without a block, one must be imminent.”** — Mining has no memory. The expected remaining wait is always 10 minutes, however long it has already been.
- **“If I broadcast at a random time, I'll wait about 5 minutes, half a gap.”** — You'll wait 10 minutes on average. You are more likely to arrive during a long gap, so the gap you land in averages 20 minutes.
- **“Six confirmations take an hour.”** — They take an hour *on average*. About 45% of the time it takes longer than an hour, and about 2% of the time more than two hours.
- **“Stale blocks mean someone is attacking the network.”** — Occasional stale blocks are a natural result of propagation delay. At a delay of about 2 seconds, the formula predicts roughly one in 300 blocks.

## @takeaways
- Block discovery is a **Poisson process**: a constant, memoryless chance per instant, because each hash is an independent lottery ticket.
- Gaps are exponential: $P(\text{block within } t) = 1 - e^{-t/10\ \text{min}}$; the mean is 10 minutes but the median is 6.9 minutes, and 5% of gaps exceed 30 minutes.
- Memorylessness means the expected wait from any moment is 10 minutes; a random arrival lands in a gap that averages 20 minutes (the waiting-time paradox).
- The time to $z$ confirmations is Erlang: six take 60 minutes on average but more than two hours about 2% of the time.
- Propagation delay $\tau$ makes about $\tau/600$ of blocks stale; a long block interval keeps races rare, and fast relay keeps mining fair.

## @quiz
1. The last block was found 40 minutes ago, and hashrate hasn't changed. What is the expected time until the next block?
   - [ ] About 1 minute, since it is long overdue
   - [x] About 10 minutes
   - [ ] About 20 minutes
   - [ ] It can't be estimated without knowing the nonce the miners are on
   > The exponential law is memoryless: failed attempts bring no progress, so the expected remaining wait is always $\mu = 10$ minutes. There is no hidden progress bar, and the nonce is irrelevant.
2. You check the network at a random moment. On average, how long is the gap between the previous block and the next one?
   - [ ] 5 minutes
   - [ ] 10 minutes
   - [x] 20 minutes
   - [ ] 6.9 minutes
   > A random moment is more likely to fall into a long gap, since long gaps cover more of the timeline. Length-weighting gives $\mathbb{E}[T^2]/\mathbb{E}[T] = 2\mu = 20$ minutes: 10 back to the last block plus 10 forward to the next.
3. Roughly how often should you expect a gap of more than an hour between blocks, with no change in hashrate?
   - [ ] Never; the difficulty adjustment prevents it
   - [ ] About once a year
   - [x] About once every three days
   - [ ] About once an hour
   > $P(T > 60\ \text{min}) = e^{-6} \approx 0.25\%$. With 144 blocks a day that is about 0.36 such gaps per day, or one every 2.8 days. The difficulty adjustment controls the average rate, not individual gaps.
4. Bob waits for six confirmations. Which statement is closest to the truth?
   - [ ] It takes exactly 60 minutes
   - [x] It takes 60 minutes on average, but only about 55% of the time is it done within an hour
   - [ ] It is done within 60 minutes about 95% of the time
   - [ ] It takes 6 × 20 = 120 minutes on average because of the waiting-time paradox
   > The Erlang law gives $P(T_6 \le 60) = 1 - \sum_{k=0}^{5} 6^k e^{-6}/k! \approx 55.4\%$. Only the wait for the *first* block is affected by the paradox's length bias, and its expected length from the moment of broadcast is still 10 minutes, so the mean total is 60 minutes.
5. A fork of Bitcoin keeps the same network but cuts the block interval from 10 minutes to 1 minute. Blocks take about 2 seconds to propagate. What happens to the stale rate?
   - [ ] Nothing, because propagation delay is unchanged
   - [x] It rises about tenfold, from roughly 0.3% to 3.3%
   - [ ] It falls, because blocks are smaller
   - [ ] It becomes 50%, because blocks now collide constantly
   > $P(\text{stale}) \approx 1 - e^{-\tau/\mu}$: with $\tau = 2$ s it is $0.33\%$ at $\mu = 600$ s and $3.3\%$ at $\mu = 60$ s. More races mean more wasted work and a bigger advantage for large pools.

## @further
- [Bitcoin whitepaper §11, Calculations](https://bitcoin.org/bitcoin.pdf) — Satoshi models the attacker's progress with the same Poisson distribution.
- [Bitcoin Wiki: Confirmation](https://en.bitcoin.it/wiki/Confirmation) — what a confirmation is and why merchants choose different numbers.
- [BIP152: Compact block relay](https://github.com/bitcoin/bips/blob/master/bip-0152.mediawiki) — how blocks propagate in a fraction of their size, which keeps stale blocks rare.
- [Wikipedia: Exponential distribution](https://en.wikipedia.org/wiki/Exponential_distribution) — the memoryless property and its proofs, for readers who want the full math.
- [Wikipedia: Erlang distribution](https://en.wikipedia.org/wiki/Erlang_distribution) — the waiting time for the k-th event, i.e. for k confirmations.
- [mempool.space](https://mempool.space) — watch real block gaps and see how often they break the “10-minute” rule.

## @next
Every block in these simulations paid its miner. But where exactly does that payment come from, if no one sends it? The next lesson, [[coinbase]], opens the special first transaction in every block, the one with no real input, where new bitcoin are born.
