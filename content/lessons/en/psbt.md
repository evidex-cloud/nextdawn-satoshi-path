---
id: psbt
prereqs: wallets, security, sighash, descriptors
demo: psbt
---

# PSBTs and Hardware Wallets: The Offline-Signing Pipeline

## @hook
Alice's keys live on a small device that never goes online, but the transaction is built on a laptop that might be infected. A **PSBT** (Partially Signed Bitcoin Transaction) is the standard envelope that carries the unsigned transaction to the device and the signatures back. The lesson's punchline: **the device's own screen is the one place Alice can trust**, and it can only protect its owner if the envelope carries enough information to check.

## @bridge
[[wallets]] split a wallet into a part that watches the chain and a part that signs. [[descriptors]] gave the watching part one line that describes every coin. [[sighash]] showed exactly which bytes a signature commits to. This lesson joins the pieces: the BIP174 envelope, its six roles, and the checks a signer must run before it signs. It forges Key ① — Ownership: the power to spend stays on an offline device while payments still happen. It also sets up [[multisig]], where the same envelope visits several signers.

## @intuition
### Two computers, one transaction

Alice wants to pay Bob 100,000 sats for the camera. Two machines take part:

- **The laptop** runs Alice's wallet software. It knows the wallet's descriptor, sees both coins, checks the mempool for a fee rate and can talk to the network. It does *not* hold the private keys.
- **The hardware wallet** holds the keys. It has a tiny screen, a couple of buttons and no idea what the blockchain looks like.

Neither can finish the job alone. The laptop can't sign; the device can't find coins or broadcast. So they pass a document back and forth. The document has to carry three things: the transaction skeleton, everything the signer needs to *check* and sign it (amounts, scripts, key paths), and, on the way back, the signatures. Before 2017 every vendor invented its own format. BIP174 (Andrew Chow) standardized it, so any wallet can talk to any signer.

<figure>
<svg viewBox="0 0 700 250" role="img" aria-label="A PSBT travels from the laptop to the hardware wallet and back">
<defs><marker id="psbt-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="15" y="40" width="190" height="120" rx="12" class="fx-blue"/>
<text x="110" y="66" text-anchor="middle" class="fx-t-b">Laptop (online)</text>
<text x="110" y="90" text-anchor="middle" class="fx-t-sm">① Creator</text>
<text x="110" y="108" text-anchor="middle" class="fx-t-sm">② Updater</text>
<text x="110" y="126" text-anchor="middle" class="fx-t-sm">④ Combiner ⑤ Finalizer</text>
<text x="110" y="144" text-anchor="middle" class="fx-t-sm">⑥ Extractor</text>
<rect x="490" y="40" width="195" height="120" rx="12" class="fx-hl"/>
<text x="587" y="66" text-anchor="middle" class="fx-t-b">Hardware wallet</text>
<text x="587" y="88" text-anchor="middle" class="fx-t-sm">(keys never leave)</text>
<text x="587" y="112" text-anchor="middle" class="fx-t-sm">③ Signer: check,</text>
<text x="587" y="130" text-anchor="middle" class="fx-t-sm">show on screen, sign</text>
<line x1="205" y1="75" x2="487" y2="75" class="fx-line" marker-end="url(#psbt-en-ah1)"/>
<text x="346" y="66" text-anchor="middle" class="fx-t">PSBT, 415 bytes, unsigned</text>
<line x1="487" y1="130" x2="208" y2="130" class="fx-line-ok" marker-end="url(#psbt-en-ah1)"/>
<text x="346" y="150" text-anchor="middle" class="fx-t-ok">PSBT, 630 bytes, with 2 signatures</text>
<text x="346" y="104" text-anchor="middle" class="fx-t-sm">USB · microSD card · QR codes</text>
<rect x="15" y="190" width="190" height="44" rx="10" class="fx-box"/>
<text x="110" y="217" text-anchor="middle" class="fx-t">Final tx, 371 bytes</text>
<line x1="205" y1="212" x2="330" y2="212" class="fx-line" marker-end="url(#psbt-en-ah1)"/>
<rect x="333" y="190" width="160" height="44" rx="10" class="fx-ok"/>
<text x="413" y="217" text-anchor="middle" class="fx-t-b">Node → network</text>
<line x1="110" y1="160" x2="110" y2="188" class="fx-line" marker-end="url(#psbt-en-ah1)"/>
</svg>
<figcaption>Figure 1 · The PSBT's round trip for Alice's payment. Only public data and signatures cross the gap; the private keys stay on the device. The byte counts are the real sizes computed in the demo.</figcaption>
</figure>

### The envelope is a list of labelled fields

A PSBT is a byte string that starts with the five **magic bytes** `70 73 62 74 ff`: the ASCII letters “psbt” plus `0xff`. In base64 (the form you copy and paste) every PSBT therefore starts with `cHNidP8`. After the magic come **maps**: one global map, then one map per input, then one per output. Each map is a list of key–value pairs and ends with a single `0x00` byte.

For Alice's payment the maps fill up like this:

| After step | Global | Input 0 | Input 1 | Output 0 (Bob) | Output 1 (change) | Size |
|---|---|---|---|---|---|---|
| ① Creator | unsigned tx | — | — | — | — | 167 B |
| ② Updater | unsigned tx | coin + key path | coin + key path | — | key path | 415 B |
| ③ Signer | same | + signature | + signature | — | key path | 630 B |
| ⑤ Finalizer | same | coin + final witness | coin + final witness | — | key path | 516 B |

The unsigned transaction in the global map is 154 bytes, exactly the “base size” of Alice's final transaction; only the witnesses are missing.

> [!THINK] Malware on Alice's laptop swaps Bob's address for Mallory's inside the PSBT, but keeps drawing Bob's address on the laptop screen. The hardware wallet signs whatever Alice approves. What exactly must Alice do to catch this?
> Predict before you open.
> ---
> Read the destination on the **device's** screen, and compare it with Bob's address from a channel the laptop doesn't control (Bob's phone, a printed invoice, reading it aloud). The device shows what is really inside the PSBT, because it parses the bytes itself. The laptop screen can say anything. If Alice only glances at the laptop, the device will sign a perfectly valid payment to Mallory.

## @mechanics
### ① The six roles, with Alice's real payment

BIP174 describes **roles**, not programs. One app often plays several.

1. **Creator.** Writes the transaction skeleton: two inputs (Alice's 80,000-sat and 45,000-sat coins), two outputs (100,000 to Bob, 23,955 change), version 2, locktime 0, no signatures.
2. **Updater.** Adds what a signer needs. For each input: `WITNESS_UTXO`, the coin being spent (its amount and locking script), and `BIP32_DERIVATION`, the public key with its origin `[0f8847fa/84h/0h/0h/0/0]`. For the change output, the path `…/1/0` too. The laptop gets all of this from the descriptor (the origin in the descriptor becomes these fields).
3. **Signer.** Checks the transaction (section ②), shows it, and after approval signs every input whose fingerprint matches its own master key. For Alice's inputs it computes the BIP143 sighashes `d83c6861…` and `9bac87d4…` and adds a `PARTIAL_SIG` for each.
4. **Combiner.** Merges PSBTs that came back from different signers. With one signer there is nothing to merge; in multisig this is where signatures meet.
5. **Finalizer.** Builds each input's final witness, here `[signature, public key]`, and deletes what the network doesn't need (paths, partial signatures).
6. **Extractor.** Pulls out the network transaction and hands it to a node.

The wire format behind all this is simple:

$$
\text{PSBT} = \texttt{70736274ff} \,\|\, M_{\text{global}} \,\|\, M_{\text{in},0} \,\|\, \cdots \,\|\, M_{\text{in},n-1} \,\|\, M_{\text{out},0} \,\|\, \cdots \,\|\, M_{\text{out},k-1}
$$

- $\|$: byte concatenation;
- $M$: a map, i.e. a run of key–value pairs $\langle\text{key length}\rangle \,\|\, \text{type} \,\|\, \text{key data} \,\|\, \langle\text{value length}\rangle \,\|\, \text{value}$, ended by one `0x00`;
- $n, k$: the numbers of inputs and outputs, known from the unsigned transaction.

> [!EXAMPLE] Alice's PSBT after the updater
> Magic 5 bytes; the global map, 158 bytes (the 154-byte transaction, 3 bytes of framing, 1 separator); two input maps of 95 bytes each (a 31-byte coin record, a 33-byte public key and a 24-byte origin: 4 fingerprint bytes plus five 4-byte indexes, with framing); an empty output map for Bob (just `0x00`, 1 byte); and a 61-byte change map with one origin. Total $5 + 158 + 2 \times 95 + 1 + 61 = 415$ bytes. In base64 that is $\lceil 415/3 \rceil \times 4 = 556$ characters, starting `cHNidP8BAJoC…`. After the signer it is 630 bytes; after the finalizer, 516.

The demo reproduces every step with real bytes. The punchline of step 6: the extracted transaction is **byte-for-byte identical** to Alice's transaction in this course, txid `b8f86e…a99b`. That's no accident. RFC 6979 makes ECDSA nonces deterministic, so the same key signing the same sighash always produces the same signature ([[signatures]]).

### ② What a careful signer checks before signing

A hardware wallet must assume the laptop is hostile. It trusts only its own seed and its own arithmetic:

1. **Fee.** It adds up the input amounts from the PSBT, subtracts the outputs and shows the result:

$$
\text{fee} = \sum_{i} a_i - \sum_{j} o_j
$$

- $a_i$: the amount of the coin spent by input $i$ (from `WITNESS_UTXO`, see section ③ for why it can be trusted);
- $o_j$: the value of output $j$, read from the transaction itself.

> [!EXAMPLE] Alice's fee
> $(80{,}000 + 45{,}000) - (100{,}000 + 23{,}955) = 1{,}045$ sats; over 209 vB that is 5 sat/vB, which is what the screen shows.

2. **Change.** For each output that claims to be change (it carries a key path), the device derives that path from *its own seed*, builds the script and compares it with the output. Only an exact match is hidden as change; anything else is shown as a payment. Malware that redirects the change to Mallory while keeping the “change” label is caught here, because the derived key and the output script disagree.
3. **Destinations.** Every other output is drawn on the device screen: full address and amount.
4. **Ownership.** It signs only inputs whose origin fingerprint is its own, using the path to find the key.

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="What the laptop shows versus what the device shows">
<rect x="15" y="20" width="300" height="190" rx="12" class="fx-bad"/>
<text x="165" y="46" text-anchor="middle" class="fx-t-b">Laptop screen (can lie)</text>
<text x="30" y="80" class="fx-t">Pay Bob 100,000 sat</text>
<text x="30" y="102" class="fx-mono">bc1q7xrwzvr8…wplwa7</text>
<text x="30" y="134" class="fx-t">Change 23,955 sat</text>
<text x="30" y="166" class="fx-t">Fee 1,045 sat</text>
<text x="30" y="196" class="fx-t-sm">drawn by possibly infected software</text>
<rect x="365" y="20" width="300" height="190" rx="12" class="fx-ok"/>
<text x="515" y="46" text-anchor="middle" class="fx-t-b">Device screen (parses bytes)</text>
<text x="380" y="80" class="fx-t">Send 100,000 sat to</text>
<text x="380" y="102" class="fx-mono">bc1qudpej8mf…guk2g</text>
<text x="380" y="134" class="fx-t">Change verified: …/1/0 ✓</text>
<text x="380" y="166" class="fx-t">Fee 1,045 sat (5 sat/vB)</text>
<text x="380" y="196" class="fx-t-sm">compare with Bob's invoice: mismatch!</text>
</svg>
<figcaption>Figure 2 · The “swap Bob's address” scenario from the demo. The laptop keeps showing Bob's address; the device shows Mallory's, because that is what the PSBT really pays. Only the comparison with an independent copy of Bob's address catches it.</figcaption>
</figure>

> [!WARN] Check the whole address, not just the ends
> “Address poisoning” scams generate look-alike addresses that share the first and last few characters with one you use, then plant them in your history. Compare as many characters as the device shows, ideally all of them, against a source the laptop never touched. [[security]] lists the scams this defends against.

### ③ Why the signer needs amounts: the fee attacks

Look again at the fee formula. The outputs are in the transaction, but the input amounts $a_i$ are not; the transaction only names the coins by txid and index. So the signer depends on the PSBT to tell it the amounts, and a hostile laptop could lie.

**Legacy inputs.** The old sighash does not include the amount at all. The only safe method is to supply the entire previous transaction (`NON_WITNESS_UTXO`). The device hashes it, checks that the hash equals the txid the input spends, and reads the amount from inside. A forged amount would change the hash.

**SegWit v0 inputs.** BIP143 put the amount of the input being signed into the sighash (this was one of its goals, see [[sighash]]). Lie about an input's amount and that input's signature becomes invalid on chain. It looked as if the short `WITNESS_UTXO` (amount + script) was enough. In 2020 a researcher showed it isn't, because each signature commits only to **its own** input's amount:

- **Round 1.** The PSBT pays Bob 100,000 and sends 3,955 change: real fee 21,045 sats. The laptop claims input 0 is worth 60,000 instead of 80,000, so the device computes a fee of 1,045 and Alice approves. Input 0's signature is invalid (it committed to 60,000), but input 1's is valid. The laptop says “signing failed, please retry”.
- **Round 2.** Same transaction, but now input 1 is claimed to be 25,000 instead of 45,000. The fee again looks like 1,045. This time input 0's signature is the valid one.
- **Combine.** Input 0's signature from round 2 plus input 1's from round 1: a fully valid transaction paying 21,045 sats in fees, 20 times what Alice saw.

$$
\text{fee}_{\text{shown}} = \sum_i \tilde a_i - \sum_j o_j \qquad\qquad \text{fee}_{\text{real}} = \sum_i a_i - \sum_j o_j
$$

- $\tilde a_i$: the amounts the PSBT *claims*; $a_i$: the true amounts on chain.

> [!EXAMPLE] The two rounds in numbers
> Outputs: $100{,}000 + 3{,}955 = 103{,}955$. Round 1: $60{,}000 + 45{,}000 - 103{,}955 = 1{,}045$. Round 2: $80{,}000 + 25{,}000 - 103{,}955 = 1{,}045$. Reality: $125{,}000 - 103{,}955 = 21{,}045$ sats, about 100 sat/vB. The extra 20,000 sats go to whichever miner confirms it; an attacker profits by mining it or colluding with a miner, or simply does damage.

::demo[psbt-fee-attack]

Wallet vendors responded by asking for the full previous transactions for SegWit v0 inputs too, which is why many PSBTs carry `NON_WITNESS_UTXO` even for bc1q coins. Taproot fixed the root cause: the BIP341 sighash commits to the amounts and scripts of **all** inputs, so a lie about any input invalidates every signature ([[taproot]]).

### ④ Transports, air gaps and PSBT versions

A PSBT is just bytes, so it can travel however the user prefers:

- **USB cable.** Convenient. The keys still never leave the device; the cable carries PSBTs.
- **microSD card.** The device never connects to the laptop at all.
- **QR codes.** A camera and a screen, nothing else. Larger PSBTs are split across an animated sequence of QR frames (the “UR” encoding is a common scheme).

An air gap removes the obvious channel for stealing keys, but not every risk. A device with malicious firmware could leak key material through its choice of signature nonces; some devices implement “anti-exfil” protocols in which the laptop contributes randomness that the device must provably use. And no gap helps if the human approves the wrong address.

**PSBT version 2** (BIP370) drops the single global unsigned transaction. Each input map carries its own previous txid, index and sequence, and each output map its own amount and script. That lets a new role, the **Constructor**, add inputs and outputs after creation, which suits collaborative transactions such as PayJoin or CoinJoin. BIP371 adds the Taproot fields (key-path signatures, leaf scripts, control blocks, x-only key origins). Bitcoin Core has had PSBT commands since 2018 (`walletcreatefundedpsbt`, `walletprocesspsbt`, `combinepsbt`, `finalizepsbt`, `decodepsbt`, `analyzepsbt`); [[rpc]] uses them.

> [!ALICE] Alice's routine for every payment
> 1) Get Bob's address from Bob, not from an email or chat that could be spoofed. 2) Build the PSBT on the laptop. 3) On the device, read the full destination address and amount, and the fee. 4) Approve only if all three match. 5) Broadcast and check the txid on an explorer. It takes a minute; skipping step 3 makes the hardware wallet pointless.

## @analogy
A PSBT is like a **bank transfer form that travels through a mailroom** to a manager locked in a secure office.

The assistant outside (the laptop) fills in the form: which accounts to debit, who gets paid, how much. The assistant also staples on supporting documents: statements proving what's in each account (the coins being spent) and a note saying which of the manager's rubber stamps fits each account (the key paths). The form goes through the slot into the office. The manager (the hardware wallet) doesn't trust the assistant, so the manager adds up the statements, checks that the “refund to our own account” line really names one of their own accounts, reads the payee aloud, and only then stamps it. The stamped form goes back out; the assistant clips the stamps into final form and files it with the bank (the network). If a second manager must also approve, the form visits a second office and the assistant merges the two stamped copies.

Where the analogy breaks: a bank can reverse a fraudulent transfer, and the network cannot. And the stamp here is a mathematical signature on the exact bytes. If anything on the form changes after stamping, even one digit of an amount, the stamp no longer fits, which is exactly why lying about amounts only works in the narrow way the fee attack found.

## @misconceptions
- **“A PSBT contains my private keys, so sending it around is dangerous.”** — It carries only public information and signatures. Leaking it costs privacy (it shows your coins and key paths), not money.
- **“If my laptop shows Bob's address, the payment goes to Bob.”** — The laptop screen is drawn by software that may be compromised. Only the device screen reflects what will be signed.
- **“A hardware wallet can't be tricked.”** — It can only display what is in the PSBT. If you don't compare the destination with an independent source, it will sign a valid payment to the wrong person; and signers that trusted short amount records were vulnerable to the 2020 fee attack.
- **“A PSBT is a special kind of transaction on the blockchain.”** — It is only a container used before broadcast. The extracted transaction is ordinary; nobody on chain can tell a PSBT was involved.
- **“A partially signed transaction can already be broadcast.”** — Nodes reject it until every input has a complete witness. Partial means not yet valid.

## @takeaways
- A PSBT (BIP174) is a standard envelope: magic `70736274ff`, a global map, one map per input and one per output.
- Six roles move it along: Creator, Updater, Signer, Combiner, Finalizer, Extractor; Alice's run ends with exactly the real transaction, txid `b8f86e…a99b`.
- The signer must compute the fee from trustworthy input amounts, verify change against its own keys, and show every destination on its own screen.
- A BIP143 signature commits only to its own input's amount, which enabled the 2020 two-round fee attack; full previous transactions or Taproot's all-amounts sighash close it.
- The device screen is the trust anchor: compare the full address with an independent copy before approving.

## @quiz
1. Why does the Updater add a `WITNESS_UTXO` record to each input?
   - [ ] So the network can find the coin faster
   - [x] So the signer knows each input's amount and script, which it needs to compute the fee and the BIP143 sighash
   - [ ] Because the private key is derived from it
   - [ ] To encrypt the PSBT for transport
   > The unsigned transaction names coins only by txid and index. The signer needs the amount (the BIP143 sighash commits to it) and the script (to know how to sign), and uses the amounts to show the fee.
2. Malware swaps Bob's address for Mallory's inside the PSBT but keeps showing Bob's on the laptop. Which step catches it?
   - [ ] The descriptor checksum
   - [ ] The node rejects the transaction as invalid
   - [x] Alice compares the address on the device screen with Bob's address from an independent source
   - [ ] The finalizer notices the signatures don't match
   > The swapped transaction is perfectly valid and the signatures would be too. Only the human comparison between the device's display and an independent copy of Bob's address reveals the swap.
3. Malware replaces the change output with Mallory's script but keeps the change key path in the PSBT. How does a good device react?
   - [ ] It hides the output as change, because the path is present
   - [x] It derives the key at that path from its own seed, sees the script doesn't match, and shows the output as a payment to an outside address
   - [ ] It refuses every PSBT that has a change output
   - [ ] It can't notice anything, because it has no blockchain access
   > The device trusts only its own seed. A path label is a claim; re-deriving the key and comparing scripts turns that claim into a check.
4. In the 2020 fee attack, why did the attacker need two signing rounds?
   - [ ] Because a PSBT can hold only one signature per round
   - [ ] Because the device rate-limits signatures
   - [x] Because a BIP143 signature commits only to its own input's amount: the lied-about input's signature is invalid, so the attacker needs a round where each input is told the truth
   - [ ] Because the first round is used to steal the private key
   > In each round the lie spoils only the signature of the input it concerns. Taking the honest signature from each round gives a valid transaction whose real fee the user never saw.
5. Alice's PSBT is 630 bytes after signing but 516 bytes after the finalizer. Why did it shrink?
   - [ ] The finalizer compresses the signatures
   - [x] It replaced partial signatures and key paths with a compact final witness and deleted data the network doesn't need
   - [ ] It removed Bob's output
   - [ ] It switched the PSBT to version 2
   > The finalizer builds `[signature, public key]` for each input, then drops partial signatures and input key paths. The coin records stay, so later tools can still check the fee.

## @further
- [BIP174: Partially Signed Bitcoin Transaction format](https://github.com/bitcoin/bips/blob/master/bip-0174.mediawiki) — roles, every field type and test vectors.
- [BIP370: PSBT version 2](https://github.com/bitcoin/bips/blob/master/bip-0370.mediawiki) — the Constructor role and per-input/per-output fields.
- [BIP371: Taproot fields for PSBT](https://github.com/bitcoin/bips/blob/master/bip-0371.mediawiki) — what changes for bc1p inputs.
- [Bitcoin Core: psbt.md](https://github.com/bitcoin/bitcoin/blob/master/doc/psbt.md) — the RPC workflow, including multisig examples.
- [Bitcoin Optech: PSBT](https://bitcoinops.org/en/topics/psbt/) — history and newsletter coverage.
- [BIP143: Transaction signature verification for version 0 witness program](https://github.com/bitcoin/bips/blob/master/bip-0143.mediawiki) — the amount commitment and its limits.

## @next
One device is safer than a hot wallet, but it is still one key: lose it with its backup, or let a thief find the seed, and the coins are gone. What if spending required any 2 of 3 independent keys? [[multisig]] does the math on loss and theft, runs a real `OP_CHECKMULTISIG`, and designs Alice's savings vault.
