export default {
  id: "covenants",
  stage: 9,
  order: 3,
  title: "Covenants and Evolution: Adding “Spending Conditions” to Coins",
  difficulty: "deep",
  prereqs: ["script", "forks-bips"],

  oneLiner:
    "A “covenant” is a class of proposed new capability: letting a UTXO not only verify “who can spend it” but also restrict “how it may be spent in the future” — for instance forcing a withdrawal to first pass through a time-delayed vault, or limiting the recipient. It could bring safer self-custody, but it also sparks debate over complexity and risk — a microcosm of how Bitcoin evolves “slowly and conservatively.”",

  intuition: `
Today's scripts (Stage 4.2) mainly govern "**who** can spend this coin" (requiring a signature, a hash preimage, a time lock). A **covenant** wants to go a step further: restrict "**how this coin may be spent in the future**" — constraining the form of the next transaction (where the money can go, how long it must wait first, what structure it must preserve).

The most compelling use case is the **vault**:

- After you deposit coins into a vault, you stipulate that **any withdrawal must first enter a delay period.**
- If a hacker steals your hot key and initiates a withdrawal, it gets stuck in the delay period; the moment you notice, you can use a **recovery key** to take the coins back.
- So "a single key being stolen" no longer equals "the coins are gone."

Simulate one on the right: open/close a vault and see what happens after the thief initiates a withdrawal.

But greater power also means greater risk (easier to get wrong, potential impact on fungibility), so these proposals are to this day **not enabled on mainnet** (OP_VAULT was withdrawn; CTV is not activating in 2026) — which is exactly how Bitcoin demonstrates its **careful evolution.** This lesson covers both "what covenants can do" and, more so, "why Bitcoin would rather go slow."

**In this lesson we break "covenants and evolution" into four pieces:**

- **① What covenants actually add — from "who can spend" to "how it's spent"**
- **② How a vault defends against theft — the attack-and-defense of delay + recovery path**
- **③ More use cases and the costs — the more powerful, the larger the risk surface**
- **④ Why it still isn't enabled — Bitcoin's "better slow than messy" upgrade philosophy**
`,

  mechanics: `
### ① What covenants add: from "who can spend" to "how it's spent"

To see covenants clearly, first recall the boundaries of existing scripts (Stage 4.2):

- Today's scripts can verify the unlocking conditions for spending **this** transaction — whether a signature is needed, whether a preimage of some hash is needed, whether a time lock must elapse. But they **have no say over the next transaction**: once the conditions are met and the coin is unlocked, where it goes and how it's spent is something the script doesn't ask about at all.
- **Covenants break exactly this boundary**: they let an output **constrain the structure of the next transaction it participates in** — for example, stipulating "spend me, fine, but the resulting funds can only go to address A," "it must first pass through an N-block delay," "the amount must be locked, untouched, back into the same kind of covenant."
- There are two kinds of implementation approaches: one lets scripts **inspect/compare fields of the future transaction** (such as \`OP_CHECKTEMPLATEVERIFY\`/CTV, which hard-codes the template hash of the next transaction); the other introduces **introspection** opcodes that let a script read the transaction's own inputs and outputs before deciding (such as the \`OP_CAT\`, Elements' \`OP_CHECKSIGFROMSTACK\`-style approaches). The means differ, the goal is the same: **let a coin "remember" the rules it must obey in the future.**

### ② How a vault defends against theft: delay + recovery path

The vault is the covenant's most compelling killer use case; let's walk through its attack-and-defense:

- **Deposit**: you lock coins into a vault address. The covenant stipulates: to withdraw, you must first broadcast an "**unlock/trigger**" transaction that sends the coins into an intermediate state with a **mandatory delay (e.g. 144 blocks ≈ 1 day)**, after which they can actually be withdrawn.
- **Normal use**: when you withdraw yourself, you initiate the trigger, wait out the delay, and withdraw — just a day's extra wait.
- **Under theft**: a hacker steals your **hot key** and initiates a withdrawal — but they too can only take the same path, **forcibly stuck in that delay.** When you (or a monitoring service) see a withdrawal "I never initiated" enter the delay, the alarm goes off.
- **Reclaim**: you use the offline-stored **recovery key** to trigger an "abort/clawback" path, moving the coins somewhere safer (or even destroying them so no one can take them). **The result: a single stolen hot key no longer equals all coins lost.** This turns Bitcoin's most painful single point of failure — "private key stolen = funds zeroed" — into "there's still a recoverable gate."

### ③ More use cases and the costs

The value of covenants goes far beyond vaults, but every bit of capability carries a corresponding risk:

- **More use cases**: **congestion control** (using a single CTV commitment to bundle hundreds or thousands of payments into one on-chain transaction, unfolding them when the network is idle — saving fees, easing congestion); easier, more trustless **Lightning channel factories** and second-layer structures (callback 8.3); programmable **custody, inheritance, and fixed-amount payment** schemes, and more.
- **Cost one · complexity and bugs**: the more expressive the power, the larger the surface for a script to "misfire." Covenants can saddle a coin with a chain of rules, and **a hard-to-spot logic flaw could lock a coin away permanently or let it be spent down an unintended path.** Bitcoin carries enormous value, so such an error is extremely costly.
- **Cost two · fungibility concerns**: if a coin can have "how it must be spent in the future" attached to it, might there appear **"tainted/locked" coins** — coins forced to only transfer to a whitelist, say, or stamped with an indelible mark? This would harm **fungibility** (callback 9.1: good money should have every unit be equal and interchangeable). This is one of the opponents' core worries.
- That is why the community will **re-evaluate each specific proposal for years**, weighing whether "the benefits it unlocks" outweigh "the risk surface it opens."

### ④ Why it still isn't enabled: the timeline as of 31 Aug 2026 is still “not on mainnet”

The story of covenants is a lesson on **how Bitcoin evolves** (callback 6.4). **The last consensus change remains Taproot, 14 Nov 2021.**

- **OP_VAULT (BIP 345) was withdrawn May 2025**, superseded by OP_CHECKCONTRACTVERIFY (BIP 443). Not activated.
- **CTV (BIP 119) is not activating in 2026.** An independent activation client (Feb 2026) has a BIP9 window 30 Mar 2026 – 30 Mar 2027, 90% of 2016 blocks, earliest activation ~May 2027. Secondary reporting: miner signaling **~0% as of late May 2026** — **label uncertain; do not teach as “activating.”** Optech: https://bitcoinops.org/en/topics/op_checktemplateverify/
- **OP_CAT (BIP 347)**: spec reported Complete 1 Mar 2026; **no activation client, not on mainnet.** Signet / Bitcoin Inquisition is the lab, ≠ activation consensus.
- **APO / CSFS / drivechains**: none on Bitcoin mainnet. Drivechains (BIP 300/301) are drafts; LayerTwo Labs' CUSF/enforcer is not Core. BitVM is a **technique using existing Script**, not a consensus change.
- **Vaults do not have to wait for a covenant fork.** Miniscript inside Taproot leaves landed in Core 26.0; policy wallets (Liana, Nunchuk) already build inheritance/delays with descriptors **without** OP_VAULT. The demo on the right is a **pretend** vault, not a mainnet feature.
- **Better one fewer feature than one more vulnerability.** Developers cannot force a change. Inquisition = lab.
`,

  demo: "vault",

  analogy: `
An ordinary lock only asks "do you have the key?"; a covenant is like a **smart lock that also dictates "where the money may go once it leaves, and how long it must wait."**

It can build a vault where "even a thief with the key can't make off with the coins" — but the smarter the lock, the larger the surface for bugs. So Bitcoin would rather argue over it for years than lightly add new mechanisms to this "lock shared by everyone."
`,

  misconceptions: [
    "“Covenant functionality is already in Bitcoin.” — Not yet. CTV/CAT/APO are not activated; OP_VAULT was withdrawn in May 2025. The demo is pretend.",
    "“Slow upgrades mean Bitcoin is rigid and backward.” — This is deliberate conservatism: for a system carrying enormous value, stability and security come before adding features.",
    "“More features is always better.” — Greater expressive power also means a larger error surface and new risks, requiring careful trade-offs.",
    "“Developers can add whatever they want.” — Any change must pass long-term review and be voluntarily adopted by the economic majority of nodes before it can land.",
  ],

  quiz: [
    {
      q: "What capability do covenants seek to add?",
      options: ["Faster block production", "Restricting ‘how a UTXO may be spent’ in the future", "Increasing the supply", "Eliminating fees"],
      answer: 1,
      explain: "Extending from ‘who can spend’ to constraining ‘how it's spent.’",
    },
    {
      q: "What's the key theft-protection mechanism of a vault?",
      options: ["Encrypting the private key", "Withdrawals first enter a delay period, during which a recovery key can take the coins back", "Never withdrawing", "Mining more"],
      answer: 1,
      explain: "Delay + recovery path, so even a stolen key can't make off with the coins.",
    },
    {
      q: "What is the current status of covenant proposals (CTV/OP_VAULT)?",
      options: ["CTV activated in 2026", "None are on mainnet: OP_VAULT withdrawn, CTV signaling ~0% (label uncertain), CAT has no activation client", "Permanently banned", "Run privately by miners"],
      answer: 1,
      explain: "The last consensus upgrade is still Taproot 2021. Inquisition is the lab.",
    },
    {
      q: "Why does Bitcoin upgrade so slowly?",
      options: ["The tech is too poor", "Deliberate conservatism: it carries enormous value, so stability and security come first and need economic-majority adoption", "No one maintains it", "Satoshi forbids it"],
      answer: 1,
      explain: "Callback 6.4: ‘better slow than messy’ is its security philosophy.",
    },
  ],

  further: [
    { label: "Bitcoin Optech: Covenants topic", url: "https://bitcoinops.org/en/topics/covenants/" },
    { label: "BIP119 (OP_CHECKTEMPLATEVERIFY / CTV)", url: "https://github.com/bitcoin/bips/blob/master/bip-0119.mediawiki" },
  ],
};
