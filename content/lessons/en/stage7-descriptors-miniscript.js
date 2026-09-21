export default {
  id: "descriptors-miniscript",
  stage: 7,
  order: 5,
  title: "Output Descriptors & Miniscript: The Wallet Is That String",
  difficulty: "core",
  prereqs: ["hd-wallets", "derivation-paths", "multisig-psbt"],

  oneLiner:
    "From Bitcoin Core 30.0, BDB legacy wallets cannot be created or loaded: the descriptor is the wallet. wpkh() is default P2WPKH (BIP84 / bc1q); tr() is optional Taproot. Liana-style Miniscript policy wallets do inheritance and delays without a covenant fork.",

  intuition: `
HD paths (Stages 7.1–7.3) tell you which branch a key grows on. An **output descriptor** writes “which lock this branch uses” as one machine-readable line: \`wpkh(xpub…/0/*)\` is a string of bc1q addresses; \`tr(key)\` is bc1p. New Core wallets still default to the former. The derivation-tree demo on the right is reused only to show how keys grow — **not** a descriptor parser.

**In this lesson we break it into four pieces:**

- **① The descriptor is the wallet — Core 30 killed BDB**
- **② wpkh() vs tr() — default bc1q, not bc1p**
- **③ Miniscript policies — vault-like flows without OP_VAULT**
- **④ Migration, PSBT, and what still is not in Core**
`,

  mechanics: `
### ① The descriptor is the wallet

An output descriptor is a string that fully describes **which key (or keys), which derivation, which script template**. Wallet software uses it to generate addresses, claim UTXOs, and build PSBTs.

From Bitcoin Core **30.0** (Oct 2025):

- **BDB legacy wallets cannot be created or loaded.** Descriptor wallets are not “the new option”; they are *the only* Core wallet.
- \`migratewallet\` is the path out of a legacy wallet.
- Legacy-only RPCs (\`dumpprivkey\`, \`importprivkey\`, \`importmulti\`, …) are gone.

Source: [Core 30.0](https://bitcoincore.org/en/releases/30.0/)

For users: the seed is still necessary, but **exactly restoring “what address type this was” needs the descriptor** (or at least a recorded purpose path). Twelve words plus the wrong \`wpkh\` / \`tr\` / multisig template shows an empty balance (the Stage 7.3 footgun).

### ② wpkh() vs tr(): default recommendation is bc1q

Common templates (you need not memorize full grammar; catch the default):

- **\`wpkh(...)\`** — P2WPKH, \`bc1q…\`, BIP84, \`m/84'/0'/0'\`. **New Core wallets default here.** P2WPKH is the 2026 spending workhorse (SatoshiBench, 31 Aug 2026 UTC day: SegWit inputs ~80.3%; P2TR inputs ~7.7%).
- **\`wsh(miniscript)\`** — P2WSH, complex scripts hashed into the witness script.
- **\`tr(key)\` or \`tr(key,{tree})\`** — P2TR, \`bc1p…\`, BIP86 path \`m/86'/0'/0'\` is **optional** Taproot single-sig, not Core’s default.
- **\`musig(...)\`** — BIP390 descriptors; Core can **parse** MuSig2 descriptors; interactive signing is still external/PSBT (Taproot lesson, Stage 8.5).
- **\`sp()\`** — BIP392 silent-payment descriptors. The spec exists; **Core has not shipped** silent payments (BIP352).

**Do not teach bc1p as the default recommendation.** It is real, a minority of inputs, and Core does not default to it.

### ③ Miniscript policies: no covenant fork required

**Miniscript** is a constrained, analyzable subset of Bitcoin Script so wallets can compile a human policy (“two keys, or one key + 90 days”) into a descriptor/script and prove it will not lock coins forever.

Miniscript in Taproot leaves landed in Core **26.0**. Policy wallets (**Liana**, Nunchuk, and others) already use it for:

- Inheritance / disappearance plans (primary key spends day-to-day; recovery key can move funds only after a timelock)
- Company approval flows (combinations of keys)

These are **script capabilities on mainnet today**. They do **not** need OP_VAULT / CTV / CAT. OP_VAULT was withdrawn May 2025; CTV is **not activated** as of 31 Aug 2026 (Stage 9.3). The vault demo is a teaching toy, not a mainnet switch.

### ④ Migration and edges

- Out of a Core legacy wallet: \`migratewallet\`, then back up the descriptor next to the seed.
- Hardware wallets + descriptors: the PSBT flow (Stage 7.4) carries UTXOs and paths; the descriptor tells the coordinator “this is wpkh vs wsh vs tr.”
- **Silent payments and click-to-sign interactive MuSig2** are not Core GUI defaults in 2026. Do not teach a spec draft as a shipped product.
`,

  demo: "derivation-tree",

  analogy: `
The seed is the root, the derivation path is “which branch,” the descriptor is the **doorplate** on that branch: is this lock “one SegWit key,” “Taproot,” or “two keys plus a timelock”? After Core 30, the old wallet box without a doorplate will not open.
`,

  misconceptions: [
    "“New Core wallets default to Taproot / bc1p.” — Default is BIP84 P2WPKH / bc1q. tr() is something you create explicitly.",
    "“You cannot build an inheritance wallet without a covenant fork.” — Liana-style Miniscript policy wallets already run on mainnet.",
    "“A BDB wallet still opens in Core 30.” — It cannot be created or loaded.",
    "“Descriptors are just for developers.” — They are the Core wallet. Recovering funds needs them (or the equivalent template + path).",
  ],

  quiz: [
    {
      q: "What did Bitcoin Core 30.0 do to wallet formats?",
      options: ["BDB and descriptors remain equally optional", "BDB legacy wallets cannot be created or loaded; descriptors are the only Core wallet", "Every address is forced to bc1p", "Mnemonics were removed"],
      answer: 1,
      explain: "migratewallet is the exit path. Source: Core 30.0 release notes.",
    },
    {
      q: "What descriptor template do new Core wallets default to?",
      options: ["tr() (P2TR / bc1p / BIP86)", "wpkh() (P2WPKH / bc1q / BIP84)", "sp() silent payments", "Bare P2PK"],
      answer: 1,
      explain: "The spending workhorse is P2WPKH. bc1p is real but not the default.",
    },
    {
      q: "Do Liana-style policy wallets need an OP_VAULT soft fork?",
      options: ["Yes — otherwise timelocks do not work", "No: Miniscript policies use existing Script; inheritance/delays work without a covenant fork", "Yes — CTV must already be active", "Only on Inquisition signet"],
      answer: 1,
      explain: "OP_VAULT was withdrawn; CTV is not activated. Policy wallets are existing Script.",
    },
    {
      q: "Why say “the descriptor is the wallet”?",
      options: ["Because it replaces the private key", "Because it fully describes keys + script template; Core uses it to generate addresses, claim UTXOs, and build PSBTs", "Because exchanges require it", "Because BIP125 needs it"],
      answer: 1,
      explain: "A seed is not enough: you also need the shape of the lock.",
    },
  ],

  further: [
    { label: "Bitcoin Core 30.0 (BDB removed)", url: "https://bitcoincore.org/en/releases/30.0/" },
    { label: "Bitcoin Core 26.0 (Taproot Miniscript)", url: "https://bitcoincore.org/en/releases/26.0/" },
    { label: "Liana (Miniscript policy wallet)", url: "https://wizardsardine.com/liana/" },
  ],
};
