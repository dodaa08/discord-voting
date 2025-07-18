"use client";
import React, {  createContext, useContext, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { usePrivy } from "@privy-io/react-auth";
// import { BASE_URL } from "~~/constants";
// import { fetchAccount } from "~~/graphql/graphQlClient2";

type AuthContextType = {
  isNewUser: boolean;
  user: any;
  ready: boolean;
  isLoading: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isNewUser, setIsNewUser] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { ready, user, logout } = usePrivy();
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  // useEffect(() => {
  //   const fetchUserAccount = async () => {
  //     if (!ready) return;

  //     try {
  //       setIsLoading(true);

  //       if (!user) throw new Error("Cannot fetch Privy User");

  //       const data = await fetchAccount(user?.wallet?.address || "");

  //       if (!data.referralCode) {
  //         router.replace("/auth");
  //         setIsNewUser(true);
  //         return;
  //       }
  //       const from = searchParams.get("from");
  //       if (from) {
  //         router.replace(`${BASE_URL}/${from}`);
  //         return;
  //       }
  //       if (pathname === "/auth") {
  //         router.replace("/");
  //         return;
  //       }
  //     } catch (error) {
  //       user ? setIsNewUser(true) : setIsNewUser(false);
  //       setIsLoading(false);
  //       console.error(error);
  //       router.push("/auth");
  //     }
  //   };

  //   fetchUserAccount();
  // }, [ready, user, searchParams, router, pathname]);

  useEffect(() => {
    if (typeof window === "undefined" || !window.ethereum || !ready) return;

    // -- 1) existing listener (fires on account switch) --
    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0 || !user || accounts[0].toLowerCase() !== user.wallet?.address.toLowerCase()) {
        logout();
        router.replace("/onboarding");
      }
    };
    window.ethereum.on("accountsChanged", handleAccountsChanged);

    const checkLocked = async function () {
      try {
        const accounts: string[] = await window.ethereum.request({ method: "eth_accounts" });
        if ((!accounts || accounts.length === 0) && user) {
          logout();
          router.replace("/onboarding");
        }
      } catch {
        logout();
        router.replace("/onboarding");
      }
    };

    checkLocked();

    return () => {
      window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
    };
  }, [ready, user, logout, router]);

  return <AuthContext.Provider value={{ isNewUser, user, ready, isLoading }}>{children}</AuthContext.Provider>;
};

// Custom hook for consuming the context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
