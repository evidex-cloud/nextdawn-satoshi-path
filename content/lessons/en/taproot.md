---
id: taproot
prereqs: merkle-trees, script, address-types, schnorr
demo: taproot
---

# Taproot: One Key, a Hidden Tree of Scripts

## @hook
On chain, a Taproot output is just one 32-byte public key. Behind that key can hide a whole tree of fallback rules: when everyone cooperates, one signature spends it and nobody learns the tree exists; when something goes wrong, you reveal only the one rule you use, and the rest stay secret forever. This is the core design of Bitcoin's most recent soft fork (2021).

## @bridge
[[schnorr]] made many people's signatures look like one person's; [[merkle-trees]] let you prove “this leaf is in the tree” by showing a single path; [[script]] made every output a programmable lock; and in [[address-types]] we met addresses starting with `bc1p`. Taproot (BIP341, BIP342) snaps these four pieces together. It forges Key ① — Ownership: expressing complex spending conditions more privately and in less space. It is also the latest upgrade to Key ③ — Rules: as of Sept 2026 it is still the last soft fork to activate.

## @intuition
### A shared savings account with a front door and back doors

Imagine Alice and Bob run a shop together and keep shared savings. They want these rules:

- **Normally**: when both agree, the money can be spent;
- **Bob disappears**: after about a year, Alice alone can take it out;
- **Accident**: if both Alice and Bob are gone, their trusted friend Dave can recover it after about 450 days.

Before Taproot, all of these conditions went into one big script (P2WSH), and every spend had to reveal **the whole script**: everyone could see “this is a two-person account with timelocked fallbacks”, even when the two partners were simply signing together as usual.

Taproot splits the rules into two kinds:

1. **The front door (key path)**: Alice's and Bob's public keys are aggregated with MuSig2 into one “internal key” $P$ ([[schnorr]]). When they cooperate, they produce a single 64-byte signature.
2. **The back doors (script path)**: each fallback rule is written as a small script and placed as a leaf in a Merkle tree. The tree's root is “folded into” the internal key to give the key $Q$ that is actually written into the output.

<figure>
<svg viewBox="0 0 700 300" role="img" aria-label="The structure of a Taproot output">
<defs><marker id="taproot-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="250" y="14" width="200" height="44" rx="10" class="fx-hl"/><text x="350" y="34" text-anchor="middle" class="fx-t-b">output key Q = P + t·G</text><text x="350" y="50" text-anchor="middle" class="fx-t-sm">only these 32 bytes go on chain</text>
<rect x="60" y="100" width="190" height="44" rx="10" class="fx-blue"/><text x="155" y="120" text-anchor="middle" class="fx-t-b">internal key P</text><text x="155" y="136" text-anchor="middle" class="fx-t-sm">Alice + Bob (MuSig2)</text>
<rect x="450" y="100" width="190" height="44" rx="10" class="fx-box2"/><text x="545" y="120" text-anchor="middle" class="fx-t-b">Merkle root m</text><text x="545" y="136" text-anchor="middle" class="fx-t-sm">t = H(P ‖ m)</text>
<line x1="170" y1="100" x2="290" y2="60" class="fx-line-blue" marker-end="url(#taproot-en-ah1)"/>
<line x1="530" y1="100" x2="410" y2="60" class="fx-line" marker-end="url(#taproot-en-ah1)"/>
<rect x="400" y="180" width="120" height="36" rx="8" class="fx-box"/><text x="460" y="203" text-anchor="middle" class="fx-t-sm">branch</text>
<line x1="460" y1="180" x2="530" y2="146" class="fx-line"/><line x1="610" y1="230" x2="560" y2="146" class="fx-line"/>
<rect x="330" y="244" width="120" height="44" rx="8" class="fx-ok"/><text x="390" y="263" text-anchor="middle" class="fx-t-sm">leaf 1</text><text x="390" y="279" text-anchor="middle" class="fx-t-sm">Alice alone, ~1 yr</text>
<rect x="470" y="244" width="120" height="44" rx="8" class="fx-ok"/><text x="530" y="263" text-anchor="middle" class="fx-t-sm">leaf 2</text><text x="530" y="279" text-anchor="middle" class="fx-t-sm">Alice + Bob script</text>
<rect x="560" y="186" width="120" height="44" rx="8" class="fx-ok"/><text x="620" y="205" text-anchor="middle" class="fx-t-sm">leaf 3</text><text x="620" y="221" text-anchor="middle" class="fx-t-sm">Dave, ~450 days</text>
<line x1="390" y1="244" x2="440" y2="216" class="fx-line"/><line x1="530" y1="244" x2="480" y2="216" class="fx-line"/>
<text x="60" y="190" class="fx-t-ok">key path: one signature</text>
<text x="60" y="210" class="fx-t-sm">looks like any single-key payment</text>
<text x="60" y="250" class="fx-t-hl">script path: reveal one leaf</text>
<text x="60" y="270" class="fx-t-sm">plus a Merkle path to the root</text>
</svg>
<figcaption>Figure 1 · Taproot's two layers. Blue is the front door (key path); the green leaves are back doors (script path). The whole tree enters the computation only as one 32-byte hash $m$, and everything is condensed into the output key $Q$.</figcaption>
</figure>

### Two ways to spend

- **Through the front door**: Alice and Bob sign together. Only one 64-byte signature appears on chain, exactly like anyone's ordinary single-key payment. Nobody learns that fallback rules exist, or even that two people are involved.
- **Through a back door**: say Bob has been unreachable for a year. Alice reveals leaf 1's script plus a “control block”: the internal key $P$ and the sibling hashes leading to the root. Nodes use these to recompute $Q$, confirm the leaf really is in the tree, and then run the script. The contents of leaf 2 and leaf 3 are never made public.

> [!ALICE] A small change when Alice pays
> Alice's payment to Bob used a `bc1q` address. If Bob had given Alice a Taproot address (`bc1p…`, 62 characters), Alice's wallet could pay it just the same: the output becomes `OP_1 <32 bytes>`, 43 vB, 12 vB more than a `bc1q` output. Later, when Bob spends it, a key-path input costs only about 57.5 vB, less than a P2WPKH input's roughly 68 vB. Whether Bob's wallet hides fallback rules, Alice can't tell, and doesn't need to.

> [!THINK] Most of the time everyone cooperates. Why bother designing back doors at all?
> Think about what happens without them.
> ---
> Because “most of the time” isn't “always”. Without a back door, if Bob loses the key or stops cooperating, the money is locked forever. Taproot's trick is that back doors take no space on chain and reveal nothing until they are actually used; only then do you pay for them. That lets people design more careful custody setups without paying extra fees or giving up privacy every day.

## @mechanics
### ① The tweak: folding a tree into a point

Let the internal key be $P$ (32-byte x-only) and the script tree's Merkle root be $m$ (omitted when there are no scripts). BIP341 specifies:

$$
t = \Hash_{\text{TapTweak}}(P_x \,\|\, m), \qquad Q = P + t \cdot G
$$

- $P_x$: the internal key's $x$-coordinate; $m$: the 32-byte Merkle root;
- $t$: the tweak, a number obtained from a tagged hash;
- $Q$: the output key, whose $x$-coordinate goes into the output as `OP_1 <Q_x>`, 34 bytes in all.

**The private key for the front door**: if the internal private key is $d$ (with $P = d \cdot G$, using BIP340's even-$y$ convention), then $d' = d + t$ satisfies $d' \cdot G = P + t \cdot G = Q$, and an ordinary BIP340 signature with $d'$ does the job. MuSig2 participants can apply the same tweak to their aggregate key.

**Why can't someone forge a different tree?** To make the same $Q$ also match another root $m'$, you would need $P'$ and $m'$ with $P' + \Hash(P' \| m') \cdot G = Q$, which amounts to breaking tagged SHA-256. The hash nails the tree to $Q$.

> [!EXAMPLE] BIP86: a Taproot key with no scripts
> BIP86's official test key (mnemonic abandon…about, path `m/86'/0'/0'/0/0`) has internal key `cc8a4bc6…cd6fc115`. With no scripts, $t = \Hash_{\text{TapTweak}}(P_x)$ = `2ca01ed8…0a6f0258`, giving $Q_x$ = `a60869f0…49dc684c` and the address `bc1p5cyxnuxmeuwuvkwfem96lqzszd02n6xdcjrs20cac6yqjjwudpxqkedrcr`, character for character the one in the BIP86 text. The tweak is applied even without scripts so that, in multi-party settings, nobody can pass off a key with a secretly hidden script as a plain key.

The small demo below takes that public test key, folds in a script “Alice may spend alone after N blocks”, and then signs with the tweaked and the untweaked private key in turn, so you can see which one an on-chain verifier accepts.

::demo[taproot-tweak]

### ② The script tree: MAST

Each fallback rule is a leaf. Leaves and branches are hashed as:

$$
\begin{aligned}
k_{\text{leaf}} &= \Hash_{\text{TapLeaf}}(v \,\|\, \text{len}(s) \,\|\, s) \\
k_{\text{branch}} &= \Hash_{\text{TapBranch}}\big(\min(a, b) \,\|\, \max(a, b)\big)
\end{aligned}
$$

- $s$: the leaf's script; $\text{len}(s)$: its length in bytes (compact-size encoded);
- $v$: the leaf version, `0xc0` for today's Tapscript;
- $a, b$: the two children's hashes, sorted bytewise before being concatenated.

Sorting is a neat detail: a parent's hash doesn't depend on the order of its children, so a proof never needs to say which side each sibling sits on. The tree can be up to 128 levels deep, so the number of leaves is practically unlimited.

This “reveal only the branch you use” structure is called **MAST** (Merklized Alternative Script Trees). The tree's shape is up to you: **put frequently used leaves near the top and rare ones deeper**, much like Huffman coding, to minimize the expected spending cost.

**Real leaf hashes.** In the main demo, the “Alice + Bob both sign” leaf is a 70-byte script (two 32-byte keys plus `OP_CHECKSIG`, `OP_CHECKSIGADD`, `OP_2`, `OP_NUMEQUAL`) with leaf hash `dca2e8af…3469ff3c`; the “Alice after about a year” leaf is 40 bytes (`52560 OP_CHECKSEQUENCEVERIFY OP_DROP <Alice> OP_CHECKSIG`) with hash `6fdee1b2…da895f6c`. Their branch hash is `28864694…a79c0c64`. 52,560 blocks is about a year, written exactly as a relative timelock from [[timelocks]].

### ③ Script-path spends and the control block

To use a back door, the witness holds, in order: the inputs that satisfy the script (signatures, preimages…), the leaf script itself, and the **control block**, laid out as:

$$
\begin{gathered}
\text{control block} = \underbrace{(v \mid \text{parity})}_{1\ \text{byte}} \,\|\, \underbrace{P_x}_{32\ \text{bytes}} \,\|\, \underbrace{e_1 \,\|\, \cdots \,\|\, e_{m}}_{32m\ \text{bytes}}, \\
|\text{control block}| = 33 + 32m
\end{gathered}
$$

- $v$: the leaf version; parity: the parity of $Q$'s $y$-coordinate;
- $P_x$: the internal key; $e_1, \dots, e_m$: the sibling hashes along the path from the leaf to the root;
- $m$: the leaf's depth.

A node checks it like this (BIP341):

1. compute $k_0 = \Hash_{\text{TapLeaf}}(v \| \text{len}(s) \| s)$ from the leaf script;
2. step up with $k_j = \Hash_{\text{TapBranch}}(\text{sorted}(k_{j-1}, e_j))$ to reach the root $k_m$;
3. compute $t = \Hash_{\text{TapTweak}}(P_x \| k_m)$ and check that the $x$-coordinate of $P + t \cdot G$ equals the $Q_x$ in the output, with the parity bit matching the control block;
4. only then run the leaf script on the rest of the witness.

<figure>
<svg viewBox="0 0 700 170" role="img" aria-label="The control block and the verification path">
<defs><marker id="taproot-en-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="20" width="60" height="36" rx="5" class="fx-hl"/><text x="50" y="43" text-anchor="middle" class="fx-mono">c0|1</text>
<rect x="80" y="20" width="200" height="36" rx="5" class="fx-blue"/><text x="180" y="43" text-anchor="middle" class="fx-t-sm">internal key P (32 bytes)</text>
<rect x="280" y="20" width="150" height="36" rx="5" class="fx-box2"/><text x="355" y="43" text-anchor="middle" class="fx-t-sm">e₁ (32 bytes)</text>
<rect x="430" y="20" width="150" height="36" rx="5" class="fx-box2"/><text x="505" y="43" text-anchor="middle" class="fx-t-sm">e₂ (32 bytes)</text>
<text x="600" y="43" class="fx-t-sm">= 33 + 32×2</text>
<rect x="20" y="100" width="120" height="40" rx="8" class="fx-ok"/><text x="80" y="125" text-anchor="middle" class="fx-t-sm">k₀ = leaf hash</text>
<rect x="190" y="100" width="120" height="40" rx="8" class="fx-box"/><text x="250" y="125" text-anchor="middle" class="fx-t-sm">k₁ = branch(k₀, e₁)</text>
<rect x="360" y="100" width="120" height="40" rx="8" class="fx-box"/><text x="420" y="125" text-anchor="middle" class="fx-t-sm">k₂ = branch(k₁, e₂)</text>
<rect x="530" y="100" width="150" height="40" rx="8" class="fx-hl"/><text x="605" y="125" text-anchor="middle" class="fx-t-sm">P + H(P‖k₂)·G =? Q</text>
<line x1="140" y1="120" x2="187" y2="120" class="fx-line" marker-end="url(#taproot-en-ah2)"/>
<line x1="310" y1="120" x2="357" y2="120" class="fx-line" marker-end="url(#taproot-en-ah2)"/>
<line x1="480" y1="120" x2="527" y2="120" class="fx-line" marker-end="url(#taproot-en-ah2)"/>
<line x1="355" y1="56" x2="260" y2="97" class="fx-line fx-dash" marker-end="url(#taproot-en-ah2)"/>
<line x1="505" y1="56" x2="430" y2="97" class="fx-line fx-dash" marker-end="url(#taproot-en-ah2)"/>
</svg>
<figcaption>Figure 2 · The control block for a leaf at depth 2 is 97 bytes. The node starts from the leaf hash, folds in $e_1$ and then $e_2$, and finally checks that the recomputed output key equals the $Q$ on chain.</figcaption>
</figure>

> [!EXAMPLE] What the front door and a back door cost
> The non-witness part of a Taproot input is 41 bytes (previous output 36 + empty scriptSig 1 + sequence 4), or 164 WU.
> Front door: witness = item count 1 + length 1 + signature 64 = 66 WU, for 230 WU in total = **57.5 vB**.
> The “Bob reveals a preimage” hashlock leaf at depth 1: signature 1+64, preimage 1+32, script 1+69, control block 1+65, plus the item count 1, is 235 WU, for 399 WU in total = **99.75 vB**.
> Deeper leaves and longer scripts make back doors dearer, but as long as you normally use the front door, you never pay any of it.

> [!DEEP] Back doors only, no front door: the NUMS point
> Sometimes no single key should hold a “spend any time” privilege, for example when every condition must pass through a timelock. Then the internal key must be a point **whose private key nobody knows**. BIP341's standard choice hashes the uncompressed encoding of the generator $G$ with SHA-256 and uses the result as an $x$-coordinate: $H$ = `50929b74…ce803ac0`. SHA-256 output behaves like a random number, so nobody controls which private key it corresponds to; such points are called NUMS (“nothing up my sleeve”). So that onlookers can't recognize “a back-doors-only output” at a glance, BIP341 also suggests using $H + r \cdot G$, with the random $r$ shared only among the parties. In the main demo you can switch the internal key to the NUMS point and watch the key-path button disappear.

### ④ Tapscript: hooks left for future upgrades

Leaf scripts run under BIP342's **Tapscript** rules. The main changes from old Script:

- **Schnorr signatures**: `OP_CHECKSIG` checks 64-byte BIP340 signatures against 32-byte keys.
- **`OP_CHECKSIGADD` replaces `OP_CHECKMULTISIG`**: $k$-of-$n$ is written `<A> OP_CHECKSIG <B> OP_CHECKSIGADD <C> OP_CHECKSIGADD 2 OP_NUMEQUAL`. Each signature is checked on its own and can be batch-verified, and the old multisig's historic bug of popping an extra “dummy” item is gone. A party that doesn't sign puts an empty item in the witness.
- **`OP_SUCCESSx`**: a set of undefined opcodes that make the script succeed immediately if they appear. That sounds dangerous, but it is a hook for future soft forks: redefining an `OP_SUCCESSx` as a new opcode can only make scripts that used to “always succeed” stricter. For example, the proposed OP_CAT (BIP347, status Complete but not activated as of Sept 2026) would reuse one of these opcodes ([[covenants]]).
- **Unknown key types and leaf versions**: a public key whose length is neither 0 nor 32 bytes is treated as an “unknown type” and passes the signature check, so a future soft fork can introduce new signature algorithms; leaf versions can introduce entirely new script languages.
- **Resource limits rewritten**: the 10,000-byte script size limit and the 201-opcode limit are gone; signature checks instead draw on a budget tied to witness size (50 plus the input's witness bytes, with each signature check costing 50).
- **A new signature hash**: BIP341's sighash commits to **every input's amount and locking script**, so a hardware wallet can confirm the fee directly and is harder to trick ([[sighash]]).

### ⑤ Activation, state of play and debates

**Activation.** Gregory Maxwell proposed the Taproot idea in January 2018, and BIPs 340–342 went through more than two years of review. Activation used “Speedy Trial”: from May 2021, lock-in needed, in any 2016-block period,

$$
\lceil 0.9 \times 2016 \rceil = 1{,}815
$$

signaling blocks, where $0.9$ is the threshold and 2016 the blocks in one difficulty period. The threshold was reached in June 2021, and Taproot activated at block 709,632 on 14 November. Compared with [[block-size-war]], it was nearly uncontroversial.

> [!FACT] As of Sept 2026
> Taproot is still the last soft fork to activate; later proposals such as CTV, OP_CAT and BIP54 have not activated. Native SegWit v0 still dominates inputs on chain, and Taproot inputs are a minority. From 2023, inscriptions put data inside `OP_FALSE OP_IF … OP_ENDIF` envelopes in Taproot witnesses, taking advantage of Tapscript's removal of the script size limit ([[data-on-chain]]). On the quantum side, a P2TR output shows its public key directly, which would be exposed if a sufficiently powerful quantum computer ever appeared; BIP360 proposes a Taproot-like output without the key path (P2MR) and is a draft, not activated ([[quantum]]).

**The limits of privacy.** A key-path spend is indistinguishable from a single-key spend; a script-path spend reveals that a script was used, which leaf, and its depth. Amounts and the transaction graph stay public ([[privacy]]).

**Who uses it.** The more common cooperation is, the more Taproot pays off. Multisig custody can put “everyone signs together” into a MuSig2-aggregated internal key and the various “some of us plus a timelock” combinations into leaves; Lightning's “simple Taproot channels” make the channel's funding output a MuSig2 key path, so a cooperative close shows only one ordinary signature on chain; assorted asset and layer-two protocols tuck their commitments into script trees. None of these need a new consensus change, only gradual adoption by wallets and protocols.

**How wallets describe it.** A Taproot wallet has to remember the internal key and the whole script tree; an output descriptor writes them on one line as `tr(internal key, {leaf1, leaf2})` ([[descriptors]]). Leave the script tree out of your backup and the back doors can never be opened again.

## @analogy
Taproot is like an **ordinary-looking key whose teeth secretly encode the fingerprint of a sealed envelope**.

Everyone's key looks much the same. When you open the door with it (key path), the neighbors see only “someone used a key”, with no hint of other arrangements.

Separately, you've written a few pages of fallback instructions and sealed them in an envelope: “if the owner is unreachable for a year, Alice may open the door”, “after two years, Dave may open it”. You keep the envelope yourself; when the key was cut, the locksmith carved the envelope's fingerprint into its teeth. If you ever need a fallback, you open **just one page** and show it together with proof of how that page yields the envelope's fingerprint. The lock checks that the fingerprint matches the key's teeth and follows that page's instruction. The other pages stay sealed.

The analogy fails in three places. First, the fingerprint is a cryptographic hash: change one word in the envelope and the fingerprint is unrecognizable, so it can't be forged. Second, showing one page reveals how “deep” it was tucked into the envelope, i.e. the leaf's depth. Third, the key itself always works: whoever holds the internal key can open the door at any time, and the fallback instructions can't restrain them. If you want a timelock to bind everyone, the internal key must be jointly controlled by all parties involved, or be a NUMS point nobody holds.

## @misconceptions
- **“Taproot outputs are anonymous.”** — Only a key-path spend is indistinguishable from a single-key spend. A script-path spend reveals the leaf used and its depth, and amounts and the transaction graph are always public.
- **“Every Taproot spend is cheaper.”** — The output itself is 12 vB bigger than P2WPKH. Script paths pay for the control block: for instance, spending through a tree with a single 2-of-3 `OP_CHECKSIGADD` leaf costs about 108.75 vB, slightly more than P2WSH 2-of-3 at about 104.5 vB. The savings come from using the key path (57.5 vB) when everyone cooperates.
- **“With a timelock in the script tree, the key-path holder must wait too.”** — No. The key path is always valid, and whoever holds the internal key can spend at any time. For a condition to bind everyone, the internal key must be jointly controlled by the parties involved, or a NUMS point must disable the key path.
- **“Taproot gave Bitcoin Ethereum-style smart contracts.”** — No. Tapscript is still not Turing-complete and adds no covenant abilities. Taproot mainly improves privacy, efficiency and future upgradability.
- **“`bc1p` is just `bc1q` with a different letter.”** — They differ in witness version (1 versus 0) and in checksum algorithm (Bech32m versus Bech32). Some older wallets without Bech32m support could not pay `bc1p` addresses.

## @takeaways
- The Taproot output key is $Q = P + \Hash_{\text{TapTweak}}(P_x \| m) \cdot G$: the internal key $P$ is the front door, and the Merkle root $m$ commits to every back door.
- A key-path spend needs a single 64-byte signature (about 57.5 vB) and is indistinguishable from any single-key spend; a script-path spend reveals one leaf and a control block of $33 + 32m$ bytes.
- Leaves and branches use tagged hashes, and branches sort their children, so proofs need no left/right markers; putting common leaves near the top saves money.
- Tapscript uses Schnorr signatures and `OP_CHECKSIGADD`, and leaves hooks for future soft forks through `OP_SUCCESSx`, unknown key types and leaf versions.
- Taproot activated on 2021-11-14 at block 709,632 via Speedy Trial; as of Sept 2026 it is still the last soft fork, and its adoption is still a minority.

## @quiz
1. A Taproot output has no scripts at all. What is its output key?
   - [ ] Simply the internal key $P$
   - [x] $Q = P + \Hash_{\text{TapTweak}}(P_x) \cdot G$
   - [ ] $Q = P + \Hash_{\text{TapLeaf}}(P_x) \cdot G$
   - [ ] A NUMS point
   > Even with no scripts, BIP341/BIP86 tweak the key once with $\Hash_{\text{TapTweak}}(P_x)$, so nobody can pass off a key with a hidden script as a plain one. That is exactly how the BIP86 test key yields the `bc1p5cyxnu…` address.
2. A leaf sits at depth 3 in the script tree. How long is the control block when spending it?
   - [ ] 33 bytes
   - [ ] 96 bytes
   - [x] 129 bytes
   - [ ] 161 bytes
   > $33 + 32 \times 3 = 129$: 1 byte of leaf version and parity, 32 bytes of internal key, and three 32-byte sibling hashes. 96 bytes forgets the first 33.
3. Alice and Bob aggregate their keys with MuSig2 into the internal key, and the tree has a leaf “Alice may sign alone after about a year”. Which statement is correct?
   - [ ] Even signing together they must wait a year
   - [x] Together they can spend at any time; Alice alone must wait about a year
   - [ ] Alice alone can spend at any time
   - [ ] The whole tree must be revealed before spending
   > The key path is always valid and needs both to sign together; alone, Alice can only use the script path, which is bound by the relative timelock. Neither route requires revealing the whole tree.
4. What is the core check a node performs on a script-path spend?
   - [ ] That every leaf script executes successfully
   - [ ] That the internal key is in the UTXO set
   - [x] Recompute the Merkle root and tweak from the leaf script and control block, confirm that $P + t \cdot G$ equals the $Q$ in the output, then run that leaf
   - [ ] That the leaf script's hash is written in the output
   > The output holds only $Q$. The node climbs from the leaf hash through the sibling hashes to the root, then computes $t$ and $P + t \cdot G$. A match proves the leaf was committed, and only then is it executed. The other leaves never appear.
5. Why does Tapscript keep “succeed on sight” opcodes such as `OP_SUCCESSx`?
   - [ ] So miners can collect ownerless coins
   - [x] As hooks for future soft forks: redefining one as a new opcode can only make the rules stricter
   - [ ] For compatibility with SegWit v0 scripts
   - [ ] To support inscriptions
   > Today any script containing `OP_SUCCESSx` succeeds; giving it a concrete meaning later can only turn some previously successful scripts into failures, which is exactly what a soft fork is. Proposals such as OP_CAT plan to be introduced this way.

## @further
- [BIP341: Taproot (SegWit v1 spending rules)](https://github.com/bitcoin/bips/blob/master/bip-0341.mediawiki) — the formal definition of the tweak, the control block and the signature hash, with complete test vectors.
- [BIP342: Tapscript](https://github.com/bitcoin/bips/blob/master/bip-0342.mediawiki) — `OP_CHECKSIGADD`, `OP_SUCCESSx` and the new resource limits.
- [BIP86: key derivation for single-key Taproot outputs](https://github.com/bitcoin/bips/blob/master/bip-0086.mediawiki) — the source of the test vector used in this lesson.
- [BIP350: Bech32m](https://github.com/bitcoin/bips/blob/master/bip-0350.mediawiki) — why `bc1p` addresses needed a different checksum.
- [Gregory Maxwell: the original Taproot proposal (2018)](https://lists.linuxfoundation.org/pipermail/bitcoin-dev/2018-January/015614.html) — only a few paragraphs, yet it lays out the whole idea.
- [Bitcoin Optech: Taproot topic](https://bitcoinops.org/en/topics/taproot/) — an index of material from proposal and activation to wallet adoption.

## @next
Taproot lets one output hold both endings, “we cooperate” and “we don't”, which is exactly what two people need to share money over a long time. Stage 9 begins with [[payment-channels]]: Alice and Bob lock money in a 2-of-2 output and pay each other back and forth hundreds of times off chain, touching the chain only at the start and the end.
