---
id: covenants
prereqs: script, sighash, timelocks, taproot, forks, l2-spectrum
demo: covenants
---

# Covenants and the Next Soft Fork: CTV, OP_CAT and BitVM

## @hook
Every Bitcoin lock today asks one question: **who** may spend this coin? A covenant would let the lock also decide **how**: where the coins may go next, and how long they must wait on the way. That one step makes theft-resistant vaults possible, and it is the most argued-about soft fork since Taproot. As of Sept 2026, none of the proposals is active.

## @bridge
[[data-on-chain]] showed today's rules allowing more than their designers imagined; this lesson looks at extending them on purpose. In [[script]] every output got a programmable lock, [[timelocks]] added “not before”, [[sighash]] showed exactly which bytes a signature covers, and [[taproot]] hid many locks behind one key. All of them still only answer *who* may spend. This lesson asks what changes if a lock may also constrain the **next transaction**: what that makes possible (vaults, congestion control, better layer-2s), which proposals exist, how BitVM gets part of the way with today's opcodes, and why nothing has activated. It forges Key ① — Ownership (ownership you can program, including theft protection) and exercises Key ③ — Rules (how Bitcoin decides whether to change at all, see [[forks]]).

## @intuition
### Today's locks check the key, never the destination

> [!ALICE] Alice's savings
> Alice has saved 0.5 BTC (50,000,000 sats, about USD 50,000 at the course's illustrative price). For convenience the key sits in a phone wallet. Alice's real fear is not losing the phone; it is malware quietly copying the key. With a copy, Mallory produces a perfectly valid signature, and every node on Earth will happily relay a transaction that sends all 0.5 BTC to Mallory.

Look again at what Script can check ([[script]]): a signature, a hash preimage, a block height or a coin's age. Every one of these is a question about the **spender**. None of them looks at the **spending transaction's outputs**. Once the lock is opened, the coins may go anywhere. The lock is a bouncer who checks your ID at the door and never asks where you are going.

A **covenant** is a condition on the future: “this coin may only be spent *into* this particular shape of transaction”. Examples:

- “Only to this list of addresses.”
- “Only after first passing through a waiting room of 144 blocks.”
- “Only into an output that carries the same rules again.”

The word comes from property law, where a covenant on a house can bind every future owner (“no building above two floors”). In Bitcoin it means a spending rule that reaches past the current spender.

### A vault: a waiting room with an emergency exit

The flagship use is a **vault**. Alice's coins sit in an output whose only allowed spend is an *unvault* transaction. Unvaulting is public and anyone can trigger it, but the coins then wait in a second output for a fixed delay $\Delta$ (say 144 blocks, about one day). During the delay there is exactly one other way out: a **recovery transaction** that sends everything to Alice's cold key, a key kept on paper in a safe.

<figure>
<svg viewBox="0 0 700 260" role="img" aria-label="Vault flow: vault output, unvault output, then either a delayed hot-key withdrawal or an immediate recovery to the cold key">
<defs><marker id="covenants-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="98" width="160" height="64" rx="10" class="fx-hl"/>
<text x="90" y="124" text-anchor="middle" class="fx-t-b">① Vault output</text>
<text x="90" y="144" text-anchor="middle" class="fx-t-sm">0.5 BTC · only → U</text>
<line x1="170" y1="130" x2="232" y2="130" class="fx-line" marker-end="url(#covenants-en-ah1)"/>
<text x="201" y="120" text-anchor="middle" class="fx-t-sm">tx U</text>
<rect x="236" y="98" width="190" height="64" rx="10" class="fx-blue"/>
<text x="331" y="124" text-anchor="middle" class="fx-t-b">② Unvault output</text>
<text x="331" y="144" text-anchor="middle" class="fx-t-sm">public: the alarm rings</text>
<path d="M426,112 C455,80 460,60 486,58" class="fx-line fx-dash" marker-end="url(#covenants-en-ah1)"/>
<path d="M426,148 C455,180 460,200 486,202" class="fx-line-ok" marker-end="url(#covenants-en-ah1)"/>
<rect x="490" y="28" width="200" height="60" rx="10" class="fx-box"/>
<text x="590" y="52" text-anchor="middle" class="fx-t-b">③a After Δ blocks</text>
<text x="590" y="72" text-anchor="middle" class="fx-t-sm">hot key → any address</text>
<rect x="490" y="172" width="200" height="60" rx="10" class="fx-ok"/>
<text x="590" y="196" text-anchor="middle" class="fx-t-b">③b Any time: tx R</text>
<text x="590" y="216" text-anchor="middle" class="fx-t-sm">everything → cold key</text>
<text x="436" y="44" text-anchor="middle" class="fx-t-bad">Mallory waits here</text>
<text x="420" y="234" text-anchor="middle" class="fx-t-ok">no signature needed</text>
<text x="90" y="200" text-anchor="middle" class="fx-t-sm">direct spend to Mallory:</text>
<text x="90" y="218" text-anchor="middle" class="fx-t-bad">rejected by the covenant</text>
</svg>
<figcaption>Figure 1 · A vault turns “one stolen key = all coins gone” into a race Alice is set up to win. Notice two things: the delay starts when U confirms, not when the coins were deposited, and U itself is a public warning.</figcaption>
</figure>

Replay the theft. Mallory has the hot key, but the vault output refuses any spend except U. So Mallory broadcasts U, and it confirms. Now the coins sit in the unvault output, and the hot key only works after $\Delta$ blocks. Alice's wallet, or a paid monitoring service called a *watchtower*, sees a withdrawal Alice never started and broadcasts R. The coins land under the cold key; Mallory's day of waiting buys nothing.

Alice pays a price for this, too. Every normal withdrawal also waits a day and costs one extra transaction. **A vault trades speed for a second chance.** You can run the whole story, with real Script execution, in the vault simulator under “Try it yourself” below.

> [!THINK] Alice tries to build this today, without any covenant: “hot key, but only after the coin is 144 blocks old; cold key at any time” (`OP_IF 144 OP_CHECKSEQUENCEVERIFY OP_DROP <hot> OP_CHECKSIG OP_ELSE <cold> OP_CHECKSIG OP_ENDIF`). The coins have sat there for a month when Mallory steals the hot key. Is Alice protected?
> Predict before opening.
> ---
> No, for two reasons. First, a relative timelock counts from when **the coin** was confirmed ([[timelocks]]). After a month the coin is about 4,320 blocks old, far past 144, so Mallory spends at once. Second, there is no alarm: a transaction that fails its timelock is simply rejected by nodes and never appears on chain, so Mallory can wait silently. A real vault needs the delay to start at **the moment of withdrawal** and needs that moment to be public. Both require the coin to dictate what its *next* transaction looks like. That is a covenant.

### Why this is a soft-fork question

Script cannot read the spending transaction's outputs today, so every true covenant needs new consensus rules: a **soft fork**, which tightens what is valid so that old nodes keep following ([[forks]]). Bitcoin has had none since Taproot activated on 2021-11-14. The question is not just “would vaults be nice?” It is also “which of several competing designs, with which risks, and who agrees?” The rest of the lesson takes these one at a time.

## @mechanics
### ① What a covenant has to see: transaction introspection

To constrain the next transaction, a script must be able to **look at it**. This is called *introspection*. There are three families of ways to give Script that ability, plus one way to get around it:

<figure>
<svg viewBox="0 0 700 240" role="img" aria-label="Map of covenant proposals by mechanism">
<defs><marker id="covenants-en-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="20" width="160" height="180" rx="10" class="fx-hl"/>
<text x="90" y="44" text-anchor="middle" class="fx-t-b">Templates</text>
<text x="90" y="62" text-anchor="middle" class="fx-t-sm">commit to a hash</text>
<text x="90" y="78" text-anchor="middle" class="fx-t-sm">of the next tx</text>
<text x="90" y="112" text-anchor="middle" class="fx-t">CTV (BIP119)</text>
<text x="90" y="134" text-anchor="middle" class="fx-t">TEMPLATEHASH</text>
<text x="90" y="150" text-anchor="middle" class="fx-t-sm">(BIP446)</text>
<rect x="185" y="20" width="160" height="180" rx="10" class="fx-blue"/>
<text x="265" y="44" text-anchor="middle" class="fx-t-b">Signature tools</text>
<text x="265" y="62" text-anchor="middle" class="fx-t-sm">change what a</text>
<text x="265" y="78" text-anchor="middle" class="fx-t-sm">signature covers</text>
<text x="265" y="112" text-anchor="middle" class="fx-t">APO (BIP118)</text>
<text x="265" y="134" text-anchor="middle" class="fx-t">CSFS (BIP348)</text>
<rect x="360" y="20" width="160" height="180" rx="10" class="fx-purple"/>
<text x="440" y="44" text-anchor="middle" class="fx-t-b">General</text>
<text x="440" y="62" text-anchor="middle" class="fx-t-sm">rebuild or inspect</text>
<text x="440" y="78" text-anchor="middle" class="fx-t-sm">the tx in Script</text>
<text x="440" y="112" text-anchor="middle" class="fx-t">OP_CAT (BIP347)</text>
<text x="440" y="134" text-anchor="middle" class="fx-t">OP_CCV (BIP443)</text>
<rect x="535" y="20" width="155" height="180" rx="10" class="fx-box2"/>
<text x="612" y="44" text-anchor="middle" class="fx-t-b">No soft fork</text>
<text x="612" y="62" text-anchor="middle" class="fx-t-sm">work around it</text>
<text x="612" y="78" text-anchor="middle" class="fx-t-sm">with today's rules</text>
<text x="612" y="112" text-anchor="middle" class="fx-t">pre-signed txs</text>
<text x="612" y="134" text-anchor="middle" class="fx-t">BitVM</text>
<line x1="20" y1="222" x2="520" y2="222" class="fx-line-hl" marker-end="url(#covenants-en-ah2)"/>
<text x="270" y="216" text-anchor="middle" class="fx-t-sm">more expressive → more uses, and more to review</text>
</svg>
<figcaption>Figure 2 · The covenant proposals sorted by how they let a script see its future. As of Sept 2026 none is active on mainnet; OP_CAT's BIP is marked “Complete”, the others are Drafts.</figcaption>
</figure>

1. **Templates.** The output stores a hash of the exact transaction allowed to spend it. Simple to analyze, but everything must be fixed in advance. CTV is the leading example.
2. **Signature tools.** A signature always commits to some transaction data ([[sighash]]). Change *which* data (ANYPREVOUT, APO) or let a script check a signature over data it chooses (CHECKSIGFROMSTACK, CSFS), and signatures become a way to pin down transactions.
3. **General introspection.** Give Script enough raw tools to take a transaction apart and check any field, for example by re-enabling OP_CAT or adding a purpose-built opcode such as OP_CHECKCONTRACTVERIFY (OP_CCV).
4. **No fork.** Pre-sign the future transactions and delete the key, or verify computations after the fact with fraud proofs (BitVM, section ⑤).

A second axis matters as much as the mechanism: **recursion**. A *non-recursive* covenant fixes a finite tree of future transactions when the coin is created. A *recursive* covenant can require that the next output carry the same rule again, so the rule can travel forever. Recursion enables richer contracts (vaults that re-vault change, on-chain state machines), and it is also what worries skeptics most (section ⑥).

### ② CTV: committing to the next transaction's shape

**OP_CHECKTEMPLATEVERIFY** (CTV, BIP119, Jeremy Rubin) redefines the unused opcode OP_NOP4 (byte `0xb3`). The script `<32-byte hash> OP_CHECKTEMPLATEVERIFY` succeeds only if the spending transaction hashes to exactly that value. The hash, called the **default template hash**, is:

$$
h_{\text{CTV}} = \SHA\big(\text{ver} \,\|\, \text{lock} \,\|\, n_{\text{in}} \,\|\, \SHA(\text{seqs}) \,\|\, n_{\text{out}} \,\|\, \SHA(\text{outs}) \,\|\, i\big)
$$

- $\text{ver}$, $\text{lock}$: the transaction's nVersion and nLockTime, 4 bytes each;
- $n_{\text{in}}$, $n_{\text{out}}$: the number of inputs and outputs, 4 bytes each;
- $\SHA(\text{seqs})$: one SHA-256 over every input's nSequence (this is how a template can require a relative timelock);
- $\SHA(\text{outs})$: one SHA-256 over every output, amount *and* scriptPubKey;
- $i$: the index of the input being checked, 4 bytes;
- $\|$: concatenation. If any input has a non-empty scriptSig, a hash of all scriptSigs is inserted too; SegWit spends never need it.

> [!EXAMPLE] Alice's unvault template, byte by byte
> Alice's unvault transaction U has 1 input and 1 output. The preimage is $4 + 4 + 4 + 32 + 4 + 32 + 4 = 84$ bytes, and one SHA-256 turns it into the 32-byte hash stored in the vault output. The vault's locking script is therefore $1 + 32 + 1 = 34$ bytes: a push, the hash and the opcode. Now lower U's output by a single sat: that changes the 8-byte amount inside $\text{outs}$, so $\SHA(\text{outs})$ changes, so all 32 bytes of $h_{\text{CTV}}$ change, and the covenant refuses. Try it in the widget below.

<figure>
<svg viewBox="0 0 700 200" role="img" aria-label="The 84-byte CTV preimage and the fields it leaves out">
<rect x="40" y="40" width="28" height="36" class="fx-hl"/><rect x="68" y="40" width="28" height="36" class="fx-hl"/><rect x="96" y="40" width="28" height="36" class="fx-blue"/>
<rect x="124" y="40" width="224" height="36" class="fx-teal"/><rect x="348" y="40" width="28" height="36" class="fx-blue"/><rect x="376" y="40" width="224" height="36" class="fx-purple"/><rect x="600" y="40" width="28" height="36" class="fx-hl"/>
<text x="54" y="30" text-anchor="middle" class="fx-t-sm">ver</text><text x="82" y="30" text-anchor="middle" class="fx-t-sm">lock</text><text x="110" y="30" text-anchor="middle" class="fx-t-sm">#in</text>
<text x="236" y="63" text-anchor="middle" class="fx-t">SHA256(sequences)</text><text x="362" y="30" text-anchor="middle" class="fx-t-sm">#out</text>
<text x="488" y="63" text-anchor="middle" class="fx-t">SHA256(outputs)</text><text x="614" y="30" text-anchor="middle" class="fx-t-sm">idx</text>
<text x="334" y="98" text-anchor="middle" class="fx-t-sm">84 bytes → SHA-256 → the 32-byte template hash in the script</text>
<rect x="40" y="124" width="190" height="40" rx="8" class="fx-box2 fx-dash"/><text x="135" y="149" text-anchor="middle" class="fx-t">input outpoints</text>
<rect x="250" y="124" width="190" height="40" rx="8" class="fx-box2 fx-dash"/><text x="345" y="149" text-anchor="middle" class="fx-t">input amounts</text>
<rect x="460" y="124" width="190" height="40" rx="8" class="fx-box2 fx-dash"/><text x="555" y="149" text-anchor="middle" class="fx-t">witnesses</text>
<text x="345" y="186" text-anchor="middle" class="fx-t-bad">not committed</text>
</svg>
<figcaption>Figure 3 · What CTV pins down (top) and what it deliberately leaves free (bottom). Leaving out the outpoints lets a template be written before the coins that will fund it even exist.</figcaption>
</figure>

::demo[covenants-ctv]

What CTV **leaves out** matters as much as what it includes:

- **Input outpoints (txid:vout).** If the template committed to its own input, the funding output would need to contain a hash of a transaction that contains the funding output's txid: a circle no hash can close. Leaving outpoints out breaks the circle. The same fact makes CTV **non-recursive**: an output cannot require its spender to recreate *itself*, because that output would have to contain its own hash.
- **Input amounts.** The template fixes the outputs, so the fee is whatever is left over. This creates the famous **vault footgun**: send 0.3 BTC to a vault address whose template pays out 0.49999 BTC, and U can never be valid; the coins are stuck forever. Send 0.6 BTC, and the extra 0.1 BTC goes to the miner. The demo's “wrong-amount deposit” scenario shows both.

A second classic use is **congestion control**. An exchange owes 100 withdrawals during a fee spike. Paying them directly costs output space now; committing to them costs one output now and the rest later:

$$
v_{\text{now}} = 43\ \text{vB} \qquad \text{instead of} \qquad v_{\text{direct}} = n \times 31\ \text{vB}
$$

- $43\ \text{vB}$: one output holding a bare CTV script (8-byte amount, 1-byte length, 34-byte script);
- $n$: the number of payments; $31\ \text{vB}$ is one P2WPKH output.

With $n = 100$ at 50 sat/vB, the direct outputs take 3,100 vB (155,000 sats), while the commitment takes 43 vB (2,150 sats). The 100 payments are already irrevocably committed when that one output confirms; the tree of expansion transactions is broadcast later, when fees are low. Be honest about the trade: the expansion uses **somewhat more** block space in total (it adds internal tree nodes). Congestion control moves demand in time; it does not shrink it.

### ③ Vaults in detail: three designs and their weak spots

A vault needs two things: the delay must start at withdrawal time, and there must be a keyless or cold-key escape during the delay. Three ways to build it:

| Design | How the next transaction is forced | Weak spot |
|---|---|---|
| **Pre-signed** (works today) | Sign U and R in advance, then delete the deposit key | You must truly delete the key; amounts fixed at signing; losing the pre-signed file loses the coins |
| **CTV template** (needs CTV) | Hash of U in the vault output, hash of R in U's output | Amounts fixed in advance (the footgun above); fee fixed unless an anchor output is added |
| **Purpose-built** (OP_VAULT, now OP_CCV) | New opcodes carry the destination and amount forward | Largest consensus change; OP_VAULT (BIP345) was withdrawn in May 2025 in favor of OP_CCV (BIP443, Draft) |

The safety condition is a simple race. With delay $\Delta$ and Alice's reaction time $t_{\text{react}}$ (both in blocks):

$$
\text{Mallory succeeds} \iff t_{\text{react}} \ge \Delta
$$

- $\Delta$: the delay written into the unvault output, for example 144 blocks ≈ 24 hours;
- $t_{\text{react}}$: blocks from U's confirmation until R confirms. It includes noticing, broadcasting, and getting mined.

Alice should not rely on one watcher. If Alice hires $m$ independent watchtowers and each one misses a given window with probability $p$, then

$$
P(\text{theft}) = p^{\,m}
$$

With $p = 5\%$ and $m = 3$: $0.05^3 = 0.000125$, about 1 in 8,000. Keep the caveat in view: failures are rarely independent. Three watchtowers on the same cloud provider, or a fee spike that keeps R out of blocks, fail together. Because a CTV template fixes R's fee, practical designs add a small anchor output so R can be bumped with CPFP; Pay-to-Anchor (P2A) outputs have been standard since Bitcoin Core 28.0 ([[mempool]]).

Note the elegant property of R: it needs **no signature**. Its only destination is Alice's cold key, so anyone who broadcasts it helps Alice. A watchtower can hold R without holding any secret. (The flip side: Mallory can also trigger R, forcing a re-vault. That is an annoyance, not a theft.)

### ④ The other proposals, one by one

**APO: SIGHASH_ANYPREVOUT (BIP118).** A new sighash flag, usable in tapscript with a new key type, under which a signature does not commit to the outpoint it spends. Such a signature can be *rebound* to any output with the same script and amount. That is exactly what **LN-Symmetry** (also called eltoo) needs: each channel update can replace the previous one without penalty transactions ([[payment-channels]]). With a trick (a signature by a publicly known key), APO can also emulate CTV-style templates.

**CSFS: OP_CHECKSIGFROMSTACK (BIP348).** Checks a signature over an arbitrary message taken from the stack, not over the transaction. Alone it enables delegation (“any key Alice signs may spend this”) and oracle contracts. Combined with CTV it can emulate the part of APO that LN-Symmetry needs, which is why “CTV + CSFS” became a popular package.

**OP_CAT (BIP347).** Concatenates the top two stack items. It was in Satoshi's original Script and was disabled in 2010 along with several other opcodes after a string of bugs. The proposal re-enables it only inside tapscript, where the 520-byte limit on stack items keeps sizes bounded. On its own OP_CAT looks harmless. Combined with Schnorr signatures, it lets a script rebuild the transaction's own signature message and therefore read the transaction: general, even recursive, covenants. It also allows things like verifying Merkle proofs inside Script, and some researchers point out it would allow Lamport-style hash-based signature checks in Script (compare [[quantum]]).

> [!DEEP] The Schnorr trick behind OP_CAT covenants
> Take the public key $P = G$ (private key 1) and the nonce $R = G$. A BIP340 signature ([[schnorr]]) is then $(R, s)$ with $s = 1 + e$, where $e$ is the tagged hash of $R \,\|\, P \,\|\, m$ and $m$ is the transaction's signature message. The spender pushes the pieces of $m$ (version, outputs, and so on). The script glues them together with OP_CAT, hashes them with OP_SHA256 to get $e$, assembles $(R, s)$ itself and hands it to OP_CHECKSIG with key $G$. If the pieces lie about the real transaction, the signature fails. So the script has effectively read its own transaction. The remaining snag, computing $1 + e$ without 256-bit arithmetic, is dodged by grinding the transaction until $e$ ends in a convenient byte. Andrew Poelstra described this family of tricks in 2021.

**LNHANCE** is a bundle proposed by Brandon Black, reported to combine CTV, CSFS, OP_INTERNALKEY (BIP349) and OP_PAIRCOMMIT (BIP442). **OP_TEMPLATEHASH** (BIP446) and BIP448 (Taproot-native rebindable transactions) are newer template-style Drafts.

| Proposal | BIP | Status, as of Sept 2026 |
|---|---|---|
| CTV | 119 | Draft. A CTV-only activation client exists; miner signaling has been 0.00% |
| CSFS | 348 | Draft |
| OP_CAT | 347 | **Complete** (Mar 2026); no activation client; live only on signet via Bitcoin Inquisition |
| APO | 118 | Draft |
| OP_INTERNALKEY, OP_PAIRCOMMIT | 349, 442 | Draft |
| OP_TEMPLATEHASH / rebindable txs | 446 / 448 | Draft |
| OP_VAULT → OP_CCV | 345 → 443 | 345 withdrawn (May 2025), now Closed; 443 Draft |
| Consensus Cleanup | 54 | **Complete** (May 2026); no mainnet activation parameters |

Keep the vocabulary straight: a BIP marked “Complete” is a finished specification, not a rule anyone enforces. An activation client is software that *would* enforce a rule if enough miners signal, not an activation. Signet is a test network.

### ⑤ BitVM: verify instead of execute, with today's Script

**BitVM** (Robin Linus, 2023) asks a different question: if Script cannot *run* a big computation, can it at least *punish a lie about one*? It works optimistically. A **prover** claims “program $f$ on input $x$ gives $y$” and posts a bond. If nobody objects within a timeout, the claim stands. If a **challenger** objects, the two play a challenge–response game that narrows the disagreement down to one tiny step, small enough for Script to check. The cheater loses the bond.

The basic building block is the **Lamport bit commitment**. For each bit $i$ the prover chooses two random 32-byte secrets and publishes their hashes:

$$
h_{i,0} = \SHA(x_{i,0}), \qquad h_{i,1} = \SHA(x_{i,1})
$$

- $x_{i,0}$, $x_{i,1}$: secrets known only to the prover; revealing $x_{i,b}$ means “bit $i$ is $b$”;
- $h_{i,0}$, $h_{i,1}$: the public commitments, written into a script such as `OP_IF OP_SHA256 <h1> OP_EQUALVERIFY 1 OP_ELSE OP_SHA256 <h0> OP_EQUALVERIFY 0 OP_ENDIF`.

If the prover ever reveals **both** secrets for the same bit (saying 0 in one place and 1 in another), anyone holding the two preimages can satisfy a penalty script and take the bond. The same idea signs whole messages: a **Lamport one-time signature** on an $n$-bit message costs

$$
|\text{pk}| = 2n \times 32\ \text{bytes}, \qquad |\text{sig}| = n \times 32\ \text{bytes}
$$

For a 256-bit message hash that is 16,384 bytes of public key and 8,192 bytes of signature, versus 32 and 64 bytes for Schnorr: the signature is 128 times larger. Sign two different messages with one key and, for every bit where they differ, both secrets are public, so forgeries become possible. That is why it is *one-time*. Because it relies only on hash functions, it is also one of the oldest **post-quantum** signature ideas, a thread picked up in [[quantum]].

::demo[covenants-lamport]

**BitVM2** (2024) lets *anyone* act as challenger, which gives bridges a “1-of-N honest” assumption: the bridge is safe if at least one of N watchers is honest and online. As of Sept 2026, Citrea's **Clementine** is a BitVM2 bridge in production. Citrea reported in Aug 2026 that it had run for about six months and bridged a cumulative 150 BTC ([[l2-spectrum]]). The costs are real: large graphs of pre-signed transactions prepared by an n-of-n committee, heavy on-chain transactions if a dispute happens, and watchers who must stay online. Proponents argue that covenants (CTV, CSFS or CAT) would remove the pre-signing committee and shrink those costs. **BitVM is not a consensus change**: it proves how much can already be done, and it is also Exhibit A in the argument over whether more is needed.

### ⑥ The debate and the state of play

**The strongest case for covenants:**

- **Self-custody gets a second chance.** Vaults turn a stolen key into an alarm instead of a loss, without a trusted company in the middle.
- **Better layer-2s.** LN-Symmetry channels, channel factories, non-interactive Ark-style designs and trust-minimized bridges all become simpler or safer.
- **CTV is small and old.** It has been public since 2019, is non-recursive, and its hash is easy to analyze. Waiting forever is also a choice, and it has costs: users drift to custodians.

**The strongest case for caution:**

- **Unclear demand.** Skeptics ask for working products and users first; BitVM and pre-signed vaults show part of the value is reachable today.
- **Which one?** The design space is not settled. Picking CTV now might lock in a tool that APO, CCV or TEMPLATEHASH would make obsolete, and every opcode is forever.
- **Recursive covenants.** General introspection could let coins carry rules forever: for example “this coin may only go to whitelisted addresses”. Coins bound that way would be less *fungible*. Richer on-chain contracts could also create miner-extractable value (MEV), a pressure toward mining centralization ([[mining-attacks]]). (Counterpoint: a covenant binds only coins whose owner locks them in, and a regulator can already demand 2-of-2 co-signing today.)
- **Every soft fork is a risk.** New consensus code can hide bugs, and activation fights can split communities.

> [!FACT] As of Sept 2026
> Nothing has activated since Taproot (2021-11-14, block 709,632). In June 2025 an open letter organized by James O'Beirne (66 signatories by early July 2025) asked Bitcoin Core contributors to prioritize reviewing CTV + CSFS. On 2026-02-09 a pseudonymous developer (“1440000bytes”) posted a **CTV-only** activation client (it does not include CSFS): version bit 5, BIP9 window 2026-03-30 to 2027-03-30, threshold 90% (1,815 of 2,016 blocks), minimum activation height 1,001,952 (about May 2027). Miner signaling for it has been **0.00% in every tracked period**. OP_CAT's BIP is Complete but has no activation client. BIP54, the Consensus Cleanup (timewarp, slow-validation blocks, 64-byte transactions, duplicate coinbases), is Complete with no mainnet parameters; a Core pull request implements it on regtest only.

The August 2026 failure of the BIP-110 fork attempt, which produced two blocks and stalled with 2.53% signaling ([[governance]]), is a fresh reminder of how an activation without broad agreement tends to end. For now, Alice's practical options are the ones that need no fork: a 2-of-3 multisig ([[multisig]]) protects against a single stolen key, and Miniscript policies with timelocked recovery keys ([[descriptors]]) protect against *loss*. The covenant vault would add something those cannot: theft protection with **one** everyday key plus a public alarm.

## @analogy
A Bitcoin output today is like a **safe-deposit box with a key**. The bank checks that your key fits and then lets you walk out with whatever is inside, to wherever you like. Whoever holds a copy of the key walks out just as freely.

A covenant turns the box into a **box with a mandatory checkout desk**. The box itself says: “Contents may only leave through desk U.” Desk U announces every checkout on the lobby's public screen and holds the contents for 24 hours. During those 24 hours the owner, or any guard the owner has hired, can press a button that sends everything to a second vault across town, and that button needs no key. A thief with a copied key can still start a checkout, but only in full view of everyone, and with a day to spare for the owner to hit the button.

The template covenant (CTV) is the strictest version: the box's label lists the exact contents of the only allowed checkout receipt, down to the last cent. That is why depositing a different amount breaks it. General covenants (OP_CAT, CCV) are like letting each box carry its own small rulebook that every future box must copy, which is more flexible and exactly why some worry about rulebooks nobody can remove.

Where the analogy breaks: a real bank can change its rules and override a box. In Bitcoin, nobody can. Once a covenant rule is in consensus code, every node enforces it for every coin that opts in, forever. That permanence is why the argument is slow.

## @misconceptions
- **“CTV was activated in 2026.”** — No. An activation client was published in Feb 2026, but miner signaling has been 0.00%, and nothing has activated since Taproot in 2021. An activation client is not an activation.
- **“A timelock already gives you a vault.”** — A relative timelock counts from when the coin was confirmed, so an old coin has no delay left, and a failed early spend never shows up on chain as an alarm. A vault needs the delay to start at withdrawal, which requires controlling the next transaction.
- **“Covenants would let a government freeze or blacklist anyone's coins.”** — A covenant binds only outputs whose owner chose that script. The real concern is narrower: recursive covenants could make opt-in restrictions permanent and more enforceable, which may hurt fungibility.
- **“BitVM means Bitcoin already has smart contracts, so no fork is ever needed.”** — BitVM verifies a computation only when someone disputes it, using heavy pre-signed transaction graphs, an n-of-n setup, and at least one honest online watcher. It shows what is possible today and what it costs.
- **“OP_CAT is an exotic new opcode.”** — It was part of Satoshi's original Script and was disabled in 2010. The proposal re-enables it only in tapscript, with the existing 520-byte stack-item limit.

## @takeaways
- A covenant constrains **how** a coin may be spent next, not only **who** may spend it; today's Script cannot read the spending transaction's outputs, so real covenants need a soft fork.
- A vault needs a delay that starts at withdrawal time and is publicly visible, plus a keyless recovery path; theft fails whenever $t_{\text{react}} < \Delta$.
- CTV commits to one SHA-256 over version, locktime, counts, sequences, outputs and input index; it omits outpoints and input amounts, which makes it non-recursive and makes wrong-amount deposits dangerous.
- BitVM uses Lamport bit commitments ($h = \SHA(x)$) and challenge–response to verify computations with today's Script; BitVM2 bridges such as Clementine are live, at a cost in complexity.
- As of Sept 2026: CTV, CSFS, APO and LNHANCE are Drafts, OP_CAT and BIP54 are “Complete” but inactive, OP_VAULT was withdrawn, and CTV signaling is 0.00%.

## @quiz
1. Alice's coins sit in `OP_IF 144 OP_CHECKSEQUENCEVERIFY OP_DROP <hot> OP_CHECKSIG OP_ELSE <cold> OP_CHECKSIG OP_ENDIF` and have been there for a month. Mallory steals the hot key. What happens?
   - [ ] Mallory must wait 144 blocks, giving Alice a day to react
   - [x] Mallory can spend immediately, because the coin is already far older than 144 blocks
   - [ ] Mallory needs both keys, so the coins are safe
   - [ ] Nodes broadcast an alarm when the hot key is used
   > A relative timelock measures the age of the coin being spent. After a month (≈ 4,320 blocks) the condition is long satisfied. That is why a vault must start its clock at the withdrawal, which needs a covenant.
2. Which of these does a CTV template hash deliberately **not** commit to?
   - [ ] The amounts and scripts of the outputs
   - [ ] The nSequence values of the inputs
   - [x] The outpoints (txid:vout) of the inputs being spent
   - [ ] The number of outputs
   > Committing to its own input would create a hash cycle. Leaving outpoints out lets the template be fixed before the funding transaction exists; the cost is that input amounts are not checked either, hence the wrong-amount footgun.
3. Why can the recovery transaction R in a CTV vault be broadcast without any signature?
   - [ ] Because CTV turns off signature checks for the whole transaction
   - [x] Because its template pins the only destination to Alice's cold key, so anyone who broadcasts it can only help Alice
   - [ ] Because miners sign it on Alice's behalf
   - [ ] Because R is never broadcast; it only exists off chain
   > The template hash fixes R's outputs completely. Broadcasting R can only move the coins to the cold key, so a watchtower can hold R without holding any secret, and even Mallory triggering it only forces a re-vault.
4. In a BitVM dispute, the prover reveals both $x_{3,0}$ and $x_{3,1}$ for bit 3. What follows?
   - [ ] Nothing, because the two preimages cancel out
   - [ ] The verifier must re-run the whole program on chain
   - [x] Anyone can satisfy the penalty script with the two preimages and claim the prover's bond
   - [ ] Bit 3 is treated as 0 by default
   > Revealing both halves of a Lamport commitment is provable equivocation: `OP_SHA256 <h0> OP_EQUALVERIFY OP_SHA256 <h1> OP_EQUAL` succeeds only with both secrets, so the cheater pays.
5. Why is CTV described as non-recursive?
   - [ ] Because it can only be used once per block
   - [x] Because an output cannot require its spender to recreate that same output: the output would have to contain its own hash
   - [ ] Because it only works with legacy (non-SegWit) scripts
   - [ ] Because Bitcoin Core forbids recursion in policy
   > A template commits to exact outputs. To make the rule repeat, the output's script would need to contain the hash of a transaction that contains that script: a circle no hash can close. Recursion needs more general introspection, such as OP_CAT with the Schnorr trick.
6. Which statement about covenant proposals is accurate as of Sept 2026?
   - [ ] CTV and CSFS activated together through a joint activation client
   - [ ] OP_VAULT is live on mainnet but rarely used
   - [x] OP_CAT's BIP is marked Complete, yet it has no activation client and is not active on mainnet
   - [ ] BIP54 activated in May 2026 to fix the timewarp attack
   > “Complete” describes a finished specification, not enforcement. The Feb 2026 activation client covers CTV only and has seen 0.00% signaling; OP_VAULT was withdrawn; BIP54 has no mainnet activation parameters.

## @further
- [BIP119: OP_CHECKTEMPLATEVERIFY](https://github.com/bitcoin/bips/blob/master/bip-0119.mediawiki) — the specification, including the exact template-hash algorithm used in the demos.
- [BIP347: OP_CAT in Tapscript](https://github.com/bitcoin/bips/blob/master/bip-0347.mediawiki) — the short proposal and its rationale.
- [Bitcoin Optech: Covenants](https://bitcoinops.org/en/topics/covenants/) — a curated history of every covenant proposal and discussion.
- [Bitcoin Optech: Vaults](https://bitcoinops.org/en/topics/vaults/) — pre-signed, CTV and OP_VAULT designs compared over the years.
- [Delving Bitcoin: BIP-119 (CTV) activation client](https://delvingbitcoin.org/t/bip-119-ctv-activation-client/2242) — the Feb 2026 client, its parameters and the reactions.
- [BitVM](https://bitvm.org/) — papers and resources on BitVM and BitVM2.
- [Citrea: 6 months of Clementine](https://www.blog.citrea.xyz/6-months-of-clementine-first-trust-minimized-bitcoin-bridge/) — a production BitVM2 bridge's own report (Aug 2026).

## @next
Covenants debate how to give Bitcoin's locks *more* power. The next lesson, [[quantum]], asks the opposite question: what if the math behind the locks themselves breaks, which coins would Mallory's quantum computer reach first, and how could Bitcoin move 20 million BTC to new locks in time?
