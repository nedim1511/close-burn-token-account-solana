# Burn and Close Solana Token Accounts Demo

This is a demo usage of a simple SDK library by [Unclaimed SOL](https://github.com/unclaimed-sol/spl-burn-close-sdk) that burns and closes token accounts on Solana in an easy way. You can also use it when you sign transactions with a wallet adapter.

## Note

Running the script burns and closes ALL token accounts in your wallet. Make sure to use on a hot wallet that does not contain valuable assets.

## How to use?

1. Clone the repo
2. Run ```npm install```
3. Replace ```YOUR_RPC_URL``` and ```YOUR_SECRET_KEY_FROM_EG_PHANTOM```
4. Run ```node src/index.mjs```