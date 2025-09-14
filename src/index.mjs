import { Connection, Keypair, PublicKey } from "@solana/web3.js";
import {
  buildBurnAndCloseTransactions,
  PROGRAM_ID,
} from "@unclaimedsol/spl-burn-close-sdk";
import bs58 from "bs58";

const connection = new Connection("YOUR_RPC_URL", { commitment: "confirmed" });
const keypair = Keypair.fromSecretKey(bs58.decode("YOUR_SECRET_KEY_FROM_EG_PHANTOM"));
// Or use Uint8Array like: const keypair = Keypair.fromSecretKey(YOUR_UINT_ARRAY);

const TOKEN_PROGRAM_ID = new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA");

// Note: Running this method burns and closes ALL TOKEN ACCOUNTS - even valuable ones!
async function main() {
  console.log("Retrieving token accounts...");

  const resp = await connection.getParsedTokenAccountsByOwner(
    keypair.publicKey,
    {
      programId: TOKEN_PROGRAM_ID,
    }
  );

  const pairs = [];
  for (const { pubkey, account } of resp.value) {
    const info = account.data.parsed?.info;
    if (!info) continue;

    // Skip if account is frozen
    if (info.state === "frozen") continue;

    // You may want to do some additional checks like token value
    // You do not want to burn and close valuable token accounts

    pairs.push({ mint: new PublicKey(info.mint), ata: pubkey });
    console.log(`Added token with mint ${info.mint} to the array`);
  }

  console.log("Starting the burn and close process.");
  const txs = await buildBurnAndCloseTransactions(
    connection,
    PROGRAM_ID,
    keypair.publicKey,
    pairs
  );

  for (const tx of txs) {
    tx.partialSign(keypair);
    const sig = await connection.sendRawTransaction(tx.serialize());
    let latestBlockhash = await connection.getLatestBlockhash(
      connection.commitment
    );
    
    await connection.confirmTransaction({
      signature: sig,
      blockhash: latestBlockhash.blockhash,
      lastValidBlockHeight: latestBlockhash.lastValidBlockHeight,
    });
    console.log("✅ Sent:", sig);
  }

  console.log("Program completed.");
}

main();
