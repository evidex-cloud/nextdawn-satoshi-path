export default {
  id: "etf-and-keys",
  stage: 1,
  order: 6,
  title: "ETFs and Keys: Brokerage “Bitcoin” Is Not a UTXO",
  difficulty: "intro",
  prereqs: ["custody"],

  oneLiner:
    "Spot ETF/ETP shares are a claim on a trust, not a UTXO you can sign. IBIT is not a 1940 Act fund; Coinbase Custody is the primary bitcoin custodian, Anchorage additional. Forks/airdrops are abandoned. Most new advisor capital holds shares, not bc1 keys.",

  intuition: `
Stage 1.4 taught: an exchange account is an IOU. A spot bitcoin ETF wraps the same structure **inside a brokerage account**: you buy **shares**; the trust holds bitcoin in custodial vaults. The price tracks BTC, but **the keys are not yours**. The custody-scenario demo on the right is reused to contrast “platform blows up vs self-custody” — the ETF path is legally closer to the former, with a regulated trust and custodian as counterparties.

**Do not freeze a live AUM in this lesson.** Size moves with the coin price. If you must quote: prospectus summary NAV **$74.2B (27 Jun 2025)**; Yahoo net assets **$46.52B (28 Aug 2026)**. Do not average them. Do not blend them into a “31 Aug 2026 AUM.”

**In this lesson we break it into four pieces:**

- **① Brokerage BTC vs keys — shares ≠ UTXOs**
- **② IBIT structure — trust, custody, creates/redeems**
- **③ Forks abandoned, fees, and “most new capital”**
- **④ How to choose — investor-relevant, not a trading lesson**
`,

  mechanics: `
### ① Brokerage BTC is not keys

Tapping “buy bitcoin ETF” in a brokerage app gives you **fund shares** (in a securities account at the broker). You **cannot** build a \`bc1\` payment with them, and you cannot pick a chain yourself if Bitcoin forks.

Three ways to hold, side by side:

- **Self-custody:** you control the private keys; the on-chain UTXO lock is your script. NYKNYC.
- **Exchange balance:** an IOU on the platform’s internal ledger (Stage 1.4). Counterparty: the exchange.
- **Spot ETF/ETP share:** a claim on a trust that holds bitcoin. Counterparties: trust + custodian + broker. Shares are **not** bitcoin.

### ② IBIT structure (prospectus facts; do not invent)

Take iShares Bitcoin Trust (ticker **IBIT**, NASDAQ) as the exhibit (product facts from the prospectus dated **31 Jul 2025**):

- Delaware statutory trust. **Not** a 1940 Act fund; **not** a CEA commodity pool.
- Bitcoin custodian: **Coinbase Custody Trust Company, LLC** (cold vault). Additional bitcoin custodian: **Anchorage Digital Bank N.A.** (available; the prospectus said holdings were still at Coinbase and the sponsor had **no plans to move** as of that date). Cash: **BNY Mellon**.
- Creates/redeems in **baskets of 40,000** shares, cash or in-kind (in-kind APs listed separately from cash APs).
- Sponsor fee **0.25%**.

Sources: [iShares digital assets](https://www.ishares.com/us/products/digital-assets) · [SEC 424(b)(3) 31 Jul 2025](https://www.sec.gov/Archives/edgar/data/1980994/000143774925024228/bit20250731_424b3.htm) · [8-K adding Anchorage (7 Apr 2025)](https://www.ishares.com/us/literature/fund-announcement/ibit-8k-04-08-25.pdf)

**AUM — dated snapshots only; do not average:**

- Prospectus “summary financial condition”: Trust NAV **$74,198,915,391** as of **27 Jun 2025** (same 424(b)(3)).
- Yahoo Finance net assets **$46.52B** as of the trailing-returns date **28 Aug 2026**. [Yahoo IBIT](https://finance.yahoo.com/quote/IBIT/)

ETP AUM is price × coins and jumps with BTC. Coinbase-dominated custody is a product fact; this lesson does not print a 31 Aug 2026 AUM.

### ③ Forks are abandoned; most new capital is shares

The prospectus: forks/airdrops are **abandoned** (no IR digital assets). If Bitcoin soft- or hard-forks another coin, ETF holders **do not** automatically see that coin in the brokerage account. Self-custodians at least still have keys to claim — if they run a node and choose rules (Stage 6).

For investors: after US spot ETFs launched in 2024, **most new capital coming through advisors / brokerages** holds shares, not \`bc1\` keys. That changes who holds coins at the custody layer. It does **not** turn ETF holders into validating nodes.

### ④ How to choose (not trading advice)

- **ETF fits:** someone who can only use a retirement/brokerage account, wants compliance reporting, accepts custody and fees, and does not need on-chain payments.
- **ETF does not provide:** final settlement to your script, censorship resistance, fork choice, or Lightning payments.
- **Self-custody fits:** someone who wants NYKNYC and can bear backup and anti-scam work (Stages 1.4, 1.5).
- **Do not treat an ETF as “already self-custodied.”** Keys sit in Coinbase Custody vaults (and any additional custodian named in the prospectus).
`,

  demo: "custody-scenario",

  analogy: `
Buying a gold ETF is not putting bars in your home safe: you hold a trust receipt; the bars sit in a vault. The price tracks gold; you cannot melt the receipt into a ring. A spot bitcoin ETF is the same structure — the receipt tracks the BTC quote; it will not melt into an on-chain transaction.
`,

  misconceptions: [
    "“I bought IBIT at my broker, so I have bitcoin private keys.” — You have shares. Keys are in the custodian’s vault.",
    "“The ETF is a 1940 Act mutual fund.” — IBIT’s prospectus says it is not.",
    "“On a fork the ETF will send me the new coin.” — Prospectus: forks/airdrops abandoned.",
    "“Average the two AUM numbers and that’s today’s size.” — Do not mix 27 Jun 2025 NAV with 28 Aug 2026 Yahoo.",
  ],

  quiz: [
    {
      q: "Holding IBIT shares means?",
      options: ["You control the private keys to the matching UTXOs", "You hold a claim on a trust that custodies bitcoin; shares are not bitcoin", "You can pick a chain yourself at a fork", "Coinbase will export the keys to you"],
      answer: 1,
      explain: "Shares ≠ bitcoin. NYKNYC still applies to ETFs.",
    },
    {
      q: "Who is IBIT’s primary bitcoin custodian in the prospectus?",
      options: ["BlackRock’s own cold wallet", "Coinbase Custody Trust Company (Anchorage is additional)", "Each shareholder’s hardware wallet", "Bitcoin Core developers"],
      answer: 1,
      explain: "Product fact, 31 Jul 2025 prospectus. Do not invent a custodian.",
    },
    {
      q: "What does the IBIT prospectus say about forks?",
      options: ["Holders automatically receive fork coins", "Forks/airdrops are abandoned", "Shareholders vote which chain to follow", "Core airdrops into brokerage accounts"],
      answer: 1,
      explain: "No IR digital assets.",
    },
    {
      q: "“Most new capital” in the 2024–2026 advisor pipe typically holds?",
      options: ["bc1q self-custody addresses", "ETF/ETP shares in a brokerage account", "Miner coinbase outputs", "Lightning channel balances"],
      answer: 1,
      explain: "The share path. Not trading advice — custody structure.",
    },
  ],

  further: [
    { label: "SEC 424(b)(3) IBIT (31 Jul 2025)", url: "https://www.sec.gov/Archives/edgar/data/1980994/000143774925024228/bit20250731_424b3.htm" },
    { label: "iShares digital-assets product page", url: "https://www.ishares.com/us/products/digital-assets" },
    { label: "Yahoo Finance IBIT (net assets date 28 Aug 2026)", url: "https://finance.yahoo.com/quote/IBIT/" },
  ],
};
