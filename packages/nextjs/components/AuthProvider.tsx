"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { usePrivy } from "@privy-io/react-auth";
import { useRouter } from "next-nprogress-bar";
import { BASE_URL } from "~~/constants";
import { fetchAccount } from "~~/graphql/graphQlClient2";

type AuthContextType = {
  isNewUser: boolean;
  user: any;
  ready: boolean;
  isLoading: boolean;
  isMetaMaskUnlocked: boolean;
  isCheckingMetaMask: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isNewUser, setIsNewUser] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isMetaMaskUnlocked, setIsMetaMaskUnlocked] = useState(false);
  const [isCheckingMetaMask, setIsCheckingMetaMask] = useState(true);

  const { ready, user, logout } = usePrivy();
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  // Function to check MetaMask unlock status
  const checkMetaMaskUnlockStatus = async (): Promise<boolean> => {
    if (typeof window === "undefined" || !window.ethereum) {
      return false;
    }

    try {
      const ethereum = window.ethereum as any;
      const accounts = await ethereum.request({ method: "eth_accounts" });
      return accounts && accounts.length > 0;
    } catch (error) {
      console.error("Error checking MetaMask unlock status:", error);
      return false;
    }
  };

  // Effect to monitor MetaMask unlock status
  useEffect(() => {
    const monitorMetaMaskStatus = async () => {
      if (typeof window === "undefined" || !window.ethereum) {
        setIsMetaMaskUnlocked(false);
        setIsCheckingMetaMask(false);
        return;
      }

      setIsCheckingMetaMask(true);
      const unlocked = await checkMetaMaskUnlockStatus();
      setIsMetaMaskUnlocked(unlocked);
      setIsCheckingMetaMask(false);
    };

    // Initial check
    monitorMetaMaskStatus();

    // Set up periodic checking (every 5 seconds)
    const interval = setInterval(monitorMetaMaskStatus, 5000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchUserAccount = async () => {
      if (!ready) return;

      try {
        setIsLoading(true);
        if (!user) throw new Error("Cannot fetch Privy User");
        const data = await fetchAccount(user?.wallet?.address || "");

        if (!data.referralCode) {
          router.replace(`/auth`);
          setIsNewUser(true);
          return;
        }
        const from = searchParams.get("from");
        if (from && from !== "/") {
          router.replace(`${BASE_URL}/${from}`);
          return;
        }

        if (pathname === "/auth") {
          router.replace("/");
          return;
        }
      } catch (error) {
        user ? setIsNewUser(true) : setIsNewUser(false);
        setIsLoading(false);
        console.error(error);
        router.push(`/auth`);
      }
    };
    fetchUserAccount();
  }, [ready, user, searchParams, router, pathname]);

  useEffect(() => {
    if (typeof window === "undefined" || !window.ethereum || !ready || !user) return;

    const handleAccountsChanged = async (accounts: string[]) => {
      // Update MetaMask unlock status when accounts change
      setIsMetaMaskUnlocked(accounts.length > 0);

      if (
        accounts.length > 0 &&
        user.wallet?.address &&
        accounts[0].toLowerCase() !== user.wallet.address.toLowerCase()
      ) {
        logout();
        router.replace("/auth");
      } else if (accounts.length === 0) {
        // MetaMask was locked
        console.log("MetaMask was locked");
        // Optionally handle lock state here
      }
    };

    const handleConnect = async () => {
      const unlocked = await checkMetaMaskUnlockStatus();
      setIsMetaMaskUnlocked(unlocked);
    };

    const handleDisconnect = () => {
      setIsMetaMaskUnlocked(false);
    };

    const ethereum = window.ethereum as any;
    ethereum.on("accountsChanged", handleAccountsChanged);
    ethereum.on("connect", handleConnect);
    ethereum.on("disconnect", handleDisconnect);

    return () => {
      if (window.ethereum) {
        const ethereum = window.ethereum as any;
        ethereum.removeListener("accountsChanged", handleAccountsChanged);
        ethereum.removeListener("connect", handleConnect);
        ethereum.removeListener("disconnect", handleDisconnect);
      }
    };
  }, [ready, user, logout, router]);

  return (
    <AuthContext.Provider
      value={{
        isNewUser,
        user,
        ready,
        isLoading,
        isMetaMaskUnlocked,
        isCheckingMetaMask,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook for consuming the context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
