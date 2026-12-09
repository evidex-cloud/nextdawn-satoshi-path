// Shared helpers for the Stage 11 quantum lessons (quantum, quantum-exposure, quantum-hype, quantum-upgrades, quantum-holder).
// Pure, synchronous, no DOM. Tested by tools/test_quantum.mjs. Facts behind the constants: _research/facts.md §G and §G2.
import * as B from "./_btc.js";

export const AS_OF = "2026-12-09";

/* ---------- 1. Speed-ups: Grover vs Shor ---------- */
// Grover iterations to find one marked item among 2^bits: (π/4)·√N. They must run one after another.
export const groverIterations = (bits) => (Math.PI / 4) * 2 ** (bits / 2);
// Splitting the search over M machines: each still runs (π/4)·√(N/M) iterations.
export const groverParallel = (bits, machines) => (Math.PI / 4) * Math.sqrt(2 ** bits / machines);
// Best classical attack on a k-bit elliptic-curve key (Pollard's rho) ≈ 2^(k/2) steps; Shor grows only like k³ (order of magnitude).
export const classicalEcdlp = (k) => 2 ** (k / 2);
export const shorScale = (k) => k ** 3;
// How many doublings separate today's qubit count from the estimate (arithmetic, not a forecast).
export const doublings = (need, now) => Math.log2(need / now);

/* ---------- 2. Exposure classes ---------- */
// "long"  = a public key sits on chain at rest (attack at leisure)
// "short" = the key appears only while a spend waits for confirmation (on-spend race)
// "none"  = no breakable key ever appears (needs a post-quantum spending path)
export const OUTPUT_TYPES = ["P2PK", "P2PKH", "P2SH", "P2WPKH", "P2WSH", "P2TR", "P2MR"];
export function exposure(type, { reused = false, xpubShared = false, pqLeaf = true } = {}) {
  if (type === "P2PK" || type === "P2TR") return "long";
  if (type === "P2MR") return pqLeaf ? "none" : "short";
  if (!OUTPUT_TYPES.includes(type)) throw new Error("unknown output type " + type);
  return reused || xpubShared ? "long" : "short";
}
// Classify a real address string with the tested engine. P2MR (SegWit v2, 32-byte program) is a Draft (BIP360).
export function classifyAddress(addr) {
  const info = B.addressInfo(addr);
  let type = info.type;
  if (info.version === 2 && info.program && info.program.length === 32) type = "P2MR";
  if (!OUTPUT_TYPES.includes(type)) return { type, known: false, network: info.network };
  return { type, known: true, network: info.network, atRest: type === "P2PK" || type === "P2TR" ? "key" : type === "P2MR" ? "root" : "hash" };
}

/* ---------- 3. The on-spend race ---------- */
// Blocks arrive as a Poisson process (mean 10 min). A spend that needs `blocksNeeded` blocks to confirm is still
// unconfirmed after t minutes with probability P(N(t) < k) = Σ_{i<k} e^{-λ} λ^i / i!, λ = t / mean.
export function pStillUnconfirmed(tMin, blocksNeeded = 1, mean = 10) {
  const lam = tMin / mean;
  let term = Math.exp(-lam), sum = 0;
  for (let i = 0; i < blocksNeeded; i++) { sum += term; term *= lam / (i + 1); }
  return Math.min(1, sum);
}

/* ---------- 4. Signature sizes and block space ---------- */
// Bytes. p521 is our estimate for a 2×66-byte signature and a 67-byte compressed key (the Dec 2026 design fixes no encoding yet).
// SHRINCS figures are from the draft spec (github.com/SHRINCS/shrincs-bip): 48-byte key; stateful 548–4,619 B; stateless 5,777 B.
export const SIGS = {
  schnorr: { sig: 64, pk: 32, pq: false },
  ecdsa: { sig: 72, pk: 33, pq: false },
  p521: { sig: 132, pk: 67, pq: false, estimate: true },
  shrincsMin: { sig: 548, pk: 48, pq: true },
  shrincsMax: { sig: 4619, pk: 48, pq: true },
  shrincsStateless: { sig: 5777, pk: 48, pq: true },
  mldsa44: { sig: 2420, pk: 1312, pq: true },
  slh128s: { sig: 7856, pk: 32, pq: true },
};
export const varintLen = (n) => (n < 253 ? 1 : n <= 0xffff ? 3 : 5);
const pushLen = (n) => (n <= 75 ? 1 : n <= 255 ? 2 : 3) + n; // OP_PUSHBYTES / OP_PUSHDATA1 / OP_PUSHDATA2
// Taproot key-path input: 41 non-witness bytes + witness (count, len, 64-byte sig) / 4 = 57.5 vB
export const keyPathInputVB = () => 41 + (1 + 1 + 64) / 4;
// A P2MR script-path input whose leaf checks one signature per part: "<pk1> CHECKSIGVERIFY <pk2> CHECKSIG …".
// Witness = item count + each signature + leaf script + control block (1 + 32·depth bytes, BIP360).
export function leafScriptBytes(parts) { return parts.reduce((a, k) => a + pushLen(SIGS[k].pk) + 1, 0); }
export function p2mrWitnessBytes(parts, depth = 1) {
  const script = leafScriptBytes(parts), cb = 1 + 32 * depth;
  const sigs = parts.reduce((a, k) => a + varintLen(SIGS[k].sig) + SIGS[k].sig, 0);
  return varintLen(parts.length + 2) + sigs + varintLen(script) + script + varintLen(cb) + cb;
}
export const p2mrInputVB = (parts, depth = 1) => 41 + p2mrWitnessBytes(parts, depth) / 4;
// A whole transaction: 10.5 vB overhead (incl. SegWit marker) + inputs + 43-vB outputs (P2TR/P2MR-sized).
export const txVB = (inputVB, nIn, nOut) => 10.5 + nIn * inputVB + nOut * 43;
export const perBlock = (vb) => Math.floor(1e6 / vb);

/* ---------- 5. The migration bill ---------- */
export const migrationBlocks = (nUtxo, vbar, share = 1) => (nUtxo * vbar) / (1e6 * share);
export const blocksToDays = (blocks) => blocks / 144;

/* ---------- 6. The Dec 2026 design: which leaves survive which world? ---------- */
// Leaf = the signatures it requires (ALL of them). Kinds follow the Delving post (2026-12-07, edited 2026-12-08):
// PQC leaf version: SHRINCS | SHRINCS+P-521 | SHRINCS+P-521+secp256k1;  ECC leaf version: P-521 | P-521+secp256k1.
export const LEAVES = {
  shrincs: { parts: ["shrincs"], kind: "pqc" },
  shrincs_p521: { parts: ["shrincs", "p521"], kind: "pqc" },
  shrincs_p521_secp: { parts: ["shrincs", "p521", "secp"], kind: "pqc" },
  p521: { parts: ["p521"], kind: "ecc" },
  p521_secp: { parts: ["p521", "secp"], kind: "ecc" },
};
// world: { crqc: a quantum computer breaks every elliptic curve, weak256: a classical attack weakens 256-bit curves only,
//          shrincsBroken: SHRINCS fails for this key (e.g. a buggy wallet reused its state), tripwire: ECC leaves disabled }
export function brokenParts(world) {
  return { secp: !!(world.crqc || world.weak256), p521: !!world.crqc, shrincs: !!world.shrincsBroken };
}
export function leafStatus(leafKey, world) {
  const leaf = LEAVES[leafKey];
  if (!leaf) throw new Error("unknown leaf " + leafKey);
  const br = brokenParts(world);
  const enabled = !(world.tripwire && leaf.kind === "ecc");
  const forgeable = leaf.parts.every((p) => br[p]); // a thief must forge every required signature
  return { enabled, forgeable, stealable: enabled && forgeable };
}
export function outputStatus(leafKeys, world) {
  const st = leafKeys.map((k) => ({ leaf: k, ...leafStatus(k, world) }));
  return { leaves: st, ownerCanSpend: st.some((s) => s.enabled), stealable: st.some((s) => s.stealable) };
}
// Size of spending through one leaf (stateful SHRINCS when `stateful`, else the stateless fallback).
export function leafSpendVB(leafKey, { stateful = true, depth = 1 } = {}) {
  const parts = LEAVES[leafKey].parts.map((p) => (p === "shrincs" ? (stateful ? "shrincsMin" : "shrincsStateless") : p === "secp" ? "schnorr" : p));
  return p2mrInputVB(parts, depth);
}

/* ---------- 7. Hype and scam triage ---------- */
// Weights are teaching weights, not a fraud model. "fatal" flags make a message a scam on their own.
export const RED_FLAGS = {
  seed: { w: 100, fatal: true },          // asks for your seed phrase / private key / "wallet file"
  sendFirst: { w: 100, fatal: true },     // asks you to send coins to "upgrade", "verify" or "protect" them
  newToken: { w: 40 },                    // a new "quantum-safe" coin or token you must buy
  urgency: { w: 30 },                     // deadline, countdown, "act in 24 hours"
  impersonation: { w: 40 },               // claims to be an exchange, wallet maker or "Bitcoin Core support"
  unverifiable: { w: 25 },                // "AI cracked keys" with no key, no signature, no paper
  noBip: { w: 25 },                       // "Bitcoin has upgraded" with no BIP, no release, no activation
  guarantee: { w: 30 },                   // guaranteed returns or "100% quantum-proof"
};
export function hypeScore(flags) {
  const ids = [...new Set(flags)].filter((f) => RED_FLAGS[f]);
  const score = Math.min(100, ids.reduce((a, f) => a + RED_FLAGS[f].w, 0));
  const fatal = ids.some((f) => RED_FLAGS[f].fatal);
  const verdict = fatal || score >= 60 ? "scam" : score >= 25 ? "suspicious" : "no-flags";
  return { score, verdict, fatal };
}

/* ---------- 8. "Prove it": a key-recovery claim is cheap to verify ---------- */
// Anyone who can recover a private key can sign a fresh challenge with it. We use real BIP340 Schnorr.
export const challengeHash = (text) => B.taggedHash("SatoshiPath/break-claim", B.utf8(text));
export function checkBreakProof(pk32, text, sig64) {
  try { return sig64 instanceof Uint8Array && sig64.length === 64 && B.schnorrVerify(challengeHash(text), pk32, sig64); }
  catch { return false; }
}

/* ---------- 9. A holder's checklist ---------- */
// answers: { p2pk, taproot, reused, xpubShared, exchange, longHorizon }  → ordered action ids (priority 1 = first)
export function holderPlan(a = {}) {
  const out = [];
  const add = (id, priority) => out.push({ id, priority });
  add("never-seed", 1);
  if (a.p2pk) add("move-p2pk", 1);
  if (a.reused) add("move-reused", 1);
  add("no-reuse", 2);
  if (a.taproot && a.longHorizon) add("hashed-savings", 2);
  if (a.xpubShared) add("xpub", 2);
  if (a.exchange) add("exchange", 3);
  add("watch-bips", 3);
  add("test-small", 3);
  return out.sort((x, y) => x.priority - y.priority);
}
