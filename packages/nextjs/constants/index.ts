import { CultToken } from "~~/types/types";

export const BASE_URL = "http://localhost:3000";
export const BLOCKCHAIN_URL = "https://testnet.monadexplorer.com";

// Centralized token data - only keeping fields actually used in the UI
export const tokens: CultToken[] = [
  {
    // Basic token info - essential for identification
    id: "0x0fba475e92cFEf19f7DBAda8eC2CCE4ad7BbC0D9",
    name: "CULT",
    symbol: "CULT",
    tokenCreator: "0x71af57dfde2420426440b5cbcd5ab6695195925b",

    // Contract addresses - needed for functionality
    airdropContract: "0xddd77e91C222e36d4bd5Ca8E78682a2172314197",
    poolAddress: "0xAd5aD9AE9a31d4E29329beb641a4e831D2baE57f",

    // Token status - used for UI conditionals - SET TO GRADUATED FOR TESTING
    isGraduated: false,
    isWatchlisted: true,

    // Only metrics displayed in UI
    marketCap: 1144040411960004200,

    // Timestamp used in UI
    blockTimestamp: "2025-05-18T20:04:40Z",

    // Visual elements
    imageUrl: "/cultLogo.jpg",
    // description: "The CULT token represents the diamond hand community on CULT.",

    // Social links
    socials: {
      twitter: "https://twitter.com/cultdottrade",
      website: "https://cult.trade",
    },
  },
];
