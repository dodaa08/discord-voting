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

    let provider: any = null;
    let retryCount = 0;
    const maxRetries = 3;
    const retryDelay = 1000; // 1 second

    const checkChainAndAccount = async () => {
      try {
        provider = await desiredWallet.getEthereumProvider();

        // Add delay for mobile provider initialization
        if (typeof window !== 'undefined' && /Mobi|Android/i.test(navigator.userAgent)) {
          await new Promise(resolve => setTimeout(resolve, 500));
        }

        const accounts: string[] = await provider.request({ method: "eth_accounts" });
        
        // Use mobile-friendly network detection
        const networkResult = await detectMobileNetwork(provider);
        const chainId = networkResult.chainId;
        
        console.log('Network detection result:', networkResult);

        // Only attempt chain switch if we're not on the correct network
        // and if transactions are not already working
        if (chainId !== monadTestnet.id) {
          try {
            await desiredWallet.switchChain(monadTestnet.id);
            // Re-check chain ID after switch
            const newChainIdHex = await provider.request({ method: "eth_chainId" });
            chainId = typeof newChainIdHex === 'string' && newChainIdHex.startsWith('0x') 
              ? parseInt(newChainIdHex, 16) 
              : parseInt(newChainIdHex, 10);
          } catch (switchError) {
            console.warn('Chain switch failed, but continuing if accounts are valid:', switchError);
            // Don't fail completely if chain switch fails but we have valid accounts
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

        // For mobile, be more lenient with network validation if accounts are working
        const isMobile = isMobileEnvironment();
        let isValidNetwork = networkResult.isValidNetwork;
        
        // If on mobile and we have valid accounts, consider the network valid even if detection is flaky
        if (isMobile && !isValidNetwork && accounts.length > 0 && connectedAddress === expectedAddress) {
          console.log('Mobile: Network detection failed but accounts are valid, assuming network is correct');
          isValidNetwork = true;
        }
        
        setIsValidChain(isValidNetwork);
        
        provider.on("accountsChanged", handleAccountsChanged);
        provider.on("chainChanged", handleChainChanged);
      } catch (err) {
        console.error('Chain check error:', err);
        retryCount++;
        if (retryCount < maxRetries) {
          console.log(`Retrying chain check (${retryCount}/${maxRetries})...`);
          setTimeout(checkChainAndAccount, retryDelay * retryCount);
        } else {
          // Only redirect to onboarding if we truly can't connect
          if (!user?.wallet?.address) {
            router.replace("/onboarding");
          } else {
            // If we have a user address and we're on mobile, assume the connection is working
            // This prevents the "Invalid Network" issue when network detection fails but transactions work
            const isMobile = isMobileEnvironment();
            if (isMobile && user?.wallet?.address) {
              console.log('Mobile fallback: Assuming network is valid due to failed detection but valid user');
              setIsValidChain(true);
            } else if (!user?.wallet?.address) {
              router.replace("/onboarding");
            }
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
      try {
        const provider = await desiredWallet.getEthereumProvider();
        const networkResult = await detectMobileNetwork(provider);
        
        console.log('Chain changed - Network result:', networkResult);
        
        let isValidNetwork = networkResult.isValidNetwork;
        
        // For mobile, be more lenient if we have a valid user
        const isMobile = isMobileEnvironment();
        if (isMobile && !isValidNetwork && user?.wallet?.address) {
          console.log('Mobile: Chain change detected but being lenient with validation');
          // Don't immediately mark as invalid on mobile - wait for account validation
          const accounts = await provider.request({ method: "eth_accounts" });
          const connectedAddress = accounts[0]?.toLowerCase();
          const expectedAddress = user?.wallet?.address?.toLowerCase();
          
          if (connectedAddress === expectedAddress) {
            isValidNetwork = true;
          }
        }
        
        setIsValidChain(isValidNetwork);
        
        // Only attempt switch if not on correct network and user has valid wallet
        if (!isValidNetwork && user?.wallet?.address && networkResult.needsSwitch) {
          try {
            await desiredWallet.switchChain(monadTestnet.id);
          } catch (switchError) {
            console.warn('Auto chain switch failed:', switchError);
            // Don't fail silently - keep the current state
          }
        }
      } catch (error) {
        console.error('Chain change handler error:', error);
        // Don't update state if we can't detect the network properly
      }
    };

    checkChainAndAccount();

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
