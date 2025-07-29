/**
 * Mobile-specific network detection utilities
 * Handles the differences in how mobile wallets report network information
 */

import { monadTestnet } from "viem/chains";

export interface NetworkDetectionResult {
  chainId: number;
  isValidNetwork: boolean;
  networkName: string;
  needsSwitch: boolean;
}

/**
 * Normalize chain ID from various formats (hex, decimal, string)
 */
export function normalizeChainId(chainIdInput: any): number {
  if (typeof chainIdInput === 'number') {
    return chainIdInput;
  }
  
  if (typeof chainIdInput === 'string') {
    // Handle hex format (0x...)
    if (chainIdInput.startsWith('0x')) {
      return parseInt(chainIdInput, 16);
    }
    // Handle decimal string
    return parseInt(chainIdInput, 10);
  }
  
  // Fallback - try to convert to number
  return Number(chainIdInput) || 0;
}

/**
 * Detect network with mobile-specific handling
 */
export async function detectMobileNetwork(provider: any): Promise<NetworkDetectionResult> {
  try {
    // Add delay for mobile provider initialization
    const isMobile = typeof window !== 'undefined' && /Mobi|Android/i.test(navigator.userAgent);
    if (isMobile) {
      await new Promise(resolve => setTimeout(resolve, 300));
    }

    const chainIdHex = await provider.request({ method: "eth_chainId" });
    const chainId = normalizeChainId(chainIdHex);
    
    console.log('Mobile network detection - Raw chain ID:', chainIdHex, 'Normalized:', chainId, 'Expected:', monadTestnet.id);
    
    const isValidNetwork = chainId === monadTestnet.id;
    const needsSwitch = !isValidNetwork;
    
    let networkName = 'Unknown Network';
    if (isValidNetwork) {
      networkName = 'Monad Testnet';
    } else {
      // Try to identify common networks
      switch (chainId) {
        case 1:
          networkName = 'Ethereum Mainnet';
          break;
        case 5:
          networkName = 'Goerli Testnet';
          break;
        case 137:
          networkName = 'Polygon';
          break;
        case 56:
          networkName = 'BSC';
          break;
        default:
          networkName = `Chain ${chainId}`;
      }
    }
    
    return {
      chainId,
      isValidNetwork,
      networkName,
      needsSwitch
    };
  } catch (error) {
    console.error('Mobile network detection failed:', error);
    
    // Return a safe default that doesn't break the UI
    return {
      chainId: 0,
      isValidNetwork: false,
      networkName: 'Network Detection Failed',
      needsSwitch: true
    };
  }
}

/**
 * Check if current environment is mobile
 */
export function isMobileEnvironment(): boolean {
  return typeof window !== 'undefined' && /Mobi|Android/i.test(navigator.userAgent);
}

/**
 * Mobile-friendly network switch with retry logic
 */
export async function switchNetworkMobile(wallet: any, targetChainId: number, maxRetries: number = 2): Promise<boolean> {
  const isMobile = isMobileEnvironment();
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      if (isMobile && attempt > 0) {
        // Add increasing delay for retries on mobile
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
      }
      
      await wallet.switchChain(targetChainId);
      
      // Verify the switch worked
      if (isMobile) {
        await new Promise(resolve => setTimeout(resolve, 500));
        const provider = await wallet.getEthereumProvider();
        const result = await detectMobileNetwork(provider);
        
        if (result.chainId === targetChainId) {
          return true;
        } else if (attempt < maxRetries - 1) {
          console.log(`Network switch verification failed on attempt ${attempt + 1}, retrying...`);
          continue;
        }
      } else {
        return true;
      }
    } catch (error) {
      console.error(`Network switch attempt ${attempt + 1} failed:`, error);
      
      if (attempt === maxRetries - 1) {
        throw error;
      }
    }
  }
  
  return false;
}