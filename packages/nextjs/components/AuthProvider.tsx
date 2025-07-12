"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { usePrivy } from "@privy-io/react-auth";
import { useRouter } from "next-nprogress-bar";
import { BASE_URL } from "~~/constants";
import { fetchAccount } from "~~/graphql/graphQlClient2";

type AuthContextType = {
  isEligible: boolean;
  setIsEligible: React.Dispatch<React.SetStateAction<boolean>>;
  user: any;
  ready: boolean;
  isLoading: boolean;
  isMetaMaskUnlocked: boolean;
  isCheckingMetaMask: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Define your public paths here
const PUBLIC_PATHS = ["/onboarding"];

// Function to check if current path is public
const isPublicPath = (pathname: string): boolean => {
  return PUBLIC_PATHS.some(publicPath => {
    // Exact match
    if (publicPath === pathname) return true;

    // Handle dynamic routes (e.g., /blog/* paths)
    if (publicPath.endsWith("/*")) {
      const basePath = publicPath.slice(0, -2);
      return pathname.startsWith(basePath);
    }

    return false;
  });
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isMetaMaskUnlocked, setIsMetaMaskUnlocked] = useState(false);
  const [isCheckingMetaMask, setIsCheckingMetaMask] = useState(true);
  const [isEligible, setIsEligible] = useState(() => document.cookie.includes("hasCheckedEligibility"));

  const { ready, user, logout } = usePrivy();
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  // Check if current path is public
  const isCurrentPathPublic = isPublicPath(pathname);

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
    // Skip MetaMask monitoring for public paths
    if (isCurrentPathPublic) {
      setIsMetaMaskUnlocked(false);
      setIsCheckingMetaMask(false);
      return;
    }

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
  }, [isCurrentPathPublic]);

  useEffect(() => {
    const fetchUserAccount = async () => {
      // Skip auth flow for public paths
      if (isCurrentPathPublic) {
        setIsLoading(false);
        return;
      }

      if (!ready) return;

      try {
        setIsLoading(true);
        if (!user) throw new Error("Cannot fetch Privy User");
        const data = await fetchAccount(user?.wallet?.address || "");
        // isEligible needs to come from the backend
        if (!isEligible) throw new Error("Please check your eligibility before proceeding");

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
        setIsLoading(false);
        console.error(error);
        router.push(`/auth`);
      }
    };
    fetchUserAccount();
  }, [ready, user, searchParams, router, pathname, isCurrentPathPublic]);

  useEffect(() => {
    // Skip MetaMask event listeners for public paths
    if (isCurrentPathPublic) return;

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
  }, [ready, user, logout, router, isCurrentPathPublic]);

  return (
    <AuthContext.Provider
      value={{
        isEligible,
        setIsEligible,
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
