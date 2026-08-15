# CarloGPT

This is a minimal CarloGPT scaffold: a Next.js app that demonstrates WalletConnect/MetaMask connections and a simple admin panel. It is a demo and uses an in-memory store for sessions and proposals — not suitable for production.

Admin password (default): Carlo@2026 (set ADMIN_PASSWORD env var to override)

Deploy notes:
1. Push this repository to GitHub (already done).
2. Set environment variable ADMIN_PASSWORD in Vercel if you want to change it.
3. Install dependencies and run `npm run dev` locally.

Pages:
- / - Landing page & connect
- /connect - Mobile connect page where users connect wallet and view proposals
- /admin - Admin panel (password)

How it works (safe flow):
- Admin creates proposals (to, amount, token). Proposals are stored on the server.
- Users connect via WalletConnect or MetaMask on their device at /connect and will see proposals targeting them.
- Users must approve & send transactions from their own wallet.

Important security note:
- This app does NOT and WILL NOT sign users' wallets without user consent. Admin cannot remotely sign or send on behalf of a user without that user approving the transaction in their wallet.

To improve:
- Persist sessions/proposals in a real DB (Supabase/Postgres)
- Add WebSocket/Push notifications so proposals are delivered in real-time
- Add Tron support (TronLink) and EVM chain configuration
- Implement token balance fetching and tx history using an indexer or RPC calls

