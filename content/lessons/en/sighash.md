---
id: sighash
prereqs: signatures, utxo, script, address-types
demo: sighash
---

# What a Signature Actually Signs: Sighash and Its Flags

## @hook
A Bitcoin signature does not sign “the transaction” as a blob. It signs a 32-byte **digest** built from chosen parts of it. The signing algorithm and a one-byte flag decide which parts go in, and that decides what anyone may change afterwards without breaking the signature. Get this wrong and coins can be stolen; get it right and you can build crowdfunding, swaps, and Lightning.

## @bridge
Every lock in [[address-types]] ends in “a valid signature by this key”. In [[signatures]] ECDSA signed a mysterious 32-byte number $z$. In [[script]], `OP_CHECKSIG` computed that $z$ “from the transaction”. This lesson opens that step: exactly which bytes of Alice's transaction are hashed into $z$, under the 2009 algorithm, under SegWit's BIP143, and under Taproot's BIP341. It forges Key ① — Ownership (a signature is only as strong as what it commits to) and Key ③ — Rules (a badly designed digest once let a single transaction keep nodes busy for tens of seconds). The byte-level layout of the transaction itself comes in [[raw-transaction]], right after [[timelocks]].

## @intuition
### Initialing every page of a contract

When you sign a paper contract, a careful lawyer makes you initial every page. Otherwise someone could swap page 3 after you signed the last one. A Bitcoin signature has the same problem. A transaction has several parts: which coins are spent, where the money goes, how much, and when. The signature must be tied to the parts that matter, or someone could change them after the fact.

Bitcoin solves this by never signing the transaction directly. Instead the signer, and later every verifying node, builds a **message digest** in three steps:

<figure>
<svg viewBox="0 0 680 200" role="img" aria-label="From transaction to sighash digest to signature">
<defs><marker id="sighash-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="30" width="130" height="120" rx="10" class="fx-box"/>
<text x="75" y="54" text-anchor="middle" class="fx-t-b">transaction</text>
<text x="75" y="76" text-anchor="middle" class="fx-t-sm">version</text>
<text x="75" y="92" text-anchor="middle" class="fx-t-sm">inputs (coins)</text>
<text x="75" y="108" text-anchor="middle" class="fx-t-sm">outputs (payees)</text>
<text x="75" y="124" text-anchor="middle" class="fx-t-sm">locktime</text>
<rect x="175" y="55" width="130" height="70" rx="10" class="fx-hl"/>
<text x="240" y="84" text-anchor="middle" class="fx-t-b">select fields</text>
<text x="240" y="104" text-anchor="middle" class="fx-t-sm">rule + flag byte</text>
<rect x="340" y="55" width="120" height="70" rx="10" class="fx-blue"/>
<text x="400" y="84" text-anchor="middle" class="fx-t-b">SHA256d</text>
<text x="400" y="104" text-anchor="middle" class="fx-t-sm">→ digest z (32 B)</text>
<rect x="495" y="55" width="175" height="70" rx="10" class="fx-ok"/>
<text x="582" y="84" text-anchor="middle" class="fx-t-b">sign z with key d</text>
<text x="582" y="104" text-anchor="middle" class="fx-t-sm">signature + flag byte</text>
<line x1="140" y1="90" x2="172" y2="90" class="fx-line" marker-end="url(#sighash-en-ah1)"/>
<line x1="305" y1="90" x2="337" y2="90" class="fx-line" marker-end="url(#sighash-en-ah1)"/>
<line x1="460" y1="90" x2="492" y2="90" class="fx-line" marker-end="url(#sighash-en-ah1)"/>
<text x="340" y="180" text-anchor="middle" class="fx-t-sm">A verifying node repeats the first two boxes itself, then checks the signature against its own z.</text>
</svg>
<figcaption>Figure 1 · The signature covers z, and z covers only the fields the rule and flag select. Whatever is left out can change without anyone noticing.</figcaption>
</figure>

The **flag byte** is the last byte of every signature, and it says how much of the transaction was selected. Alice's real signatures both end in `01`, which is **SIGHASH_ALL**: “everything”. There are three base flags and one modifier:

| Flag | Byte | In plain words, the signer says… |
|---|---|---|
| ALL | `01` | “I approve exactly these inputs and exactly these outputs.” |
| NONE | `02` | “I approve spending these inputs; I don't care where the money goes.” |
| SINGLE | `03` | “I approve these inputs and the one output with the same index as mine.” |
| … \| ANYONECANPAY | `+0x80` | “…and of the inputs, I only care about my own. Others may add theirs.” |

That gives six combinations: `01`, `02`, `03`, `81`, `82`, `83`. Almost every everyday transaction uses ALL. The other five exist because some cooperative transactions need other people to be able to add or change parts.

> [!THINK] A school raises money for a new roof: one output of 1 BTC to the builder. Alice pledges 45,000 sats by signing an input with ALL|ANYONECANPAY. Can the organizer grab those 45,000 sats before the 1 BTC is raised?
> Think about which fields Alice's signature fixes.
> ---
> No. Alice's signature commits to **all the outputs**: 1 BTC to the builder, nothing else. It does not commit to the other inputs, so anyone may add theirs. But a transaction whose inputs total less than its outputs is invalid. Until pledges reach 1 BTC plus the fee, the transaction cannot be mined, and no one can change the output to pay themselves without breaking every pledge. That is a trustless crowdfunding contract made of nothing but a flag byte.

## @mechanics
### ① The original algorithm (2009–today, for legacy inputs)

For P2PK, P2PKH, and non-SegWit P2SH inputs, nodes still use Satoshi's original method. To sign input $i$:

1. Copy the transaction.
2. Empty the scriptSig of every input.
3. Into input $i$'s scriptSig slot, put the **scriptCode**: the locking script of the coin being spent (minus any `OP_CODESEPARATOR` parts).
4. Apply the flag: NONE removes all outputs and zeroes the other inputs' sequence numbers; SINGLE keeps only output $i$ (blanking the ones before it) and zeroes the other sequences; ANYONECANPAY keeps only input $i$.
5. Serialize the copy, append the flag as 4 bytes, and hash twice.

$$
z_{\text{legacy}} = \HASH\big(\text{tx}_{\text{copy}} \,\|\, \text{flag}_{\text{4 B, LE}}\big)
$$

- $\text{tx}_{\text{copy}}$: the modified copy from steps 1–4, serialized without witness data;
- $\text{flag}_{\text{4 B, LE}}$: the flag as a 4-byte little-endian integer (`01000000` for ALL);
- $\HASH$: SHA-256 applied twice; $z_{\text{legacy}}$ is the 32-byte result that ECDSA signs.

> [!EXAMPLE] Block 170, recomputed
> For Satoshi's 2009 payment to Hal, the copy is the whole 275-byte transaction with the input's scriptSig replaced by the 67-byte P2PK lock `41 0411db93…b412a3 ac`, followed by `01000000`. Its SHA256d is `7a05c614…220bcb19`. Satoshi's signature verifies against exactly this number, as the [[script]] demo shows. Notice what is *missing*: the amount of the coin being spent (50 BTC) appears nowhere in the copy. Legacy signatures never commit to the input amount.

### ② The quadratic-hashing problem

Look at step 5 again: for **every** input, the node hashes a copy of **the whole transaction**. A transaction with $n$ inputs is about $n$ times bigger than a one-input one, and the node hashes it $n$ times. The work grows with the square of the input count:

$$
\begin{aligned}
C_{\text{legacy}} &\approx n \times (41n + 100)\ \text{bytes} \\
\text{vs.}\qquad C_{\text{BIP143}} &\approx 222\,n\ \text{bytes}
\end{aligned}
$$

- $n$: the number of inputs (two outputs assumed);
- $41n$: each input's skeleton in the copy (32-byte txid, 4-byte index, 1-byte empty script length, 4-byte sequence);
- $100$: the rest of the copy (version, the 25-byte scriptCode, outputs, locktime, flag);
- $222\,n$: BIP143's cost (next section): 40 bytes per input for the shared hashes, plus one 182-byte preimage per input.

> [!EXAMPLE] One block-sized transaction
> A 1 MB transaction of ordinary legacy P2PKH inputs holds about $n \approx 6{,}756$ of them. Each input's copy is about $41 \times 6{,}756 + 100 \approx 277{,}000$ bytes, so validating the transaction means hashing about $6{,}756 \times 277{,}000 \approx 1.87 \times 10^{9}$ bytes: **almost 2 GB of SHA-256 for one megabyte of data**. BIP143 would hash about $222 \times 6{,}756 \approx 1.5$ MB for the same transaction.

> [!HISTORY] When this stopped being theoretical
> In July 2015 a mining pool included a single transaction of about 1 MB that swept thousands of tiny outputs; it was widely reported to take ordinary nodes tens of seconds to validate. Deliberately crafted transactions, with many signature checks per input, could be far worse, and a 2013 vulnerability report (CVE-2013-2292) estimated minutes on the hardware of the time. Policy has since kept such transactions out of the mempool: standard transactions are capped at 100,000 vbytes, and since Core 29.1 a transaction may carry at most 2,500 legacy signature operations, “to prepare for a possible BIP54 deployment”. BIP54, the proposed consensus cleanup, would make a similar limit a consensus rule; as of Sept 2026 it is not activated.

::demo[sighash-quadratic]

### ③ BIP143: SegWit's digest (2017)

SegWit introduced a new signing algorithm for version-0 witness inputs, specified in BIP143. It fixes two problems at once. Instead of re-serializing the transaction per input, it hashes the shared parts **once** and builds a fixed-size preimage per input:

$$
\begin{aligned}
\text{preimage} = {} & \text{nVersion} \,\|\, \text{hashPrevouts} \,\|\, \text{hashSequence} \\
& \|\, \text{outpoint} \,\|\, \text{scriptCode} \,\|\, \text{amount} \\
& \|\, \text{nSequence} \,\|\, \text{hashOutputs} \\
& \|\, \text{nLockTime} \,\|\, \text{flag}
\end{aligned}
$$

- $\text{hashPrevouts}$: SHA256d of all inputs' outpoints (zeros under ANYONECANPAY);
- $\text{hashSequence}$: SHA256d of all inputs' sequence numbers (zeros unless the flag is plain ALL);
- $\text{outpoint}$, $\text{scriptCode}$, $\text{amount}$, $\text{nSequence}$: this input's own coin, its lock, **its value**, and its sequence;
- $\text{hashOutputs}$: SHA256d of all outputs (ALL), of the output with this input's index (SINGLE), or zeros (NONE);
- $\text{nVersion}$, $\text{nLockTime}$, $\text{flag}$: 4 bytes each.

The digest is $z = \HASH(\text{preimage})$. For a P2WPKH input the preimage is always 182 bytes.

> [!ALICE] Input 0 of Alice's transaction, field by field
> | Field | Bytes | Alice's value |
> |---|---|---|
> | nVersion | 4 | `02000000` |
> | hashPrevouts | 32 | `ee3f7489…3e79949e` (both of Alice's outpoints) |
> | hashSequence | 32 | `957879fd…db69a098` (both `fffffffd`) |
> | outpoint | 36 | `b3649f35…4b8532c8` + `01000000` (coin `c832…64b3:1`) |
> | scriptCode | 26 | `19 76a914 5d49b61f…9668a6f6 88ac` (the implied P2PKH lock) |
> | amount | 8 | `8038010000000000` = 80,000 sats |
> | nSequence | 4 | `fdffffff` |
> | hashOutputs | 32 | `8b6ff7e4…8aec12f2` (Bob's 100,000 + Alice's 23,955) |
> | nLockTime | 4 | `00000000` |
> | flag | 4 | `01000000` (ALL) |
>
> $4 + 32 + 32 + 36 + 26 + 8 + 4 + 32 + 4 + 4 = 182$ bytes, and $\HASH(\text{preimage}) =$ `d83c6861…7a966492`, exactly the digest stored in `_cast.js` that Alice's real signature verifies against.

The second fix is the **amount** field. A legacy signer cannot know from the transaction alone how much it is spending, because input values are not written in the spending transaction ([[utxo]]). An offline hardware wallet could therefore be told a false input value, compute a wrong fee, and sign anyway. With BIP143, the amount is inside the digest: sign with a false amount and the signature is simply invalid on the network, because nodes use the real value.

BIP143 still commits only to **this input's** amount, though. In 2020 it was shown that a hardware wallet could be tricked into signing two versions of the same transaction, each lying about a *different* input's amount, and the attacker could combine the two valid signatures into one transaction that overpays the fee. Wallets responded by requiring the full previous transactions for every input, which the PSBT workflow carries ([[psbt]]). Taproot fixed the root cause, as ⑤ shows.

### ④ The flags in practice, and the SINGLE bug

The same rules can be summed up as a coverage matrix. The main demo below computes it live, by hashing each possible edit of Alice's transaction under each flag with the real BIP143 algorithm.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Which fields each sighash flag commits to">
<text x="8" y="26" class="fx-t-b">field ↓ / flag →</text>
<text x="275" y="26" text-anchor="middle" class="fx-t-b">ALL</text><text x="345" y="26" text-anchor="middle" class="fx-t-b">NONE</text><text x="415" y="26" text-anchor="middle" class="fx-t-b">SINGLE</text>
<text x="485" y="20" text-anchor="middle" class="fx-t-sm">ALL</text><text x="485" y="34" text-anchor="middle" class="fx-t-sm">|ACP</text>
<text x="555" y="20" text-anchor="middle" class="fx-t-sm">NONE</text><text x="555" y="34" text-anchor="middle" class="fx-t-sm">|ACP</text>
<text x="625" y="20" text-anchor="middle" class="fx-t-sm">SINGLE</text><text x="625" y="34" text-anchor="middle" class="fx-t-sm">|ACP</text>
<text x="8" y="67" class="fx-t">version, locktime</text>
<text x="8" y="103" class="fx-t">my coin, amount, sequence</text>
<text x="8" y="139" class="fx-t">other inputs' coins</text>
<text x="8" y="175" class="fx-t">other inputs' sequences</text>
<text x="8" y="211" class="fx-t">output with my index</text>
<text x="8" y="247" class="fx-t">all other outputs</text>
<rect x="245" y="48" width="60" height="28" rx="5" class="fx-ok"/><rect x="315" y="48" width="60" height="28" rx="5" class="fx-ok"/><rect x="385" y="48" width="60" height="28" rx="5" class="fx-ok"/><rect x="455" y="48" width="60" height="28" rx="5" class="fx-ok"/><rect x="525" y="48" width="60" height="28" rx="5" class="fx-ok"/><rect x="595" y="48" width="60" height="28" rx="5" class="fx-ok"/>
<rect x="245" y="84" width="60" height="28" rx="5" class="fx-ok"/><rect x="315" y="84" width="60" height="28" rx="5" class="fx-ok"/><rect x="385" y="84" width="60" height="28" rx="5" class="fx-ok"/><rect x="455" y="84" width="60" height="28" rx="5" class="fx-ok"/><rect x="525" y="84" width="60" height="28" rx="5" class="fx-ok"/><rect x="595" y="84" width="60" height="28" rx="5" class="fx-ok"/>
<rect x="245" y="120" width="60" height="28" rx="5" class="fx-ok"/><rect x="315" y="120" width="60" height="28" rx="5" class="fx-ok"/><rect x="385" y="120" width="60" height="28" rx="5" class="fx-ok"/><rect x="455" y="120" width="60" height="28" rx="5" class="fx-box2"/><rect x="525" y="120" width="60" height="28" rx="5" class="fx-box2"/><rect x="595" y="120" width="60" height="28" rx="5" class="fx-box2"/>
<rect x="245" y="156" width="60" height="28" rx="5" class="fx-ok"/><rect x="315" y="156" width="60" height="28" rx="5" class="fx-box2"/><rect x="385" y="156" width="60" height="28" rx="5" class="fx-box2"/><rect x="455" y="156" width="60" height="28" rx="5" class="fx-box2"/><rect x="525" y="156" width="60" height="28" rx="5" class="fx-box2"/><rect x="595" y="156" width="60" height="28" rx="5" class="fx-box2"/>
<rect x="245" y="192" width="60" height="28" rx="5" class="fx-ok"/><rect x="315" y="192" width="60" height="28" rx="5" class="fx-box2"/><rect x="385" y="192" width="60" height="28" rx="5" class="fx-ok"/><rect x="455" y="192" width="60" height="28" rx="5" class="fx-ok"/><rect x="525" y="192" width="60" height="28" rx="5" class="fx-box2"/><rect x="595" y="192" width="60" height="28" rx="5" class="fx-ok"/>
<rect x="245" y="228" width="60" height="18" rx="5" class="fx-ok"/><rect x="315" y="228" width="60" height="18" rx="5" class="fx-box2"/><rect x="385" y="228" width="60" height="18" rx="5" class="fx-box2"/><rect x="455" y="228" width="60" height="18" rx="5" class="fx-ok"/><rect x="525" y="228" width="60" height="18" rx="5" class="fx-box2"/><rect x="595" y="228" width="60" height="18" rx="5" class="fx-box2"/>
<text x="275" y="67" text-anchor="middle" class="fx-t-ok">✓</text><text x="345" y="67" text-anchor="middle" class="fx-t-ok">✓</text><text x="415" y="67" text-anchor="middle" class="fx-t-ok">✓</text><text x="485" y="67" text-anchor="middle" class="fx-t-ok">✓</text><text x="555" y="67" text-anchor="middle" class="fx-t-ok">✓</text><text x="625" y="67" text-anchor="middle" class="fx-t-ok">✓</text>
<text x="275" y="103" text-anchor="middle" class="fx-t-ok">✓</text><text x="345" y="103" text-anchor="middle" class="fx-t-ok">✓</text><text x="415" y="103" text-anchor="middle" class="fx-t-ok">✓</text><text x="485" y="103" text-anchor="middle" class="fx-t-ok">✓</text><text x="555" y="103" text-anchor="middle" class="fx-t-ok">✓</text><text x="625" y="103" text-anchor="middle" class="fx-t-ok">✓</text>
<text x="275" y="139" text-anchor="middle" class="fx-t-ok">✓</text><text x="345" y="139" text-anchor="middle" class="fx-t-ok">✓</text><text x="415" y="139" text-anchor="middle" class="fx-t-ok">✓</text><text x="485" y="139" text-anchor="middle" class="fx-t-sm">—</text><text x="555" y="139" text-anchor="middle" class="fx-t-sm">—</text><text x="625" y="139" text-anchor="middle" class="fx-t-sm">—</text>
<text x="275" y="175" text-anchor="middle" class="fx-t-ok">✓</text><text x="345" y="175" text-anchor="middle" class="fx-t-sm">—</text><text x="415" y="175" text-anchor="middle" class="fx-t-sm">—</text><text x="485" y="175" text-anchor="middle" class="fx-t-sm">—</text><text x="555" y="175" text-anchor="middle" class="fx-t-sm">—</text><text x="625" y="175" text-anchor="middle" class="fx-t-sm">—</text>
<text x="275" y="211" text-anchor="middle" class="fx-t-ok">✓</text><text x="345" y="211" text-anchor="middle" class="fx-t-sm">—</text><text x="415" y="211" text-anchor="middle" class="fx-t-ok">✓</text><text x="485" y="211" text-anchor="middle" class="fx-t-ok">✓</text><text x="555" y="211" text-anchor="middle" class="fx-t-sm">—</text><text x="625" y="211" text-anchor="middle" class="fx-t-ok">✓</text>
<text x="275" y="242" text-anchor="middle" class="fx-t-ok">✓</text><text x="345" y="242" text-anchor="middle" class="fx-t-sm">—</text><text x="415" y="242" text-anchor="middle" class="fx-t-sm">—</text><text x="485" y="242" text-anchor="middle" class="fx-t-ok">✓</text><text x="555" y="242" text-anchor="middle" class="fx-t-sm">—</text><text x="625" y="242" text-anchor="middle" class="fx-t-sm">—</text>
</svg>
<figcaption>Figure 2 · BIP143 coverage. ✓ = committed (changing it breaks the signature); — = free to change. “My coin, amount, sequence” and “version, locktime” are always committed; the flags only decide about other inputs and the outputs.</figcaption>
</figure>

Real uses of the unusual flags:

- **ALL|ANYONECANPAY: crowdfunding.** Everyone signs the same fixed outputs and contributes one input each; the transaction becomes valid when enough money is in (the THINK above).
- **SINGLE|ANYONECANPAY: offers and swaps.** A seller signs “my coin goes in, and output #0 pays me 500,000 sats”, leaving everything else open. A buyer adds inputs to pay and an output to receive the coin, and broadcasts. PSBT-based marketplaces for ordinal inscriptions and atomic swaps work this way.
- **NONE: a blank cheque.** The signer approves spending but not the destination, so whoever holds the signed transaction can send the money anywhere. It is rarely used, and it is dangerous unless another input's ALL signature fixes the outputs.

> [!WARN] The SIGHASH_SINGLE bug
> In the legacy algorithm, SINGLE on input $i$ keeps output $i$. But what if there is **no** output $i$, because the transaction has more inputs than outputs? Satoshi's code did not return an error. It returned the number 1 as the digest ($z = \texttt{0x00…01}$) and let the signer sign that. A signature over the constant 1 is valid in *any* transaction with the same condition, so anyone who sees one can reuse it to spend the coin. Because it is consensus behavior, it can never be removed for legacy inputs; wallets simply must never produce such signatures. BIP143 hashes zeros for the outputs in this case, so the signature still commits to everything else, and BIP341 makes it outright invalid.

### ⑤ BIP341: Taproot's digest (2021)

Taproot (activated 2021-11-14, block 709,632) brought a third algorithm. Its main changes:

- **All amounts and all locks.** Unless ANYONECANPAY is set, the digest commits to the value **and** the scriptPubKey of *every* input being spent (as `sha_amounts` and `sha_scriptpubkeys`). A signer that has these lists can compute the exact fee, and the 2020 two-signature trick stops working.
- **Tagged hashing.** The digest is $z = \Hash_{\text{TapSighash}}(\text{0x00} \,\|\, \text{fields})$, a SHA-256 with a domain-specific prefix (BIP340's tagged hash), so a Taproot digest can never collide with a digest from another context.
- **SIGHASH_DEFAULT (`0x00`).** It means “ALL” and is signalled by leaving the flag byte off, giving 64-byte Schnorr signatures instead of 65 bytes. Undefined flag values are invalid, not silently accepted.
- **Script-path details.** When spending through a script, the digest also commits to which leaf of the script tree is used and to the annex, if present ([[taproot]]).

### ⑥ Beyond the six flags: rebinding signatures

Every flag above commits to the signer's own **outpoint**, so a signature can only ever spend that one coin. Some layer-two designs would like signatures that can be re-attached to a different coin with the same lock, so that an updated channel state can spend whichever earlier state was published. That is **SIGHASH_ANYPREVOUT**.

> [!FACT] ANYPREVOUT and friends, as of Sept 2026
> SIGHASH_ANYPREVOUT (BIP118) is a **Draft**, not activated. It would enable LN-Symmetry (formerly “eltoo”), a simpler Lightning channel design without penalty transactions. Related proposals, such as OP_CHECKTEMPLATEVERIFY (BIP119) and OP_CHECKSIGFROMSTACK (BIP348), are also Drafts. Nothing has activated since Taproot; [[covenants]] weighs the arguments for and against, and [[payment-channels]] shows the channel designs that exist today.

## @analogy
Think of a **cheque with tear-off sections**. A normal cheque (ALL) fixes everything: the account it is drawn on, the payee, the amount, and the date, all under one signature. Change any of it and the bank rejects it.

Now imagine you could tear off parts *before* signing. Tear off the payee line and you have a blank cheque (NONE): anyone holding it may write in their own name. Sign only your own contribution plus the fixed payee and amount, and leave room for other people's contributions on the same form (ALL|ANYONECANPAY): a group gift that can't be cashed until the total is reached. Sign only “this coin of mine, in exchange for that payment to me” (SINGLE|ANYONECANPAY): an offer anyone can complete.

The bank clerk in this story is every Bitcoin node. It doesn't guess what you meant. It rebuilds the exact sections you signed, according to the tear-off code printed in the corner (the flag byte), and checks your signature against them.

The analogy breaks in two ways. A torn cheque shows visibly what is missing, while a Bitcoin digest is a 32-byte hash that reveals nothing about which fields went in; you only know from the flag and the algorithm. And the “forged cheque” danger is not bad handwriting: it is a digest that commits to too little, like the legacy SINGLE bug or a legacy input amount that nobody signed.

## @misconceptions
- **“A signature signs the whole transaction.”** — It signs a 32-byte digest of selected fields. With ALL that covers almost everything, but never the other inputs' scriptSigs or witnesses (they cannot sign themselves), and under other flags much less.
- **“The input amount is always part of what you sign.”** — Not for legacy inputs: the amount is not written in the spending transaction, and the 2009 digest doesn't include it. BIP143 added this input's amount; BIP341 added every input's amount and lock.
- **“Legacy and SegWit only differ in where the signature is stored.”** — They use different digest algorithms. SegWit's avoids quadratic hashing and commits to the amount; Taproot's commits to even more.
- **“SIGHASH_NONE is useless and harmless.”** — It is rarely useful and genuinely dangerous: a NONE signature lets whoever holds the transaction choose the outputs.
- **“Any flag can be combined with any output count.”** — Legacy SINGLE with no matching output signs the constant 1 and exposes the coin to theft; Taproot rejects that case outright.
- **“ANYPREVOUT is already used by Lightning.”** — As of Sept 2026 it is a Draft proposal. Today's Lightning channels use ALL signatures and penalty transactions.

## @takeaways
- ECDSA and Schnorr sign a **digest** $z$, not the raw transaction; the algorithm (legacy, BIP143, BIP341) and the **flag byte** decide which fields $z$ commits to.
- The six flags (ALL, NONE, SINGLE, each optionally with ANYONECANPAY) let cooperative transactions leave chosen parts open: crowdfunding uses ALL|ACP, offers and swaps SINGLE|ACP.
- Legacy hashing costs about $n(41n + 100)$ bytes for $n$ inputs, which is quadratic; BIP143 caches shared hashes, costing about $222n$.
- BIP143's 182-byte preimage commits to this input's **amount**; for Alice's input 0 it hashes to `d83c6861…7a966492`. BIP341 commits to all inputs' amounts and scripts.
- Edge cases matter: the legacy SIGHASH_SINGLE bug signs the constant 1; proposals such as ANYPREVOUT (Draft) would add new, rebindable signatures.

## @quiz
1. Alice signs input 0 with SIGHASH_ALL. After that, Mallory changes Bob's output from 100,000 to 90,000 sats. What happens?
   - [ ] Nothing: signatures only cover inputs
   - [x] The digest changes, so Alice's signature no longer verifies and the transaction is invalid
   - [ ] The transaction is valid but the extra 10,000 sats go to Alice
   - [ ] Nodes accept it but flag it as suspicious
   > Under ALL, hashOutputs covers every output. Any change produces a different $z$, and a signature over the old $z$ fails verification.
2. Why does legacy signature hashing make validation cost grow with the square of the number of inputs?
   - [ ] Each signature must be checked against every other signature
   - [x] For each of the $n$ inputs, the node hashes a copy of the whole transaction, which itself grows with $n$
   - [ ] Legacy signatures are $n$ times longer
   - [ ] The number of outputs doubles with each input
   > $n$ inputs × a copy of size about $41n$ bytes ≈ $41n^2$. BIP143 hashes the shared parts once and each input's small preimage separately, which is linear.
3. What problem does committing to the input **amount** (BIP143) solve for hardware wallets?
   - [ ] It makes signatures shorter
   - [ ] It lets the wallet skip checking the outputs
   - [x] A signer lied to about the amount produces a signature that is invalid on the network, so it can't be tricked into paying a hidden fee this way
   - [ ] It hides the amount from chain observers
   > The legacy digest doesn't include input values, so a signer had to trust whoever told it the amounts. With the amount inside the digest, a wrong amount means a wrong $z$ and a worthless signature.
4. Carol wants to sell one coin for exactly 500,000 sats to whoever pays first, without knowing the buyer. Which flag suits Carol's signature?
   - [ ] ALL
   - [ ] NONE
   - [ ] ALL|ANYONECANPAY
   - [x] SINGLE|ANYONECANPAY
   > Carol's signature commits to Carol's own input and the matching output that pays Carol 500,000 sats, leaving other inputs and outputs open for the buyer to add. ALL would fix the buyer's parts in advance; NONE would let anyone redirect the coin.
5. In the legacy algorithm, what goes wrong when input 2 signs with SIGHASH_SINGLE in a transaction that has only 2 outputs (indices 0 and 1)?
   - [ ] The node picks output 1 instead
   - [ ] The transaction is rejected by consensus
   - [x] The digest becomes the constant 1, so the signature can be reused by anyone in another such transaction
   - [ ] The signature commits to all outputs instead
   > With no output 2, Satoshi's code returned 1 as the “hash”. A signature over a constant isn't tied to any transaction. BIP143 hashes zeros instead, and BIP341 makes the case invalid.

## @further
- [BIP143: Transaction signature verification for version 0 witness program](https://github.com/bitcoin/bips/blob/master/bip-0143.mediawiki) — the preimage format, the quadratic-hashing motivation and test vectors.
- [BIP341: Taproot, the signature message section](https://github.com/bitcoin/bips/blob/master/bip-0341.mediawiki) — how Taproot commits to all amounts and scriptPubKeys.
- [Bitcoin wiki: Common Vulnerabilities and Exposures](https://en.bitcoin.it/wiki/Common_Vulnerabilities_and_Exposures) — CVE-2013-2292 (slow-to-verify transactions) and the other consensus bugs mentioned here.
- [Bitcoin Optech: SIGHASH_ANYPREVOUT](https://bitcoinops.org/en/topics/sighash_anyprevout/) — the rebindable-signature proposal and LN-Symmetry.
- [BIP118: SIGHASH_ANYPREVOUT for Taproot scripts](https://github.com/bitcoin/bips/blob/master/bip-0118.mediawiki) — the Draft specification.
- [Bitcoin wiki: OP_CHECKSIG](https://en.bitcoin.it/wiki/OP_CHECKSIG) — the legacy algorithm step by step, including the SINGLE quirk.

## @next
Every rule in this lesson assumed a transaction that can be mined *now*. But nLockTime and nSequence were in every digest too: what are they for? The next lesson, [[timelocks]], shows how those two fields, plus two opcodes, create coins that can only move after a date, a block height, or a delay — the building block of inheritance plans and payment channels.
