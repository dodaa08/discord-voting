import { CultToken } from "~~/types/types";
export const BASE_URL = "http://localhost:3000";
export const BLOCKCHAIN_URL = "https://testnet.monadexplorer.com";

// Centralized token data - only keeping fields actually used in the UI
export const tokens: CultToken[] = [
  {
    // Basic token info - essential for identification
    id: "0x83F6Ce3325e85f3A695FeE6Ec9e63c4C6111D5ba",
    name: "CLAWNAD",
    symbol: "CLAWNAD",
    tokenCreator: "0xb6bbEEd123DC28472FAB2E99D412e697E5A41d4B",
    
    // Contract addresses - needed for functionality
    airdropContract: "0x3C9CC2A582EF6962B08d090D00de3a12DDD1F20C",
    poolAddress: "0xdC932f1Dd92f3e7307774BF4D11F6dF9439bFe42",
    
    // Token status - used for UI conditionals
    isGraduated: true,
    isWatchlisted: false,
    
    // Only metrics displayed in UI
    marketCap: 1144040411960004200,
    
    // Timestamp used in UI
    blockTimestamp: "2025-05-18T20:04:40Z",
    
    // Visual elements
    imageUrl: "/diamondHands.png",
    description: "The CLAWNAD token represents the diamond hand community on CULT."
  },
  {
    // Basic token info - essential for identification
    id: "0xfd64EB341d7811eFEE1E2A7E1D9a40a4E1de9487",
    name: "FROST",
    symbol: "FROST",
    tokenCreator: "0xb6bbEEd123DC28472FAB2E99D412e697E5A41d4B",
    
    // Contract addresses - needed for functionality
    airdropContract: "0x0fc3FdD1bcC3820F95C75e7Fddbe8513009e6466",
    poolAddress: "0x27bA130832Ea8104101ee7394e29B217A617a0C5",
    
    // Token status - used for UI conditionals
    isGraduated: true,
    isWatchlisted: false,
    
    // Only metrics displayed in UI
    marketCap: 1144040411960004200,
    
    // Timestamp used in UI
    blockTimestamp: "2025-05-18T20:04:40Z",
    
    // Visual elements
    imageUrl: "/diamondHands.png",
    description: "The FROST token represents the cool side of the CULT ecosystem."
  },
  {
    // Dummy token for testing pre-buy stage
    id: "0x1234567890123456789012345678901234567890",
    name: "DIAMOND",
    symbol: "DMND",
    tokenCreator: "0xb6bbEEd123DC28472FAB2E99D412e697E5A41d4B",
    
    // Contract addresses - using dummy addresses
    airdropContract: "0x1111111111111111111111111111111111111111",
    poolAddress: "0x2222222222222222222222222222222222222222",
    
    // Token status - NOT GRADUATED (pre-buy stage)
    isGraduated: false,
    isWatchlisted: false,
    
    // Dummy metrics
    marketCap: 50000000000000000,
    
    // Recent timestamp
    blockTimestamp: "2025-01-22T10:00:00Z",
    
    // Visual elements
    imageUrl: "/diamondHands.png",
    description: "DIAMOND token - Currently in pre-buy phase for diamond hands holders only."
  }
];