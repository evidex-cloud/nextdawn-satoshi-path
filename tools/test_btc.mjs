// Test vectors for demos/_btc.js.  Run:  node tools/test_btc.mjs
import * as B from "../demos/_btc.js";
import { WORDS } from "../demos/_wordlist.js";
import nodeCrypto from "node:crypto";

let fails = 0, passes = 0;
const eq = (name, got, want) => {
  if (String(got) === String(want)) passes++;
  else { fails++; console.log("FAIL", name, "\n  got ", String(got), "\n  want", String(want)); }
};

// hashes
eq("sha256 abc", B.hex(B.sha256("abc")), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
eq("sha256 empty", B.hex(B.sha256("")), "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
const long = "a".repeat(1000);
eq("sha256 long", B.hex(B.sha256(long)), nodeCrypto.createHash("sha256").update(long).digest("hex"));
eq("sha512 abc", B.hex(B.sha512("abc")), nodeCrypto.createHash("sha512").update("abc").digest("hex"));
eq("sha512 long", B.hex(B.sha512(long)), nodeCrypto.createHash("sha512").update(long).digest("hex"));
eq("ripemd160 abc", B.hex(B.ripemd160("abc")), "8eb208f7e05d987a9b044a8e98c6b087f15a0bfc");
eq("ripemd160 long", B.hex(B.ripemd160(long)), nodeCrypto.createHash("ripemd160").update(long).digest("hex"));
eq("hmac512", B.hex(B.hmacSha512("key", "The quick brown fox jumps over the lazy dog")), nodeCrypto.createHmac("sha512", "key").update("The quick brown fox jumps over the lazy dog").digest("hex"));
eq("pbkdf2", B.hex(B.pbkdf2Sha512("pw", "salt", 50, 64)), nodeCrypto.pbkdf2Sync("pw", "salt", 50, 64, "sha512").toString("hex"));

// secp256k1 basics
const one = B.pointMul(1n);
eq("1G", one.x.toString(16), B.CURVE.Gx.toString(16));
const two = B.pointMul(2n);
eq("2G affine == jacobian", B.pointAdd(B.G, B.G).x, two.x);
eq("nG = inf", B.pointMul(B.CURVE.n - 1n) && B.pointAddFast(B.pointMul(B.CURVE.n - 1n), B.G), "null");
eq("P2PKH priv=1", B.p2pkhAddress(B.pubkeyBytes(one)), "1BgGZ9tcN4rm9KBzDn7KprQz87SZ26SAMH");
eq("P2PKH priv=1 uncompressed", B.p2pkhAddress(B.pubkeyBytes(one, false)), "1EHNa6Q4Jz2uvNExL497mE43ikXhwF6kZm");
eq("P2WPKH priv=1", B.p2wpkhAddress(B.pubkeyBytes(one)), "bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4");
eq("parse compressed", B.parsePubkey(B.pubkeyBytes(two)).y, two.y);
eq("wif", B.wif(1n), "KwDiBf89QgGbjEhKnhXJuH7LrciVrZi3qYjgd9M7rFU73sVHnoWn");

// ECDSA vs node's OpenSSL
{
  const d = 0x1234567890abcdefn;
  const msg = B.utf8("Alice pays Bob 100,000 sats");
  const z = B.sha256(msg);
  const sig = B.ecdsaSign(z, d);
  const Q = B.pointMul(d);
  eq("ecdsa self-verify", B.ecdsaVerify(z, sig, Q), true);
  eq("ecdsa wrong msg", B.ecdsaVerify(B.sha256("other"), sig, Q), false);
  const pubDer = Buffer.concat([Buffer.from("3056301006072a8648ce3d020106052b8104000a034200", "hex"), Buffer.from(B.pubkeyBytes(Q, false))]);
  const key = nodeCrypto.createPublicKey({ key: pubDer, format: "der", type: "spki" });
  eq("ecdsa openssl verify", nodeCrypto.verify("sha256", msg, key, Buffer.from(B.derEncode(sig))), true);
  eq("der roundtrip", B.derDecode(B.derEncode(sig)).s, sig.s);
  // RFC6979 known vector for secp256k1 (privkey 1, msg "Satoshi Nakamoto")
  const k = B.rfc6979(1n, B.sha256("Satoshi Nakamoto"));
  eq("rfc6979 k", k.toString(16), "8f8a276c19f4149656b280621e358cce24f5f52542772691ee69063b74f15d15");
  const s1 = B.ecdsaSign(B.sha256("Satoshi Nakamoto"), 1n);
  eq("rfc6979 sig", B.hex(B.derEncode(s1)), "3045022100934b1ea10a4b3c1757e2b0c017d0b6143ce3c9a7e6a4a49860d7a6ab210ee3d802202442ce9d2b916064108014783e923ec36b49743e2ffa1c4496f01a512aafd9e5");
}

// BIP340 vectors 0,1 + a failing one
{
  const v0 = B.schnorrSign(B.unhex("0000000000000000000000000000000000000000000000000000000000000000"), 3n, B.unhex("0000000000000000000000000000000000000000000000000000000000000000"));
  eq("bip340 v0 pub", B.hex(B.xonly(B.pointMul(3n))).toUpperCase(), "F9308A019258C31049344F85F89D5229B531C845836F99B08601F113BCE036F9");
  eq("bip340 v0 sig", B.hex(v0).toUpperCase(), "E907831F80848D1069A5371B402410364BDF1C5F8307B0084C55F1CE2DCA821525F66A4A85EA8B71E482A74F382D2CE5EBEEE8FDB2172F477DF4900D310536C0");
  const d1 = 0xB7E151628AED2A6ABF7158809CF4F3C762E7160F38B4DA56A784D9045190CFEFn;
  const m1 = B.unhex("243F6A8885A308D313198A2E03707344A4093822299F31D0082EFA98EC4E6C89");
  const s1 = B.schnorrSign(m1, d1, B.unhex("0000000000000000000000000000000000000000000000000000000000000001"));
  eq("bip340 v1 pub", B.hex(B.xonly(B.pointMul(d1))).toUpperCase(), "DFF1D77F2A671C5F36183726DB2341BE58FEAE1DA2DECED843240F7B502BA659");
  eq("bip340 v1 sig", B.hex(s1).toUpperCase(), "6896BD60EEAE296DB48A229FF71DFE071BDE413E6D43F917DC8DCF8C78DE33418906D11AC976ABCCB20B091292BFF4EA897EFCB639EA871CFA95F6DE339E4B0A");
  eq("bip340 v1 verify", B.schnorrVerify(m1, B.xonly(B.pointMul(d1)), s1), true);
  const bad = Uint8Array.from(s1); bad[63] ^= 1;
  eq("bip340 tamper", B.schnorrVerify(m1, B.xonly(B.pointMul(d1)), bad), false);
}

// Base58 / bech32
eq("b58 leading zeros", B.base58Encode(B.unhex("00000102")), "115T");
eq("b58 roundtrip", B.hex(B.base58Decode("115T")), "00000102");
eq("bech32 decode BIP173", B.hex(B.decodeSegwitAddress("BC1QW508D6QEJXTDG4Y5R3ZARVARY0C5XW7KV8F3T4").program), "751e76e8199196d454941c45d1b3a323f1433bd6");
eq("bech32m BIP350 v1", B.segwitAddress(B.unhex("79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"), 1), "bc1p0xlxvlhemja6c4dqv22uapctqupfhlxm9h8z3k2e72q4k9hcz7vqzk5jj0");
let threw = false; try { B.decodeSegwitAddress("bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t5"); } catch { threw = true; }
eq("bech32 bad checksum", threw, true);
eq("addressInfo p2sh", B.addressInfo("3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy").type, "P2SH");

// BIP32 test vector 1
{
  const m = B.masterFromSeed(B.unhex("000102030405060708090a0b0c0d0e0f"));
  eq("bip32 m xprv", B.serializeNode(m), "xprv9s21ZrQH143K3QTDL4LXw2F7HEK3wJUD2nW2nRk4stbPy6cq3jPPqjiChkVvvNKmPGJxWUtg6LnF5kejMRNNU3TGtRBeJgk33yuGBxrMPHi");
  eq("bip32 m xpub", B.serializeNode(B.neuter(m)), "xpub661MyMwAqRbcFtXgS5sYJABqqG9YLmC4Q1Rdap9gSE8NqtwybGhePY2gZ29ESFjqJoCu1Rupje8YtGqsefD265TMg7usUDFdp6W1EGMcet8");
  const c = B.derivePath(m, "m/0'");
  eq("bip32 m/0h xprv", B.serializeNode(c), "xprv9uHRZZhk6KAJC1avXpDAp4MDc3sQKNxDiPvvkX8Br5ngLNv1TxvUxt4cV1rGL5hj6KCesnDYUhd7oWgT11eZG7XnxHrnYeSvkzY7d2bhkJ7");
  const c2 = B.derivePath(m, "m/0'/1");
  eq("bip32 m/0h/1 xpub", B.serializeNode(B.neuter(c2)), "xpub6ASuArnXKPbfEwhqN6e3mwBcDTgzisQN1wXN9BJcM47sSikHjJf3UFHKkNAWbWMiGj7Wf5uMash7SyYq527Hqck2AxYysAA7xmALppuCkwQ");
  // public derivation matches private derivation for non-hardened child
  const pubChild = B.ckd(B.neuter(B.derivePath(m, "m/0'")), 1);
  eq("ckdpub == ckdpriv", B.hex(pubChild.pub), B.hex(c2.pub));
  eq("parse xpub", B.hex(B.parseExtendedKey(B.serializeNode(B.neuter(c2))).pub), B.hex(c2.pub));
}

// BIP39 + BIP84/86/49
{
  const mn = "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";
  eq("bip39 entropy->mn", B.entropyToMnemonic(new Uint8Array(16), WORDS), mn);
  eq("bip39 checksum", B.mnemonicToEntropy(mn, WORDS).checksumOk, true);
  eq("bip39 bad checksum", B.mnemonicToEntropy(mn.replace(/about$/, "abandon"), WORDS).checksumOk, false);
  eq("bip39 seed TREZOR", B.hex(B.mnemonicToSeed(mn, "TREZOR")), "c55257c360c07c72029aebc1b53c05ed0362ada38ead3e3e9efa3708e53495531f09a6987599d18264c1e1c92f2cf141630c7a3c4ab7c81b2f001698e7463b04");
  const seed = B.mnemonicToSeed(mn);
  eq("bip39 seed", B.hex(seed), "5eb00bbddcf069084889a8ab9155568165f5c453ccb85e70811aaed6f6da5fc19a5ac40b389cd370d086206dec8aa6c43daea6690f20ad3d8d48b2d2ce9e38e4");
  const root = B.masterFromSeed(seed);
  eq("bip84 addr", B.p2wpkhAddress(B.derivePath(root, "m/84'/0'/0'/0/0").pub), "bc1qcr8te4kr609gcawutmrza0j4xv80jy8z306fyu");
  eq("bip84 zpub", B.serializeNode(B.neuter(B.derivePath(root, "m/84'/0'/0'")), "zpub"), "zpub6rFR7y4Q2AijBEqTUquhVz398htDFrtymD9xYYfG1m4wAcvPhXNfE3EfH1r1ADqtfSdVCToUG868RvUUkgDKf31mGDtKsAYz2oz2AGutZYs");
  eq("bip49 addr", B.p2shP2wpkhAddress(B.derivePath(root, "m/49'/0'/0'/0/0").pub), "37VucYSaXLCAsxYyAPfbSi9eh4iEcbShgf");
  const n86 = B.derivePath(root, "m/86'/0'/0'/0/0");
  eq("bip86 addr", B.p2trAddress(B.taprootTweak(B.xonly(n86.pubPt)).output32), "bc1p5cyxnuxmeuwuvkwfem96lqzszd02n6xdcjrs20cac6yqjjwudpxqkedrcr");
  eq("bip44 addr", B.p2pkhAddress(B.derivePath(root, "m/44'/0'/0'/0/0").pub), "1LqBGSKuX5yYUonjxT5qGfpUsXKYYWeabA");
  // taproot key-path: tweaked privkey signs for output key
  const dt = B.taprootTweakPrivkey(n86.priv);
  eq("tweaked key matches", B.hex(B.xonly(B.pointMul(dt))), B.hex(B.taprootTweak(B.xonly(n86.pubPt)).output32));
}

// genesis block
{
  const gen = "01000000010000000000000000000000000000000000000000000000000000000000000000ffffffff4d04ffff001d0104455468652054696d65732030332f4a616e2f32303039204368616e63656c6c6f72206f6e206272696e6b206f66207365636f6e64206261696c6f757420666f722062616e6b73ffffffff0100f2052a01000000434104678afdb0fe5548271967f1a67130b7105cd6a828e03909a67962e0ea1f61deb649f6bc3f4cef38c4f35504e51ec112de5c384df7ba0b8d578a4c702b6bf11d5fac00000000";
  const { tx } = B.parseTx(gen);
  eq("genesis txid", B.txid(tx), "4a5e1e4baab89f3a32518a88c31bc87f618f76673e2cc77ab2127b7afdeda33b");
  eq("genesis reserialize", B.hex(B.serializeTx(tx)), gen);
  eq("genesis coinbase text", B.fromUtf8(tx.inputs[0].scriptSig.slice(8)), "The Times 03/Jan/2009 Chancellor on brink of second bailout for banks");
  const h = { version: 1, prev: "00".repeat(32), merkleRoot: B.txid(tx), time: 1231006505, bits: 0x1d00ffff, nonce: 2083236893 };
  eq("genesis hash", B.headerHash(h), "000000000019d6689c085ae165831e934ff763ae46a2a6c172b3f1b60a8ce26f");
  eq("merkle single", B.merkleRoot([B.txid(tx)]), B.txid(tx));
}
// block 170: first P2PK spend (Satoshi → Hal Finney), check legacy sighash verifies
{
  const raw = "0100000001c997a5e56e104102fa209c6a852dd90660a20b2d9c352423edce25857fcd3704000000004847304402204e45e16932b8af514961a1d3a1a25fdf3f4f7732e9d624c6c61548ab5fb8cd410220181522ec8eca07de4860a4acdd12909d831cc56cbbac4622082221a8768d1d0901ffffffff0200ca9a3b00000000434104ae1a62fe09c5f51b13905f07f06b99a2f7159b2225f374cd378d71302fa28414e7aab37397f554a7df5f142c21c1b7303b8a0626f1baded5c72a704f7e6cd84cac00286bee0000000043410411db93e1dcdb8a016b49840f8c53bc1eb68a382e97b1482ecad7b148a6909a5cb2e0eaddfb84ccf9744464f82e160bfa9b8b64f9d4c03f999b8643f656b412a3ac00000000";
  const { tx } = B.parseTx(raw);
  eq("block170 txid", B.txid(tx), "f4184fc596403b9d638783cf57adfe4c75c605f6356fbc91338530e9831e9e16");
  const prevScript = B.unhex("410411db93e1dcdb8a016b49840f8c53bc1eb68a382e97b1482ecad7b148a6909a5cb2e0eaddfb84ccf9744464f82e160bfa9b8b64f9d4c03f999b8643f656b412a3ac");
  const z = B.sighashLegacy(tx, 0, prevScript, 1);
  const sigTok = B.parseScript(tx.inputs[0].scriptSig)[0].data;
  const pub = B.parsePubkey(B.parseScript(prevScript)[0].data);
  eq("block170 sig valid", B.ecdsaVerify(z, B.derDecode(sigTok.slice(0, -1)), pub), true);
  // run it through the script interpreter too
  const r = B.runScript(B.concat(tx.inputs[0].scriptSig, prevScript), { checkSig: (s, pk) => B.ecdsaVerify(z, B.derDecode(s.slice(0, -1)), B.parsePubkey(pk)) });
  eq("block170 script", r.ok, true);
}
// merkle: block 100000 (4 txs)
{
  const txs = ["8c14f0db3df150123e6f3dbbf30f8b955a8249b62ac1d1ff16284aefa3d06d87", "fff2525b8931402dd09222c50775608f75787bd2b87e56995a7bdd30f79702c4", "6359f0868171b1d194cbee1af2f16ea598ae8fad666d9b012c8ed2b79a236ec4", "e9a66845e05d5abc0ad04ec80f774a7e585c6e8db975962d069a522137b80c1d"];
  eq("block100000 merkle", B.merkleRoot(txs), "f3e94742aca4b5ef85488dc37c06c3282295ffec960994b2c0d5ac2a25a95766");
  const pr = B.merkleProof(txs, 2);
  eq("merkle proof verify", B.verifyMerkleProof(txs[2], pr, B.merkleRoot(txs)), true);
  const odd = txs.slice(0, 3);
  eq("merkle proof odd", B.verifyMerkleProof(odd[2], B.merkleProof(odd, 2), B.merkleRoot(odd)), true);
}
// BIP143 native P2WPKH example (from BIP143 text)
{
  const unsigned = "0100000002fff7f7881a8099afa6940d42d1e7f6362bec38171ea3edf433541db4e4ad969f0000000000eeffffffef51e1b804cc89d182d279655c3aa89e815b1b309fe287d9b2b55d57b90ec68a0100000000ffffffff02202cb206000000001976a9148280b37df378db99f66f85c95a783a76ac7a6d5988ac9093510d000000001976a9143bde42dbee7e4dbe6a21b2d50ce2f0167faa815988ac11000000";
  const { tx } = B.parseTx(unsigned);
  const pub = B.unhex("025476c2e83188368da1ff3e292e7acafcdb3566bb0ad253f62fc70f07aeee6357");
  const { hash } = B.sighashSegwitV0(tx, 1, B.p2wpkhScriptCode(B.hash160(pub)), 600000000, 1);
  eq("bip143 sighash", B.hex(hash), "c37af31116d1b27caf68aae9e3ac82f1477929014d5b917657d0eb49478cb670");
}
// bits/target/difficulty/subsidy
eq("bits->target", B.bitsToTarget(0x1d00ffff).toString(16), "ffff0000000000000000000000000000000000000000000000000000");
eq("target->bits", B.targetToBits(B.bitsToTarget(0x17034219)).toString(16), "17034219");
eq("difficulty 1", B.difficultyFromBits(0x1d00ffff), 1);
eq("subsidy 0", B.subsidy(0), 5000000000);
eq("subsidy 840000", B.subsidy(840000), 312500000);
eq("subsidy 1050000", B.subsidy(1050000), 156250000);
eq("max supply", B.supplyAtHeight(64 * 210000), B.MAX_SUPPLY_SATS);
eq("retarget clamp", B.retarget(B.MAX_TARGET / 8n, 1) * 4n, B.MAX_TARGET / 8n);
// whitepaper table: q=0.1, z=5 → 0.0009137; q=0.3, z=5 → 0.1773523
eq("attacker q.1 z5", B.attackerSuccess(0.1, 5).toFixed(7), "0.0009137");
eq("attacker q.3 z5", B.attackerSuccess(0.3, 5).toFixed(7), "0.1773523");
// scripts
eq("assemble p2pkh", B.hex(B.assemble("OP_DUP OP_HASH160 751e76e8199196d454941c45d1b3a323f1433bd6 OP_EQUALVERIFY OP_CHECKSIG")), "76a914751e76e8199196d454941c45d1b3a323f1433bd688ac");
eq("math script", B.runScript(B.assemble("2 3 OP_ADD 5 OP_EQUAL")).ok, true);
eq("scriptnum", B.hex(B.scriptNum(-255)), "ff80");

// the course's running example (demos/_cast.js) must stay reproducible
{
  const C = await import("../demos/_cast.js");
  const root = (m) => B.masterFromSeed(B.mnemonicToSeed(m));
  const A = root(C.ALICE.mnemonic), Bo = root(C.BOB.mnemonic);
  eq("cast alice mnemonic", B.entropyToMnemonic(B.sha256("Alice — Satoshi Path teaching wallet").slice(0, 16), WORDS), C.ALICE.mnemonic);
  eq("cast alice recv0", B.p2wpkhAddress(B.derivePath(A, "m/84'/0'/0'/0/0").pub), C.ALICE.receive[0]);
  eq("cast alice recv1", B.p2wpkhAddress(B.derivePath(A, "m/84'/0'/0'/0/1").pub), C.ALICE.receive[1]);
  eq("cast alice change", B.p2wpkhAddress(B.derivePath(A, "m/84'/0'/0'/1/0").pub), C.ALICE.change[0]);
  eq("cast bob recv0", B.p2wpkhAddress(B.derivePath(Bo, "m/84'/0'/0'/0/0").pub), C.BOB.receive[0]);
  eq("cast zpub", B.serializeNode(B.neuter(B.derivePath(A, "m/84'/0'/0'")), "zpub"), C.ALICE.zpub);
  const { tx } = B.parseTx(C.ALICE_TX.hex);
  eq("cast txid", B.txid(tx), C.ALICE_TX.txid);
  eq("cast vsize", B.txWeight(tx).vsize, C.PAYMENT.vsize);
  eq("cast amounts", tx.outputs[0].value + tx.outputs[1].value + C.PAYMENT.fee, C.PAYMENT.inputs);
  C.ALICE_UTXOS.forEach((u, i) => {
    const k = B.derivePath(A, u.path);
    const { hash } = B.sighashSegwitV0(tx, i, B.p2wpkhScriptCode(B.hash160(k.pub)), u.value, 1);
    const w = tx.inputs[i].witness;
    eq("cast sig " + i, B.ecdsaVerify(hash, B.derDecode(w[0].slice(0, -1)), B.parsePubkey(w[1])), true);
  });
}

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
