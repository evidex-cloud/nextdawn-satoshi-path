---
id: contribute
prereqs: governance, run-node, rpc, build-tx, capstone
demo: contribute
---

# Read the Source, Contribute, and Keep Going

## @hook
None of the rules you have learned live in an “official rulebook”. They live in C++ code that anyone can read. This lesson gives you a map from “halving”, “difficulty” and “signature” to the files and functions that enforce them; shows how a change gets into Bitcoin Core, and why “the code was merged” doesn't mean “Bitcoin changed”; and points to where you can go next.

## @bridge
[[capstone]] cut Alice's payment open from keys to hashes; [[governance]] showed that developers can propose but can't force anyone to upgrade; [[run-node]] and [[rpc]] got a node running on your machine. This lesson opens that node's source code. It forges Key ③ — Rules (the rules *are* the code each node runs), and touches Key ④ — Incentives: what keeps the people who maintain this code working, and why review is the scarcest resource.

## @intuition
### Where the rules are written

Bitcoin has no authoritative specification document. The whitepaper is 9 pages; it doesn't mention the 21 million cap or the 2016-block retarget. The de facto specification is the code the network's nodes actually run. As of Sept 2026, about 83% of reachable nodes run Bitcoin Core and about 17% run Knots (a share that keeps fluctuating) — and Knots is itself a fork of Core. So the most direct way to learn “what the rules really are” is to read Core's source, which lives in the `bitcoin/bitcoin` repository on GitHub.

The codebase is large but well organized. Group the course's concepts by the four keys and each group lands in a handful of places:

<figure>
<svg viewBox="0 0 700 330" role="img" aria-label="A map of the Bitcoin Core source">
<text x="350" y="20" text-anchor="middle" class="fx-t-sm">github.com/bitcoin/bitcoin · main places under src/ (grouped by the four keys)</text>
<rect x="10" y="34" width="336" height="130" rx="10" class="fx-blue"/>
<text x="24" y="58" class="fx-t-b">① Ownership: script and crypto</text>
<text x="24" y="82" class="fx-mono">script/interpreter.cpp</text><text x="220" y="82" class="fx-t-sm">EvalScript</text>
<text x="24" y="104" class="fx-mono">pubkey.cpp · key.cpp</text><text x="220" y="104" class="fx-t-sm">verify / sign</text>
<text x="24" y="126" class="fx-mono">secp256k1/</text><text x="220" y="126" class="fx-t-sm">curve library</text>
<text x="24" y="148" class="fx-mono">wallet/ · script/descriptor.cpp</text>
<rect x="354" y="34" width="336" height="130" rx="10" class="fx-purple"/>
<text x="368" y="58" class="fx-t-b">② Order: work and the chain</text>
<text x="368" y="82" class="fx-mono">pow.cpp</text><text x="540" y="82" class="fx-t-sm">work / difficulty</text>
<text x="368" y="104" class="fx-mono">chain.cpp</text><text x="540" y="104" class="fx-t-sm">chainwork</text>
<text x="368" y="126" class="fx-mono">consensus/merkle.cpp</text><text x="540" y="126" class="fx-t-sm">Merkle root</text>
<text x="368" y="148" class="fx-mono">primitives/block.h</text><text x="540" y="148" class="fx-t-sm">block header</text>
<rect x="10" y="172" width="336" height="146" rx="10" class="fx-teal"/>
<text x="24" y="196" class="fx-t-b">③ Rules: validation, policy, network</text>
<text x="24" y="220" class="fx-mono">validation.cpp</text><text x="220" y="220" class="fx-t-sm">blocks / mempool</text>
<text x="24" y="242" class="fx-mono">consensus/tx_check.cpp</text>
<text x="24" y="264" class="fx-mono">policy/policy.cpp</text><text x="220" y="264" class="fx-t-sm">standard / dust</text>
<text x="24" y="286" class="fx-mono">net_processing.cpp</text><text x="220" y="286" class="fx-t-sm">P2P messages</text>
<text x="24" y="308" class="fx-mono">txmempool.cpp</text><text x="220" y="308" class="fx-t-sm">mempool</text>
<rect x="354" y="172" width="336" height="146" rx="10" class="fx-hl"/>
<text x="368" y="196" class="fx-t-b">④ Incentives: issuance and fees</text>
<text x="368" y="220" class="fx-mono">validation.cpp</text><text x="540" y="220" class="fx-t-sm">GetBlockSubsidy</text>
<text x="368" y="242" class="fx-mono">consensus/amount.h</text><text x="540" y="242" class="fx-t-sm">COIN, MAX_MONEY</text>
<text x="368" y="264" class="fx-mono">consensus/consensus.h</text><text x="540" y="264" class="fx-t-sm">weight limit</text>
<text x="368" y="286" class="fx-mono">node/miner.cpp</text><text x="540" y="286" class="fx-t-sm">block assembly</text>
<text x="368" y="308" class="fx-mono">kernel/chainparams.cpp</text><text x="540" y="308" class="fx-t-sm">mainnet params</text>
</svg>
<figcaption>Figure 1 · A rough map of the source. One file can serve several keys (validation.cpp, for instance), but if you search by key you will almost always find a rule from the course in one or two files.</figcaption>
</figure>

Take “21 million”. You might expect a line somewhere saying “total supply must not exceed 21 million”. There is no such total-supply check. The cap is **emergent**: the most subsidy a block may claim is set by `GetBlockSubsidy`, a function of about ten lines (it shifts 50 BTC right by “the number of halvings”), and adding up every block's subsidy lands just below 21 million. `consensus/amount.h` does contain `MAX_MONEY = 21000000 * COIN`, but its own comment says plainly that it is only a range check for individual amounts, not the total money supply.

### How a change gets into Bitcoin

Anyone can propose a change to the code, but for a change to actually affect the network it must travel a long road:

<figure>
<svg viewBox="0 0 700 250" role="img" aria-label="The life cycle of a change">
<defs><marker id="contribute-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="30" width="120" height="56" rx="10" class="fx-box"/><text x="70" y="54" text-anchor="middle" class="fx-t-b">Idea</text><text x="70" y="74" text-anchor="middle" class="fx-t-sm">mailing list / Delving</text>
<rect x="150" y="30" width="120" height="56" rx="10" class="fx-box"/><text x="210" y="54" text-anchor="middle" class="fx-t-b">BIP</text><text x="210" y="74" text-anchor="middle" class="fx-t-sm">if consensus/standard</text>
<rect x="290" y="30" width="120" height="56" rx="10" class="fx-blue"/><text x="350" y="54" text-anchor="middle" class="fx-t-b">Pull request</text><text x="350" y="74" text-anchor="middle" class="fx-t-sm">code + tests</text>
<rect x="430" y="30" width="120" height="56" rx="10" class="fx-hl"/><text x="490" y="54" text-anchor="middle" class="fx-t-b">Review</text><text x="490" y="74" text-anchor="middle" class="fx-t-sm">ACK / NACK / nit</text>
<rect x="570" y="30" width="120" height="56" rx="10" class="fx-box"/><text x="630" y="54" text-anchor="middle" class="fx-t-b">Merge</text><text x="630" y="74" text-anchor="middle" class="fx-t-sm">a maintainer clicks</text>
<rect x="430" y="150" width="120" height="56" rx="10" class="fx-box"/><text x="490" y="174" text-anchor="middle" class="fx-t-b">Release</text><text x="490" y="194" text-anchor="middle" class="fx-t-sm">about every 6 months</text>
<rect x="250" y="150" width="140" height="56" rx="10" class="fx-ok"/><text x="320" y="174" text-anchor="middle" class="fx-t-b">Users upgrade</text><text x="320" y="194" text-anchor="middle" class="fx-t-sm">each by choice</text>
<rect x="70" y="150" width="140" height="56" rx="10" class="fx-purple"/><text x="140" y="174" text-anchor="middle" class="fx-t-b">Consensus change</text><text x="140" y="194" text-anchor="middle" class="fx-t-sm">soft fork activation</text>
<line x1="130" y1="58" x2="148" y2="58" class="fx-line" marker-end="url(#contribute-en-ah1)"/>
<line x1="270" y1="58" x2="288" y2="58" class="fx-line" marker-end="url(#contribute-en-ah1)"/>
<line x1="410" y1="58" x2="428" y2="58" class="fx-line" marker-end="url(#contribute-en-ah1)"/>
<line x1="550" y1="58" x2="568" y2="58" class="fx-line" marker-end="url(#contribute-en-ah1)"/>
<path d="M630,86 C630,130 560,150 552,170" class="fx-line" marker-end="url(#contribute-en-ah1)"/>
<line x1="430" y1="178" x2="392" y2="178" class="fx-line" marker-end="url(#contribute-en-ah1)"/>
<line x1="250" y1="178" x2="212" y2="178" class="fx-line fx-dash" marker-end="url(#contribute-en-ah1)"/>
<path d="M490,86 C470,110 380,110 360,88" class="fx-line-bad fx-dash" marker-end="url(#contribute-en-ah1)"/>
<text x="425" y="124" text-anchor="middle" class="fx-t-bad">feedback → revise → re-review</text>
<text x="350" y="236" text-anchor="middle" class="fx-t-sm">What really changes the network is the last two steps: thousands of people choosing what to run</text>
</svg>
<figcaption>Figure 2 · From idea to network. Many rounds of review are normal. Merging only puts code in the repository; after a release, every node operator still decides whether to upgrade, and a consensus change also needs its own activation.</figcaption>
</figure>

> [!THINK] A maintainer merges a PR that doubles the block subsidy. What happens on the Bitcoin network the next day?
> Make a guess before you reveal the answer.
> ---
> Almost nothing. Merging changed the master branch on GitHub; nobody is running it yet. Even if someone compiles and runs it, their node accepts “double-subsidy” blocks while nearly every other node, still on the old rules, rejects them. That person simply ends up on a chain nobody else wants — a hard fork ([[forks]]). In practice, such a PR would be buried in NACKs during review. The lesson: **write access to the repository is not the power to change the rules.**

## @mechanics
### ① A source map: concept → file → function

This table maps the course's core rules to their place in the Bitcoin Core source (paths relative to the repository root, master branch as of Sept 2026):

| Concept | File | Function or constant | Lesson |
|---|---|---|---|
| Block subsidy and halving | `src/validation.cpp` | `GetBlockSubsidy` | [[supply]] |
| Amount range check | `src/consensus/amount.h` | `MAX_MONEY`, `COIN` | [[supply]] |
| Proof-of-work check | `src/pow.cpp` | `CheckProofOfWork` | [[difficulty]] |
| Difficulty retarget | `src/pow.cpp` | `CalculateNextWorkRequired` | [[difficulty]] |
| Chainwork | `src/chain.cpp` | `GetBlockProof` | [[consensus]] |
| Weight limit, coinbase maturity | `src/consensus/consensus.h` | `MAX_BLOCK_WEIGHT`, `COINBASE_MATURITY` | [[segwit]] |
| Merkle root | `src/consensus/merkle.cpp` | `BlockMerkleRoot` | [[merkle-trees]] |
| Basic transaction checks | `src/consensus/tx_check.cpp` | `CheckTransaction` | [[utxo]] |
| Inputs ≥ outputs | `src/consensus/tx_verify.cpp` | `Consensus::CheckTxInputs` | [[utxo]] |
| Script interpreter | `src/script/interpreter.cpp` | `EvalScript`, `VerifyScript` | [[script]] |
| Signature digest | `src/script/interpreter.cpp` | `SignatureHash` | [[sighash]] |
| Connect blocks, pick the best chain | `src/validation.cpp` | `ConnectBlock`, `ActivateBestChain` | [[consensus]] |
| Mempool acceptance | `src/validation.cpp` | `AcceptToMemoryPool` | [[mempool]] |
| Standardness and dust | `src/policy/policy.cpp` | `IsStandardTx`, `GetDustThreshold` | [[policy-vs-consensus]] |
| P2P message handling | `src/net_processing.cpp` | `ProcessMessage` | [[p2p]] |
| Wallet coin selection | `src/wallet/coinselection.cpp` | `SelectCoinsBnB` | [[fees]] |
| Genesis block, mainnet parameters | `src/kernel/chainparams.cpp` | `CreateGenesisBlock` | [[whitepaper]] |

The best place to start is `GetBlockSubsidy`. It is about ten lines long (here is its core logic):

```cpp
CAmount GetBlockSubsidy(int nHeight, const Consensus::Params& consensusParams)
{
    int halvings = nHeight / consensusParams.nSubsidyHalvingInterval;
    // Force block reward to zero when right shift is undefined.
    if (halvings >= 64)
        return 0;

    CAmount nSubsidy = 50 * COIN;
    // Subsidy is cut in half every 210,000 blocks which will occur approximately every 4 years.
    nSubsidy >>= halvings;
    return nSubsidy;
}
```

In math:

$$
\text{subsidy}(h) = \left\lfloor \frac{50 \times 10^{8}}{2^{\lfloor h / 210000 \rfloor}} \right\rfloor\ \text{sat}\quad\left(0 \text{ once } \lfloor h/210000 \rfloor \ge 64\right)
$$

- $h$: the block height; $210000$ is the mainnet parameter `nSubsidyHalvingInterval`;
- $50 \times 10^8$: 50 BTC in sats (`COIN` = 100,000,000);
- shifting right by one bit divides by 2 and rounds down, hence the $\lfloor \cdot \rfloor$.

Plug in the Sept 2026 height of 968,645: $\lfloor 968645 / 210000 \rfloor = 4$, and $5{,}000{,}000{,}000 / 2^4 = 312{,}500{,}000$ sats, or 3.125 BTC. At block 1,050,000 the halving count becomes 5 and the subsidy 156,250,000 sats. Add up all 64 eras and you get 2,099,999,997,690,000 sats, about 0.0231 BTC short of 21 million, because each shift throws away a remainder ([[supply]]).

> [!DEEP] Why the line `if (halvings >= 64) return 0;`?
> In C++, shifting a 64-bit integer right by 64 or more bits is “undefined behavior”. On common x86-64 processors the shift count is silently taken modulo 64, so a shift by 64 becomes no shift at all. Without this line, at block 13,440,000 (roughly the 2260s at 10 minutes a block) the subsidy would suddenly jump back to 50 BTC. One seemingly redundant check guards the whole issuance curve. The small demo below lets you “review” a few broken versions yourself.

::demo[contribute-review]

### ② The work code: pow.cpp and chain.cpp

`CheckProofOfWork` implements the rule from [[difficulty]]: expand `nBits` into a target, make sure it is in the valid range, and check that the block hash is no greater than the target. `CalculateNextWorkRequired` runs once every 2016 blocks; its logic can be written as:

$$
T_{\text{new}} = \min\left(T_{\max},\ T_{\text{old}} \times \frac{\min\left(\max\left(t,\ \tfrac{S}{4}\right),\ 4S\right)}{S}\right), \qquad S = 1{,}209{,}600\ \text{s}
$$

- $t$: the timestamp of the window's last block minus that of its first (`nActualTimespan`);
- $S$: the target timespan `nPowTargetTimespan`, 14 days;
- the inner $\max$ and $\min$ are the two `if` statements in the code that limit one adjustment to a factor of 4;
- the outer $\min$ is `if (bnNew > bnPowLimit)`: the target may never be easier than at genesis.

With the Sept 2026 pace of 621 seconds per block, $t = 2016 \times 621 = 1{,}251{,}936$ s, the target is multiplied by $1{,}251{,}936 / 1{,}209{,}600 \approx 1.035$, and difficulty falls by about 3%.

To “follow the chain with the most accumulated work” ([[consensus]]), a node must first know how much work each block represents. `GetBlockProof` in `chain.cpp` computes:

$$
\text{work}(T) = \frac{2^{256}}{T+1} = \frac{2^{256} - T - 1}{T+1} + 1 = \frac{\lnot T}{T+1} + 1
$$

- $T$: the block's target; $\lnot T$: the bitwise NOT of the 256-bit $T$, which equals exactly $2^{256} - 1 - T$;
- why the detour? $2^{256}$ doesn't fit in a 256-bit integer, but $\lnot T$ does. The source comment explains exactly this.

At a difficulty of about $1.33 \times 10^{14}$, one block's work is about $D \times 2^{32} \approx 5.7 \times 10^{23}$, the same as the expected number of hashes. Summing this over every block in a chain gives its `chainwork`.

### ③ The path Alice's transaction takes through the code

In [[capstone]] we watched Alice's transaction get checked, conceptually. In the code, the path looks roughly like this:

<figure>
<svg viewBox="0 0 700 200" role="img" aria-label="How Bitcoin Core processes a transaction">
<defs><marker id="contribute-en-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="30" width="150" height="60" rx="10" class="fx-box"/><text x="85" y="55" text-anchor="middle" class="fx-t-b">tx message in</text><text x="85" y="76" text-anchor="middle" class="fx-mono">ProcessMessage</text>
<rect x="185" y="30" width="150" height="60" rx="10" class="fx-teal"/><text x="260" y="55" text-anchor="middle" class="fx-t-b">mempool entry</text><text x="260" y="76" text-anchor="middle" class="fx-mono">AcceptToMemoryPool</text>
<rect x="360" y="30" width="150" height="60" rx="10" class="fx-box"/><text x="435" y="55" text-anchor="middle" class="fx-t-b">basic + policy</text><text x="435" y="76" text-anchor="middle" class="fx-mono">CheckTransaction</text>
<rect x="535" y="30" width="155" height="60" rx="10" class="fx-hl"/><text x="612" y="55" text-anchor="middle" class="fx-t-b">amounts balance</text><text x="612" y="76" text-anchor="middle" class="fx-mono">CheckTxInputs</text>
<rect x="360" y="120" width="150" height="60" rx="10" class="fx-blue"/><text x="435" y="145" text-anchor="middle" class="fx-t-b">script + signature</text><text x="435" y="166" text-anchor="middle" class="fx-mono">VerifyScript</text>
<rect x="185" y="120" width="150" height="60" rx="10" class="fx-blue"/><text x="260" y="145" text-anchor="middle" class="fx-t-b">BIP143 digest</text><text x="260" y="166" text-anchor="middle" class="fx-mono">SignatureHash</text>
<rect x="10" y="120" width="150" height="60" rx="10" class="fx-ok"/><text x="85" y="145" text-anchor="middle" class="fx-t-b">curve verification</text><text x="85" y="166" text-anchor="middle" class="fx-mono">libsecp256k1</text>
<line x1="160" y1="60" x2="183" y2="60" class="fx-line" marker-end="url(#contribute-en-ah2)"/>
<line x1="335" y1="60" x2="358" y2="60" class="fx-line" marker-end="url(#contribute-en-ah2)"/>
<line x1="510" y1="60" x2="533" y2="60" class="fx-line" marker-end="url(#contribute-en-ah2)"/>
<path d="M612,90 C612,120 560,150 512,150" class="fx-line" marker-end="url(#contribute-en-ah2)"/>
<line x1="360" y1="150" x2="337" y2="150" class="fx-line" marker-end="url(#contribute-en-ah2)"/>
<line x1="185" y1="150" x2="162" y2="150" class="fx-line" marker-end="url(#contribute-en-ah2)"/>
</svg>
<figcaption>Figure 3 · Alice's transaction's rough journey through Dave's node (simplified; caching, parallel validation and other details are left out). A failure at any step returns a specific reject reason.</figcaption>
</figure>

- `CheckTransaction` does the context-free checks: at least one input and one output, every amount and the total within $[0, \text{MAX\_MONEY}]$, and no duplicate inputs;
- `Consensus::CheckTxInputs` looks up the old output each input spends and confirms that inputs total at least as much as outputs, returning `bad-txns-in-belowout` otherwise; it also checks that spent coinbase outputs have matured for 100 blocks ([[coinbase]]);
- `VerifyScript` sees `OP_0 ⟨20 bytes⟩`, handles the witness under the P2WPKH rules, and hands it to `EvalScript`; `OP_CHECKSIG` calls `SignatureHash` to compute the BIP143 digest, and libsecp256k1 finally verifies the ECDSA signature.

Policy checks live in `src/policy/`; the dust threshold `GetDustThreshold` is one. Its idea: if an output isn't worth more than the fee it would take to spend it, it isn't worth everyone storing:

$$
\text{dust}(\text{output}) = \big(\underbrace{s_{\text{out}}}_{\text{output size}} + \underbrace{s_{\text{in}}}_{\text{size of a future input spending it}}\big) \times \text{dustRelayFee}
$$

- $s_{\text{out}}$: the output's own size in bytes, 31 for P2WPKH;
- $s_{\text{in}}$: the size of the input that would spend it, estimated for witness outputs as $32 + 4 + 1 + \lfloor 107/4 \rfloor + 4 = 67$ vB;
- $\text{dustRelayFee}$: 3 sat/vB by default.

Plugging in: P2WPKH gives $(31 + 67) \times 3 = 294$ sats; old P2PKH gives $(34 + 148) \times 3 = 546$ sats. Alice's 23,955-sat change is far above the threshold.

> [!HISTORY] Two real bugs around CheckTransaction
> In the value overflow incident of 2010-08-15 (CVE-2010-5139, block 74,638), two huge outputs overflowed when added together and created about 184 billion BTC out of thin air. After the fix, nodes check that every output and the total are within the valid range. In 2018, CVE-2018-17144 came from a refactor that accidentally skipped the duplicate-input check, which could in theory have allowed inflation; it was fixed in version 0.16.3. Both show that **whether one check stays in consensus code can be the security boundary of the whole system**, which is why review is so strict.

### ④ Build and test: running it on your own machine

Since 29.0, Bitcoin Core builds with CMake. On Linux or macOS, with dependencies installed, the flow is roughly:

```bash
git clone https://github.com/bitcoin/bitcoin.git
cd bitcoin
cmake -B build
cmake --build build -j 8
ctest --test-dir build                  # unit tests (C++)
build/test/functional/test_runner.py    # functional tests (Python, on regtest)
```

Testing comes in layers:

- **Unit tests** (`src/test/`) call C++ functions directly, for example checking `GetBlockSubsidy` at every halving boundary;
- **Functional tests** (`test/functional/`) start a few regtest nodes from Python and drive realistic scenarios over RPC, such as mining 101 blocks so a coinbase matures and then spending it ([[rpc]]);
- **Fuzz tests** (`src/test/fuzz/`) feed huge numbers of random inputs to parsers and validation code, hunting for crashes and edge cases.

`test/functional/example_test.py` in the repository is a functional test written specifically as a template for newcomers. Releases are also built with Guix as reproducible builds: different people compile the same source into byte-for-byte identical binaries and each sign the result, so you don't have to trust any single builder.

> [!WARN] Run only what you can verify
> After downloading from bitcoincore.org, check the `SHA256SUMS` file and the multiple signatures on it before running anything. A tampered wallet or node binary is more dangerous than any protocol bug.

### ⑤ Review culture and the BIP process

In Bitcoin Core, **review is scarcer than code**. A PR often goes through several contributors and many rounds of comments before it is merged. Common abbreviations in the comments:

- **Concept ACK**: agrees with the direction; hasn't looked closely at the code yet;
- **utACK** (untested ACK): has read the code and believes it correct, but hasn't run it;
- **tACK** (tested ACK): has read it and tested it personally;
- **NACK**: objects, and must give reasons; **nit**: a minor suggestion that doesn't block anything.

Maintainers press the merge button once there is enough review and broad agreement. They don't decide consensus rules: a consensus change also needs wider discussion, its own activation mechanism, and users choosing to upgrade ([[forks]], [[governance]]).

For newcomers, the best starting point is the regularly held **Bitcoin Core PR Review Club**: each session picks a real PR, publishes questions and background ahead of time, and everyone reads the code and discusses it together. Bigger design discussions happen on the bitcoindev mailing list and the Delving Bitcoin forum.

A **BIP** (Bitcoin Improvement Proposal) is a design document — not a vote and not an approval. The BIPs repository tracks each one with status labels such as Draft, Complete, Deployed, and Closed. Getting a number only means the document is properly formed, not that it was accepted. As of Sept 2026, BIP54 (consensus cleanup) is Complete but has no activation parameters, BIP119 (CTV) is still Draft, and BIP-110 was marked Closed after its failed UASF in Aug 2026.

> [!FACT] As of Sept 2026
> The latest Bitcoin Core release is 31.1 (released 2026-07-08); 32.0 is at the release-candidate stage (rc1 tagged 2026-09-14). Major versions arrive about every 6 months (usually April and October), and the latest 3 majors are maintained. Helping test release candidates is itself a valuable contribution.

### ⑥ Beyond Core: the ecosystem, learning resources, and careers

Bitcoin's open-source world is far bigger than one repository:

- **Libraries:** libsecp256k1 (vendored into Core as a subtree at `src/secp256k1/`), rust-bitcoin, BDK (the Bitcoin Dev Kit for wallets), and bitcoinjs-lib — the libraries mentioned in [[build-tx]];
- **Other full-node implementations:** btcd (Go), Knots (a fork of Core with different default policy), and Floresta (a lightweight full node built on utreexo);
- **Lightning:** LND, Core Lightning, Eclair, and LDK, the Lightning Dev Kit ([[lightning]]);
- **Wallets and custody:** Sparrow, Liana (timelocked recovery paths built with Miniscript), and the ecash projects Fedimint and Cashu ([[l2-spectrum]]).

Contributing doesn't have to mean writing C++. Reviewing, testing release candidates, improving documentation, translating the GUI, writing fuzz tests, and answering questions on forums all count. Organizations such as Brink, OpenSats, Spiral, and Chaincode Labs have supported open-source Bitcoin developers through grants and fellowships, and many people reached full-time development by starting with steady, careful review.

A learning path could look like this: keep *Mastering Bitcoin* (3rd edition, open source) and learnmeabitcoin as references; implement elliptic curves, transactions, and Script from scratch with *Programming Bitcoin*; follow the weekly Bitcoin Optech newsletter to keep up; then pick a PR Review Club session and read your first real PR carefully.

## @analogy
Bitcoin's source code is like a **public musical score**, and the network is a symphony orchestra with no conductor.

The score sits in a library. Anyone may borrow it, copy it, and pencil in suggested changes. The librarians (the maintainers) copy a change into the library's master edition only after several musicians have played it through and discussed it. But at a performance, every musician plays from the copy on their own stand. When the librarians update the master edition, no musician's part changes by itself. The music changes only when nearly every musician swaps in the new part. If only half of them do, two pieces are heard on stage at once — that is a fork.

So the most useful way to improve the music is often not to write a new melody yourself, but to help rehearse other people's changes and point out which bar will sound wrong. That is review.

The analogy breaks in places. A real orchestra has a conductor; Bitcoin has none. And a wrong note in a score can simply be corrected, whereas a “wrong note” in Bitcoin's consensus code (such as the difficulty retarget's off-by-one) that every node has played for over a decade has become part of the piece itself — changing it would take the whole orchestra rehearsing again.

## @misconceptions
- **“Core developers control Bitcoin: whatever they merge, Bitcoin becomes.”** — Merging only changes the repository. Each node operator decides which version to run, and consensus changes also need a separate activation and broad adoption.
- **“Core's source is the official spec, so bugs can just be fixed.”** — Bugs in consensus code are part of consensus. The difficulty retarget's off-by-one, for example, has been kept because fixing it would be a hard fork.
- **“You have to be a C++ expert to contribute to Bitcoin.”** — Review, release-candidate testing, documentation, translation, fuzzing, and education are all real, and all in short supply.
- **“Once a proposal gets a BIP number, it has been approved.”** — A number only means the document is well formed. BIP54 is Complete yet not activated; BIP-110 was closed after failing in Aug 2026.
- **“Open source means anyone can push code into Bitcoin.”** — Anyone can propose. Getting into the repository takes review and a maintainer's merge; getting into the network takes users choosing to run it.

## @takeaways
- Bitcoin's de facto specification is the code nodes run: halving in `GetBlockSubsidy`, work in `pow.cpp`, Script in `interpreter.cpp`, and conservation of amounts in `CheckTxInputs`.
- The 21 million cap is emergent: the subsidy shifts right one bit every 210,000 blocks, summing to 20,999,999.9769 BTC; `MAX_MONEY` is only a range check.
- A change passes through discussion, a PR, rounds of review, a merge, and a release — and then users must choose to run it; consensus changes also need their own activation.
- Review is the scarcest resource; utACK, tACK, and NACK each mean something specific, and PR Review Club is the best way in for newcomers.
- A BIP is a design document, not an approval; as of Sept 2026, Core's latest release is 31.1 and 32.0 is in release candidates.

## @quiz
1. You want to see with your own eyes how “halving” is implemented. Which function should you read?
   - [ ] `MAX_MONEY` in `consensus/amount.h`
   - [x] `GetBlockSubsidy` in `validation.cpp`
   - [ ] `CheckProofOfWork` in `pow.cpp`
   - [ ] `ProcessMessage` in `net_processing.cpp`
   > Halving is the line `nSubsidy >>= halvings` in `GetBlockSubsidy`. `MAX_MONEY` only range-checks individual amounts and is not a supply rule; `CheckProofOfWork` handles the work check.
2. A maintainer merges a PR that doubles the block subsidy, but almost no users upgrade. What happens?
   - [ ] Every node adopts the new rule on its next restart
   - [ ] Miners are obliged to follow the new rule
   - [x] Nodes on the old version reject “double-subsidy” blocks, so the change has no effect on the network
   - [ ] The total supply instantly becomes 42 million
   > Nodes don't update their rules on their own. Under the old rules, a block whose coinbase pays more than subsidy plus fees is invalid. Merging changed the repository; changing the rules takes users choosing to run the code.
3. A reviewer comments “utACK” on a PR. What does that mean?
   - [ ] They oppose the change
   - [ ] They compiled and tested it personally and everything works
   - [x] They read the code and believe it correct, but didn't run tests themselves
   - [ ] They only agree with the direction and haven't read the code
   > utACK means untested ACK. Having tested it personally is tACK; agreeing only with the direction is Concept ACK; objecting is NACK (with reasons).
4. Following `GetDustThreshold`, with the default dustRelayFee of 3 sat/vB, what is the dust threshold for a P2WPKH output?
   - [ ] 3 sats
   - [x] 294 sats
   - [ ] 546 sats
   - [ ] 1,000 sats
   > $(31 + 67) \times 3 = 294$ sats: 31 is the output size and 67 vB the size of the witness input that would later spend it. 546 sats is the threshold for old P2PKH. Dust is policy, not consensus.
5. Why does `GetBlockSubsidy` contain the line `if (halvings >= 64) return 0;`?
   - [ ] Because Bitcoin stops running after 64 halvings
   - [x] Because shifting a 64-bit integer right by 64 or more bits is undefined behavior, and on common hardware it may act as no shift, bringing back a 50 BTC subsidy
   - [ ] To make the total supply exactly 21 million
   - [ ] To prevent the time-warp attack
   > Without it, on x86-64 the shift count is taken modulo 64, and from block 13,440,000 the subsidy could jump back to 50 BTC. The total is slightly under 21 million regardless of this line.

## @further
- [Bitcoin Core source on GitHub](https://github.com/bitcoin/bitcoin) — start with `src/validation.cpp` and `src/pow.cpp`.
- [CONTRIBUTING.md](https://github.com/bitcoin/bitcoin/blob/master/CONTRIBUTING.md) — the official contributor guide: how to write a PR, how to review, what ACKs mean.
- [Bitcoin Core PR Review Club](https://bitcoincore.reviews/) — guided readings of real PRs, with questions and logs of past sessions.
- [The BIPs repository](https://github.com/bitcoin/bips) — every proposal's text and current status.
- [Bitcoin Optech newsletter](https://bitcoinops.org/en/newsletters/) — a weekly summary of technical progress in the protocol, Core, and the ecosystem.
- [Programming Bitcoin (open source)](https://github.com/jimmysong/programmingbitcoin) — implement elliptic curves, transactions, and Script from scratch in Python.
- [Mastering Bitcoin, 3rd edition (open source)](https://github.com/bitcoinbook/bitcoinbook) — the systematic reference.

## @next
The last lesson teaches nothing new. Every key constant and formula of the course is gathered on one page, each row linked back to the lesson that teaches it. The next lesson, [[cheat-sheet]], is the page you will keep coming back to.
