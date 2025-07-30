import { CultToken } from "~~/types/types";

export const BASE_URL = "http://localhost:3000";
export const BLOCKCHAIN_URL = "https://testnet.monadexplorer.com";

// Centralized token data - only keeping fields actually used in the UI
export const tokens: CultToken[] = [
  {
    // Basic token info - essential for identification
    id: "0xfd64EB341d7811eFEE1E2A7E1D9a40a4E1de9487",
    name: "FROST",
    symbol: "FROST",
    tokenCreator: "0x71af57dfde2420426440b5cbcd5ab6695195925b",

    // Contract addresses - needed for functionality
    airdropContract: "0x0fc3FdD1bcC3820F95C75e7Fddbe8513009e6466",
    poolAddress: "0x27bA130832Ea8104101ee7394e29B217A617a0C5",

    // Token status - used for UI conditionals - SET TO GRADUATED FOR TESTING
    isGraduated: true,
    isWatchlisted: true,

    // Only metrics displayed in UI
    marketCap: 1144040411960004200,

    // Timestamp used in UI
    blockTimestamp: "2025-05-18T20:04:40Z",

    // Visual elements
    imageUrl: "/cultLogo.jpg",
    // description: "The CLAWNAD token represents the diamond hand community on CULT.",

    // Social links
    socials: {
      twitter: "https://twitter.com/cultdottrade",
      website: "https://cult.trade",
    },
  },
];
