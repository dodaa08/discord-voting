"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { usePrivy } from "@privy-io/react-auth";
import { monadTestnet } from "viem/chains";

type AuthContextType = {
  isNewUser: boolean;
  user: any;
  ready: boolean;
  isLoading: boolean;
  isValidChain:boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isNewUser, setIsNewUser] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isValidChain,setIsValidChain] = useState(false);
  const { ready, user, logout } = usePrivy();
  const router = useRouter();

  useEffect(() => {
    if (typeof window === "undefined" || !window.ethereum || !ready) return;

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0 || !user || accounts[0].toLowerCase() !== user.wallet?.address.toLowerCase()) {
        logout();
        router.replace("/onboarding");
      }
    };

    const handleChainChanged = (chainIdHex: string) => {
      const chainId = parseInt(chainIdHex, 16);
      if (chainId !== monadTestnet.id) {
        setIsValidChain(false);
      }else{
        setIsValidChain(true);
      }
    };

    const checkLockedAndChain = async () => {
      try {
        const accounts: string[] = await window.ethereum.request({ method: "eth_accounts" });
        const chainIdHex: string = await window.ethereum.request({ method: "eth_chainId" });
        const chainId = parseInt(chainIdHex, 16);

        if ((!accounts || accounts.length === 0) && user) {
          logout();
          router.replace("/onboarding");
        }

        if (chainId !== monadTestnet.id) {
          setIsValidChain(false);
        }else{
          setIsValidChain(true);
        }
      } catch {
        router.replace("/onboarding");
      }
    };

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);

    checkLockedAndChain();

    return () => {
      window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      window.ethereum.removeListener("chainChanged", handleChainChanged);
    };
  }, [ready, user, logout, router,isValidChain]);

  return (
    <AuthContext.Provider value={{ isNewUser, user, ready, isLoading,isValidChain }}>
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
