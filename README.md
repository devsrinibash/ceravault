# CertVault — Certificate Verification Platform (MERN + Web3)

CertVault lets users upload certificates and optionally "verify" them on-chain by storing
a hash of the certificate data on the Ethereum Sepolia testnet. Anyone can then check a
certificate's authenticity through a public verification page, without needing to trust
a central database alone.

## Tech Stack
- **Frontend:** React (Vite), React Router, Axios, ethers.js
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT auth
- **Blockchain:** Solidity smart contract deployed on Sepolia testnet

## Project Structure
```
certvault/
├── backend/          # Express API + MongoDB
├── frontend/          # React app
└── contracts/         # Solidity smart contract
```

## Setup

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env   # then fill in MONGO_URI and JWT_SECRET
npm run dev
```
Get a free MongoDB URI from MongoDB Atlas (https://www.mongodb.com/cloud/atlas).

### 2. Smart Contract
1. Open `contracts/CertVault.sol` in [Remix IDE](https://remix.ethereum.org).
2. Compile it (Solidity ^0.8.19).
3. Deploy it to the **Sepolia testnet** using MetaMask (get free test ETH from a Sepolia faucet).
4. Copy the deployed contract address and the ABI.
5. Paste both into `frontend/src/utils/web3.js` (`CONTRACT_ADDRESS` and `CONTRACT_ABI`).

### 3. Frontend
```bash
cd frontend
npm install
npm start
```
Visit `http://localhost:5173`.

## How it works
1. User signs up / logs in (JWT auth).
2. User adds a certificate (title, issuer, date) — backend generates a SHA-256 hash of it.
3. User clicks "Verify on-chain" — MetaMask pops up, and the hash gets stored on Sepolia
   via the CertVault smart contract.
4. Anyone can visit `/verify` and enter a certificate ID to check if it's genuinely
   verified on-chain — no login required.

## What to say about this project in an interview
- Explains a real, understandable problem (fake certificate/resume verification).
- Demonstrates full MERN CRUD + JWT auth.
- Demonstrates a practical, appropriately-scoped Web3 integration (hashing + wallet
  connect + smart contract read/write) without over-engineering the blockchain part.
- Talk about *why* only the hash is stored on-chain (not the whole certificate) —
  it's cheaper (gas costs) and keeps personal data off a public ledger.

## Next steps / possible extensions
- Add file upload to cloud storage (e.g. Cloudinary) instead of a manual file URL.
- Add an admin/issuer role that can verify certificates on behalf of institutions.
- Add email notifications when a certificate is verified.
