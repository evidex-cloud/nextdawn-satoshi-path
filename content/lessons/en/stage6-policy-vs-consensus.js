export default {
  id: "policy-vs-consensus",
  stage: 6,
  order: 5,
  title: "Policy ≠ Consensus: Who Decides Whether a Transaction Gets into a Block",
  difficulty: "core",
  prereqs: ["mempool-propagation", "forks-bips"],

  oneLiner:
    "Consensus is the validity rules every node enforces. Mempool policy, pool templates, and out-of-band submission are local choices. Miner bits are signals, not votes. The August 2026 BIP-110 UASF produced two blocks and stalled — Bitcoin did not fork.",

  intuition: `
Node software actually stacks **several layers of rules**. Students mash them into “the network won’t allow it.” The fork demo on the right is reused only to contrast “tightening rules vs whether the chain splits.” It is **not** a live BIP-110 ledger.

**In this lesson we break “policy ≠ consensus” into four pieces:**

- **① Consensus — validity that nodes enforce**
- **② The policy spectrum — Core mempool → Knots / Libre Relay → pool templates → OOB Slipstream**
- **③ Miner bits are signals, not votes**
- **④ BIP-110 (Aug 2026) — a UASF without hashrate dies on a minority ledger**
`,

  mechanics: `
### ① Consensus: nodes enforce

**Consensus rules** decide whether a transaction or a block is **valid**. Full nodes verify independently: anything invalid is dropped and never relayed (callback Stages 2.4, 6.2). The last **consensus** change remains **Taproot, 14 Nov 2021** (block 709,632). Nothing in Core 28–31 activated a new opcode.

Policy is a different layer: whether a node is **willing to put a still-valid transaction in its own mempool and help you relay it**. Policy is **local**. Your node can refuse a large OP_RETURN; a neighbor can accept it; a miner can put it in a block — as long as it is **consensus-valid**.

### ② The policy spectrum (a diagram in prose)

From “public default” to “skip the public mempool”:

- **Bitcoin Core mempool policy (default on most reachable nodes).** Full RBF, cluster mempool (31.0), TRUC/P2A, minrelay 0.1 sat/vB, datacarriersize default 100000 (Core 30). This is a **default filter**, not law and not consensus.
- **Bitcoin Knots.** Tighter defaults (historically smaller datacarriersize, \`rejectparasites\` / \`rejecttokens\`-style switches) and it did **not** follow Core 30’s datacarrier default. Reachable-node share is a **meaningful minority** — Spark secondary source ~22.7% Knots / 77.2% Core, **unlabeled methodology, treat as order-of-magnitude, not a census**.
- **Libre Relay.** A more permissive policy / peering path to get txs that are non-standard-to-Core but still valid to miners who want them. Historical analogue: Todd’s full-RBF peering net before Core defaulted full RBF. Policy minorities can move miner behavior.
- **Pool templates.** The miner (or pool) decides **what this block contains**. OCEAN can filter inscriptions; another pool can take everything. Template rights are the censorship surface, not a “node-policy vote.”
- **Out-of-band: MARA Slipstream.** Submit directly to the pool, skip the public mempool. Launched 22 Feb 2024 for large/non-standard txs; **opened permissionless/public 3 Aug 2026** (MARA statements via press). This is Bitcoin’s real private-inclusion surface, not Uniswap-style sandwiching.

One sentence: **Core filtering ≠ miners must filter; miner filtering ≠ the tx is invalid.**

### ③ Miner bits are signals

The version bits miners flip in BIP9 / Speedy Trial are **coordination signals**: “I am ready to mine blocks under the new rules.” **Nodes enforce the rules.** Majority hashrate signaling helps a smooth activation; it cannot make an invalid block valid, and it cannot force the economic majority’s nodes to accept a chain they reject (callback 6.4).

### ④ BIP-110 (Aug 2026): a failed UASF, not a Bitcoin fork

**Do not invent that “Bitcoin forked.”** The economically relevant chain did not pause.

Contemporaneous reports (not Core release notes): BIP-110 was a **user-activated** attempt to constrain non-financial data. Mandatory signaling opened at **block 961,632 on 8 Aug 2026**. Enforcing RDTS nodes rejected a non-signaling AntPool block and followed a Roughnecks/OCEAN block. The enforcing chain produced **two blocks and stalled**. Peak miner support reported **~2.53%** vs a 55% threshold. Subsequent talk of a **BLAKE2b PoW** breakaway would make that an *altcoin*, not Bitcoin.

Sources: [Simple Mining](https://www.simplemining.io/insights/post/bip-110) · [The Defiant](https://thedefiant.io/news/blockchains/bip-110-bitcoin-fork-stalls-at-two-blocks-as-its-only-miner-quits)

**Pedagogy:** 2017’s BIP148 UASF had enough economic and hashrate coordination; 2026’s data-filter UASF did **not**. A user-activated soft fork without hashrate dies on a minority ledger.
`,

  demo: "fork-sim",

  analogy: `
Consensus is traffic law: red lights apply everywhere. Policy is one shop’s “no shirt, no service” — the shop next door can skip it, and the police will not ticket you for walking in next door. A pool template is what that shop stocks today; Slipstream is the staff entrance, skipping the queue at the front door.
`,

  misconceptions: [
    "“Core refused to relay it, so the transaction is invalid.” — Not necessarily. That can be policy. A consensus-valid tx can still be included by other nodes or miners.",
    "“Miners vote with version bits and the majority changes consensus.” — Bits are signals. Nodes enforce.",
    "“BIP-110 forked Bitcoin.” — The enforcing chain stalled after two blocks. The economically relevant chain did not pause.",
    "“Every node runs the same mempool policy.” — Knots, Libre Relay, pool templates, and OOB paths exist at once.",
  ],

  quiz: [
    {
      q: "How do mempool policy and consensus relate?",
      options: ["Policy is consensus; if Core refuses a tx it cannot confirm", "Policy is local; a consensus-valid tx can still be included by other nodes or miners", "Miner policy overrides node consensus", "Knots policy is network law"],
      answer: 1,
      explain: "Policy ≠ consensus. Nodes enforce validity; filters are local choices.",
    },
    {
      q: "What did BIP-110 in August 2026 show?",
      options: ["Bitcoin forked into two economic chains", "A UASF without enough hashrate dies on a minority ledger; miners signal, nodes enforce", "Core’s release notes announced new consensus", "Data filtering activated"],
      answer: 1,
      explain: "The enforcing chain stalled after two blocks. Do not say Bitcoin forked.",
    },
    {
      q: "Which layer is MARA Slipstream?",
      options: ["Consensus rules", "Core’s default mempool policy", "Out-of-band inclusion: submit directly to a pool, skip the public mempool", "A soft-fork activation client"],
      answer: 2,
      explain: "OOB private inclusion. The tx must still be consensus-valid.",
    },
    {
      q: "Who ultimately enforces “what Bitcoin is”?",
      options: ["The largest mining pool", "Validators who run nodes and reject invalid blocks", "Whoever wrote the highest BIP number", "Exchange press releases"],
      answer: 1,
      explain: "Nodes enforce; miner bits are signals.",
    },
  ],

  further: [
    { label: "Bitcoin Core 31.0 (cluster mempool is policy, not consensus)", url: "https://bitcoincore.org/en/releases/31.0/" },
    { label: "BIP-110 failed UASF (Simple Mining)", url: "https://www.simplemining.io/insights/post/bip-110" },
    { label: "Core 30.0 datacarriersize default", url: "https://bitcoincore.org/en/releases/30.0/" },
  ],
};
