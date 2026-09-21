export default {
  id: "l2-trust-spectrum",
  stage: 8,
  order: 4,
  title: "The L2 Trust Spectrum: Lightning Is Only One Stop",
  difficulty: "core",
  prereqs: ["lightning"],

  oneLiner:
    "“L2” is not a synonym for Lightning. Lightning is unilaterally closeable payment channels (with caveats); Liquid is a federation; Cashu is one mint; Fedimint is federated custody; Ark / Spark / RGB / BitVM each have their own trust model. Drivechains are not on Bitcoin. Do not teach public capacity as Visa-scale.",

  intuition: `
The previous lesson made Lightning’s HTLCs and penalty path clear. This lesson zooms out: **what people call “Bitcoin L2” is a whole trust spectrum**. Some systems let you exit to L1 unilaterally; some are federations; some are a mint that can rug. The Lightning-channel slider on the right is reused — remember that lesson’s tip: the slider is **not** the security model, and it is not this spectrum.

**Course sentence:** Lightning, Liquid, Cashu, and Fedimint are things users can open today. Ark / Spark / BitVM bridges are shipping but young. RGB is a client-side asset layer, not a payments L2. Drivechains are not Bitcoin.

**In this lesson we break it into four pieces:**

- **① Ask about exit rights first — who can stall you**
- **② Products on the spectrum (bullets, not a table)**
- **③ What not to confuse — Drivechains, BTCFi, public capacity**
- **④ Pick a trust stop, not a brand list**
`,

  mechanics: `
### ① Ask about exit rights first

For every “L2,” ask three questions:

- **Can the other party steal?** Or only stall you (liveness / censorship)?
- **Can you return to Bitcoin L1 without their consent?** At what cost (delay, on-chain fees, watchtowers)?
- **Who bears verification?** Full nodes, client-side validation, or “trust the federation’s signatures”?

Lightning’s answers: the peer cannot steal a committed balance (the penalty path covers revoked states); **force-close ≠ penalty**; inbound liquidity ≠ “having BTC in a channel” (previous lesson). Other systems answer differently.

### ② Products on the spectrum (as of 31 Aug 2026)

- **Lightning Network.** Payment channels. Trust: unilateral close (with caveats: \`to_self_delay\`, on-chain fees, can lose money in a high-fee environment). **Real product**, eight years in production. Public capacity: Spark citing mempool.space **May 2026 snapshot ~4,898 BTC** (ATH ~5,637 BTC Dec 2025; trough ~4,200 BTC Aug 2025) — **a snapshot, not TVL, not Visa throughput**. [Spark LN 2026](https://www.spark.money/research/lightning-network-2026-state) · live graph: [mempool.space](https://mempool.space/graphs/lightning/capacity)

- **Liquid.** Federated sidechain (Blockstream + functionaries). Trust: m-of-n federation; **no unilateral L1 exit**. Real product since 2018. Confidential txs, issued assets, L-BTC. Teach as a federation, not “Bitcoin L2 security.”

- **Cashu.** Single-mint Chaumian ecash. Trust: **one mint can rug**. Real product (Cashu.me, Minibits, CDK, …). Inter-mint often via Lightning. Fits small private payments — the cost is mint counterparty risk.

- **Fedimint.** Federated Chaumian ecash. Trust: m-of-n **guardians custody** BTC. Real (Fedi app; Lightning gateway). Community custody, not self-custody.

- **Ark / Arkade.** Shared UTXO + VTXOs; ASP for liveness. Trust: cannot steal if you exit before expiry; liveness depends on the ASP. **Early mainnet / beta** (Ark Labs Arkade reported late 2025). Not a Lightning replacement at scale.

- **Spark (Lightspark).** Statechain-like; FROST; 1-of-n operators. Trust: unilateral exit; 1-of-n honesty during transfer. **Real product (2025–26)**, still young vs LN. **Not** Spark Protocol on Ethereum.

- **RGB.** Client-side validation; Bitcoin carries commitments. Trust: Bitcoin consensus for commitments; clients must validate history. Protocol + SDKs exist (rgb-lib; rgb.info). Tether **announced** USDT-on-Bitcoin via RGB (Aug 2025) — treat as a **product claim to verify**, not “RGB is Ethereum.” rgb-lib still warns 0.x / testing.

- **BitVM bridges / rollups.** Optimistic challenge using existing Script. Trust: 1-of-N honest verifier; long challenge windows. **Citrea** claims first production BitVM2 ZK-rollup mainnet **27 Jan 2026** (Clementine bridge). Early; this lesson does not use blog TVL. Teach the trust model, not a DeFi ranking. BitVM is **not** a consensus change.

### ③ What not to confuse

- **Drivechains (BIP300/301).** **Not on Bitcoin.** Miner-voting peg. LayerTwo Labs’ CUSF/enforcer is not Core. A separate **ECX / “eCash” hard-fork coin** (not Bitcoin) is a 2026 pivot — teach as *another chain*, not a Bitcoin L2.
- **Stacks / RSK / much “BTCFi”.** Other chains pegged or anchored. Do not call them “Bitcoin Script L2s.”
- **Public Lightning capacity ≠ Visa-scale, ≠ “almost-zero user fees.”** LSPs, inbound liquidity, and force-close fees are 2026 product reality. Phoenix was **removed from US stores in May 2024**; Spark reports it had **not returned** in the US as of mid-2026.

### ④ Pick a trust stop, not a brand list

- Want **unilateral exit to BTC** and can live with channel ops: Lightning (or young Spark/Ark, with eyes open on liveness).
- Want issued assets and accept a federation: Liquid.
- Want Chaumian private small payments and accept a mint/guardians: Cashu or Fedimint.
- Want a client-side asset layer: RGB (validate yourself; treat announcements as announcements).
- Do not mash “bridge,” “sidechain,” “ecash,” and “channel” into one word “L2.”
`,

  demo: "lightning-channel",

  analogy: `
Think of “L2” as modes of transport, not one brand. Lightning is a bike lane: you can push back onto the main road (pay, wait at the light). Liquid is a gated-campus shuttle: the federation drives; you cannot take the shuttle onto the highway. Cashu is a cafeteria card: if the cafeteria dies, the card dies. Fedimint is a locker several neighbors co-manage. Drivechains are a plan that has not been paved in this city.
`,

  misconceptions: [
    "“L2 means Lightning.” — The spectrum also has federations, single mints, client-side validation, optimistic bridges.",
    "“Cashu is as trustless as Lightning.” — One mint can rug.",
    "“Liquid lets you exit to Bitcoin L1 unilaterally.” — It does not. m-of-n federation.",
    "“Drivechains are already Bitcoin sidechains.” — BIP300/301 are not on Bitcoin.",
  ],

  quiz: [
    {
      q: "Cashu’s trust model is closest to?",
      options: ["Unilateral close, like Lightning", "Chaumian ecash where one mint can rug", "Bitcoin consensus itself", "A miner-voting peg"],
      answer: 1,
      explain: "Single-mint counterparty. Do not mash it into Lightning.",
    },
    {
      q: "Which is true of Drivechains?",
      options: ["Activated on Bitcoin mainnet", "Not on Bitcoin (BIP300/301 drafts; CUSF is not Core)", "Just another name for Liquid", "Embedded in Core 31"],
      answer: 1,
      explain: "Teach as another chain / a draft, not a Bitcoin L2.",
    },
    {
      q: "Liquid is?",
      options: ["A trustless Bitcoin L2 with unilateral exit", "A federated sidechain: m-of-n functionaries, no unilateral L1 exit", "Single-mint ecash", "Core’s default payment channel"],
      answer: 1,
      explain: "Real product, federation security model.",
    },
    {
      q: "How should you read public Lightning capacity (e.g. ~4,898 BTC, May 2026)?",
      options: ["Visa-scale throughput is done", "A dated snapshot and a lower bound of public channels — not TVL, not Visa", "Exact TVL of all Lightning money", "ETF AUM"],
      answer: 1,
      explain: "Private channels are missing. Do not say Visa-scale.",
    },
  ],

  further: [
    { label: "Spark: Lightning Network 2026 state (capacity snapshot)", url: "https://www.spark.money/research/lightning-network-2026-state" },
    { label: "mempool.space Lightning capacity graph", url: "https://mempool.space/graphs/lightning/capacity" },
    { label: "BIP300 Drivechains (draft, not on Bitcoin)", url: "https://bips.dev/300/" },
  ],
};
