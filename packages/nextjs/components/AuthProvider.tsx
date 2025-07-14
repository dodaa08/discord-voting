"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useUser } from "@account-kit/react";
import { fetchAccount } from "~~/graphql/graphQlClient2";

// KEEP THIS

type AuthContextType = {
  isEligible: boolean;
  setIsEligible: React.Dispatch<React.SetStateAction<boolean>>;
  user: any;
  isLoading: boolean;
  accountData: any; // KEEP accountData
  isMetaMaskUnlocked: boolean;
  isCheckingMetaMask: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Define your public paths here
const PUBLIC_PATHS = ["/onboarding"];

const isPublicPath = (pathname: string): boolean => {
  return PUBLIC_PATHS.some(publicPath => {
    if (publicPath === pathname) return true;
    if (publicPath.endsWith("/*")) {
      const basePath = publicPath.slice(0, -2);
      return pathname.startsWith(basePath);
    }
    return false;
  });
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isEligible, setIsEligible] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [accountData, setAccountData] = useState<any>(null); // KEEP THIS
  const user = useUser(); // KEEP THIS

  const [isMetaMaskUnlocked, setIsMetaMaskUnlocked] = useState(false);
  const [isCheckingMetaMask, setIsCheckingMetaMask] = useState(true);
  // const [isEligible, setIsEligible] = useState(() => document.cookie.includes("hasCheckedEligibility"));

  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const isCurrentPathPublic = isPublicPath(pathname);

  const checkMetaMaskUnlockStatus = async (): Promise<boolean> => {
    if (typeof window === "undefined" || !window.ethereum) return false;

    try {
      const ethereum = window.ethereum as any;
      const accounts = await ethereum.request({ method: "eth_accounts" });
      return accounts && accounts.length > 0;
    } catch (error) {
      console.error("Error checking MetaMask unlock status:", error);
      return false;
    }
  };

  useEffect(() => {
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

      const unlocked = await checkMetaMaskUnlockStatus();
      setIsMetaMaskUnlocked(unlocked);
      setIsCheckingMetaMask(false);
    };

    monitorMetaMaskStatus();
    const interval = setInterval(monitorMetaMaskStatus, 5000);
    return () => clearInterval(interval);
  }, [isCurrentPathPublic]);

  useEffect(() => {
    const fetchUserAccount = async () => {
      if (isCurrentPathPublic) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);

        if (!user) throw new Error("User not found");
        const data = await fetchAccount(user?.address || ""); // Replace with the function that return the actual account
        setAccountData(data); // KEEP

        if (!isEligible) throw new Error("User is not eligible");

        const from = searchParams.get("from");
        if (from && from !== "/") {
          router.replace(`${from}`);
        } else if (pathname === "/auth") {
          router.replace("/");
        }
      } catch (error) {
        setIsLoading(false);
        console.error(error);
        router.push("/auth");
      }
    };

    fetchUserAccount();
  }, [user, searchParams, router, pathname, isCurrentPathPublic, isEligible]);

  useEffect(() => {
    if (isCurrentPathPublic || typeof window === "undefined" || !window.ethereum || !user) return;

    const handleAccountsChanged = async (accounts: string[]) => {
      setIsMetaMaskUnlocked(accounts.length > 0);

      if (accounts.length > 0 && user?.address && accounts[0].toLowerCase() !== user.address.toLowerCase()) {
        router.replace("/auth");
      } else if (accounts.length === 0) {
        console.log("MetaMask was locked");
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
  }, [user, router, isCurrentPathPublic]);

  return (
    <AuthContext.Provider
      value={{
        isEligible,
        setIsEligible,
        user,
        isLoading,
        accountData, // KEEP
        isMetaMaskUnlocked,
        isCheckingMetaMask,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
