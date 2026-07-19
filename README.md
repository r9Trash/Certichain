# CertiChain

CertiChain is a blockchain-based certificate issuing and verification system. Institutions can upload certificate files to IPFS and register certificate details on a local Ethereum network; authorized users can then verify a certificate by its hash or uploaded file.

## Features

- Role-based sign-up and sign-in for students, institutions, and verifiers
- Institution-only certificate issuing and IPFS uploads
- Ethereum smart contract for tamper-resistant certificate records
- Certificate verification by hash or file upload
- PostgreSQL-backed users, issuers, and verification records

## Tech stack

| Area | Technology |
| --- | --- |
| Frontend | React 18 / Create React App |
| Backend | Next.js API routes |
| Database | PostgreSQL with `pg` |
| Blockchain | Solidity, Hardhat, Ethers |
| File storage | IPFS via Pinata |
| Authentication | JSON Web Tokens and bcrypt |

## Project structure

```text
Frontend/                 React single-page application
backend/
  contracts/              Solidity certificate registry
  pages/api/              Authentication, issuing, verification, IPFS APIs
  migrations/             PostgreSQL schema and seed scripts
  scripts/deploy.js       Contract deployment script
```

## Prerequisites

- Node.js 18 or later
- PostgreSQL database
- A Pinata JWT for IPFS uploads

For blockchain issuing and verification, use the bundled Hardhat local network.

## Setup

### 1. Configure the backend

Install the backend dependencies:

```bash
cd backend
npm install
```

Create `backend/.env.local` with your settings:

```env
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/certichain
JWT_SECRET=replace-with-a-long-random-secret
FRONTEND_URL=http://localhost:3000
PINATA_JWT=your-pinata-jwt
PINATA_GATEWAY=https://gateway.pinata.cloud
```

Create the database tables by running the SQL files in `backend/migrations/` against your PostgreSQL database, in this order:

1. `create_users.sql`
2. `create_issuers.sql`
3. `create_verifications.sql`

### 2. Start and deploy the local blockchain contract

In one terminal:

```bash
cd backend
npx hardhat node
```

In a second terminal, compile and deploy the registry:

```bash
cd backend
npx hardhat compile
npx hardhat run scripts/deploy.js --network localhost
```

Deployment updates `backend/lib/contractInfo.json`, which the API uses to connect to the contract.

### 3. Start the backend API

```bash
cd backend
npm run dev
```

The API runs at `http://localhost:5000`.

### 4. Start the frontend

In another terminal:

```bash
cd Frontend
npm install
npm start
```

Open `http://localhost:3000`. The frontend uses `http://localhost:5000/api` by default. To point it elsewhere, set `REACT_APP_BACKEND_URL` in `Frontend/.env`.

## Usage

1. Create an account and select the **institution** role to issue certificates.
2. Upload a supported certificate file (PDF, JPG, JPEG, PNG, or WebP) and enter certificate details.
3. Issue the certificate to save its hash on the blockchain.
4. Sign in as a student, institution, or verifier to verify a certificate using its hash or a supported file.

## API overview

| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/api/status` | GET | API health check |
| `/api/auth/signup` | POST | Create an account |
| `/api/auth/signin` | POST | Authenticate and receive a JWT |
| `/api/auth/refresh` | POST | Refresh an authentication token |
| `/api/issuer` | GET, POST | Manage issuer records (institution only) |
| `/api/verification` | GET, POST | Access verification records |
| `/api/ipfs/upload` | POST | Upload a certificate to IPFS (institution only) |
| `/api/blockchain/mint` | POST | Issue a certificate on-chain (institution only) |
| `/api/blockchain/verify?hash=<hash>` | GET | Verify a certificate on-chain |

Protected endpoints require an `Authorization: Bearer <token>` header.

## Testing and builds

Frontend tests:

```bash
cd Frontend
npm test
```

Production builds:

```bash
cd Frontend
npm run build

cd ../backend
npm run build
```

Role utility tests can be run with Node.js:

```bash
node --test backend/tests/roles.test.mjs
```

## Notes

- The blockchain integration is configured for Hardhat at `http://127.0.0.1:8545`.
- Never commit `.env.local`, database credentials, JWT secrets, or Pinata tokens.
- The local blockchain is reset whenever the Hardhat node is restarted; redeploy the contract afterward.
