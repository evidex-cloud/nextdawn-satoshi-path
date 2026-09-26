---
id: script
prereqs: hashing, signatures, utxo
demo: script
---

# Script: Every Output Is a Programmable Lock

## @hook
The lock on every coin is a tiny program written in a language called Script. To spend the coin you supply some data, and every node runs your data followed by the lock. If the run ends with “true”, the spend is valid. Signatures, multisig, timelocks, and hashlocks are all just different programs.

## @bridge
[[utxo]] showed that every coin is an amount plus a lock and that every input carries a key. Here we open the lock. It is where the ECDSA checks from [[signatures]] and the HASH160 from [[hashing]] are put to work. This lesson forges Key ① — Ownership (“only you can spend” becomes a program anyone can check) and Key ③ — Rules (every node must get exactly the same answer from the same program, forever). The address formats of [[address-types]], the [[timelocks]] and the hidden script trees of [[taproot]] all build on this machine.

## @intuition
### A recipe that ends in yes or no

Script is deliberately simple. There are no variables, no loops, and no files, only a **stack**: a pile where you can put things on top and take things off the top, like a stack of plates. A script is a list of words read left to right, and there are only two kinds of word:

- **data**: a number, a signature, a public key, a hash. Reading it puts it on top of the stack (a *push*).
- **opcodes**: commands whose names start with `OP_`. Each takes items off the top, does something, and may put a result back.

Try the smallest possible lock: `OP_ADD 5 OP_EQUAL`. It says “add the two numbers you give me; the result must be 5”. A key that fits is `2 3`. Run key then lock:

| word | what happens | stack afterwards (top item last) |
|---|---|---|
| `2` | push | 2 |
| `3` | push | 2, 3 |
| `OP_ADD` | pop 3 and 2, push 5 | 5 |
| `5` | push | 5, 5 |
| `OP_EQUAL` | pop both, push 1 if equal | 1 |

The run ends with 1, which counts as *true*: the coin may be spent. A key of `2 2` ends with an empty item, which counts as *false*, and the spend is rejected. That is the whole idea. Everything else is a question of which opcodes the lock uses.

### The oldest real lock: Satoshi pays Hal Finney

On 12 January 2009, in block 170, Satoshi sent 10 BTC to Hal Finney: the first payment from one person to another. The coin being spent was locked in the simplest way Bitcoin knows, called **pay-to-public-key (P2PK)**:

- the **lock** (scriptPubKey): `<Satoshi's 65-byte public key> OP_CHECKSIG`
- the **key** (scriptSig): `<a 71-byte signature>`

<figure>
<svg viewBox="0 0 680 200" role="img" aria-label="Key and lock are run by a stack machine that answers true or false">
<defs><marker id="script-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="30" width="200" height="56" rx="10" class="fx-purple"/>
<text x="120" y="54" text-anchor="middle" class="fx-t-b">key (scriptSig)</text>
<text x="120" y="74" text-anchor="middle" class="fx-mono">&lt;signature&gt;</text>
<rect x="20" y="112" width="200" height="56" rx="10" class="fx-hl"/>
<text x="120" y="136" text-anchor="middle" class="fx-t-b">lock (scriptPubKey)</text>
<text x="120" y="156" text-anchor="middle" class="fx-mono">&lt;pubkey&gt; OP_CHECKSIG</text>
<rect x="275" y="62" width="170" height="74" rx="12" class="fx-box"/>
<text x="360" y="92" text-anchor="middle" class="fx-t-b">stack machine</text>
<text x="360" y="114" text-anchor="middle" class="fx-t-sm">run by every node</text>
<line x1="220" y1="58" x2="272" y2="88" class="fx-line" marker-end="url(#script-en-ah1)"/>
<line x1="220" y1="140" x2="272" y2="112" class="fx-line" marker-end="url(#script-en-ah1)"/>
<rect x="500" y="30" width="160" height="50" rx="10" class="fx-ok"/>
<text x="580" y="60" text-anchor="middle" class="fx-t-b">true → valid</text>
<rect x="500" y="118" width="160" height="50" rx="10" class="fx-bad"/>
<text x="580" y="148" text-anchor="middle" class="fx-t-b">false / error → reject</text>
<line x1="445" y1="88" x2="497" y2="58" class="fx-line-ok" marker-end="url(#script-en-ah1)"/>
<line x1="445" y1="112" x2="497" y2="140" class="fx-line-bad" marker-end="url(#script-en-ah1)"/>
</svg>
<figcaption>Figure 1 · Block 170's spend in one picture. The key comes from the spending input, the lock from the coin being spent; every node runs them and gets the same yes or no.</figcaption>
</figure>

The run is three steps: push the signature, push the public key, then `OP_CHECKSIG` pops both and checks that the signature is a valid ECDSA signature by that key over *this transaction*. The main demo below runs exactly these 2009 bytes, and the signature check is real: the engine recomputes the transaction's digest `7a05c614…220bcb19` and verifies Satoshi's signature against it.

> [!THINK] Later locks store only a hash of the public key and make the spender supply the key itself, like this: `OP_DUP OP_HASH160 <hash> OP_EQUALVERIFY OP_CHECKSIG`. Why is the `OP_EQUALVERIFY` step needed? What would go wrong with just `OP_CHECKSIG`?
> Think it through before opening.
> ---
> Without the hash check, the lock would accept *any* public key the spender brings. Mallory would bring their own key and a valid signature made with it, and the coin would be theirs. `OP_HASH160 <hash> OP_EQUALVERIFY` pins the lock to one particular key: only a key whose fingerprint equals the stored hash gets through, and only then does `OP_CHECKSIG` ask for a signature by that key.

## @mechanics
### ① The execution model, precisely

A node validating an input does not simply glue key and lock together. Since 2010 it runs them in two phases:

<figure>
<svg viewBox="0 0 680 170" role="img" aria-label="Two-phase execution: scriptSig first, then scriptPubKey on the resulting stack">
<defs><marker id="script-en-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="50" width="120" height="56" rx="10" class="fx-box2"/><text x="70" y="75" text-anchor="middle" class="fx-t-b">empty stack</text><text x="70" y="94" text-anchor="middle" class="fx-t-sm">∅</text>
<rect x="165" y="50" width="140" height="56" rx="10" class="fx-purple"/><text x="235" y="75" text-anchor="middle" class="fx-t-b">run scriptSig</text><text x="235" y="94" text-anchor="middle" class="fx-t-sm">(or witness items)</text>
<rect x="340" y="50" width="150" height="56" rx="10" class="fx-hl"/><text x="415" y="75" text-anchor="middle" class="fx-t-b">run scriptPubKey</text><text x="415" y="94" text-anchor="middle" class="fx-t-sm">on that stack</text>
<rect x="525" y="50" width="145" height="56" rx="10" class="fx-ok"/><text x="597" y="75" text-anchor="middle" class="fx-t-b">top ≠ false?</text><text x="597" y="94" text-anchor="middle" class="fx-t-sm">and no error</text>
<line x1="130" y1="78" x2="162" y2="78" class="fx-line" marker-end="url(#script-en-ah2)"/>
<line x1="305" y1="78" x2="337" y2="78" class="fx-line" marker-end="url(#script-en-ah2)"/>
<line x1="490" y1="78" x2="522" y2="78" class="fx-line" marker-end="url(#script-en-ah2)"/>
<text x="340" y="140" text-anchor="middle" class="fx-t-sm">P2SH adds a third phase: the redeem script revealed in scriptSig is run too (BIP16, 2012).</text>
<text x="340" y="158" text-anchor="middle" class="fx-t-sm">SegWit outputs are recognised by pattern and run the witness under their own rules.</text>
</svg>
<figcaption>Figure 2 · The key runs first and can only leave data on the stack; the lock then runs on that stack. Separating the phases stops a key from ending the program early.</figcaption>
</figure>

$$
\text{valid} \iff \operatorname{top}\Big(\operatorname{Eval}\big(\text{scriptPubKey},\ \operatorname{Eval}(\text{scriptSig}, \varnothing)\big)\Big) \ne \text{false}
$$

- $\operatorname{Eval}(s, S)$: run script $s$ starting from stack $S$; any failing opcode aborts the whole input;
- $\varnothing$: the empty stack the key starts from;
- $\operatorname{top}(\cdot)$: the item on top when the lock finishes;
- $\text{false}$: an empty item, or an item made only of zero bytes (with “negative zero”, `0x80` in the last byte, also counting as false). Anything else is true.

> [!EXAMPLE] Block 170 through the formula
> $\operatorname{Eval}(\text{scriptSig}, \varnothing)$ pushes the 71-byte item (a 70-byte DER signature plus the sighash byte `01`), giving the stack [sig]. The lock pushes the 65-byte key, giving [sig, pubkey], then `OP_CHECKSIG` replaces both with `01`. $\operatorname{top} = \texttt{01} \ne \text{false}$, so the input is valid.

> [!HISTORY] The “1 RETURN” bug of 2010
> In Bitcoin's first months the two scripts *were* glued into one program. In the summer of 2010 it was reported that a key of just `OP_1 OP_RETURN` could spend **any** coin: under the old rules `OP_RETURN` ended the program right away, leaving the 1 on top, so the lock never ran. Satoshi fixed it quickly (CVE-2010-5141), made `OP_RETURN` always fail, and nodes moved to the two-phase model above. There is no evidence it was ever exploited. The same round of fixes disabled a batch of risky opcodes, which comes up in ④.

**How data is written.** Opcodes `0x01`–`0x4b` mean “push the next 1–75 bytes”; `OP_PUSHDATA1/2/4` handle longer items (never over 520 bytes). Small numbers have one-byte opcodes: `OP_0` pushes an empty item, `OP_1NEGATE` pushes −1, `OP_1`…`OP_16` push 1–16. Larger numbers are pushed as bytes in a little-endian, sign-and-magnitude format:

$$
n = (-1)^{s} \sum_{i=0}^{k-1} b_i' \cdot 256^{\,i}
$$

- $k$: the number of bytes (arithmetic opcodes accept at most 4);
- $b_i'$: byte $i$, least significant first, with the top bit of the last byte cleared;
- $s$: that cleared top bit, the sign (1 = negative).

So 1000 $= 3 \times 256 + 232$ is written `e8 03`, and −1000 is `e8 83` (the same bytes with the sign bit set in the last one). 128 needs two bytes, `80 00`, because a lone `80` would mean “negative zero”.

### ② Pay-to-public-key-hash, one opcode at a time

From 2009 onwards most coins were not locked to a bare key but to a 20-byte **fingerprint** of it, $h = \HASHONE(K) = \text{RIPEMD160}(\SHA(K))$. This is **P2PKH**, the lock behind every address starting with `1`. The spend condition is two checks joined by “and”:

$$
\text{valid} \iff \HASHONE(K) = h \ \wedge\ \operatorname{Verify}(K, z, \sigma)
$$

- $K$: the public key the spender reveals in scriptSig;
- $h$: the 20-byte hash stored in the lock;
- $z$: the 32-byte digest of the spending transaction (its *sighash*);
- $\sigma$: the signature, also in scriptSig;
- $\operatorname{Verify}$: ECDSA verification on secp256k1 ([[signatures]]).

The first check proves the key is the right one; the second proves the owner of that key approved *this* transaction. Here is the stack at each step:

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Stack evolution of a P2PKH spend">
<line x1="194" y1="20" x2="194" y2="225" class="fx-line fx-dash"/>
<text x="98" y="30" text-anchor="middle" class="fx-t-b">key (scriptSig)</text>
<text x="434" y="30" text-anchor="middle" class="fx-t-b">lock (scriptPubKey)</text>
<rect x="8" y="170" width="84" height="26" rx="5" class="fx-purple"/><text x="50" y="188" text-anchor="middle" class="fx-t-sm">sig</text>
<rect x="104" y="170" width="84" height="26" rx="5" class="fx-purple"/><text x="146" y="188" text-anchor="middle" class="fx-t-sm">sig</text>
<rect x="104" y="140" width="84" height="26" rx="5" class="fx-blue"/><text x="146" y="158" text-anchor="middle" class="fx-t-sm">pubkey</text>
<rect x="200" y="170" width="84" height="26" rx="5" class="fx-purple"/><text x="242" y="188" text-anchor="middle" class="fx-t-sm">sig</text>
<rect x="200" y="140" width="84" height="26" rx="5" class="fx-blue"/><text x="242" y="158" text-anchor="middle" class="fx-t-sm">pubkey</text>
<rect x="200" y="110" width="84" height="26" rx="5" class="fx-blue"/><text x="242" y="128" text-anchor="middle" class="fx-t-sm">pubkey</text>
<rect x="296" y="170" width="84" height="26" rx="5" class="fx-purple"/><text x="338" y="188" text-anchor="middle" class="fx-t-sm">sig</text>
<rect x="296" y="140" width="84" height="26" rx="5" class="fx-blue"/><text x="338" y="158" text-anchor="middle" class="fx-t-sm">pubkey</text>
<rect x="296" y="110" width="84" height="26" rx="5" class="fx-hl"/><text x="338" y="128" text-anchor="middle" class="fx-t-sm">HASH160(K)</text>
<rect x="392" y="170" width="84" height="26" rx="5" class="fx-purple"/><text x="434" y="188" text-anchor="middle" class="fx-t-sm">sig</text>
<rect x="392" y="140" width="84" height="26" rx="5" class="fx-blue"/><text x="434" y="158" text-anchor="middle" class="fx-t-sm">pubkey</text>
<rect x="392" y="110" width="84" height="26" rx="5" class="fx-hl"/><text x="434" y="128" text-anchor="middle" class="fx-t-sm">HASH160(K)</text>
<rect x="392" y="80" width="84" height="26" rx="5" class="fx-teal"/><text x="434" y="98" text-anchor="middle" class="fx-t-sm">h (lock)</text>
<rect x="488" y="170" width="84" height="26" rx="5" class="fx-purple"/><text x="530" y="188" text-anchor="middle" class="fx-t-sm">sig</text>
<rect x="488" y="140" width="84" height="26" rx="5" class="fx-blue"/><text x="530" y="158" text-anchor="middle" class="fx-t-sm">pubkey</text>
<rect x="584" y="170" width="84" height="26" rx="5" class="fx-ok"/><text x="626" y="188" text-anchor="middle" class="fx-t-sm">1 (true)</text>
<text x="50" y="216" text-anchor="middle" class="fx-t-sm">&lt;sig&gt;</text>
<text x="146" y="216" text-anchor="middle" class="fx-t-sm">&lt;pubkey&gt;</text>
<text x="242" y="216" text-anchor="middle" class="fx-t-sm">DUP</text>
<text x="338" y="216" text-anchor="middle" class="fx-t-sm">HASH160</text>
<text x="434" y="216" text-anchor="middle" class="fx-t-sm">&lt;h&gt;</text>
<text x="530" y="216" text-anchor="middle" class="fx-t-sm">EQUALVERIFY</text>
<text x="626" y="216" text-anchor="middle" class="fx-t-sm">CHECKSIG</text>
<text x="530" y="240" text-anchor="middle" class="fx-t-hl">check 1: key</text>
<text x="626" y="240" text-anchor="middle" class="fx-t-ok">check 2: signature</text>
</svg>
<figcaption>Figure 3 · The stack after each word of a P2PKH spend (bottom of the stack at the bottom; opcode names without “OP_”). OP_EQUALVERIFY aborts at once if the two hashes differ; OP_CHECKSIG leaves 1 only if the signature covers this transaction.</figcaption>
</figure>

Notice what the chain learns and when. While the coin sits unspent, only $h$ is public. The key $K$ appears only when the coin is spent. That is one reason hashed locks became the norm, and it matters again for [[quantum]].

### ③ What `OP_CHECKSIG` actually checks

`OP_CHECKSIG` pops a public key and a signature. The signature's last byte is a **sighash flag** (almost always `01`, SIGHASH_ALL); the rest is a DER-encoded ECDSA pair $(r, s)$. The node then:

1. builds the digest $z$ of the spending transaction, following the rules for this kind of input: the legacy algorithm for P2PK/P2PKH, the BIP143 algorithm for SegWit v0, BIP341's for Taproot;
2. runs ECDSA verification of $(r, s)$ against $z$ and the key;
3. pushes 1 on success, an empty item on failure.

Because $z$ is computed from the transaction, a signature is welded to it. Copy Alice's signature into a different transaction and $z$ changes, so verification fails. Change one output of the transaction after Alice signs and the same happens. Exactly *which* bytes go into $z$, and how the flag can leave some out on purpose, is the whole subject of [[sighash]].

> [!ALICE] Alice's real input runs the same template
> Alice's coins are native SegWit (P2WPKH). On chain the lock is only `OP_0 <5d49b61f…9668a6f6>`: a version number and a 20-byte hash. A SegWit-aware node recognizes this pattern and runs the P2PKH template on the two **witness** items instead of a scriptSig. For input 0: the witness key `02945066…5415665e` hashes to `5d49…a6f6` ✓, and Alice's 72-byte signature verifies against the BIP143 digest `d83c6861…7a966492` ✓. The demo below runs this input step by step. Tick “Mallory changes an output” and watch the same signature fail.

::demo[script-sandbox]

### ④ The opcode toolbox, and what was taken out

Script has roughly a hundred opcodes. They fall into a few families:

| Family | Examples | Used for |
|---|---|---|
| Pushes and constants | `OP_0`, `OP_1`…`OP_16`, `OP_PUSHDATA1` | putting data and numbers on the stack |
| Flow control | `OP_IF` `OP_ELSE` `OP_ENDIF`, `OP_VERIFY`, `OP_RETURN` | alternative spending paths, early failure |
| Stack shuffling | `OP_DUP`, `OP_DROP`, `OP_SWAP`, `OP_PICK` | arranging items for later opcodes |
| Arithmetic (≤ 4-byte inputs) | `OP_ADD`, `OP_SUB`, `OP_WITHIN`, `OP_NUMEQUAL` | amounts, heights, counters |
| Cryptography | `OP_SHA256`, `OP_HASH160`, `OP_CHECKSIG`, `OP_CHECKMULTISIG` | hashlocks, signatures, multisig |
| Time | `OP_CHECKLOCKTIMEVERIFY`, `OP_CHECKSEQUENCEVERIFY` | coins that can only move later ([[timelocks]]) |

Just as important is what Script **cannot** do. There is no opcode that jumps backwards, so there are no loops: every opcode runs at most once, and the cost of running a script is bounded by its length. This is deliberate. Every node must run every script of every transaction, and a script that could loop forever would let one transaction freeze the network. Consensus limits cap the rest: at most 520 bytes per stack item, 201 non-push opcodes and 10,000 bytes per script (for legacy and SegWit v0 scripts), and 1,000 items on the stacks.

In 2010 Satoshi also **disabled** fifteen opcodes, including `OP_CAT` (join two items), `OP_MUL`, `OP_DIV`, `OP_LSHIFT`, and the bitwise `OP_AND`/`OP_OR`/`OP_XOR`, after bugs showed how they could crash nodes or blow up memory. A script that merely *contains* one of them fails, even in a branch that never runs. The memory risk is easy to quantify. Each `OP_DUP OP_CAT` pair doubles the top item:

$$
s_k = s_0 \times 2^{k}
$$

- $s_0$: the starting item size in bytes;
- $k$: the number of `OP_DUP OP_CAT` pairs;
- $s_k$: the size after $k$ doublings.

From a single byte, 40 pairs (80 opcodes, a few dozen bytes of script) would ask for $2^{40} \approx 1.1 \times 10^{12}$ bytes, about a terabyte. Today the 520-byte item limit would stop that after the 10th doubling ($2^{10} = 1{,}024 > 520$), which is one reason re-enabling `OP_CAT` is now discussed seriously.

### ⑤ Standard templates and puzzles

Consensus allows almost any script, but nodes by default only *relay* transactions whose outputs match a short list of **standard** templates. That is policy, a local rule, not consensus ([[policy-vs-consensus]]).

| Template | Lock (scriptPubKey) | Typical use |
|---|---|---|
| P2PK | `<pubkey> OP_CHECKSIG` | 2009–2010 coins, early coinbases |
| P2PKH | `OP_DUP OP_HASH160 <20B> OP_EQUALVERIFY OP_CHECKSIG` | `1…` addresses |
| Bare multisig | `OP_2 <K1> <K2> <K3> OP_3 OP_CHECKMULTISIG` | rare today |
| P2SH | `OP_HASH160 <20B> OP_EQUAL` | `3…` addresses: any script, revealed when spent |
| P2WPKH / P2WSH | `OP_0 <20B>` / `OP_0 <32B>` | `bc1q…` addresses |
| P2TR | `OP_1 <32B>` | `bc1p…` addresses ([[taproot]]) |
| Null data | `OP_RETURN <data>` | provably unspendable data carrier |

P2SH (BIP16, 2012) deserves a sentence. Its lock stores only the hash of a script; the spender reveals the full script (the *redeem script*) in scriptSig, nodes check its hash, then run it as a third phase. The sender of the money no longer needs to know how complicated the receiver's lock is. SegWit's P2WSH and Taproot's script path use the same idea. [[address-types]] follows these templates into the addresses people actually copy and paste.

Locks do not have to involve keys at all. `OP_SHA256 <H> OP_EQUAL` is a **hashlock**: anyone who reveals a preimage $x$ with $\SHA(x) = H$ can spend. The main demo below uses $H = \SHA(\text{“camera receipt \#42”})$. In 2013, the developer Peter Todd funded outputs that anyone could claim by presenting a *collision* for SHA-1 and several other hash functions; the SHA-1 one was claimed in February 2017, shortly after researchers published the first SHA-1 collision.

> [!WARN] A hashlock alone is a race
> The moment you broadcast a transaction revealing the preimage, everyone who sees it, miners included, can copy the preimage into a transaction paying *themselves*, with a higher fee. Real contracts always pair the hashlock with a signature check: “the preimage **and** Bob's signature”. That pairing, plus a timeout, is the HTLC that makes [[lightning]] work.

### ⑥ Script in 2026: Tapscript and the upgrade debate

Taproot (activated 2021-11-14 at block 709,632) introduced **Tapscript** (BIP342) for scripts inside Taproot outputs. It replaces `OP_CHECKMULTISIG` with `OP_CHECKSIGADD`, uses Schnorr signatures, lifts the 201-opcode and 10,000-byte limits in favor of a budget tied to the witness size, and turns many unused opcodes into `OP_SUCCESSx`: placeholders that make a script succeed today, so that a future soft fork can give them a meaning.

> [!FACT] Proposed new opcodes, as of Sept 2026
> Nothing has activated since Taproot. `OP_CAT` (BIP347) has the BIP status “Complete”, but that is not activation: it runs only on test networks such as signet via Bitcoin Inquisition, and no activation client exists. `OP_CHECKTEMPLATEVERIFY` (BIP119) and `OP_CHECKSIGFROMSTACK` (BIP348) are Drafts; a CTV-only activation client published in February 2026 has seen 0% miner signaling. What these proposals would enable, and the objections to them, are covered in [[covenants]].

## @analogy
Think of every coin as a **vending locker** with a short printed instruction card taped to the door, written in a tiny, strict language. The card might say: “Put in a paper slip. Photocopy it. Shred the copy and compare the shreds to this pattern. If they match, check that the slip is signed by the same person and that the signature covers today's order form. If all is well, the door opens.”

To collect the contents, you slip your items through the slot (the key). A robot clerk, one of thousands of identical robots, follows the card word by word with nothing but a stack of trays. It cannot improvise, skip ahead, or go back. Either it reaches the end with a green token on top, or the door stays shut. Because every robot reads the same card the same way, they all agree on whether you opened it, without talking to each other.

The analogy breaks in two places. The card is not a secret: anyone can read every lock on the chain. And the robot's most important step, checking a signature, is not comparing handwriting. It is a mathematical test that only the holder of one private key could pass, tied to the exact transaction being made.

## @misconceptions
- **“Bitcoin can't be programmed.”** — It has a real, if small, programming language. Multisig, timelocks, hashlocks, and Lightning channels are all Script. It is deliberately limited, not absent.
- **“Spending a coin means decrypting it.”** — Nothing is encrypted. The spender provides data that makes a public program finish with true; the node *executes and checks*, it does not decrypt.
- **“P2PKH only checks the signature.”** — It checks two things: that the revealed key hashes to the value in the lock, and that the signature by that key covers this transaction. Skip the first and anyone's key would do.
- **“The lock and key are glued into one program.”** — That was the 2010 design, and it allowed the “1 RETURN” theft bug. Since then the key runs first and the lock runs on the stack it leaves.
- **“Script is not Turing-complete because nobody got round to adding loops.”** — Leaving loops out is a safety property: every node must validate every script, so the cost of a script must be bounded by its size.
- **“`OP_CAT` is a Bitcoin opcode you can use today.”** — It has been disabled since 2010. BIP347 would re-enable it inside Tapscript, but as of Sept 2026 it is not active on mainnet.

## @takeaways
- Each coin's lock (scriptPubKey) is a small **stack program**; the spender's key (scriptSig or witness) runs first, then the lock, and the spend is valid only if the lock finishes with true on top.
- P2PK (block 170) checks one signature; P2PKH adds a fingerprint check, $\HASHONE(K) = h$, so only one specific key's signature can open it.
- `OP_CHECKSIG` verifies a signature over the transaction's own digest, so a signature cannot be moved to another transaction or survive edits.
- Script has no loops and strict size limits, and fifteen risky opcodes were disabled in 2010: every node must be able to run every script cheaply and get the same answer.
- Standard templates (P2PKH, P2SH, P2WPKH, P2WSH, P2TR, OP_RETURN) are policy; Tapscript and proposals such as OP_CAT and CTV are where Script's future is debated.

## @quiz
1. In a P2PKH spend, the spender presents a valid signature but with a public key whose HASH160 does not match the lock. Where does execution stop?
   - [ ] At `OP_CHECKSIG`, because the signature is checked first
   - [x] At `OP_EQUALVERIFY`, which aborts as soon as the two hashes differ
   - [ ] At `OP_DUP`, because the key has the wrong length
   - [ ] Nowhere: a valid signature is enough
   > `OP_HASH160` fingerprints the presented key and `OP_EQUALVERIFY` compares it with the stored hash, failing immediately on a mismatch. `OP_CHECKSIG` is never reached. That order is what ties the coin to one specific key.
2. Mallory copies Alice's valid signature from a transaction in the mempool into their own transaction that spends the same coin to Mallory. Why does `OP_CHECKSIG` fail?
   - [ ] Signatures can only be used once, and nodes remember them
   - [ ] Mallory's node doesn't have Alice's private key
   - [x] The signature was made over the digest of Alice's transaction; Mallory's transaction has a different digest
   - [ ] Mallory's transaction is too large
   > `OP_CHECKSIG` verifies the signature against a digest computed from the spending transaction. Change the outputs and the digest changes, so the copied signature no longer verifies.
3. Why can't a Bitcoin script run forever?
   - [ ] Miners stop scripts after 10 seconds
   - [x] There is no opcode that jumps backwards, so each opcode runs at most once and the script's length bounds the work
   - [ ] Scripts are limited to 16 opcodes
   - [ ] Nodes run scripts on a timer and give up if they are slow
   > No loops or backward jumps exist, so running time is bounded by the script's size. That keeps validation cheap and predictable for every node.
4. Bob locks 1 BTC with `OP_SHA256 <H> OP_EQUAL` and later broadcasts a transaction that reveals the preimage to spend it. What is the danger?
   - [ ] None: only Bob knows the preimage
   - [ ] The preimage can be used to compute Bob's private key
   - [x] Anyone who sees the preimage, including miners, can spend the coin to themselves with a higher fee
   - [ ] SHA-256 is broken, so anyone could spend it at any time
   > Once the preimage is public, it works for everyone. That is why real hashlocks, such as HTLCs, also require a signature from the intended recipient.
5. An output is locked with just `OP_1`. Who can spend it?
   - [ ] No one: a lock needs a public key
   - [ ] Only the miner of the next block
   - [x] Anyone, with an empty key, since the lock leaves true on the stack by itself
   - [ ] Only whoever created it
   > Nothing is checked, so any spender succeeds (in practice the first miner to include such a spend takes it). This “anyone-can-spend” pattern is exactly how SegWit and Taproot outputs look to old nodes, which is what made those upgrades soft forks.

## @further
- [learnmeabitcoin: Script](https://learnmeabitcoin.com/technical/script/) — every opcode explained, with a step-by-step visual stack.
- [Bitcoin wiki: Script](https://en.bitcoin.it/wiki/Script) — the opcode reference, including the disabled ones and their history.
- [Block 170's transaction on mempool.space](https://mempool.space/tx/f4184fc596403b9d638783cf57adfe4c75c605f6356fbc91338530e9831e9e16) — the real P2PK spend the demo runs.
- [BIP16: Pay to Script Hash](https://github.com/bitcoin/bips/blob/master/bip-0016.mediawiki) — how a lock can store only a script's hash.
- [BIP342: Tapscript](https://github.com/bitcoin/bips/blob/master/bip-0342.mediawiki) — the Script rules inside Taproot, including OP_CHECKSIGADD and OP_SUCCESSx.
- [Bitcoin Core interpreter.cpp](https://github.com/bitcoin/bitcoin/blob/master/src/script/interpreter.cpp) — `EvalScript`, the function every node runs; surprisingly readable.

## @next
Nobody pastes `OP_DUP OP_HASH160 5d49… OP_EQUALVERIFY OP_CHECKSIG` into a chat to get paid. People share addresses instead. The next lesson, [[address-types]], shows how an address encodes a lock in a short string that catches typos — and why there are four kinds, from `1…` to `bc1p…`.
