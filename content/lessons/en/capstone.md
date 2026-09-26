---
id: capstone
prereqs: tx-journey, raw-transaction, fifty-one, build-tx
demo: capstone
---

# The Full Picture: Alice's Payment Through Every Layer

## @hook
On screen, Alice paying Bob 100,000 sats is one tap. Yet that tap uses the whole course at once: a random number, an elliptic curve, a script, 371 bytes, a signature, a fee auction, independent checks by tens of thousands of nodes, about $5.7 \times 10^{23}$ hashes, and a probability curve. This lesson puts them back together as one thing.

## @bridge
In [[build-tx]] we built this transaction byte by byte in code. Over the twelve stages before that, each lesson lit up one face of it: [[keys-addresses]] the keys, [[raw-transaction]] the bytes, [[fifty-one]] the attacker. This lesson goes the other way: **take one real transaction and cut straight down through every layer**, watching the four keys (① Ownership, ② Order, ③ Rules, ④ Incentives) lock together on a single object.

## @intuition
### One transaction, ten cross-sections

> [!ALICE] The whole specimen for this lesson
> Alice owns two coins: 80,000 sats (withdrawn from an exchange) and 45,000 sats (Alice's brother paying back a loan). Alice pays Bob 100,000 sats for a used camera, sends 23,955 sats of change to a fresh address in Alice's own wallet, and pays a 1,045-sat fee (5 sat/vB × 209 vB). The txid is `b8f86e95…45dfea99b`. At the course's illustrative price of 1 BTC = USD 100,000, the camera is USD 100 and the fee about USD 1.05. The transaction's signatures are fully valid, but it spends two fictional funding transactions, so it was never actually broadcast. **The teaching mnemonics are public: never send real coins to these addresses.**

A doctor looks inside a patient with a CT scanner, one slice at a time. We'll put Alice's transaction in the scanner too, slicing from the layer closest to people (what it's worth) down to the layer closest to physics (hashes on mining chips). Every slice belongs to one stage of the course.

<figure>
<svg viewBox="0 0 700 462" role="img" aria-label="Ten cross-sections of Alice's payment">
<text x="350" y="18" text-anchor="middle" class="fx-t-sm">One transaction, b8f86e95…, ten slices (the badge at the end of each row is the key it forges)</text>
<rect x="10" y="30" width="680" height="36" rx="8" class="fx-box"/><text x="24" y="53" class="fx-t-b">Money</text><text x="150" y="53" class="fx-t">100,000 sats = 0.001 BTC ≈ USD 100 (illustrative)</text><rect x="604" y="36" width="78" height="24" rx="12" class="fx-hl"/><text x="643" y="53" text-anchor="middle" class="fx-t-b">④</text>
<rect x="10" y="72" width="680" height="36" rx="8" class="fx-box2"/><text x="24" y="95" class="fx-t-b">Keys</text><text x="150" y="95" class="fx-t">private key d → public key Q = d·G → HASH160 → bc1q…</text><rect x="604" y="78" width="78" height="24" rx="12" class="fx-blue"/><text x="643" y="95" text-anchor="middle" class="fx-t-b">①</text>
<rect x="10" y="114" width="680" height="36" rx="8" class="fx-box"/><text x="24" y="137" class="fx-t-b">Script</text><text x="150" y="137" class="fx-t">lock on the output: OP_0 ⟨20 bytes⟩; key in the witness</text><rect x="604" y="120" width="78" height="24" rx="12" class="fx-blue"/><text x="643" y="137" text-anchor="middle" class="fx-t-b">①</text>
<rect x="10" y="156" width="680" height="36" rx="8" class="fx-box2"/><text x="24" y="179" class="fx-t-b">Bytes</text><text x="150" y="179" class="fx-t">371 bytes = 154 base + 217 witness → 833 WU</text><rect x="604" y="162" width="78" height="24" rx="12" class="fx-teal"/><text x="643" y="179" text-anchor="middle" class="fx-t-b">③</text>
<rect x="10" y="198" width="680" height="36" rx="8" class="fx-box"/><text x="24" y="221" class="fx-t-b">Signature</text><text x="150" y="221" class="fx-t">BIP143 digest (commits to the amount) → ECDSA (r, s)</text><rect x="604" y="204" width="78" height="24" rx="12" class="fx-blue"/><text x="643" y="221" text-anchor="middle" class="fx-t-b">①</text>
<rect x="10" y="240" width="680" height="36" rx="8" class="fx-box2"/><text x="24" y="263" class="fx-t-b">Fee</text><text x="150" y="263" class="fx-t">125,000 − 123,955 = 1,045 sats = 5 sat/vB × 209 vB</text><rect x="604" y="246" width="78" height="24" rx="12" class="fx-hl"/><text x="643" y="263" text-anchor="middle" class="fx-t-b">④</text>
<rect x="10" y="282" width="680" height="36" rx="8" class="fx-box"/><text x="24" y="305" class="fx-t-b">Network</text><text x="150" y="305" class="fx-t">gossiped in seconds; every node checks consensus + policy</text><rect x="604" y="288" width="78" height="24" rx="12" class="fx-teal"/><text x="643" y="305" text-anchor="middle" class="fx-t-b">③</text>
<rect x="10" y="324" width="680" height="36" rx="8" class="fx-box2"/><text x="24" y="347" class="fx-t-b">Block</text><text x="150" y="347" class="fx-t">Merkle proof ties it to the header; SHA256d(header) ≤ T</text><rect x="604" y="330" width="78" height="24" rx="12" class="fx-purple"/><text x="643" y="347" text-anchor="middle" class="fx-t-b">②</text>
<rect x="10" y="366" width="680" height="36" rx="8" class="fx-box"/><text x="24" y="389" class="fx-t-b">Confirmations</text><text x="150" y="389" class="fx-t">each block on top shrinks an attacker's odds</text><rect x="604" y="372" width="78" height="24" rx="12" class="fx-box2"/><text x="643" y="389" text-anchor="middle" class="fx-t-b">② ④</text>
<rect x="10" y="408" width="680" height="36" rx="8" class="fx-box2"/><text x="24" y="431" class="fx-t-b">Privacy / L2</text><text x="150" y="431" class="fx-t">what Eve can infer; an ~11-sat Lightning detour</text><rect x="604" y="414" width="78" height="24" rx="12" class="fx-box"/><text x="643" y="431" text-anchor="middle" class="fx-t-b">① ③</text>
</svg>
<figcaption>Figure 1 · Ten slices of one transaction. The top half answers “who may spend?”, the middle “what is valid, and what came first?”, and “why does everyone play fair?” runs through all of it. The main demo below opens each layer and shows real data computed by the engine.</figcaption>
</figure>

One trick for reading this picture: **each layer trusts only what the layer below hands it, and checks it again.** An address is just the hash of a public key; the script accepts only a signature and a public key; the signature vouches only for a digest; the digest is fixed by the bytes; the bytes are tied into the block header by a Merkle tree; and the header is protected by proof of work. Tamper with any layer and its neighbors stop matching.

### The four keys lock together on one transaction

- **① Ownership.** Only whoever knows the private key $d$ can produce signatures for these two coins that pass verification. Bob doesn't need to know Alice, and nodes don't need to know who Alice is; they run one math check.
- **② Order.** If Alice later had second thoughts and signed a second transaction paying the same two coins back to Alice's own address, the network would honor only the one written first into the chain with the most work.
- **③ Rules.** When Carol's pool builds the block, it can't quietly turn Bob's 100,000 sats into 1,000 or pay itself an extra coin. Dave's full node at home checks every rule and rejects a doctored block outright.
- **④ Incentives.** Alice's 1,045-sat fee plus the 3.125 BTC block subsidy are why Carol burns electricity to include Alice's transaction; the reward Mallory would give up to rewrite history is worth thousands of times more than a camera.

> [!THINK] Suppose every miner on Earth colluded. Which of the ten layers in Figure 1 would stop working?
> Make a guess before you reveal the answer.
> ---
> Only the layers that handle *order*, “Block” and “Confirmations”, are affected. Colluding miners could refuse to include Alice's transaction (censorship), or reorganize recent blocks to double-spend **their own** coins. They can't forge Alice's signature (① Ownership rests on math), and they can't print extra coins or change Bob's output amount, because every full node would reject such a block (③ Rules are enforced by nodes). That is exactly the boundary [[consensus]] and [[fifty-one]] kept drawing.

## @mechanics
### ① Four layers of ownership: key, address, script, signature

Alice's first coin sits at `bc1qt4ymv86vm3ufpx4k2awuepeav2tx3fhkt4awv7`, controlled by a key derived from Alice's mnemonic along the path `m/84'/0'/0'/0/0` ([[bip39]], [[hd-wallets]]). From private key to address is a one-way street:

$$
\underbrace{d}_{\text{private key}} \xrightarrow{\ \times G\ } \underbrace{Q = d \cdot G}_{\text{public key, 33 bytes}} \xrightarrow{\ \HASHONE\ } \underbrace{\text{program}}_{\text{20 bytes}} \xrightarrow{\ \text{Bech32}\ } \texttt{bc1q}\ldots
$$

- $d$: a 256-bit random number that only Alice's wallet knows ([[keys-addresses]]);
- $G$: the generator point of secp256k1; $d \cdot G$ means “adding” $G$ to itself $d$ times ([[elliptic-curves]]);
- $\HASHONE$: SHA-256 followed by RIPEMD-160, giving 20 bytes;
- Bech32: an encoding with a checksum that is guaranteed to catch a single mistyped character ([[address-types]]).

With real data: input 0's witness holds the public key `02945066…5415665e`. HASH160 it, Bech32-encode the result, and you get exactly `bc1qt4ymv…`. Bob's output lock is the 22 bytes `0014f186e130…9a83fe`: `OP_0` plus a 20-byte program. To spend such a coin, a node first checks “HASH160 of the witness public key = program”, then runs the equivalent of `OP_DUP OP_HASH160 ⟨20 bytes⟩ OP_EQUALVERIFY OP_CHECKSIG` ([[script]]).

A signature doesn't sign something vague like “the whole transaction”. It signs a 32-byte digest $z$: the SHA256d of a 182-byte preimage laid out by BIP143. That preimage contains the version, where every input comes from, **this coin's amount of 80,000 sats**, all the outputs, and the locktime ([[sighash]]). To verify, a node computes:

$$
\begin{gathered}
u_1 = z\,s^{-1},\quad u_2 = r\,s^{-1} \pmod n, \\
\text{valid} \iff \left(u_1 G + u_2 Q\right)_x \bmod n = r
\end{gathered}
$$

- $z$: the digest read as an integer; input 0's digest is `d83c6861…7a966492`;
- $(r, s)$: the two halves of the signature, decoded from the 72-byte DER blob in the witness (its last byte, `01`, is SIGHASH_ALL);
- $Q$: the public key; $n$: the order of the curve, about $1.16 \times 10^{77}$ ([[signatures]]).

Input 0's $r$ starts `b805c2bf…` and its $s$ is in the lower half (the low-S rule against malleability). Plug these numbers into the formula and the equation holds. Change the amount to 80,001 sats and $z$ changes completely, so the same signature fails at once. The “Signature” layer of the main demo computes this live.

### ② Bytes and fee: how 371 bytes become 1,045 sats

The transaction is 371 bytes, in two parts:

- **154 base bytes**: version 4, input count 1, two inputs of 41 each (32-byte source txid + 4-byte index + 1-byte empty scriptSig + 4-byte nSequence), output count 1, two outputs of 31 each (8-byte amount + 1 + a 22-byte lock), and locktime 4;
- **217 witness bytes**: marker and flag (2 bytes) plus two “signature + public key” stacks (108 + 107).

<figure>
<svg viewBox="0 0 680 210" role="img" aria-label="Bytes versus weight in Alice's transaction">
<text x="10" y="58" class="fx-t-b">Bytes</text>
<rect x="110" y="36" width="224" height="36" rx="4" class="fx-blue"/><text x="222" y="59" text-anchor="middle" class="fx-t">base 154 B</text>
<rect x="334" y="36" width="316" height="36" rx="4" class="fx-teal"/><text x="492" y="59" text-anchor="middle" class="fx-t">witness 217 B</text>
<text x="10" y="128" class="fx-t-b">Weight</text>
<rect x="110" y="106" width="399" height="36" rx="4" class="fx-blue"/><text x="310" y="129" text-anchor="middle" class="fx-t">154 × 4 = 616 WU</text>
<rect x="509" y="106" width="141" height="36" rx="4" class="fx-teal"/><text x="580" y="129" text-anchor="middle" class="fx-t">217 × 1 WU</text>
<text x="380" y="24" text-anchor="middle" class="fx-t-sm">371 bytes</text>
<text x="380" y="96" text-anchor="middle" class="fx-t-sm">833 WU → ⌈833 / 4⌉ = 209 vB</text>
<text x="340" y="180" text-anchor="middle" class="fx-t-hl">fee = 5 sat/vB × 209 vB = 1,045 sats</text>
<text x="340" y="200" text-anchor="middle" class="fx-t-sm">the witness is most of the bytes but only about a quarter of the weight</text>
</svg>
<figcaption>Figure 2 · Two ways to measure the same transaction. Signatures and public keys live in the witness and count 1 WU per byte; everything else counts 4 WU per byte. The txid hashes only the 154 base bytes on top.</figcaption>
</figure>

$$
\begin{aligned}
w &= 3 \times \text{base} + \text{total} = 3 \times 154 + 371 = 833\ \text{WU}, \\
\text{vsize} &= \left\lceil \frac{w}{4} \right\rceil = 209\ \text{vB}
\end{aligned}
$$

- $\text{base}$: the byte count without the witness; $\text{total}$: the full byte count;
- $w$: weight; a block holds at most 4,000,000 WU ([[segwit]]);
- $\text{vsize}$: virtual bytes, the unit the fee market prices in ([[fees]]).

The fee has no field of its own in the transaction. It is the leftover when outputs are subtracted from inputs:

$$
\begin{aligned}
\text{fee} &= \sum \text{in} - \sum \text{out} = 125{,}000 - (100{,}000 + 23{,}955) \\
&= 1{,}045\ \text{sat} = 5\ \tfrac{\text{sat}}{\text{vB}} \times 209\ \text{vB}
\end{aligned}
$$

The same two-in, two-out payment from old P2PKH addresses would be about $10 + 2 \times 148 + 2 \times 34 = 374$ vB, or 1,870 sats at 5 sat/vB. **SegWit saves Alice about 44% in fees.** And because the txid hashes only the base part, nobody can change the txid by re-encoding a signature — the malleability problem [[segwit]] fixed.

### ③ Network and mempool: two kinds of rules

Alice's wallet hands the transaction to one node, and within seconds [[p2p]] gossip has carried it across the network. Every node that receives it checks it **for itself**, but the checks come in two kinds: **consensus rules**, whose violation makes a block invalid, and **policy**, each node's own choice about what to relay and mine ([[policy-vs-consensus]]).

| Check | Alice's transaction | Kind |
|---|---|---|
| Both inputs exist and are unspent | both coins are in the UTXO set | consensus |
| Every signature is valid | both ECDSA signatures pass | consensus |
| Inputs ≥ outputs | 125,000 ≥ 123,955 | consensus |
| Locktime reached | nLockTime = 0 | consensus |
| Outputs use standard script types | both are P2WPKH | policy |
| No output is “dust” | 23,955 is far above 294 sats | policy |
| Fee rate at or above the minimum relay fee | 5 is far above 0.1 sat/vB | policy |
| Weight no more than 400,000 WU | 833 WU | policy |

Having passed, the transaction enters that node's **own** mempool ([[mempool]]). There is no single mempool in the world, only tens of thousands of broadly similar copies. As of Sept 2026, Bitcoin Core's default minimum relay fee is 0.1 sat/vB, so Alice's 209 vB would be relayed with as little as about 21 sats; Alice pays 5 sat/vB to sit nearer the front of the queue.

Both inputs carry nSequence `0xfffffffd`, the BIP125 “replaceable” signal. Since Core 29.0, though, full RBF applies unconditionally: until confirmation, any transaction spending the same coins with a higher fee can replace it. **This is why zero confirmations can't be trusted**: Alice, or anyone who stole Alice's keys, could push out the payment to Bob with a new transaction paying themselves.

### ④ Block and proof of work: from the mempool to the chain

Say Carol's pool is building the next block. Its node picks transactions from the highest fee rate down, approximately solving a knapsack problem: maximize total fees within 4,000,000 WU. Alice's transaction takes only $833 / 4{,}000{,}000 \approx 0.02\%$ of the space.

The block's first transaction is the coinbase, whose outputs may not exceed “subsidy + all fees in the block” ([[coinbase]]). As of Sept 2026 the subsidy is 3.125 BTC, and a block's fees usually add up to only about 0.02 BTC. Alice's 1,045 sats join that pot, roughly 0.0003% of the block's income.

Alice's txid becomes a leaf of the Merkle tree. In a block of about 4,000 transactions, proving it is inside takes only $\lceil \log_2 4000 \rceil = 12$ hashes, or 384 bytes ([[merkle-trees]]). The Merkle root goes into the 80-byte block header, and the mining machines start hashing that header over and over ([[block-header]]):

$$
\HASH(\text{header}) \le T, \qquad \mathbb{E}[\text{hashes}] \approx D \times 2^{32}
$$

- $T$: the target; $D$: the difficulty, about $1.33 \times 10^{14}$ as of Sept 2026 ([[difficulty]]);
- $2^{32}$: the average number of hashes needed at difficulty 1.

Plugging in: $1.33 \times 10^{14} \times 4.29 \times 10^{9} \approx 5.7 \times 10^{23} \approx 2^{79}$ hashes. At about 0.9 ZH/s for the whole network (as of Sept 2026), that takes roughly 10 minutes on average. **Alice's 1,045 sats are written into history by a lottery run at planetary scale.**

### ⑤ Confirmations, the attacker, and incentives

Once the transaction is in a block it has “1 confirmation”; each block stacked on top adds another. Let Mallory control a fraction $q$ of the hashrate (honest miners have $p = 1 - q$) and try, after Bob has waited for $z$ confirmations and handed over the camera, to secretly mine a longer chain that pays Mallory instead. Section 11 of the whitepaper gives the chance that Mallory ever catches up ([[fifty-one]]):

$$
P(q, z) = 1 - \sum_{k=0}^{z} \frac{\lambda^k e^{-\lambda}}{k!}\left(1 - \left(\frac{q}{p}\right)^{z-k}\right), \qquad \lambda = z\,\frac{q}{p}
$$

- $z$: how many confirmations Bob waited for;
- $k$: how many blocks Mallory mined in secret while Bob waited, a Poisson-distributed count;
- $(q/p)^{z-k}$: the chance of eventually catching up from $z-k$ blocks behind (the gambler's ruin).

> [!EXAMPLE] How many confirmations should Bob wait for?
> With 10% of the hashrate, Mallory's chance of catching up is 20.5% after 1 confirmation, 1.3% after 3, and only 0.024% after 6. With 30%, it is still 13.2% after 6. In time, 6 confirmations take 60 minutes on average, yet the chance that 6 blocks arrive within 60 minutes is only about 55% ([[block-timing]]).
> Now the incentives: even to reorganize a single block, Mallory must gamble a whole block's income (about 3.147 BTC, roughly USD 315,000 at the illustrative price) to cheat Bob out of a USD 100 camera — **a stake over 3,000 times the prize** ([[game-theory]]). So for this small payment, 1 confirmation is plenty; buying a house calls for 6 or more.

Someone pays for this security. As of Sept 2026, fees are under 1% of miner revenue; the rest is subsidy, which halves every four years ([[supply]]). What will pay this “security budget” later is the open question of [[security-budget]].

### ⑥ The privacy footprint, and the Lightning detour

Everything on chain is public. The chain analyst Eve reads this transaction with a few rules of thumb ([[privacy]]):

<figure>
<svg viewBox="0 0 680 252" role="img" aria-label="Alice's transaction as Eve sees it">
<defs><marker id="capstone-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="12" y="22" width="222" height="186" rx="12" class="fx-box2 fx-dash"/>
<text x="123" y="40" text-anchor="middle" class="fx-t-sm">common inputs → same owner</text>
<rect x="28" y="54" width="190" height="56" rx="8" class="fx-bad"/><text x="123" y="77" text-anchor="middle" class="fx-t-b">80,000 sats</text><text x="123" y="97" text-anchor="middle" class="fx-t-sm">from an exchange (KYC)</text>
<rect x="28" y="130" width="190" height="56" rx="8" class="fx-box"/><text x="123" y="153" text-anchor="middle" class="fx-t-b">45,000 sats</text><text x="123" y="173" text-anchor="middle" class="fx-t-sm">from Alice's brother</text>
<rect x="290" y="88" width="100" height="56" rx="8" class="fx-hl"/><text x="340" y="112" text-anchor="middle" class="fx-t-b">tx</text><text x="340" y="131" text-anchor="middle" class="fx-t-sm">b8f86e95…</text>
<line x1="218" y1="82" x2="288" y2="106" class="fx-line" marker-end="url(#capstone-en-ah1)"/>
<line x1="218" y1="158" x2="288" y2="128" class="fx-line" marker-end="url(#capstone-en-ah1)"/>
<rect x="450" y="40" width="210" height="56" rx="8" class="fx-ok"/><text x="555" y="63" text-anchor="middle" class="fx-t-b">100,000 sats</text><text x="555" y="83" text-anchor="middle" class="fx-t-sm">round → likely the payment</text>
<rect x="450" y="136" width="210" height="56" rx="8" class="fx-blue"/><text x="555" y="159" text-anchor="middle" class="fx-t-b">23,955 sats</text><text x="555" y="179" text-anchor="middle" class="fx-t-sm">odd → likely the change</text>
<line x1="390" y1="106" x2="448" y2="72" class="fx-line" marker-end="url(#capstone-en-ah1)"/>
<line x1="390" y1="128" x2="448" y2="160" class="fx-line" marker-end="url(#capstone-en-ah1)"/>
<path d="M450,196 C360,230 200,230 150,210" class="fx-line-bad fx-dash" marker-end="url(#capstone-en-ah1)"/>
<text x="330" y="246" text-anchor="middle" class="fx-t-bad">the change joins Alice's cluster</text>
</svg>
<figcaption>Figure 3 · Eve's reasoning: both inputs are assumed to belong to one person; a round amount is probably the payment and an odd one probably the change. These are rules of thumb, not proofs, but in practice they are often right.</figcaption>
</figure>

- **Common inputs:** two coins spent in the same transaction probably belong to the same person. Alice had no choice: neither 80,000 nor 45,000 alone could pay 100,000 sats. So the identity the exchange knows now links to “money from Alice's brother”;
- **Change detection:** 100,000 is round and 23,955 is not, so the change stands out;
- **Wallet fingerprints:** nLockTime 0, nSequence `0xfffffffd`, and two P2WPKH outputs. A real Bitcoin Core wallet usually sets nLockTime to the current block height (anti-fee-sniping), and details like these reveal which wallet software was used.

PayJoin has the receiver contribute an input too, breaking the common-input assumption; coin control and labels let Alice choose coins deliberately ([[privacy-tools]]).

The other road is to stay off chain entirely. If Alice and Bob both had Lightning channels, the money could pass through one intermediate node (say, Dave's) and arrive in seconds. The routing fee is:

$$
\text{fee}_{\text{hop}} = \text{base} + \text{ppm} \times \frac{\text{amount}}{10^{6}}
$$

- $\text{base}$: a fixed fee per forward (sats); $\text{ppm}$: a proportional fee in parts per million;
- $\text{amount}$: the amount passing through that node.

With illustrative settings (base 1 sat, 100 ppm): $1 + 100 \times 100{,}000 / 10^6 = 11$ sats, versus 1,045 sats on chain. The price: opening and closing channels are on-chain transactions, and you must manage liquidity and stay online ([[lightning]]). As of the end of Aug 2026, public channel capacity was about 3,700–3,800 BTC.

### ⑦ What could go wrong, and reading an explorer page top to bottom

Every layer catches its own kind of mistake:

| What goes wrong | Which layer catches it | Outcome |
|---|---|---|
| One character of Bob's address mistyped | the Bech32 checksum ([[address-types]]) | the wallet refuses to send; no money lost |
| Change output forgotten | no rule catches it | all 25,000 sats become fee, about 140 sat/vB |
| Fee rate below 0.1 sat/vB | node policy ([[mempool]]) | most nodes won't relay it; it gets stuck |
| Outputs larger than inputs | consensus rules | every node rejects it; it can never be mined |
| Malware swaps the receive address | checking the hardware-wallet screen ([[psbt]]) | caught only if you read the address before signing |
| Mallory replaces it at zero confirmations | waiting for confirmations ([[fifty-one]]) | 1 confirmation is enough for Bob |

::demo[capstone-whatif]

Finally, put it all together by reading one block-explorer page. From top to bottom: the txid (SHA256d of the base bytes, shown byte-reversed), status and confirmations, fee and fee rate, size and weight, inputs (addresses derived from the witness public keys), outputs (addresses encoded from the locking scripts), feature flags (SegWit, RBF), and the locktime. The small demo below uses the engine to parse Alice's raw hex into an explorer page; click any row to see which lesson it comes from.

::demo[capstone-explorer]

> [!WARN] Looking things up leaks privacy too
> Searching a public explorer for your own txid or address tells the site's operator: “this IP cares about this transaction.” Better to query your own node ([[run-node]]) or connect over Tor.

## @analogy
This course has been a geological survey, and Alice's transaction is a **core sample**.

A geologist drills straight down at one spot and pulls up a cylinder of rock. On top is soil; below it sandstone, shale, limestone. Each layer was laid down by a different process in a different era, and each takes different knowledge to read. Yet they all sit in one core, pressed against each other, telling the history of one piece of land together.

Alice's payment is a vertical cross-section like that. The top layer is “USD 100 for a camera” — economics. Below it are keys and signatures — cryptography. Then bytes and weight — engineering. Then mempools and policy — networking. Then blocks and hashes — energy in the physical world. At the bottom are incentives and probabilities — game theory. For twelve stages we studied one layer at a time; this lesson lays the whole core on the table and reads it from top to bottom.

The analogy breaks in two places. First, rock layers pile up over time, the lower ones older than the upper; Bitcoin's layers all act within the same second or two, and they depend on each other: the signature depends on the bytes, the bytes depend on the fee decision, and the fee depends on competition in the mempool. Second, a core sample is a passive record, while every layer of this “core” actively checks its neighbors: nodes check signatures, miners check fee rates, and the whole network checks the work. Fake any one layer and cracks show up in the layers next to it.

## @misconceptions
- **“A Bitcoin transaction debits Alice's account and credits Bob's.”** — There are no accounts. The transaction consumes Alice's two old coins (UTXOs) whole and creates two new ones: one for Bob and one that returns to Alice as change ([[utxo]]).
- **“The fee goes to Bob, or to the wallet company.”** — The fee is the leftover of inputs minus outputs; it has no recipient field. The miner of the block collects it in the coinbase transaction.
- **“Once it's broadcast, the payment is done.”** — Broadcasting only puts it into each node's own mempool. Until it confirms, a conflicting transaction with a higher fee can replace it. Choose how many confirmations to wait for by the amount.
- **“Miners decide whether Alice's transaction is valid.”** — Every full node judges validity independently under the consensus rules. Miners only decide which valid transactions to include, and in what order.
- **“Different addresses mean nobody can tell they belong to the same person.”** — Once two coins appear together as inputs, analysts group them under one owner. Not reusing addresses is only the starting point of privacy.
- **“After 6 confirmations a transaction is absolutely irreversible.”** — Finality is probabilistic. With 10% of the hashrate, Mallory's chance of catching up after 6 confirmations is about 0.024%; with 30%, still about 13%. Six is just a common rule of thumb.

## @takeaways
- One payment by Alice passes through ten layers at once — money, keys, script, bytes, signature, fee, network, block, confirmations, and privacy/L2 — each matching a stage of the course.
- Ownership rests on math (the signature commits to a BIP143 digest), order on work (about $D \times 2^{32}$ hashes), rules on every node's own checks, and incentives on subsidy plus fees.
- Fee = inputs − outputs = 1,045 sats = 5 sat/vB × 209 vB; the vsize comes from a weight of $3 \times 154 + 371 = 833$ WU.
- Consensus rules decide what is valid; policy decides what is relayed and mined. Zero-confirmation transactions can be replaced, so pick the number of confirmations by the amount.
- An on-chain payment leaves a privacy footprint (common inputs, change detection); layer-2 systems such as Lightning trade differently to get speed and low fees.

## @quiz
1. While building the block, Carol changes Bob's output from 100,000 sats to 10,000 sats, planning to keep the difference as fee. What happens?
   - [ ] It works, because miners decide what goes in a block
   - [x] Alice's signature covers all outputs, so it no longer verifies and full nodes reject the block
   - [ ] Only Bob's wallet notices; other nodes don't
   - [ ] It is only discovered after 6 confirmations
   > Alice used SIGHASH_ALL, and the BIP143 digest includes every output. Change an output and the digest changes, so signature verification fails. Every full node rejects that block, and Carol loses the whole block reward instead.
2. Alice's transaction is 371 bytes, yet it is charged for only 209 vB. What is the main reason?
   - [ ] The wallet gave a new-user discount
   - [x] The 217 witness bytes count 1 WU each and the other bytes 4 WU each, and the total is divided by 4
   - [ ] The two inputs' signatures were merged into one
   - [ ] Miners only count the outputs
   > Weight $= 3 \times 154 + 371 = 833$ WU and vsize $= \lceil 833/4 \rceil = 209$ vB. The witness discount is part of SegWit's design and has nothing to do with signature aggregation.
3. Dave's node has just accepted Alice's transaction into its mempool. What can Bob be sure of at this point?
   - [ ] The payment is irreversible
   - [ ] Every node's mempool now holds exactly this transaction
   - [x] It currently satisfies Dave's node's consensus rules and policy, but until it confirms, a conflicting transaction with a higher fee could replace it
   - [ ] The next block will certainly include it
   > Each node has its own mempool, and under full RBF an unconfirmed transaction can be replaced. Being in a mempool means “valid right now and within this node's policy”, not “written into history”.
4. Mallory has 10% of the network hashrate. Bob waits for 3 confirmations before handing over the camera. Roughly what is the chance that Mallory eventually rewrites the payment?
   - [ ] 10%
   - [ ] 0.1%
   - [x] About 1.3%
   - [ ] Zero, because 3 confirmations can't be rewritten
   > The whitepaper formula gives $P(0.1, 3) \approx 0.013$. That is far below 10% because the trailing chain must keep catching up, but it isn't zero: finality is probabilistic.
5. Why can Eve be fairly confident that the 80,000-sat and 45,000-sat coins belong to the same person?
   - [ ] Because both addresses start with `bc1q`
   - [x] Because they appear as inputs to the same transaction, and spending usually needs signatures from one wallet
   - [ ] Because the blockchain records Alice's name
   - [ ] Because the two amounts add up to a round number
   > This is the common-input-ownership heuristic. It isn't proof (PayJoin and CoinJoin break it on purpose), but for ordinary payments it usually holds. Every bc1q address starts the same way, so that says nothing.

## @further
- [The Bitcoin whitepaper](https://bitcoin.org/bitcoin.pdf) — reread it after the course; you will recognize which layer each section describes.
- [BIP143: signature digest for SegWit](https://github.com/bitcoin/bips/blob/master/bip-0143.mediawiki) — the original specification of exactly which bytes Alice's two signatures commit to.
- [learnmeabitcoin: transaction structure](https://learnmeabitcoin.com/technical/transaction/) — a field-by-field walkthrough to read alongside this lesson's byte layer.
- [mempool.space](https://mempool.space/) — practice reading an explorer page top to bottom on real transactions.
- [Mastering Bitcoin, 3rd edition (open source)](https://github.com/bitcoinbook/bitcoinbook) — a systematic tour through the same layers.
- [Bitcoin Optech: replace-by-fee](https://bitcoinops.org/en/topics/replace-by-fee/) — why unconfirmed transactions can be replaced, and how the rules evolved.

## @next
You can now read a transaction from keys all the way down to hashes. Which line of code enforces each of these rules? Who maintains that code, and how can you take part? The next lesson, [[contribute]], hands you a map into the Bitcoin Core source.
