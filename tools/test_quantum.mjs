// Tests for demos/_quantum.js (the Stage 11 quantum helpers).  Run:  node tools/test_quantum.mjs
import * as B from "../demos/_btc.js";
import * as Q from "../demos/_quantum.js";
import { ALICE } from "../demos/_cast.js";

let fails = 0, passes = 0;
const eq = (name, got, want) => {
  if (String(got) === String(want)) passes++;
  else { fails++; console.log("FAIL", name, "\n  got ", String(got), "\n  want", String(want)); }
};
const near = (name, got, want, rel = 1e-9) => eq(name, Math.abs(got - want) <= Math.abs(want) * rel ? "ok" : got, "ok");

// 1. speed-ups
near("grover 256", Q.groverIterations(256), (Math.PI / 4) * 2 ** 128);
near("grover 256 ≈ 2.67e38", Q.groverIterations(256), 2.6725e38, 1e-3);
near("grover parallel 1e6 = 1/1000", Q.groverParallel(256, 1e6), Q.groverIterations(256) / 1000);
near("grover 160 (HASH160)", Q.groverIterations(160), (Math.PI / 4) * 2 ** 80);
near("classical ECDLP 256", Q.classicalEcdlp(256), 2 ** 128);
eq("shor scale 256", Q.shorScale(256), 16777216);
near("doublings 500k/105", Q.doublings(500000, 105), 12.217, 1e-3);

// 2. exposure
eq("P2PK long", Q.exposure("P2PK"), "long");
eq("P2TR long", Q.exposure("P2TR"), "long");
eq("P2WPKH fresh short", Q.exposure("P2WPKH"), "short");
eq("P2WPKH reused long", Q.exposure("P2WPKH", { reused: true }), "long");
eq("P2WSH xpub shared long", Q.exposure("P2WSH", { xpubShared: true }), "long");
eq("P2MR pq none", Q.exposure("P2MR"), "none");
eq("P2MR schnorr leaf short", Q.exposure("P2MR", { pqLeaf: false }), "short");
let threw = false; try { Q.exposure("P2XYZ"); } catch { threw = true; }
eq("unknown type throws", threw, true);
eq("classify Alice", Q.classifyAddress(ALICE.receive[0]).type, "P2WPKH");
eq("classify Alice at rest", Q.classifyAddress(ALICE.receive[0]).atRest, "hash");
const x = B.xonly(B.pointMul(7n));
eq("classify P2TR", Q.classifyAddress(B.p2trAddress(B.taprootTweak(x).output32)).type, "P2TR");
eq("classify P2MR (v2, 32 bytes)", Q.classifyAddress(B.segwitAddress(B.sha256("root"), 2)).type, "P2MR");
eq("P2MR address starts bc1z", B.segwitAddress(B.sha256("root"), 2).slice(0, 4), "bc1z");
eq("classify P2PKH", Q.classifyAddress(B.p2pkhAddress(B.pubkeyBytes(B.pointMul(7n)))).type, "P2PKH");

// 3. race
near("race 10 min = e^-1", Q.pStillUnconfirmed(10), Math.exp(-1));
near("race 30 min = e^-3", Q.pStillUnconfirmed(30), Math.exp(-3));
near("race 30 min, 3 blocks", Q.pStillUnconfirmed(30, 3), Math.exp(-3) * 8.5);
near("race 60 min", Q.pStillUnconfirmed(60), 0.0024787521766663585);
eq("race 0 min = 1", Q.pStillUnconfirmed(0), 1);

// 4. sizes
eq("key path 57.5 vB", Q.keyPathInputVB(), 57.5);
eq("leaf script SHRINCS", Q.leafScriptBytes(["shrincsMin"]), 50);
eq("leaf script P-521", Q.leafScriptBytes(["p521"]), 69);
eq("SHRINCS stateful leaf input", Q.p2mrInputVB(["shrincsMin"], 1), 200.25);
eq("SHRINCS stateless leaf input", Q.p2mrInputVB(["shrincsStateless"], 1), 1507.5);
eq("hybrid SHRINCS+P-521 input", Q.p2mrInputVB(["shrincsMin", "p521"], 1), 250.75);
eq("leafSpendVB hybrid", Q.leafSpendVB("shrincs_p521"), 250.75);
eq("leafSpendVB stateless", Q.leafSpendVB("shrincs", { stateful: false }), 1507.5);
eq("deeper tree adds 8 vB per level", Q.p2mrInputVB(["shrincsMin"], 2) - Q.p2mrInputVB(["shrincsMin"], 1), 8);
eq("tx 1-in 2-out key path", Q.txVB(57.5, 1, 2), 154);
eq("per block 154 vB", Q.perBlock(154), 6493);
eq("varint 252/253", `${Q.varintLen(252)},${Q.varintLen(253)}`, "1,3");

// 5. migration
eq("migration 166M × 100 vB", Q.migrationBlocks(166e6, 100, 1), 16600);
near("migration days", Q.blocksToDays(16600), 115.28, 1e-3);
eq("migration quarter share", Q.migrationBlocks(166e6, 100, 0.25), 66400);

// 6. leaves and worlds
eq("no threat: nothing stealable", Q.outputStatus(["shrincs", "p521"], {}).stealable, false);
eq("CRQC: P-521 leaf stealable", Q.leafStatus("p521", { crqc: true }).stealable, true);
eq("CRQC: hybrid holds", Q.leafStatus("shrincs_p521", { crqc: true }).stealable, false);
eq("CRQC + tripwire: P-521 leaf disabled", Q.leafStatus("p521", { crqc: true, tripwire: true }).enabled, false);
eq("CRQC + tripwire: output safe", Q.outputStatus(["shrincs", "p521"], { crqc: true, tripwire: true }).stealable, false);
eq("CRQC + tripwire: owner can still spend", Q.outputStatus(["shrincs", "p521"], { crqc: true, tripwire: true }).ownerCanSpend, true);
eq("tripwire with ECC-only output: stuck", Q.outputStatus(["p521"], { tripwire: true }).ownerCanSpend, false);
eq("weak256: P-521+secp leaf holds", Q.leafStatus("p521_secp", { weak256: true }).stealable, false);
eq("weak256 doesn't touch P-521", Q.brokenParts({ weak256: true }).p521, false);
eq("SHRINCS bug alone: hybrid holds", Q.leafStatus("shrincs_p521", { shrincsBroken: true }).stealable, false);
eq("SHRINCS bug: SHRINCS-only leaf stealable", Q.leafStatus("shrincs", { shrincsBroken: true }).stealable, true);
eq("SHRINCS bug + CRQC: triple hybrid falls", Q.leafStatus("shrincs_p521_secp", { shrincsBroken: true, crqc: true }).stealable, true);
eq("tripwire keeps PQC leaves", Q.leafStatus("shrincs_p521_secp", { tripwire: true }).enabled, true);

// 7. hype triage
eq("seed = scam", Q.hypeScore(["seed"]).verdict, "scam");
eq("send-first = scam", Q.hypeScore(["sendFirst"]).verdict, "scam");
eq("urgency alone suspicious", Q.hypeScore(["urgency"]).verdict, "suspicious");
eq("no flags", Q.hypeScore([]).verdict, "no-flags");
eq("token + urgency = scam", Q.hypeScore(["newToken", "urgency"]).verdict, "scam");
eq("score capped", Q.hypeScore(Object.keys(Q.RED_FLAGS)).score, 100);
eq("unknown flags ignored", Q.hypeScore(["nope"]).score, 0);
eq("duplicates counted once", Q.hypeScore(["urgency", "urgency"]).score, 30);

// 8. proof of break
const d = 0x5eedn * 1000003n, pk = B.xonly(B.pointMul(d));
const text = "I control this key · nonce 7f3a91";
const sig = B.schnorrSign(Q.challengeHash(text), d);
eq("valid proof", Q.checkBreakProof(pk, text, sig), true);
eq("replayed on new challenge fails", Q.checkBreakProof(pk, text + "x", sig), false);
const bad = Uint8Array.from(sig); bad[63] ^= 1;
eq("tampered sig fails", Q.checkBreakProof(pk, text, bad), false);
eq("garbage fails", Q.checkBreakProof(pk, text, new Uint8Array(10)), false);
eq("wrong key fails", Q.checkBreakProof(B.xonly(B.pointMul(d + 1n)), text, sig), false);

// 9. holder plan
const plan = Q.holderPlan({ reused: true, taproot: true, longHorizon: true, exchange: true });
eq("plan starts with never-seed", plan[0].id, "never-seed");
eq("plan has move-reused at priority 1", plan.find((p) => p.id === "move-reused").priority, 1);
eq("plan has hashed-savings", plan.some((p) => p.id === "hashed-savings"), true);
eq("plan sorted", plan.every((p, i) => !i || plan[i - 1].priority <= p.priority), true);
eq("minimal plan", Q.holderPlan({}).map((p) => p.id).join(","), "never-seed,no-reuse,watch-bips,test-small");

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
