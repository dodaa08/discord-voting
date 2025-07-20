"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useUser } from "@account-kit/react";

type AuthContextType = {
  isNewUser: boolean;
  user: any;
  isLoading: boolean;
  accountData: any;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isNewUser, setIsNewUser] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [accountData, setAccountData] = useState<any>(null);
  const user = useUser();
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  useEffect(() => {
    const handleAuthentication = async () => {
      // If user is not authenticated, make sure we're on the auth page
      // if (!user?.address) {
      //   setIsNewUser(false);
      //   setAccountData(null);
      //   setIsLoading(false);
      //
      //   // Only redirect if we're not already on the auth page
      //   if (pathname !== "/auth") {
      //     router.replace("/auth");
      //   }
      //   return;
      // } else {
      //   setIsLoading(true);
      //   setIsNewUser(false);
      //   setAccountData(null);
      //
      //   if (pathname === "/auth") {
      //     // If user is authenticated and on the auth page, redirect to home
      //     router.replace("/");
      //   }
      //   return;
      // }
      // // User is authenticated, now check their account status
      // try {
      //   setIsLoading(true);
      //   if (!user?.address) {
      //     console.error("Authenticated user has no wallet address");
      //     setIsNewUser(true);
      //     setIsLoading(false);
      //     return;
      //   }
      //   // Fetch account data to check if user has completed registration
      //   const data = await fetchAccount(user?.address);
      //   setAccountData(data);
      //   if (!data || !data.referralCode) {
      //     // User needs to complete registration
      //     setIsNewUser(true);
      //     // Make sure we're on the auth page for registration
      //     if (pathname !== "/auth") {
      //       router.replace("/auth");
      //     }
      //   } else {
      //     // User has completed registration
      //     setIsNewUser(false);
      //     // Handle redirects for registered users
      //     const from = searchParams.get("from");
      //     if (from) {
      //       // Use relative URL instead of BASE_URL
      //       router.replace(from);
      //     } else if (pathname === "/auth") {
      //       // If user is on auth page and already registered, redirect to home
      //       router.replace("/");
      //     }
      //   }
      // } catch (error) {
      //   console.error("Error fetching account data:", error);
      //   setIsNewUser(true);
      //   // On error, keep user on auth page
      //   if (pathname !== "/auth") {
      //     router.replace("/auth");
      //   }
      // } finally {
      //   setIsLoading(false);
      // }
    };

    handleAuthentication();
  }, [user, searchParams, router, pathname]);

  return <AuthContext.Provider value={{ isNewUser, user, isLoading, accountData }}>{children}</AuthContext.Provider>;
};

// Custom hook for consuming the context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

