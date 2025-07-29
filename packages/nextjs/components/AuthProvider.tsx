"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { usePrivy, useWallets } from "@privy-io/react-auth";
import { monadTestnet } from "viem/chains";
import { detectMobileNetwork, isMobileEnvironment } from "~~/utils/mobileNetworkDetection";

type AuthContextType = {
  user: any;
  ready: boolean;
  isValidChain: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isValidChain, setIsValidChain] = useState(false);

  const { ready, user, logout } = usePrivy();
  const { wallets } = useWallets();
  const router = useRouter();

  const desiredWallet = wallets.find(
    (wallet) => wallet?.address === user?.wallet?.address
  );

  useEffect(() => {
    if (!desiredWallet?.address || !ready) return;

    const isMobile = isMobileEnvironment();
    
    // For mobile: Skip network detection to avoid repeated app switching prompts
    // Just validate that we have a connected wallet
    if (isMobile) {
      console.log('Mobile detected: Skipping network detection, assuming valid network');
      
      // Simple validation - if we have a user with wallet address, assume everything is working
      if (user?.wallet?.address) {
        setIsValidChain(true);
        return;
      } else {
        router.replace("/onboarding");
        return;
      }
    }

    // Desktop: Use full network detection
    let provider: any = null;
    let retryCount = 0;
    const maxRetries = 2; // Reduced retries for desktop
    const retryDelay = 1000;

    const checkChainAndAccount = async () => {
      try {
        provider = await desiredWallet.getEthereumProvider();
        const accounts: string[] = await provider.request({ method: "eth_accounts" });
        
        // Simple chain ID check for desktop
        const chainIdHex: string = await provider.request({ method: "eth_chainId" });
        const chainId = typeof chainIdHex === 'string' && chainIdHex.startsWith('0x') 
          ? parseInt(chainIdHex, 16) 
          : parseInt(chainIdHex, 10);
        
        console.log('Desktop network check - Chain ID:', chainId, 'Expected:', monadTestnet.id);

        // Try to switch network if needed (desktop only)
        if (chainId !== monadTestnet.id) {
          try {
            await desiredWallet.switchChain(monadTestnet.id);
          } catch (switchError) {
            console.warn('Chain switch failed:', switchError);
          }
        }

        if ((!accounts || accounts.length === 0) && user) {
          logout();
          router.replace("/onboarding");
          return;
        }

        const connectedAddress = accounts[0]?.toLowerCase();
        const expectedAddress = user?.wallet?.address?.toLowerCase();
        if (connectedAddress !== expectedAddress) {
          logout();
          router.replace("/onboarding");
          return;
        }

        // For desktop, validate network properly
        setIsValidChain(chainId === monadTestnet.id);
        
        provider.on("accountsChanged", handleAccountsChanged);
        provider.on("chainChanged", handleChainChanged);
      } catch (err) {
        console.error('Desktop chain check error:', err);
        retryCount++;
        if (retryCount < maxRetries) {
          console.log(`Retrying desktop chain check (${retryCount}/${maxRetries})...`);
          setTimeout(checkChainAndAccount, retryDelay * retryCount);
        } else {
          if (!user?.wallet?.address) {
            router.replace("/onboarding");
          }
        }
      }
    };

    const handleAccountsChanged = (accounts: string[]) => {
      const userAddress = user?.wallet?.address?.toLowerCase();
      if (!accounts.length || accounts[0].toLowerCase() !== userAddress) {
        logout();
        router.replace("/onboarding");
      }
    };

    const handleChainChanged = async (chainIdHex: string) => {
      const isMobile = isMobileEnvironment();
      
      // For mobile: Don't do network detection on chain changes to avoid app switching prompts
      if (isMobile) {
        console.log('Mobile: Chain changed, but skipping network validation');
        // Keep the current valid state for mobile
        return;
      }

      // Desktop: Handle chain changes normally
      try {
        const chainId = typeof chainIdHex === 'string' && chainIdHex.startsWith('0x') 
          ? parseInt(chainIdHex, 16) 
          : parseInt(chainIdHex, 10);
        
        console.log('Desktop: Chain changed to:', chainId, 'Expected:', monadTestnet.id);
        
        const isValidNetwork = chainId === monadTestnet.id;
        setIsValidChain(isValidNetwork);
        
        // Try to switch back to correct network if needed (desktop only)
        if (!isValidNetwork && user?.wallet?.address) {
          try {
            await desiredWallet.switchChain(monadTestnet.id);
          } catch (switchError) {
            console.warn('Auto chain switch failed:', switchError);
          }
        }
      } catch (error) {
        console.error('Desktop chain change handler error:', error);
      }
    };

    // Only run full check for desktop
    if (!isMobile) {
      checkChainAndAccount();
    }

    return () => {
      if (provider?.removeListener) {
        provider.removeListener("accountsChanged", handleAccountsChanged);
        provider.removeListener("chainChanged", handleChainChanged);
      }
    };
  }, [ready, desiredWallet, user, logout, router]);

  return (
    <AuthContext.Provider
      value={{
        user,
        ready,
        isValidChain,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
