import { CultToken } from "~~/types/types";

export const BASE_URL = "http://localhost:3000";
export const BLOCKCHAIN_URL = "https://testnet.monadexplorer.com";

// Centralized token data - only keeping fields actually used in the UI
export const tokens: CultToken[] = [
  {
    // Basic token info - essential for identification
    id: "0x83F6Ce3325e85f3A695FeE6Ec9e63c4C6111D5ba",
    name: "CULT",
    symbol: "CULT",
    tokenCreator: "0xb6bbEEd123DC28472FAB2E99D412e697E5A41d4B",

    // Contract addresses - needed for functionality
    airdropContract: "0x3C9CC2A582EF6962B08d090D00de3a12DDD1F20C",
    poolAddress: "0xdC932f1Dd92f3e7307774BF4D11F6dF9439bFe42",

    // Token status - used for UI conditionals
    isGraduated: false,
    isWatchlisted: true,

    // Only metrics displayed in UI
    marketCap: 1144040411960004200,

    // Timestamp used in UI
    blockTimestamp: "2025-05-18T20:04:40Z",

    // Visual elements
    imageUrl: "/cultLogo.jpg",
    description: "The CLAWNAD token represents the diamond hand community on CULT.",

    // Social links
    socials: {
      twitter: "https://twitter.com/cultdottrade",
      website: "https://cult.trade",
    },
  },
];
