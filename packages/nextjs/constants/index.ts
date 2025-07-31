import { CultToken } from "~~/types/types";

export const BASE_URL = "http://localhost:3000";
export const BLOCKCHAIN_URL = "https://testnet.monadexplorer.com";

// Centralized token data - only keeping fields actually used in the UI
export const tokens: CultToken[] = [
  {
    // Basic token info - essential for identification
    id: "0xb38bb873cca844b20a9ee448a87af3626a6e1ef5",
    name: "CULT",
    symbol: "CULT",
    tokenCreator: "0x71af57dfde2420426440b5cbcd5ab6695195925b",

    // Contract addresses - needed for functionality
    airdropContract: "0xddd77e91C222e36d4bd5Ca8E78682a2172314197",
    poolAddress: "0x6d1e3ec30eC7adBA739785C619172268F4F12A84",

    // Token status - used for UI conditionals - SET TO GRADUATED FOR TESTING
    isGraduated: true,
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
