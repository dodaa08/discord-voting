"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { usePrivy, useWallets } from "@privy-io/react-auth";
import { monadTestnet } from "viem/chains";

type AuthContextType = {
  isNewUser: boolean;
  user: any;
  ready: boolean;
  isLoading: boolean;
  isValidChain: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isNewUser, setIsNewUser] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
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
    const checkChainAndAccount = async () => {
      try {
        provider = await desiredWallet.getEthereumProvider();

        const accounts: string[] = await provider.request({ method: "eth_accounts" });
        const chainIdHex: string = await provider.request({ method: "eth_chainId" });
        const chainId = parseInt(chainIdHex, 16);
        console.log("Current chain ID:", chainId);
        console.log(monadTestnet.id, "Monad Testnet ID");
        if (chainId !== monadTestnet.id) {
          console.log("Switching to Monad Testnet");
          await desiredWallet.switchChain(monadTestnet.id);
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

        setIsValidChain(chainId === monadTestnet.id);
        provider.on("accountsChanged", handleAccountsChanged);
        provider.on("chainChanged", handleChainChanged);
      } catch (err) {
        console.error("checkChainAndAccount error", err);
        router.replace("/onboarding");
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
      const chainId = parseInt(chainIdHex, 16);
      setIsValidChain(chainId === monadTestnet.id);
      if (chainId !== monadTestnet.id) {
        await desiredWallet.switchChain(monadTestnet.id);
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
        isNewUser,
        user,
        ready,
        isLoading,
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
