// _cast.js — the course's running example ("Alice pays Bob"), shared by every lesson and demo.
// Everything here is REAL and reproducible with _btc.js (see tools/test_btc.mjs → "cast" checks):
// the two teaching wallets are BIP39/BIP84 wallets derived from public mnemonics, and ALICE_TX is a fully
// signed, valid SegWit transaction (it spends fictional funding transactions, so it was never broadcast).
// ⚠️ These mnemonics are PUBLIC teaching keys. Never send real coins to these addresses.

export const PRICE_USD = 100000; // illustrative only: 1 BTC = USD 100,000 → 1 sat = USD 0.001

export const ALICE = {
  name: "Alice",
  mnemonic: "cute film chapter portion awful rail ability miss tip mobile globe harvest",
  fingerprint: "0f8847fa",
  accountPath: "m/84'/0'/0'",
  zpub: "zpub6rL2YEWrrbKrYUwKRcM4EfhRxN148rYyjhNu6BRe7HTxqLMF8QQ8KwjQ4YcEPMMs9MhoM54fZkYnyffh9FJB4UapGoqn8wgbTz3mPNh12Ay",
  receive: ["bc1qt4ymv86vm3ufpx4k2awuepeav2tx3fhkt4awv7", "bc1q2ahcq33e2y7zrps33nznfw46qtlnx7mnsa4huy"], // m/84'/0'/0'/0/0 and /0/1
  change: ["bc1qnrg53kpzn3zzh7z8v6hm3z9jns4pq299cm5qhc"], // m/84'/0'/0'/1/0
};
export const BOB = {
  name: "Bob",
  mnemonic: "one praise vivid carpet column love jeans solution make public between rocket",
  fingerprint: "39fb90c4",
  accountPath: "m/84'/0'/0'",
  zpub: "zpub6rEy2f2cccUk5mgihZjoVgpZVKrfCrDU9RUQBVfpdoPee1hQs6aoMnGLxVpDMDKg7vMU4Tdfk2hjrS6pfkULLN9MhwsM3a6NEVvmAWQB8om",
  receive: ["bc1q7xrwzvr8rl04qw8hh6ss94zs8nse4ql7wplwa7"],
};

// Alice's two coins (UTXOs) before she pays Bob
export const ALICE_UTXOS = [
  { txid: "c832854baeb9c383f140ac557254cb9cd11bbf7bf8c57eb61ae729d3359f64b3", vout: 1, value: 80000, address: ALICE.receive[0], path: "m/84'/0'/0'/0/0", story: { zh: "从交易所提币到自己钱包", en: "withdrawn from an exchange to her own wallet" } },
  { txid: "bf41d7227f208cd9226a6e3f0867036932405b10a567d2885795584ff5b1934f", vout: 0, value: 45000, address: ALICE.receive[1], path: "m/84'/0'/0'/0/1", story: { zh: "她哥哥还给她的钱", en: "her brother paying her back" } },
];

// The payment: 100,000 sats to Bob for a used camera; 23,955 sats change; fee 1,045 sats = 5 sat/vB × 209 vB
export const PAYMENT = { amount: 100000, change: 23955, fee: 1045, feerate: 5, vsize: 209, weight: 833, inputs: 125000 };

export const ALICE_TX = {
  hex: "02000000000102b3649f35d329e71ab67ec5f87bbf1bd19ccb547255ac40f183c3b9ae4b8532c80100000000fdffffff4f93b1f54f58955788d267a5105b4032690367083f6e6a22d98c207f22d741bf0000000000fdffffff02a086010000000000160014f186e130671fdf5038f7bea102d4503ce19a83fe935d00000000000016001498d148d8229c442bf84766afb888b29c2a1028a502483045022100b805c2bf11cdb7cc37d58edd07d1dc18f31f4db60e5ac366c79d234a425370c002203d616e7b048515bfd117714c12dd6d66e920976afcee4e63aa54a95e624a7acd012102945066885dffd573b10f4f272f66b5172acb5c443a0cddc7357213375415665e0247304402207ee469098a92a030a3960820b62a242da8894b39d3fb96c7f0b387dede7121df02204b73a45fb6b5ec165d236aa49bf5076dd3cd0ccd02c533be5a2e6ff84c4d0fb401210201cbf181b77bf55bca23a4c44e5d5b4b8d6ea42af48cb5107162216890616e3000000000",
  txid: "b8f86e95fafa9057327eefce504d9beadc17f7d2894a0acf236c7dc45dfea99b",
  wtxid: "a5464cd08994721f7fd5088e5fd3a2ab9324626826819daa4f5c2c8fca6ab366",
  base: 154, total: 371, weight: 833, vsize: 209,
  sighashes: ["d83c68611cc4ae0ee49e28d016fbce1862e420afba88fc7cda62f1407a966492", "9bac87d45709f3b297c1ac6f6368392e621ff0b149365b45f7bf63300793eea9"],
};

// Genesis block (real) — handy for header / coinbase / hashing demos
export const GENESIS = {
  header: { version: 1, prev: "0000000000000000000000000000000000000000000000000000000000000000", merkleRoot: "4a5e1e4baab89f3a32518a88c31bc87f618f76673e2cc77ab2127b7afdeda33b", time: 1231006505, bits: 0x1d00ffff, nonce: 2083236893 },
  hash: "000000000019d6689c085ae165831e934ff763ae46a2a6c172b3f1b60a8ce26f",
  coinbaseHex: "01000000010000000000000000000000000000000000000000000000000000000000000000ffffffff4d04ffff001d0104455468652054696d65732030332f4a616e2f32303039204368616e63656c6c6f72206f6e206272696e6b206f66207365636f6e64206261696c6f757420666f722062616e6b73ffffffff0100f2052a01000000434104678afdb0fe5548271967f1a67130b7105cd6a828e03909a67962e0ea1f61deb649f6bc3f4cef38c4f35504e51ec112de5c384df7ba0b8d578a4c702b6bf11d5fac00000000",
  headline: "The Times 03/Jan/2009 Chancellor on brink of second bailout for banks",
};

// Block 170: the first person-to-person transaction (Satoshi → Hal Finney, 10 BTC), real raw hex
export const BLOCK170_TX = {
  hex: "0100000001c997a5e56e104102fa209c6a852dd90660a20b2d9c352423edce25857fcd3704000000004847304402204e45e16932b8af514961a1d3a1a25fdf3f4f7732e9d624c6c61548ab5fb8cd410220181522ec8eca07de4860a4acdd12909d831cc56cbbac4622082221a8768d1d0901ffffffff0200ca9a3b00000000434104ae1a62fe09c5f51b13905f07f06b99a2f7159b2225f374cd378d71302fa28414e7aab37397f554a7df5f142c21c1b7303b8a0626f1baded5c72a704f7e6cd84cac00286bee0000000043410411db93e1dcdb8a016b49840f8c53bc1eb68a382e97b1482ecad7b148a6909a5cb2e0eaddfb84ccf9744464f82e160bfa9b8b64f9d4c03f999b8643f656b412a3ac00000000",
  txid: "f4184fc596403b9d638783cf57adfe4c75c605f6356fbc91338530e9831e9e16",
  prevScriptHex: "410411db93e1dcdb8a016b49840f8c53bc1eb68a382e97b1482ecad7b148a6909a5cb2e0eaddfb84ccf9744464f82e160bfa9b8b64f9d4c03f999b8643f656b412a3ac",
};

// Snapshot of live network numbers for illustration (from _research/facts.md, 2026-09-26). Quote with "as of Sept 2026".
export const NET_2026 = {
  asOf: "2026-09-26", height: 968645, supplyBTC: 20089481, difficultyT: 132.76, hashrateEH: 920,
  subsidyBTC: 3.125, nextHalvingHeight: 1050000, chainGB: 771, utxoM: 166, reachableNodes: 25500,
};

// helper: derive the teaching wallets with _btc.js (≈0.3 s each because of PBKDF2)
export async function teachingWallet(who) {
  const B = await import("./_btc.js");
  const { WORDS } = await import("./_wordlist.js");
  const m = (who === "Bob" ? BOB : ALICE).mnemonic;
  return B.masterFromSeed(B.mnemonicToSeed(m));
}
