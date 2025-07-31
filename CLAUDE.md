# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

**Start Development Server:**
```bash
yarn start
```

**Build and Deploy:**
```bash
yarn build          # Build Next.js frontend
yarn deploy         # Deploy smart contracts (Foundry)
yarn chain          # Start local blockchain (Foundry)
```

**Testing and Quality:**
```bash
yarn test           # Run Foundry smart contract tests
yarn lint           # Lint Next.js and Foundry code
yarn format         # Format code with Prettier
yarn foundry:test   # Run smart contract tests
yarn next:check-types # TypeScript type checking
```

**Foundry Commands:**
```bash
yarn foundry:compile      # Compile smart contracts
yarn foundry:deploy       # Deploy contracts
yarn foundry:verify       # Verify contracts on explorer
yarn foundry:format       # Format Solidity code
yarn foundry:lint         # Lint Solidity code
```

**Subgraph Commands:**
```bash
yarn subgraph:run-node    # Start local Graph node (requires Docker)
yarn subgraph:create-local # Create local subgraph
yarn subgraph:local-ship  # Deploy local subgraph
yarn subgraph:test       # Run subgraph tests
yarn graphclient:build   # Build Graph Client artifacts
```

## Architecture Overview

This is a **Scaffold-ETH 2** based DApp for launching and trading meme coins on the **Monad testnet**. The project uses a monorepo structure with yarn workspaces.

**Key Technologies:**
- **Frontend:** Next.js 14 (App Router), React 18, TypeScript
- **Blockchain:** Foundry (Solidity), Wagmi v2, Viem v2
- **UI:** Tailwind CSS, DaisyUI, Radix UI components, GSAP animations
- **Authentication:** Privy (wallet connection and auth)
- **Data:** The Graph (subgraph), TanStack Query
- **Network:** Monad Testnet (Chain ID: 10143)

**Project Structure:**
```
packages/
├── nextjs/          # Next.js frontend application
│   ├── app/         # App Router pages and layouts
│   ├── components/  # React components organized by feature
│   ├── hooks/       # Custom React hooks including Scaffold-ETH hooks
│   ├── contracts/   # Contract ABIs and deployment info
│   └── constants/   # Configuration constants and mock data
└── hardhat/         # Empty - Foundry is used instead
```

**Key Features:**
- Token creation and trading platform
- Reputation system with leaderboards
- TradingView chart integration
- Airdrop eligibility and claiming
- Mobile-responsive with tour/onboarding flow

**Configuration Files:**
- `scaffold.config.ts` - Network and API configuration
- `tailwind.config.js` - Custom design system with CSS variables
- Target network: Monad Testnet (RPC: testnet-rpc.monad.xyz)

**Development Flow:**
1. Use `yarn chain` to start local blockchain
2. Use `yarn deploy` to deploy contracts
3. Use `yarn start` to run frontend development server
4. Frontend hot-reloads when contracts change

The codebase follows Scaffold-ETH 2 patterns with custom components for token trading, reputation tracking, and Web3 interactions specific to the Monad ecosystem.