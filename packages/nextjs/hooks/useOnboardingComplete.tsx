"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export const useOnboardingComplete = () => {
  const [justCompletedOnboarding, setJustCompletedOnboarding] = useState(false);
  const pathname = usePathname();

  // Check localStorage directly for shouldAutoConnectWallet instead of using state
  const shouldAutoConnectWallet = typeof window !== "undefined" 
    ? localStorage.getItem("cult-should-auto-connect") === "true"
    : false;

  useEffect(() => {
    // Check if user just completed onboarding and is now on platform
    const hasCompletedOnboarding = document.cookie.includes("hasSeenOnboarding=true");
    const isOnPlatformPage =
      pathname === "/" ||
      pathname.startsWith("/tokens") ||
      pathname.startsWith("/leaderboards") ||
      pathname.startsWith("/guide");
    const hasSeenPlatformWelcome = localStorage.getItem("cult-platform-welcome-shown");
    const hasTriggeredAutoConnect = localStorage.getItem("cult-auto-wallet-connect-triggered");

    // If user completed onboarding, is on platform, but hasn't seen platform welcome
    if (hasCompletedOnboarding && isOnPlatformPage && !hasSeenPlatformWelcome) {
      setJustCompletedOnboarding(true);
      // Mark that we've shown the platform welcome
      localStorage.setItem("cult-platform-welcome-shown", "true");
      
      // Also trigger auto wallet connect if not done before
      if (!hasTriggeredAutoConnect) {
        localStorage.setItem("cult-should-auto-connect", "true");
        localStorage.setItem("cult-auto-wallet-connect-triggered", "true");
      }
    }
  }, [pathname]);

  // Reset the auto connect flag after it's been used
  const resetAutoConnect = () => {
    localStorage.removeItem("cult-should-auto-connect");
  };

  return { 
    justCompletedOnboarding, 
    shouldAutoConnectWallet,
    resetAutoConnect
  };
};
