---
id: data-on-chain
prereqs: segwit, taproot, policy-vs-consensus
demo: data-on-chain
---

# The Data Debate: Inscriptions, Runes and OP_RETURN

## @hook
Since 2023, blocks have carried images, tokens and text alongside payments. Nobody changed a rule: the data rides on SegWit's witness discount and the script space Taproot opened up. What is block space for — and can one node's filter stop a transaction the consensus rules allow? This lesson prices the data byte by byte, then sets out the strongest arguments on both sides.

## @bridge
[[privacy-tools]] was about what others can read from the chain; this lesson is about what people may write into it. [[segwit]] gave witness bytes a 75% discount, [[taproot]] lifted the script size limit, and [[policy-vs-consensus]] separated “what a node will relay” from “what a block may contain”. Here the three collide: ordinal theory and inscriptions, Runes tokens, and the 2025–2026 fight over OP_RETURN between Core, Knots and BIP-110. This lesson forges Key ③ — Rules: who decides what is valid, and how far a node's local policy reaches. It also touches Key ④ — Incentives: block space is scarce, the highest bids get in, and miners take every paying transaction.

## @intuition
### A new use nobody approved

In January 2023, developer Casey Rodarmor released the `ord` software, and people began writing images and text directly into the witness data of Taproot transactions — **inscriptions**. The same year, someone used small JSON inscriptions to keep track of “tokens”: BRC-20. On April 20, 2024, at block 840,000 — the fourth halving — another token protocol, **Runes**, launched.

Fees broke records that day: block 840,000 alone paid 37.7 BTC in fees, and fees were about 75% of miner revenue for the day. That was a spike, not the norm: as of Sept 2026, fees are only about 0.7% of miner revenue.

None of this **needed anyone's approval**. Every one of these transactions follows the consensus rules and pays a fee, so miners include them. That is where the argument starts: one side sees abuse of a system designed for money; the other sees exactly what “permissionless” means.

### Numbering every sat: ordinal theory

For an inscription to “sit on” a particular sat, every sat needs a number. **Ordinal theory** numbers all sats in the order they were mined. The genesis block's subsidy created sats 0 through 4,999,999,999; block 1 continues from 5,000,000,000; and so on. Fees create no new sats, so only subsidies count toward the numbering.

How do sats move through a transaction? **First in, first out**: line up the sats of all inputs in order, then slice them off to the outputs in order; whatever is left is the fee, and those sats flow into the miner's coinbase transaction, after the new subsidy.

<figure>
<svg viewBox="0 0 680 200" role="img" aria-label="First-in-first-out sats in Alice's transaction">
<text x="20" y="30" class="fx-t-b">inputs</text>
<rect x="40" y="40" width="384" height="34" rx="4" class="fx-hl"/><text x="232" y="62" text-anchor="middle" class="fx-t">input 0: 80,000 sats (0th–79,999th)</text>
<rect x="424" y="40" width="216" height="34" rx="4" class="fx-purple"/><text x="532" y="62" text-anchor="middle" class="fx-t">input 1: 45,000 sats</text>
<text x="20" y="120" class="fx-t-b">outputs</text>
<rect x="40" y="130" width="480" height="34" rx="4" class="fx-blue"/><text x="280" y="152" text-anchor="middle" class="fx-t">Bob: 100,000 = all of input 0 + first 20,000 of input 1</text>
<rect x="520" y="130" width="115" height="34" rx="4" class="fx-ok"/><text x="577" y="152" text-anchor="middle" class="fx-t">change 23,955</text>
<rect x="635" y="130" width="5" height="34" class="fx-fill-red"/>
<line x1="424" y1="74" x2="424" y2="128" class="fx-line fx-dash"/><line x1="520" y1="74" x2="520" y2="128" class="fx-line fx-dash"/><line x1="635" y1="74" x2="635" y2="128" class="fx-line fx-dash"/>
<text x="637" y="186" text-anchor="end" class="fx-t-bad">last 1,045 sats = fee → the miner's coinbase</text>
</svg>
<figcaption>Figure 1 · First in, first out: every one of Alice's 80,000 sats from input 0 went to Bob. If the first sat of input 0 carried an inscription, it now belongs to Bob. The consensus rules know nothing about this; it is simply how software such as ord reads the chain.</figcaption>
</figure>

::demo[data-on-chain-sats]

### Sealing data in an envelope: inscriptions

An inscription's data sits in the **witness** of a Taproot script-path spend, wrapped in an “envelope” that never executes:

```text
<public key> OP_CHECKSIG
OP_FALSE OP_IF
  "ord"  01 "text/plain;charset=utf-8"  OP_0  <data, ≤ 520 bytes per push>
OP_ENDIF
```

`OP_FALSE` pushes a “false” onto the stack, and `OP_IF` runs what follows only if the top of the stack is true — so the pushes between `OP_IF` and `OP_ENDIF` are always skipped, and the only part of the script that does anything is the opening “check this signature”. The data hitches a ride on an ordinary signature check.

Writing an inscription takes two transactions. The **commit transaction** first pays to a Taproot address whose script tree hides the script above (a [[taproot]] script tree is only revealed when spent). The **reveal transaction** spends it along the script path, putting the whole script and the control block in the witness. Only then does the data actually appear in a block.

<figure>
<svg viewBox="0 0 680 270" role="img" aria-label="Commit, reveal, and the inscription envelope">
<defs><marker id="data-on-chain-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="30" width="150" height="54" rx="8" class="fx-box2"/><text x="95" y="54" text-anchor="middle" class="fx-t-b">commit tx</text><text x="95" y="72" text-anchor="middle" class="fx-t-sm">pays to bc1p…</text>
<rect x="20" y="130" width="150" height="54" rx="8" class="fx-box2"/><text x="95" y="154" text-anchor="middle" class="fx-t-b">reveal tx</text><text x="95" y="172" text-anchor="middle" class="fx-t-sm">spends it by script path</text>
<line x1="95" y1="84" x2="95" y2="128" class="fx-line" marker-end="url(#data-on-chain-en-ah1)"/>
<text x="105" y="110" class="fx-t-sm">address commits only to a hash</text>
<line x1="170" y1="157" x2="228" y2="157" class="fx-line-hl" marker-end="url(#data-on-chain-en-ah1)"/>
<text x="400" y="22" text-anchor="middle" class="fx-t-b">witness of the reveal tx</text>
<rect x="230" y="30" width="340" height="24" rx="4" class="fx-box"/><text x="400" y="47" text-anchor="middle" class="fx-t">signature · 64 bytes</text>
<rect x="230" y="58" width="340" height="24" rx="4" class="fx-blue"/><text x="400" y="75" text-anchor="middle" class="fx-mono">&lt;public key&gt; OP_CHECKSIG</text>
<rect x="230" y="86" width="340" height="24" rx="4" class="fx-purple"/><text x="400" y="103" text-anchor="middle" class="fx-mono">OP_FALSE OP_IF</text>
<rect x="230" y="114" width="340" height="24" rx="4" class="fx-teal"/><text x="400" y="131" text-anchor="middle" class="fx-mono">"ord" 01 "text/plain;…" OP_0</text>
<rect x="230" y="142" width="340" height="44" rx="4" class="fx-hl"/><text x="400" y="162" text-anchor="middle" class="fx-t-b">data pushes × n</text><text x="400" y="178" text-anchor="middle" class="fx-t-sm">≤ 520 bytes each</text>
<rect x="230" y="190" width="340" height="24" rx="4" class="fx-purple"/><text x="400" y="207" text-anchor="middle" class="fx-mono">OP_ENDIF</text>
<rect x="230" y="218" width="340" height="24" rx="4" class="fx-box"/><text x="400" y="235" text-anchor="middle" class="fx-t">control block · 33 bytes</text>
<path d="M580,88 L592,88 L592,212 L580,212" class="fx-line-hl"/>
<text x="600" y="146" class="fx-t-hl">never runs</text>
<text x="600" y="164" class="fx-t-sm">1 WU per byte</text>
</svg>
<figcaption>Figure 2 · The inscription “envelope”. The blue line is the real lock: check one signature. The bracketed purple part is skipped; nodes simply store it as witness bytes.</figcaption>
</figure>

::demo[data-on-chain-envelope]

### Three routes: witness, OP_RETURN, fake outputs

To put $N$ bytes on chain there are roughly three routes, with different prices and different consequences:

- **Witness** (inscriptions): 1 weight unit (WU) per byte, the cheapest; the data is block data, and pruned nodes can delete old blocks.
- **OP_RETURN**: an output starting with `OP_RETURN`; the data sits in the non-witness part at 4 WU per byte. The output is **provably unspendable**, so nodes never put it in the UTXO set.
- **Fake outputs**: disguise the data as public keys or script hashes, 32 bytes per normal-looking output. That costs a bit over 5 WU per byte plus a small dust amount in every output; worst of all, nobody can ever spend these outputs, so they **stay in every node's UTXO set forever**.

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="Comparing three ways to store data">
<text x="150" y="24" text-anchor="middle" class="fx-t-sm">property</text>
<text x="300" y="24" text-anchor="middle" class="fx-t-b">witness (inscription)</text>
<text x="450" y="24" text-anchor="middle" class="fx-t-b">OP_RETURN</text>
<text x="600" y="24" text-anchor="middle" class="fx-t-b">fake outputs</text>
<text x="150" y="58" text-anchor="middle" class="fx-t">weight per byte</text>
<rect x="232" y="38" width="136" height="32" rx="6" class="fx-ok"/><text x="300" y="59" text-anchor="middle" class="fx-t">1 WU</text>
<rect x="382" y="38" width="136" height="32" rx="6" class="fx-hl"/><text x="450" y="59" text-anchor="middle" class="fx-t">4 WU</text>
<rect x="532" y="38" width="136" height="32" rx="6" class="fx-bad"/><text x="600" y="59" text-anchor="middle" class="fx-t">≈ 5.4 WU + dust</text>
<text x="150" y="102" text-anchor="middle" class="fx-t">enters UTXO set?</text>
<rect x="232" y="82" width="136" height="32" rx="6" class="fx-ok"/><text x="300" y="103" text-anchor="middle" class="fx-t">no</text>
<rect x="382" y="82" width="136" height="32" rx="6" class="fx-ok"/><text x="450" y="103" text-anchor="middle" class="fx-t">no</text>
<rect x="532" y="82" width="136" height="32" rx="6" class="fx-bad"/><text x="600" y="103" text-anchor="middle" class="fx-t">forever</text>
<text x="150" y="146" text-anchor="middle" class="fx-t">prunable?</text>
<rect x="232" y="126" width="136" height="32" rx="6" class="fx-ok"/><text x="300" y="147" text-anchor="middle" class="fx-t">yes</text>
<rect x="382" y="126" width="136" height="32" rx="6" class="fx-ok"/><text x="450" y="147" text-anchor="middle" class="fx-t">yes</text>
<rect x="532" y="126" width="136" height="32" rx="6" class="fx-bad"/><text x="600" y="147" text-anchor="middle" class="fx-t">no</text>
<text x="150" y="190" text-anchor="middle" class="fx-t">can a filter spot it?</text>
<rect x="232" y="170" width="136" height="32" rx="6" class="fx-hl"/><text x="300" y="191" text-anchor="middle" class="fx-t">envelope visible</text>
<rect x="382" y="170" width="136" height="32" rx="6" class="fx-ok"/><text x="450" y="191" text-anchor="middle" class="fx-t">at a glance</text>
<rect x="532" y="170" width="136" height="32" rx="6" class="fx-bad"/><text x="600" y="191" text-anchor="middle" class="fx-t">no</text>
<text x="340" y="222" text-anchor="middle" class="fx-t-sm">green = kind to node operators · red = the costliest</text>
</svg>
<figcaption>Figure 3 · The cheapest route isn't necessarily the worst, and the hardest route to filter is exactly the one that hurts nodes most. The whole debate hinges on this table.</figcaption>
</figure>

> [!THINK] Suppose nodes filter both OP_RETURN and inscriptions. What does a protocol that must put 100 bytes on chain do?
> Look at the last column of Figure 3 before answering.
> ---
> Most likely it switches to fake outputs: cut the data into 32-byte pieces dressed up as ordinary outputs. The filter can't recognize them, so the transaction is relayed and mined as usual — and every node pays the price, because those outputs occupy the UTXO set forever. It can also skip the public mempool entirely and hand the transaction straight to a willing pool. This was the main reason given when Core 30 relaxed its OP_RETURN default.

## @mechanics
### ① Ordinal theory: the numbering formula and the transfer rule

The first sat created by block $h$'s subsidy is numbered by the sum of all earlier subsidies:

$$
\begin{gathered}
s_0(h) = \sum_{i=0}^{h-1} \text{subsidy}(i), \\
\text{subsidy}(i) = \left\lfloor \frac{50 \times 10^8}{2^{\lfloor i / 210{,}000 \rfloor}} \right\rfloor
\end{gathered}
$$

- $h$: the block height;
- $\text{subsidy}(i)$: block $i$'s subsidy in sats, halving every 210,000 blocks ([[supply]]);
- $s_0(h)$: the number of the first new sat in block $h$; that block's sats run from $s_0(h)$ to $s_0(h) + \text{subsidy}(h) - 1$.

> [!EXAMPLE] The first sat of the fourth-halving block
> Block 840,000 is preceded by four complete halving epochs:
> $$\begin{aligned} s_0(840{,}000) &= 210{,}000 \times (50 + 25 + 12.5 + 6.25) \times 10^8 \\ &= 1{,}968{,}750{,}000{,}000{,}000 \end{aligned}$$
> — the sats in 19,687,500 BTC. The block's subsidy is 3.125 BTC, so its sats run up to 1,968,750,312,499,999. By ord's convention this sat is “epic”: the first sat of a halving epoch.

The **transfer rule** is first in, first out: lay the inputs' sats end to end in input order; output $j$ takes $v_j$ sats starting at position $\sum_{m<j} v_m$ (where $v_m$ is output $m$'s amount). The sats left over for the fee go to the miner, after the new subsidy in the coinbase transaction.

ord also defines **rarity**: the first sat of each block is “uncommon”, of each difficulty period (2016 blocks) “rare”, of each halving epoch “epic”, of each cycle “legendary” (when a halving and a difficulty adjustment coincide — every $\mathrm{lcm}(210{,}000,\ 2016) = 1{,}260{,}000$ blocks, i.e. every 6 halvings), and the genesis block's first sat is “mythic”. These are collectors' conventions. **Bitcoin's consensus rules have no concept of “which sat”**: nodes record how many sats each UTXO holds, not which ones.

> [!WARN] A wallet that doesn't know about inscriptions may spend one as a fee
> Ordinary coin selection treats all sats alike. If one of your UTXOs carries an inscription or a “rare sat”, a wallet that isn't ordinals-aware may use it for a payment, or — first in, first out — hand it to a miner as part of the fee. Holders of such assets need an ordinals-aware wallet, or should freeze those UTXOs.

### ② An inscription's bytes and weight

The witness discount comes from the weight formula of [[segwit]]:

$$
\begin{aligned}
w &= 4 \times b_{\text{non-witness}} + b_{\text{witness}}, \\
\text{vsize} &= \left\lceil \frac{w}{4} \right\rceil
\end{aligned}
$$

- $b_{\text{non-witness}}$: the transaction's non-witness bytes (version, inputs, outputs, locktime), at 4 WU each;
- $b_{\text{witness}}$: the witness bytes, at only 1 WU each;
- a block may hold at most 4,000,000 WU; fees are priced per vsize.

A single push inside the envelope can't exceed 520 bytes (the script stack-element limit), so large files are split into many pieces. Tapscript (BIP342) removed the old 10,000-byte script size limit, so an inscription script is bounded only by transaction weight: by default Bitcoin Core relays transactions up to **400,000 WU**, which caps a standard inscription at about 390 kB; anything larger must go straight to a willing pool.

> [!EXAMPLE] What does a 50 kB image cost?
> This lesson's demo builds the envelope byte by byte: a 50,000-byte body becomes 97 pushes, and the reveal transaction weighs 50,840 WU — about 1.3% of a block. With the commit transaction, the total is about 12,863 vB. At Alice's 5 sat/vB that is about 64,300 sats in fees, or about USD 64 at the course's illustrative price (1 BTC = USD 100,000). The same 50,000 bytes as OP_RETURN would cost about 250,600 sats; as fake outputs it takes 1,563 outputs, about 336,600 sats in fees plus 515,790 sats of dust locked away forever.

**BRC-20** is a “token” built on inscriptions: every deploy, mint and transfer is a JSON inscription such as `{"p":"brc-20","op":"mint","tick":"ordi","amt":"1000"}`. Bitcoin nodes see only a piece of text; who holds how many tokens is computed off chain by **indexers** that read every relevant inscription according to agreed rules. The rules are community conventions, and different indexers could in principle compute different results.

### ③ Runes and OP_RETURN

**Runes**, another token protocol designed by Rodarmor, launched at block 840,000 on 2024-04-20. It doesn't use inscriptions: its instructions sit in an OP_RETURN output (the script starts with `OP_RETURN OP_13`; the output is called a runestone), and token balances are attached to UTXOs and move with them.

OP_RETURN outputs have been standard in Bitcoin Core since 2014, but always size-limited — for years the rule was one per transaction, with at most 80 bytes of data (an 83-byte script). Core 30.0 (2025-10-10) raised the default `-datacarriersize` to 100,000 and allowed multiple OP_RETURN outputs, with the limit applied to their total; in practice the transaction weight limit binds first. Operators who want the old behavior can set `-datacarriersize=83`.

The fees of the three routes can be compared roughly in terms of the byte count $N$ and fee rate $r$:

$$
\begin{aligned}
F_{\text{witness}} &\approx r\left(\frac{N}{4} + 290\right), \\
F_{\text{OP\_RETURN}} &\approx r\,(N + 120), \\
F_{\text{fake}} &\approx r\left(110 + 43\left\lceil \frac{N}{32} \right\rceil\right) + 330\left\lceil \frac{N}{32} \right\rceil
\end{aligned}
$$

- $N$: bytes to put on chain; $r$: fee rate (sat/vB);
- 290: an inscription's fixed overhead in vB — about 153 vB for the commit transaction, plus the reveal transaction's skeleton, signature, control block and envelope;
- 120: vB of an ordinary transaction with change plus the skeleton of the OP_RETURN output; 110: the skeleton of the transaction carrying fake outputs;
- 43: vB of one Taproot-shaped output (8-byte amount + 1-byte length + 34-byte script), each carrying 32 data bytes;
- 330: the minimum dust amount (sats) each fake output must hold — gone forever.

With $r = 5$ and $N = 80$: OP_RETURN costs about $5 \times 200 = 1{,}000$ sats, the cheapest; an inscription about $5 \times 310 = 1{,}550$ sats, because its fixed overhead is so large. Setting the two equal:

$$
\frac{N}{4} + 290 = N + 120 \quad\Rightarrow\quad N = \frac{170}{0.75} \approx 227\ \text{bytes}
$$

The demo's byte-exact model puts the break-even at 226 bytes. Beyond that, the witness discount wins and the ratio approaches 4. This explains an often-overlooked fact: **the natural home for small data is OP_RETURN**. Citrea's Clementine bridge, for example, needs about 144 bytes of OP_RETURN data — more than the old 80-byte limit, yet nowhere near worth an inscription.

### ④ The 2025–2026 debate: each side's strongest case

| Date | Event |
|---|---|
| 2023-01 | ord 0.4.0 enables inscriptions on mainnet |
| 2024-04-20 | Runes launches at block 840,000; that block pays 37.7 BTC in fees |
| 2024-12 | The UTXO set peaks at about 189 million during the inscriptions and Runes wave |
| 2025-04 | Peter Todd's PR #32359 proposes removing OP_RETURN limits; it is superseded by #32406, which keeps the option and changes only the default |
| 2025-09 | Knots' share of reachable nodes climbs to about 19%, briefly about 25% |
| 2025-10-10 | Bitcoin Core 30.0 ships with a default `-datacarriersize` of 100,000 |
| 2026-08-08 | BIP-110's mandatory-signaling window opens; its chain mines two blocks and stalls |

**The case for filtering** (Knots' maintainers and users, many node operators, BIP-110's supporters), at its strongest:

1. **Bitcoin is money.** Block space is scarce; non-monetary data competes with payments for the same space and raises fees for ordinary users. The witness discount was designed for signatures, not pictures.
2. **Nodes shouldn't be forced to be warehouses.** People running full nodes must download, store and relay arbitrary data, some of which may be illegal. Policy is each operator's right to say “I won't help relay this”.
3. **Defaults shape norms.** Most people run defaults. A filter needn't be perfect to be useful — raising cost and friction is enough, as with email spam filters. A decade of the 80-byte limit keeping data small is the proof.
4. **The UTXO set is a shared burden.** The BRC-20 wave left huge numbers of dust UTXOs that every node must carry in memory and on disk.

**The case for relaxing** (supporters of the Core 30 change), at its strongest:

1. **Filters can't stop transactions that will be mined.** A valid, fee-paying transaction always finds a willing miner. Filters just drive it into private channels such as MARA's Slipstream (open to the public since 2026-08-03), which favors big pools that can take private orders and pushes mining toward centralization.
2. **Filters squeeze data into worse forms.** Deny OP_RETURN and the data becomes fake-key outputs that bloat every node's UTXO set forever — far worse than prunable OP_RETURN.
3. **A mempool should predict blocks.** The further a node's mempool drifts from what actually gets mined, the worse its fee estimates and the slower compact-block relay (missing transactions must be fetched on the fly) — which again favors large pools.
4. **Judging “legitimate use” is a slippery slope.** Filter pictures today, perhaps some payments tomorrow. The fee market is the neutral allocator — and some legitimate protocols really do need more than 80 bytes.

Both sides agree on one thing: **consensus rules decide what is valid; policy only decides what your node relays.** They disagree on whether policy is a tool worth using and whether it works.

### ⑤ The limits of policy filtering, and the state of play (as of Sept 2026)

Why is filtering so hard to make stick? A transaction reaches miners as long as **one** path of willing relayers exists. Suppose a fraction $f$ of nodes relay some kind of transaction and each node has $k$ outbound connections (Bitcoin Core's default is 8 full-relay ones; see [[p2p]]):

$$
P(\text{a node has at least one relaying neighbor}) = 1 - (1 - f)^{k}
$$

- $f$: the fraction of nodes that relay this kind of transaction;
- $k$: a node's number of outbound connections;
- this counts only one hop; across many hops, the transaction spreads as long as the willing relayers form a connected web.

Even if only 20% of nodes relay, $1 - 0.8^{8} \approx 83\%$ of nodes have at least one relaying neighbor; at 5% it is still $1 - 0.95^{8} \approx 34\%$. Willing relayers can also deliberately connect to one another. For policy to truly block a class of transactions, nearly all nodes and nearly all miners must filter together — or the rule must be written into consensus.

**BIP-110** was the consensus attempt. Called the “Reduced Data Temporary Softfork”, it proposed that output scripts be at most 34 bytes (OP_RETURN at most 83), that pushes and witness items be at most 256 bytes, and that `OP_SUCCESS` and `OP_IF` be banned in tapscript, for about a year. It used version bit 4 and a 55% threshold, and required signaling in blocks 961,632 through 963,647. It had no replay protection and very little hashrate behind it.

> [!FACT] As of Sept 2026
> **BIP-110 failed.** On 2026-08-08 around 19:35 UTC, AntPool mined a non-signaling block at height 961,632, which BIP-110 nodes rejected; Roughnecks, mining via OCEAN, mined the signaling version of 961,632. The BIP-110 chain produced just two blocks, 961,632 and 961,633, and stalled. Signaling peaked at 2.53% against the 55% threshold, and about 99.85% of hashrate stayed on Bitcoin. BIP-110 was marked “Closed” on 2026-08-09. **Knots** runs on roughly one in six reachable nodes (about 17%; sources range from 15% to 25%). One analytics source estimates that inscriptions' share of block space fell from a peak of about 23% to about 1.8% by August 2026 (a single source, not independently verified); the UTXO set has come down from its peak of about 189 million to about 166 million.

> [!DEEP] Even if BIP-110 had succeeded
> Look at BIP-110's own rules: a Taproot output's script is exactly 34 bytes, perfectly compliant. Data cut into 32-byte pieces and dressed up as Taproot keys stays valid under BIP-110. Even consensus rules struggle to block all data without hurting normal transactions, because **any 32 bytes could, formally, be a public key**. Switch the demo below to “BIP-110 rules” to see it.

No referee settles this debate. The fee market allocates block space, nodes enforce consensus, and policy is each operator's choice; changing the rules means persuading the economic majority, as BIP-110's fate showed ([[governance]]).

## @analogy
A block is like a train that leaves every 10 minutes with a fixed number of seats, where tickets go to the highest bidders ([[fees]]). The railway's charter (the consensus rules) says only: buy a ticket and stay under the weight limit, and you may board. It never says passengers must be commuters.

So some people start buying tickets for cargo. Some stuff it in the luggage racks (witness — cheap, because racks count at a quarter of the weight); some pile it on a seat marked “cargo only” (OP_RETURN — pricier, but cleared away after the trip); and some dress their cargo up as passengers and put it in seats (fake outputs — the most expensive, and these “passengers” never get off, so every station must keep seats for them forever).

The ticket inspectors (node policy) can refuse to let obvious cargo onto the platform. But the platform has many entrances, and if even one lets it through, the cargo still boards; the conductor (a miner) can also load cargo straight from the depot (private submission). The stricter the inspection, the more cargo dresses up as passengers — leaving fewer real seats for actual passengers.

Where the analogy breaks: Bitcoin's carriages are kept forever once they leave, and every node stores the whole train's archive; and there is no railway company — only many people each running their own platform, and changing the charter takes nearly all of them agreeing.

## @misconceptions
- **“Inscriptions changed Bitcoin's protocol or its supply.”** — No. Inscriptions use abilities Taproot already had, and ordinal numbering is just a way of reading the chain; the consensus rules and the 21 million cap are untouched.
- **“BRC-20 and Runes are Bitcoin's official token standards.”** — Bitcoin has no official token standard. Nodes can't even see these “balances”; off-chain indexers compute them by community convention.
- **“Core 30 made Bitcoin accept transactions it used to reject.”** — Large OP_RETURN transactions were always consensus-valid. Core 30 changed what nodes relay by default, not what blocks may contain.
- **“If nodes filter, junk data can't get on chain.”** — As long as a minority of nodes relay and some miner is willing, the transaction gets mined; over-filtering even pushes data into fake outputs that occupy the UTXO set forever.
- **“BIP-110 split Bitcoin into two chains.”** — Its chain produced two blocks and stopped; about 99.85% of hashrate and economic activity stayed on the original chain. It was a failed user-activated soft fork, not a surviving new chain.

## @takeaways
- Ordinal theory numbers sats by mining order and tracks them first in, first out — a convention; consensus has no notion of “which sat”. $s_0(840{,}000) = 1{,}968{,}750{,}000{,}000{,}000$.
- Inscriptions put data in a never-executed envelope in the Taproot witness at 1 WU per byte; OP_RETURN costs 4 WU per byte but stays out of the UTXO set; fake outputs cost the most and bloat the UTXO set forever.
- Small data (below a couple of hundred bytes) is cheapest as OP_RETURN, large data as witness, with the ratio approaching 4.
- Policy governs relay, not validity: if a small fraction of nodes relay and miners are willing, filters can't stop it; stopping it takes a consensus change — and BIP-110 failed in August 2026.
- Both sides have strong arguments: money-first use, node burden and the norm-setting power of defaults, against filter ineffectiveness, data pushed into worse forms, and mining-centralization risk.

## @quiz
1. The same 10,000 bytes cost about 4 times less in the witness than in an OP_RETURN output. Why?
   - [ ] Miners charge less for witness data
   - [x] Under the weight rules, witness bytes count 1 WU each and non-witness bytes 4 WU
   - [ ] Witness data is compressed
   - [ ] OP_RETURN outputs must carry an extra dust amount
   > It is SegWit's weight formula, $w = 4b_{\text{non-witness}} + b_{\text{witness}}$. Fees are priced per vsize, so witness bytes cost a quarter as much. Dust is a cost of fake outputs, not of OP_RETURN.
2. A node knows nothing about ordinal theory. How does it treat a transaction that moves a “rare sat”?
   - [ ] It rejects it, since rare sats may only be moved by ordinals-aware wallets
   - [x] Exactly like any other: it checks amounts, signatures and scripts, and doesn't track which sat goes where
   - [ ] It demands a higher fee
   - [ ] It treats it as OP_RETURN data
   > Consensus only knows how many sats each UTXO holds. Numbers and rarity are purely conventions of software like ord; nodes neither see nor care.
3. A protocol needs to put 80 bytes on chain at 5 sat/vB. Which route is cheapest?
   - [ ] An inscription, thanks to the witness discount
   - [x] OP_RETURN, because an inscription needs two transactions whose fixed overhead outweighs the savings
   - [ ] Fake outputs, since they need no special format
   - [ ] All three cost the same
   > At 80 bytes, OP_RETURN is about 202 vB and an inscription about 311 vB. The witness discount only overcomes the inscription's two-transaction overhead above roughly 220-odd bytes.
4. Which way of storing data **permanently** enlarges the UTXO set every full node must keep?
   - [ ] Inscriptions
   - [ ] OP_RETURN
   - [x] Fake outputs posing as public keys
   - [ ] None of them
   > Fake outputs look spendable, so nodes must keep them in the UTXO set, yet nobody can ever spend them. OP_RETURN is provably unspendable and never enters the UTXO set; inscription data sits in the witness, which pruned nodes can delete.
5. Suppose only 20% of nodes relay some valid but “unwanted” kind of transaction, and each node has 8 outbound connections. Can the other 80%, by filtering, stop it from reaching miners?
   - [ ] Yes — 80% is an overwhelming majority
   - [x] Hardly: about $1 - 0.8^8 \approx 83\%$ of nodes have at least one relaying neighbor, and the transaction spreads through those nodes to miners
   - [ ] Yes, because miners only accept transactions relayed by most nodes
   - [ ] It can stop exactly half of them
   > Propagation needs one path of willing relayers, not majority approval. This is the quantitative version of “policy is not consensus”; truly blocking it would take a consensus change.

## @further
- [Ordinal Theory Handbook](https://docs.ordinals.com/) — the original documentation for sat numbering, rarity, the inscription envelope and Runes.
- [Bitcoin Core 30.0 release notes](https://bitcoincore.org/en/releases/30.0/) — the official description of the `-datacarriersize` default change.
- [Bitcoin Core PR #32359](https://github.com/bitcoin/bitcoin/pull/32359) — where the OP_RETURN debate started; both sides' arguments are in the comments.
- [bitcoindev mailing list: the case for relaxing OP_RETURN](https://groups.google.com/g/bitcoindev/c/d6ZO7gXGYbQ/m/mJyek28lDAAJ) — the supporting side's argument that filters push data into worse forms.
- [BIP-110](https://github.com/bitcoin/bips/blob/master/bip-0110.mediawiki) — the full text of the failed data-restriction soft fork, with rules and activation parameters.
- [CoinDesk: BIP-110 mines two blocks, then stops](https://www.coindesk.com/tech/2026/08/09/controversial-bitcoin-fork-bip-110-mines-two-blocks-then-stops) — a report on the chain split of August 8, 2026.

## @next
The inscription fight shows that a consensus rule permits more than its designers imagined. The next lesson, [[covenants]], goes the other way: some want to extend Script **on purpose**, so that a coin can dictate where it may be spent next. That brings vaults, channel factories and better bridges — and new risks — and this time it would take a real soft fork.
