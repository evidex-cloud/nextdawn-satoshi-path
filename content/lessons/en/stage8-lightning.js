export default {
  id: "lightning",
  stage: 8,
  order: 3,
  title: "The Lightning Network: Moving Small Frequent Payments Off-Chain",
  difficulty: "core",
  prereqs: ["segwit", "tx-size-fees"],

  oneLiner:
    "The Lightning Network is Bitcoin's “second layer”: two people first open a “payment channel” on-chain, after which they can pay each other back and forth instantly off-chain (routing/LSP fees still exist — not “almost zero for users”); only opening and closing the channel ever hit the main chain. Connect channels into a network and you can “route” a payment to anyone through intermediaries.",

  intuition: `
The base layer produces one block every 10 minutes and has limited space — inherently unsuited to high-frequency small payments like "buying a cup of coffee." The **Lightning Network** is Bitcoin's **second layer** — it moves those payments **off-chain**, touching the main chain only at the start and the end.

In one sentence: two people first **open a channel** on-chain (escrow funds into a jointly controlled address), after which they can pay each other **back and forth instantly** inside the channel (the protocol can be tiny; **users are not on almost-zero fees**: routing fees, on-chain open/close, LSP fees); when they're done they **close the channel** and settle the final balances back to the main chain in one shot. So **thousands of payments take up just 2 transactions on the main chain.** Connect countless channels into a network and, with **routing**, you can even pay someone you've never opened a channel with, through intermediaries.

Open a channel on the right, pay a few times back and forth, then close and settle — and feel how "off-chain is instant, and the main chain only sees two transactions."

**In this lesson we break the Lightning Network into four pieces:**

- **① The life of a channel — open, pay, close**
- **② Why no one can renege — revocation keys and the penalty**
- **③ How to pay a stranger — routing and HTLCs**
- **④ 2026 product reality — liquidity, force-close, BOLT12, LSPs**
`,

  mechanics: `
### ① The life of a channel: open, pay, close

- **Open the channel (one on-chain transaction)**: Alice and Bob lock funds into a **2-of-2 multisig** address (callback 7.4; both must sign to move it). Say they each escrow 0.05 BTC, for a total channel capacity of 0.1. Once this "**funding transaction**" confirms on-chain, the channel is open. Note: although the funds are locked in a jointly controlled address, **either party can unilaterally close the channel at any time and reclaim their share** — there is no "I can't get my money back if the other party won't cooperate" risk. This is a prerequisite for Lightning's safety.
- **Pay back and forth off-chain**: after that, the two keep **exchanging re-signed "balance commitment transactions"** — each payment updates both balances (e.g. from "Alice 0.05 / Bob 0.05" to "Alice 0.04 / Bob 0.06"). These commitment transactions are **both signed, each side holds a copy, but neither is broadcast**; they **can** be put on-chain at any time, but as long as both keep cooperating they stay off-chain. So payments are instant, almost free, unlimited in count, and as small as **a fraction of a satoshi (millisatoshis, msat)** — something the main chain can't do. **It is precisely because SegWit fixed transaction malleability (last lesson) that this mechanism — a "commitment transaction referencing an as-yet-unconfirmed / unbroadcast funding transaction" — doesn't collapse when the txid gets changed.**
- **Close the channel (one on-chain transaction)**: there are two kinds. **Cooperative close** — both are online and negotiate a clean settlement transaction, cheap and fast; **force close** — the other party is unreachable or cheating, so you unilaterally broadcast the latest commitment transaction on-chain and settle by the balances recorded in it (your share may have to wait out a time lock before you can move it, see ②). Either way, the main chain only sees **open + close**, two transactions; it knows nothing of the thousands in between.

### ② Why no one can renege: revocation keys and the penalty

Off-chain payment relies on "both parties holding a commitment that can be put on-chain at any time." The flaw is obvious: I **keep every old version of the commitment transaction**, so what if I pick an **old one, from back when my balance was higher**, and broadcast it to renege? Lightning seals this off with a mechanism called **LN-Penalty**:

- **Every time the state updates to a new one, the two parties exchange the previous state's "revocation key"** — effectively handing the counterparty a "self-destruct switch" that voids the old state.
- At the same time, **your own share** in the commitment transaction has a **time lock added (e.g. 144 blocks ≈ 1 day)**: after you force-close, you have to wait out this period before you can take your money.
- That delay is the counterparty's **counterattack window**: the moment you broadcast a voided old state, the counterparty can use the revocation key they hold to **sweep all the funds in the channel (including your share) in one go**, within the delay.
- **Cheating = bankruptcy**, while honest settlement is completely unharmed — so "settle honestly by the latest state" becomes the only rational choice. This "replace trust with economic penalty" design is of a piece with mining's "honesty pays most" game (Stage 9.4), and is the root of Lightning's trustlessness.

### ③ How to pay a stranger: routing and HTLCs

You don't have to open a channel with everyone (that would take N² channels, which is impractical). As long as a **channel path** exists (you → Bob → Carol), you can send the money **atomically** to Carol through Bob. The key tool is the **HTLC (Hashed Time-Locked Contract)**:

- Carol first generates a random number (the **preimage** \`R\`), computes its **hash** \`H = hash(R)\`, and gives you \`H\` via an invoice.
- You say to Bob: "Here's a conditional 0.01 — **whoever can produce a preimage whose hash equals \`H\`, within 48 hours**, can claim it; if it times out, it returns to me."
- Bob says the same to Carol, but with a **shorter deadline (e.g. 24 hours)** — this **decreasing time lock** is crucial: it guarantees the upstream "renege window" is always longer than downstream, so once downstream claims, upstream always has time to claim too.
- Carol knows \`R\`, reveals it to Bob to claim Bob's hop; Bob, now holding \`R\`, reveals it to you to claim your hop. **The preimage unlocks the whole path in reverse, like a row of dominoes.**
- The result: **either the whole path settles successfully, or (after timeout) everything is safely refunded**, and no hop in the middle can **steal it** (without \`R\` you can't claim) or **freeze your money** (timeout auto-refunds). Bob, as the intermediary, earns a tiny **routing fee** as a reward for providing liquidity. (This "conditional payment via a hash preimage" is also the basis of **cross-chain atomic swaps**.)

### ④ 2026 product reality: do not write “Visa-scale, problem solved”

Lightning is a **production payments network with structural UX debt**. Do not teach it as Visa-scale, and do not quote public capacity as TVL.

- **Public capacity is a lower bound, not throughput.** Spark, citing mempool.space, **May 2026 snapshot**: public capacity ~**4,898 BTC** (ATH ~5,637 BTC Dec 2025; trough ~4,200 BTC Aug 2025), 17,438 public nodes, 41,080 public channels. https://www.spark.money/research/lightning-network-2026-state  Unannounced channels are not in these numbers. Verify live graphs at https://mempool.space/graphs/lightning/capacity (JS-rendered; do not invent a 31 Aug 2026 print).
- **Inbound liquidity ≠ having a channel.** A newly opened channel is **outbound**. You cannot receive until someone routes through you, an LSP JIT-opens, or you buy inbound.
- **Force-close is not the penalty.** A force-close is the **unilateral on-chain settlement path**: it can take days (\`to_self_delay\`), burns on-chain fees, and can lose money in a high-fee environment. Justice/penalty txs are a *separate* mechanism for revoked states. Students mix these constantly.
- **BOLT12 / splicing / the LND gap.** BOLT12 offers merged into the spec (Sep 2024); most end users still see BOLT11. CLN / Eclair / LDK have native offers; **LND is not native** (LNDK sidecar). Splicing: CLN reported as default (v26.04 / 2026); **LND has not shipped it**. Channel factories remain mostly a covenant-shaped research object — do not teach them as deployed Bitcoin infrastructure.
- **LSPs are the 2026 product.** Phoenix (ACINQ) is the reference self-custodial mobile LN wallet (dual-funding, splicing, liquidity ads, JIT inbound); **removed from US app stores in May 2024** after Samourai-era MSB pressure, and Spark reports it had **not returned** in the US as of mid-2026. A course that only teaches “run lnd, open a channel” is teaching a 2019 hobbyist path.
- **Other layers** (Liquid / Cashu / Fedimint / Ark / Spark / RGB / BitVM) belong in the L2 trust-spectrum lesson. Drivechains are not on Bitcoin.
`,

  demo: "lightning-channel",

  analogy: `
Opening a channel is like **starting a tab** with the café you frequent: you each put down a deposit (on-chain once), and after that every daily coffee is just a mark on the little tab — fast, no fee, never bothering the bank; when you stop going, you settle the tab's final balance in one shot (on-chain once).

Routing is like this: you have a tab with A, and A has a tab with B, so you can **pay B — whom you've never dealt with — through A**, and A in the middle can neither skim anything nor renege.
`,

  misconceptions: [
    "“The Lightning Network is a different coin.” — It isn't. It is Bitcoin; it just moves transactions off-chain and uses the main chain for final settlement.",
    "“Off-chain transactions aren't safe — the counterparty can renege.” — Cheating by broadcasting an old state gets all your funds confiscated by the penalty mechanism; multi-hop routing is kept un-interceptable by HTLCs.",
    "“Using Lightning means never touching the main chain at all.” — Opening and closing a channel are still two on-chain transactions; what you save are the thousands in between.",
    "“The intermediaries who route can steal the money I send.” — They can't. HTLCs make a path either fully succeed or be safely refunded, so a middleman can't pocket it.",
    "“A force-close is the penalty transaction.” — No. Force-close is unilateral settlement; the penalty is only for broadcasting a revoked state.",
    "“Opening a channel means you can receive.” — A new channel is outbound by default. Inbound liquidity is a different thing.",
    "“Lightning is already Visa-scale, and users pay almost nothing.” — Public capacity is thousands of BTC, not millions; users still pay routing fees, LSP fees, and on-chain open/close fees.",
  ],

  quiz: [
    {
      q: "For a Lightning channel, which operations need to go on-chain?",
      options: ["Every single payment", "Only opening and closing the channel", "Nothing ever goes on-chain", "Once every hour"],
      answer: 1,
      explain: "The huge number of small payments in between happen off-chain, taking just 2 main-chain transactions.",
    },
    {
      q: "What structure locks a Lightning channel's funds?",
      options: ["An exchange account", "A 2-of-2 multisig jointly controlled address", "A mining pool", "A new block"],
      answer: 1,
      explain: "Callback 7.4 multisig; its safety in turn depends on SegWit's malleability fix.",
    },
    {
      q: "What happens if someone broadcasts an old channel state that favors themselves, to renege?",
      options: ["They get away with it", "The penalty mechanism confiscates all the funds in the channel", "No one can do anything", "An exchange compensates"],
      answer: 1,
      explain: "The cost of cheating is enormous, making honest settlement the rational choice.",
    },
    {
      q: "What keeps an intermediary from stealing money in multi-hop routing?",
      options: ["Trust", "HTLCs (Hashed Time-Locked Contracts), which make a path either fully succeed or be safely refunded", "Insurance", "Fees"],
      answer: 1,
      explain: "HTLCs make the path atomic, so it can't be intercepted midway.",
    },
    {
      q: "Which statement about Lightning is correct?",
      options: ["Force-close equals the penalty, opening a channel means you can receive, and it is already Visa-scale", "Force-close is unilateral settlement, not the penalty; inbound liquidity is not “having a channel”; do not call public capacity Visa throughput", "BOLT12 is native in LND and splicing is universal", "Public capacity is Lightning TVL"],
      answer: 1,
      explain: "LND has no native BOLT12; splicing is not shipped everywhere. Public capacity is thousands of BTC (May 2026 snapshot).",
    },
  ],

  further: [
    { label: "Wikipedia: Lightning Network", url: "https://en.wikipedia.org/wiki/Lightning_Network" },
    { label: "Lightning Network whitepaper (Poon & Dryja)", url: "https://lightning.network/lightning-network-paper.pdf" },
    { label: "learnmeabitcoin: Lightning / Layer 2", url: "https://learnmeabitcoin.com/beginners/guide/" },
  ],
};
