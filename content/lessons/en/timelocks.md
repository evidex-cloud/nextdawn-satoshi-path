---
id: timelocks
prereqs: utxo, script, sighash
demo: timelocks
---

# Timelocks: Coins That Can Only Move Later

## @hook
A signature decides **who** may spend a coin. A timelock decides **when**. Two fields that sit in every transaction (nLockTime and nSequence) and two opcodes (CLTV and CSV) let a coin wait for a block height, a date, or a minimum age. Lightning channels, inheritance plans and vaults are all built on these four small tools.

## @bridge
In [[script]] every output carried a lock that asked one question: can you produce the right signature? [[sighash]] showed exactly which bytes that signature covers, including two fields we skipped over: **nLockTime** and **nSequence**. This lesson adds the missing dimension, time. It sharpens Key ① — Ownership (conditions on *when* an owner may spend) and leans on Key ② — Order, because Bitcoin's only trustworthy clock is the chain itself: block heights and block timestamps.

## @intuition
### A lock with a calendar in it

Alice worries about a simple question: if something happens to them, are their savings gone forever? Alice would like their brother to be able to take the coins, but **only if Alice has been silent for about a year**.

An ordinary key cannot say that. If Alice gives the brother a key today, the brother can spend today. What Alice needs is a lock that also looks at a clock.

Bitcoin has no wall clock that everyone trusts. Its clock is the chain: a new block roughly every 10 minutes, each with a height and a timestamp. So “one year” is written as about $365 \times 144 = 52{,}560$ blocks.

There are two natural ways to phrase “later”:

- **Absolute**: “not before block 1,021,560”. A date on the calendar, the same for everyone, no matter when the coin was created. Think of a post-dated cheque.
- **Relative**: “not until this coin has sat still for 52,560 blocks”. An age. The clock starts when the coin is confirmed, and it starts again if the coin moves.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Absolute versus relative timelocks on a block-height timeline">
<text x="40" y="26" class="fx-t-b">Absolute (nLockTime / CLTV): a fixed date</text>
<rect x="100" y="44" width="360" height="24" rx="4" class="fx-bad"/>
<rect x="460" y="44" width="180" height="24" rx="4" class="fx-ok"/>
<line x1="40" y1="56" x2="640" y2="56" class="fx-axis"/>
<text x="280" y="61" text-anchor="middle" class="fx-t-sm">locked</text>
<text x="550" y="61" text-anchor="middle" class="fx-t-sm">spendable</text>
<line x1="100" y1="36" x2="100" y2="76" class="fx-line-blue"/>
<text x="100" y="92" text-anchor="middle" class="fx-t-sm">coin confirmed · 969,000</text>
<line x1="460" y1="36" x2="460" y2="76" class="fx-line-ok"/>
<text x="460" y="92" text-anchor="middle" class="fx-t-ok">block 1,021,561</text>
<text x="40" y="136" class="fx-t-b">Relative (nSequence / CSV): an age since the coin was created</text>
<rect x="100" y="154" width="150" height="24" rx="4" class="fx-bad"/>
<rect x="100" y="150" width="300" height="32" rx="4" class="fx-line fx-dash" fill="none"/>
<rect x="250" y="154" width="300" height="24" rx="4" class="fx-bad"/>
<rect x="550" y="154" width="90" height="24" rx="4" class="fx-ok"/>
<line x1="40" y1="166" x2="640" y2="166" class="fx-axis"/>
<line x1="100" y1="146" x2="100" y2="186" class="fx-line-blue"/>
<text x="100" y="202" text-anchor="middle" class="fx-t-sm">coin confirmed</text>
<line x1="250" y1="146" x2="250" y2="186" class="fx-line-hl"/>
<text x="250" y="218" text-anchor="middle" class="fx-t-hl">Alice moves it: clock restarts</text>
<text x="400" y="202" text-anchor="middle" class="fx-t-sm">old unlock</text>
<line x1="550" y1="146" x2="550" y2="186" class="fx-line-ok"/>
<text x="560" y="202" text-anchor="middle" class="fx-t-ok">new coin + 52,560</text>
<text x="340" y="244" text-anchor="middle" class="fx-t-sm">both measured in blocks (or in median-time-past), never by anyone's wall clock</text>
</svg>
<figcaption>Figure 1 · An absolute lock names a point on the chain's timeline. A relative lock names a distance from the block that confirmed the coin, so every time the coin moves the distance is measured again. That is what makes a relative lock a good “dead man's switch”.</figcaption>
</figure>

### Where the clock can live

There are two very different places to write a time rule.

1. **In the spending transaction.** Every transaction has a 4-byte field called **nLockTime**, and every input has a 4-byte **nSequence**. With them the *spender* says “don't mine me before X”. Nodes enforce it, but it only binds *that one transaction*. The owner can always sign a different transaction without the restriction.
2. **In the coin's locking script.** Two opcodes, **OP_CHECKLOCKTIMEVERIFY** (CLTV) and **OP_CHECKSEQUENCEVERIFY** (CSV), let the *coin itself* demand: “whoever spends me must have set those fields to at least X”. Now nobody can skip the wait, not even the key holder.

| | Absolute (“not before…”) | Relative (“not until … old”) |
|---|---|---|
| Field in the transaction | nLockTime (in Bitcoin from the start) | nSequence, BIP68 (2016) |
| Opcode in the locking script | CLTV, BIP65 (2015) | CSV, BIP112 (2016) |

> [!KEY] The field makes a promise; the opcode makes it binding
> The opcodes never read a clock. CLTV only checks “is nLockTime at least my number?” and CSV only checks “is nSequence at least my number?”. The fields in turn are compared with the chain's height and time. Chain them together and a script can refuse to be spent early.

> [!THINK] Alice signs a transaction that sends everything to the brother, sets its nLockTime to block 1,021,560, and hands over the signed file. Is that a good inheritance plan?
> Think about what can go wrong in both directions before you open the answer.
> ---
> It half works. Before block 1,021,561 every node rejects it as “non-final”, so the brother cannot use it early. If all is well, Alice simply spends the coin somewhere else first; that double-spends the brother's copy and cancels the plan. The weaknesses: the fee was fixed a year in advance (if fees rise it may never confirm), every new coin Alice receives needs another pre-signed transaction, and the file itself must be kept safe. A CSV clause in the coin's own script avoids all three, which is what the demo below builds.

## @mechanics
### ① nLockTime: the transaction's “not before” line

nLockTime is the last 4 bytes of every transaction (you will find them in [[raw-transaction]]). One number carries two meanings, split by a threshold of 500,000,000. Bitcoin Core's `IsFinalTx` check boils down to:

$$
\begin{aligned}
\text{final}(tx) \iff {} & L = 0 \\
\lor {} & \big(L < 5 \times 10^{8} \,\land\, L < h\big) \\
\lor {} & \big(L \ge 5 \times 10^{8} \,\land\, L < m\big) \\
\lor {} & \forall i:\ s_i = \texttt{0xffffffff}
\end{aligned}
$$

- $L$: the transaction's nLockTime;
- $h$: the height of the block that would include the transaction;
- $m$: the median-time-past of the blocks before it (section ④);
- $s_i$: the nSequence of input $i$. If every input says `0xffffffff` (“final”), nLockTime is ignored entirely.

A few values, read with this rule:

- $L = 0$: no lock. Alice's payment to Bob has nLockTime 0, so it could be mined at once.
- $L = 1{,}021{,}560$: below $5 \times 10^8$, so it is a height. The comparison is strict ($L < h$), so the first block that may contain it is **1,021,561**.
- $L = 1{,}790{,}812{,}800$: above the threshold, so it is a Unix time: 2026-10-01 00:00 UTC.
- Why 500 million? As a height it is about $5 \times 10^8 / 52{,}560 \approx 9{,}500$ years away; as a Unix time it fell in November 1985. The two ranges can never be confused in practice.

Nodes will not relay or store a non-final transaction, so you cannot “park” a time-locked transaction in the network's mempools. Whoever holds it must broadcast it after the lock expires.

nLockTime also has an everyday job. Bitcoin Core's wallet sets it to the current block height (occasionally a little lower, for privacy) in ordinary payments. Such a transaction can only go into the *next* block, never into a re-mined version of an earlier one. That removes a small temptation for miners to rewrite the latest block just to grab its fees, called **fee sniping** ([[mining-attacks]]). Alice's teaching transaction uses 0 to keep things simple.

> [!HISTORY] The field that waited years for its job
> Satoshi's original design paired nLockTime with nSequence as a version counter: parties could keep replacing an unconfirmed, time-locked transaction with higher sequence numbers until it became final. Nothing forced miners to pick the latest version, so the replacement feature was switched off early. The nSequence field sat mostly unused until BIP68 gave it a new meaning in 2016.

### ② nSequence and BIP68: a relative lock on each input

Each input has its own 4-byte nSequence. Since the CSV soft fork activated at block 419,328 (July 2016), BIP68 reads it as a **relative lock** whenever the transaction's version is at least 2 and bit 31 of nSequence is 0.

<figure>
<svg viewBox="0 0 680 190" role="img" aria-label="Bit layout of nSequence under BIP68">
<rect x="40" y="40" width="19" height="40" rx="3" class="fx-bad"/>
<rect x="59" y="40" width="150" height="40" rx="3" class="fx-box2"/>
<rect x="209" y="40" width="19" height="40" rx="3" class="fx-blue"/>
<rect x="228" y="40" width="112" height="40" rx="3" class="fx-box2"/>
<rect x="340" y="40" width="300" height="40" rx="3" class="fx-hl"/>
<text x="49" y="30" text-anchor="middle" class="fx-t-sm">31</text>
<text x="218" y="30" text-anchor="middle" class="fx-t-sm">22</text>
<text x="340" y="30" text-anchor="middle" class="fx-t-sm">15</text>
<text x="636" y="30" text-anchor="end" class="fx-t-sm">0</text>
<text x="134" y="65" text-anchor="middle" class="fx-t-sm">ignored</text>
<text x="284" y="65" text-anchor="middle" class="fx-t-sm">ignored</text>
<text x="490" y="65" text-anchor="middle" class="fx-t-b">value v (16 bits)</text>
<text x="40" y="104" class="fx-t-bad">bit 31 = 1 → no relative lock</text>
<text x="210" y="124" class="fx-t-blue">bit 22: 0 = blocks, 1 = units of 512 s</text>
<text x="370" y="104" class="fx-t-hl">v ≤ 65,535</text>
<text x="40" y="154" class="fx-mono">0xfffffffd  Alice's inputs: bit 31 set, so no relative lock</text>
<text x="40" y="176" class="fx-mono">0x0000cd50  the heir's input: 52,560 blocks, about one year</text>
</svg>
<figcaption>Figure 2 · Under BIP68 only three parts of nSequence matter: the disable bit, the type bit and the low 16 bits. The other bits are left free for future rules.</figcaption>
</figure>

$$
\begin{gathered}
\text{relative lock} = \begin{cases} v \ \text{blocks} & \text{if bit 22} = 0 \\ v \times 512\ \text{seconds} & \text{if bit 22} = 1 \end{cases} \\
v = s \mathbin{\&} \texttt{0xffff}
\end{gathered}
$$

- $s$: the input's nSequence; $\mathbin{\&}$ is bitwise AND, which keeps only the low 16 bits;
- $v$: the lock's size, at most $2^{16} - 1 = 65{,}535$.

For a block-based lock, a coin confirmed at height $h_{\text{coin}}$ may be spent in a block at height $h \ge h_{\text{coin}} + v$. For a time-based lock, the median-time-past must have moved on by at least $v \times 512$ seconds since the coin's block.

How long can a relative lock be?

- In blocks: $65{,}535$ blocks $\times$ 10 min $\approx 455$ days.
- In time: $65{,}535 \times 512\ \text{s} = 33{,}553{,}920\ \text{s} \approx 388$ days.

Why 512? It is $2^9$, so the node only shifts bits instead of dividing, and 16 bits of 512-second steps still reach about a year. Alice's one-year heir clause, $v = 52{,}560$, fits.

nSequence has other jobs too, which is why real values look odd. `0xffffffff` means “final”. Anything below `0xfffffffe` is the old BIP125 signal for replace-by-fee (full RBF became Bitcoin Core's default in 28.0, so the signal no longer gates replacement; see [[mempool]]). Alice's `0xfffffffd` therefore means: RBF signalled, nLockTime enforced, bit 31 set so no relative lock.

::demo[timelocks-bits]

### ③ CLTV and CSV: making the wait part of the lock

Both opcodes were soft forks that re-used spare “do nothing” opcodes: `OP_NOP2` became `OP_CHECKLOCKTIMEVERIFY` (`0xb1`) and `OP_NOP3` became `OP_CHECKSEQUENCEVERIFY` (`0xb2`). Old nodes still see a no-op that leaves the stack untouched, so the new opcodes must also leave their argument on the stack. That is why every script writes `<n> OP_CHECKLOCKTIMEVERIFY OP_DROP`.

**CLTV** (BIP65, active from block 388,381 in December 2015) makes the script fail unless all of these hold:

1. the stack is not empty and its top item $x$ is not negative;
2. $x$ and the transaction's nLockTime are the same kind (both heights or both times);
3. $x \le$ nLockTime;
4. this input's nSequence is not `0xffffffff` (otherwise nLockTime would be switched off and the check would be meaningless).

**CSV** (BIP112, active with BIP68 and BIP113 from block 419,328 in July 2016) does the same for relative locks: if the argument's own disable bit is set it behaves as a no-op; otherwise the transaction version must be at least 2, the input's nSequence must have bit 31 clear and the same type bit, and the argument's value must be at most the input's value.

Put the pieces together and each opcode becomes a chain of inequalities:

$$
\begin{gathered}
\underbrace{x}_{\text{CLTV argument}} \;\le\; \underbrace{L}_{\text{nLockTime}} \;<\; \underbrace{h}_{\text{block height}}
\\[4pt]
\underbrace{y}_{\text{CSV argument}} \;\le\; \underbrace{v}_{\text{nSequence value}} \;\le\; h - h_{\text{coin}}
\end{gathered}
$$

- The first inequality in each chain is checked **by the script** and never changes with time;
- the second inequality is checked **by the block rules** (nLockTime finality, BIP68) against the chain.

> [!ALICE] Alice's inheritance vault
> Alice locks a coin in a two-branch script (a P2WSH output):
> ```
> OP_IF
>     <Alice's key> OP_CHECKSIG
> OP_ELSE
>     <52560> OP_CHECKSEQUENCEVERIFY OP_DROP
>     <brother's key> OP_CHECKSIG
> OP_ENDIF
> ```
> Alice can spend any time through the first branch. The brother needs the second branch, a version-2 transaction, and nSequence of at least 52,560 on that input. If the coin confirms at block 969,000, the brother's spend is valid from block **1,021,560** on (about September 2027). Once a year Alice “checks in” by spending the coin to a fresh copy of the same script, and the clock starts again. Replace line 4 with `<1021560> OP_CHECKLOCKTIMEVERIFY OP_DROP` and you get the absolute version: simpler to read, but Alice must pick a new date and a new address for every renewal.

<figure>
<svg viewBox="0 0 680 200" role="img" aria-label="The three checks a node applies to a timelocked spend">
<defs><marker id="timelocks-en-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="70" width="120" height="60" rx="10" class="fx-box"/>
<text x="70" y="95" text-anchor="middle" class="fx-t-b">spending tx</text>
<text x="70" y="115" text-anchor="middle" class="fx-t-sm">version · L · s</text>
<rect x="170" y="20" width="150" height="50" rx="10" class="fx-blue"/>
<text x="245" y="41" text-anchor="middle" class="fx-t-b">① script</text>
<text x="245" y="59" text-anchor="middle" class="fx-t-sm">x ≤ L, y ≤ v</text>
<rect x="170" y="75" width="150" height="50" rx="10" class="fx-hl"/>
<text x="245" y="96" text-anchor="middle" class="fx-t-b">② nLockTime</text>
<text x="245" y="114" text-anchor="middle" class="fx-t-sm">L &lt; h (or &lt; MTP)</text>
<rect x="170" y="130" width="150" height="50" rx="10" class="fx-purple"/>
<text x="245" y="151" text-anchor="middle" class="fx-t-b">③ BIP68</text>
<text x="245" y="169" text-anchor="middle" class="fx-t-sm">h − h_coin ≥ v</text>
<rect x="400" y="75" width="120" height="50" rx="10" class="fx-ok"/>
<text x="460" y="105" text-anchor="middle" class="fx-t-b">valid in block h</text>
<rect x="550" y="75" width="120" height="50" rx="10" class="fx-box2"/>
<text x="610" y="96" text-anchor="middle" class="fx-t-sm">the chain</text>
<text x="610" y="114" text-anchor="middle" class="fx-t-sm">h, MTP, h_coin</text>
<line x1="130" y1="90" x2="168" y2="50" class="fx-line" marker-end="url(#timelocks-en-ah)"/>
<line x1="130" y1="100" x2="168" y2="100" class="fx-line" marker-end="url(#timelocks-en-ah)"/>
<line x1="130" y1="110" x2="168" y2="150" class="fx-line" marker-end="url(#timelocks-en-ah)"/>
<line x1="320" y1="45" x2="398" y2="92" class="fx-line-ok" marker-end="url(#timelocks-en-ah)"/>
<line x1="320" y1="100" x2="398" y2="100" class="fx-line-ok" marker-end="url(#timelocks-en-ah)"/>
<line x1="320" y1="155" x2="398" y2="108" class="fx-line-ok" marker-end="url(#timelocks-en-ah)"/>
<line x1="550" y1="100" x2="522" y2="100" class="fx-line fx-dash" marker-end="url(#timelocks-en-ah)"/>
</svg>
<figcaption>Figure 3 · A timelocked spend must pass three independent gates. Gate ① looks only at the transaction; gates ② and ③ compare its fields with the chain. The main demo below runs all three for the vault script.</figcaption>
</figure>

Splitting the work this way has a practical payoff: whether the script passes depends only on the transaction, not on the current time. A node can check a script once and cache the result. As the chain grows, a timelock can only go from locked to unlocked; the one exception is a reorg that shortens the chain below the lock height, and nodes then evict such transactions from their mempools.

### ④ Median-time-past: which clock counts

Block timestamps are loose. A block's timestamp only has to be later than the median of the previous 11 and not more than 2 hours ahead of a node's clock (the WARN box in [[difficulty]] covered this). If time-based locks used the newest block's timestamp, a miner could stamp their block 2 hours into the future, unlock time-locked transactions early and collect their fees.

BIP113 (part of the same 2016 soft fork) closes that door. Time-based nLockTime, CLTV and BIP68 all compare against the **median-time-past**:

$$
\text{MTP}(h) = \operatorname{median}\{\,t_{h-1},\ t_{h-2},\ \dots,\ t_{h-11}\,\}
$$

- $t_{h-k}$: the timestamp of the block $k$ blocks below the new block at height $h$;
- the median of 11 numbers is the 6th one after sorting.

> [!EXAMPLE] One liar barely moves the median
> Suppose the last 11 timestamps, in minutes relative to now, are $-98, -90, -77, -71, -60, -52, -41, -30, -22, -9, -2$. The median (6th after sorting) is $-52$. Now Mallory mines the newest block and stamps it $+118$ instead of $-2$. Sorted, the list becomes $\dots, -52, \dots, -9, +118$; the 6th value is still $-52$. To drag the median forward, Mallory would need **6 of the last 11 blocks**.

A side effect worth knowing: MTP lags real time by roughly an hour (the median sits about 5 to 6 blocks back). A time lock set to “2026-10-01 00:00 UTC” typically becomes spendable about an hour after that moment.

::demo[timelocks-mtp]

### ⑤ Where timelocks work today

- **Payment channels** give each side a `to_self_delay` enforced with CSV: whoever closes a channel unilaterally must wait, which gives the other side time to punish a cheating close ([[payment-channels]]).
- **Lightning's HTLCs** pair a hash lock with a CLTV refund. The timeouts shrink hop by hop along the route so that no forwarding node can be left holding the bag ([[lightning]]).
- **Inheritance and recovery wallets** (Liana is one well-known example) use exactly the vault pattern above, usually written in Miniscript: `or(pk(A), and(pk(B), older(52560)))`, where `after(n)` compiles to CLTV and `older(n)` to CSV ([[descriptors]]). Multisig setups often add a “decaying” clause, such as 2-of-3 today and 1-of-3 after two years ([[multisig]]).
- **Vaults** hold coins behind a CSV delay so that a stolen key triggers a visible, cancellable withdrawal ([[covenants]]).
- **The coinbase's 100-block maturity** is a relative lock built into consensus rather than Script ([[coinbase]]).

> [!WARN] Timelocks cut both ways
> A lock that stops a thief also stops you. Coins locked with CLTV until 2030 cannot move before 2030 under any circumstances, emergencies included. Relative locks cap out at about 455 days, so longer plans need CLTV or regular renewals. Hand-built transactions often fail for boring reasons: version 1 instead of 2, or nSequence left at `0xffffffff`. Try both mistakes in the demo, and test real setups with small amounts first.

## @analogy
Think of three objects from a bank.

**nLockTime is a post-dated cheque.** The cheque itself says “do not cash before 1 October”, and every teller (node) refuses it until then. But the cheque only controls itself. Alice can still empty the account with another cheque tomorrow.

**CLTV is a safe with a calendar lock.** The date is built into the door, not written on a note. Anyone with the key still has to wait until the calendar reaches the date, and once the date passes, the key alone opens it.

**CSV is a time-delay lock that starts counting when the safe is last closed.** Close the door and the timer resets. Alice's yearly “check-in”, re-depositing the coin into a fresh vault, is exactly that: shut the door and start the timer again. If Alice stops showing up, the timer runs out and the brother's key starts working.

Where the analogy breaks: the “calendar” is not a clock on the wall. It is the chain's own height or its median-time-past, which runs about an hour behind real time and ticks in uneven 10-minute steps. And there is no bank. Tens of thousands of independent nodes each check the same arithmetic, and nobody can grant an exception.

## @misconceptions
- **“Setting nLockTime locks my coins until that date.”** — It only restricts that single transaction. The owner can sign another transaction without it at any time. To lock the coin itself, its script must contain CLTV (or CSV).
- **“CLTV and CSV read the current time.”** — They only compare their argument with fields of the spending transaction. The fields are then checked against block height or median-time-past by the block rules.
- **“Timelocks use real-world time.”** — They use block heights, or the median of the last 11 block timestamps, which lags real time by about an hour.
- **“A relative lock can be as long as I like.”** — nSequence has 16 bits for the value: at most 65,535 blocks (about 455 days) or 65,535 × 512 s (about 388 days).
- **“When the lock expires, the coins are free for anyone.”** — Expiry only removes the time condition. The spender still needs the signature the script asks for, such as the brother's key in Alice's vault.

## @takeaways
- nLockTime (absolute) and nSequence (relative, BIP68) are fields of the spending transaction; CLTV and CSV are opcodes that force those fields to be large enough.
- nLockTime below 500,000,000 is a block height, otherwise a Unix time. A value $L$ lets the transaction into block $L + 1$ or later.
- Under BIP68, nSequence's bit 31 disables the lock, bit 22 picks blocks or 512-second units, and the low 16 bits are the size: at most about 455 days.
- Time-based locks use median-time-past (BIP113), so one lying miner cannot open them early.
- Relative locks restart whenever the coin moves, which makes them a natural dead man's switch for inheritance, channels and vaults.

## @quiz
1. A transaction has nLockTime = 1,000,000 and at least one input with nSequence below `0xffffffff`. What is the first block height it can be included in?
   - [ ] 999,999
   - [ ] 1,000,000
   - [x] 1,000,001
   - [ ] Any height, as soon as it is broadcast
   > Heights below 500,000,000 are compared strictly: the rule is $L < h$, so block 1,000,000 is still too early and 1,000,001 is the first allowed. Nodes will not even relay it before then.
2. Alice's inputs use nSequence `0xfffffffd` in a version-2 transaction. What does that value do?
   - [ ] It sets a relative lock of 65,533 blocks
   - [x] It signals RBF, keeps nLockTime enforced, and sets no relative lock (bit 31 is 1)
   - [ ] It disables nLockTime for the whole transaction
   - [ ] It makes the transaction invalid, because version 2 requires a relative lock
   > Bit 31 is set, so BIP68 ignores the input. The value is below `0xffffffff`, so nLockTime is enforced, and below `0xfffffffe`, the old BIP125 replace-by-fee signal.
3. A coin locked by `<52560> OP_CHECKSEQUENCEVERIFY OP_DROP <brother> OP_CHECKSIG` is confirmed at height 969,000. The brother signs a version-2 transaction with nSequence 52,560 on that input. What is the first block it can enter?
   - [ ] 1,021,561
   - [x] 1,021,560
   - [ ] Any block, because the brother's signature is valid
   - [ ] 1,034,535, the full 65,535-block maximum
   > The script checks $52{,}560 \le 52{,}560$. BIP68 then requires $h \ge h_{\text{coin}} + v = 969{,}000 + 52{,}560 = 1{,}021{,}560$. (The “+1” belongs to absolute nLockTime, whose comparison is strict.)
4. Why do time-based locks compare against median-time-past instead of the newest block's timestamp?
   - [ ] Because block timestamps are encrypted
   - [ ] Because the median is faster to compute
   - [x] Because one miner can push their own block's timestamp up to 2 hours ahead, but shifting the median of 11 needs most of those blocks
   - [ ] Because MTP is always exactly equal to real time
   > With the newest timestamp, a single miner could unlock time-locked transactions early and take their fees. The median of the last 11 only moves if an attacker controls 6 of them. The price is that MTP runs about an hour behind real time.
5. The brother's CLTV spend fails even though nLockTime is large enough. The wallet left nSequence at `0xffffffff`. Why does that matter?
   - [ ] `0xffffffff` is not a valid nSequence value
   - [x] If every input is `0xffffffff`, nLockTime is ignored, so BIP65 makes CLTV fail rather than accept a lock that isn't enforced
   - [ ] CLTV requires a version-2 transaction
   - [ ] The signature does not cover nSequence
   > CLTV only compares its argument with nLockTime. With nSequence `0xffffffff` on every input, nLockTime would be switched off, and the comparison would prove nothing. BIP65 therefore requires this input's nSequence to be below `0xffffffff`. The version-2 requirement belongs to CSV, not CLTV.

## @further
- [BIP65: OP_CHECKLOCKTIMEVERIFY](https://github.com/bitcoin/bips/blob/master/bip-0065.mediawiki) — the exact failure conditions, plus the motivating use cases (escrow, payment channels).
- [BIP68: relative lock-time using nSequence](https://github.com/bitcoin/bips/blob/master/bip-0068.mediawiki) — the bit layout and why the time unit is 512 seconds.
- [BIP112: CHECKSEQUENCEVERIFY](https://github.com/bitcoin/bips/blob/master/bip-0112.mediawiki) — the opcode side of relative locks, with example scripts.
- [BIP113: median time-past as endpoint for lock-time calculations](https://github.com/bitcoin/bips/blob/master/bip-0113.mediawiki) — a short read on why the newest timestamp is not trusted.
- [Bitcoin Optech: timelocks](https://bitcoinops.org/en/topics/timelocks/) — a topic page that tracks every newsletter item about timelocks.
- [learnmeabitcoin: locktime](https://learnmeabitcoin.com/technical/transaction/locktime/) — nLockTime with worked hex examples.

## @next
We have now met every field of a transaction on its own: version, inputs with their outpoints and nSequence, outputs, the witness and nLockTime. Next, [[raw-transaction]] puts them back together: Alice's real 371 bytes, read one field at a time.
