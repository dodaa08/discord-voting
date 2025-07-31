import { CultToken } from "~~/types/types";

export const BASE_URL = "http://localhost:3000";
export const BLOCKCHAIN_URL = "https://testnet.monadexplorer.com";

// Centralized token data - only keeping fields actually used in the UI
export const tokens: CultToken[] = [
  {
    // Basic token info - essential for identification
    id: "0xAbF39775d23c5B6C0782f3e35B51288bdaf946e2",
    name: "CULT",
    symbol: "CULT",
    tokenCreator: "0x3e8B5487Ab1389394d0F19Cdc050Ee1c741e4B30",

    // Contract addresses - needed for functionality
    airdropContract: "0xddd77e91C222e36d4bd5Ca8E78682a2172314197",
    poolAddress: "0x9d950cebb5118756b13ba635d0d853494ed9c950",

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
