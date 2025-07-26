"use client";

import React, { useEffect, useState } from "react";
import { usePrivy } from "@privy-io/react-auth";
import { useOnboardingComplete } from "~~/hooks/useOnboardingComplete";

const AutoWalletConnect: React.FC = () => {
  const { login, ready, authenticated } = usePrivy();
  const { resetAutoConnect } = useOnboardingComplete();
  const [hasTriggered, setHasTriggered] = useState(false);
  
  // Read shouldAutoConnectWallet directly from localStorage to avoid React state issues
  const [shouldAutoConnectWallet, setShouldAutoConnectWallet] = useState(false);

  // Check localStorage for auto-connect flag
  useEffect(() => {
    const checkAutoConnect = () => {
      const shouldConnect = localStorage.getItem("cult-should-auto-connect") === "true";
      setShouldAutoConnectWallet(shouldConnect);
    };

    checkAutoConnect();
    
    // Also check periodically in case it gets set after component mounts
    const interval = setInterval(checkAutoConnect, 500);
    
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Only trigger auto-connect if:
    // 1. Privy is ready
    // 2. User is not already authenticated
    // 3. We should auto-connect (user just completed onboarding)
    // 4. We haven't already triggered it in this session
    if (ready && !authenticated && shouldAutoConnectWallet && !hasTriggered) {
      // Small delay to let the page settle and feel natural
      const timer = setTimeout(() => {
        try {
          login();
          setHasTriggered(true);
          // Clear the localStorage flag immediately after triggering
          localStorage.removeItem("cult-should-auto-connect");
          setShouldAutoConnectWallet(false);
          resetAutoConnect();
        } catch (error) {
          console.error("Failed to auto-trigger wallet connection:", error);
          localStorage.removeItem("cult-should-auto-connect");
          setShouldAutoConnectWallet(false);
          resetAutoConnect();
        }
      }, 1500); // 1.5 second delay

      return () => clearTimeout(timer);
    }
  }, [ready, authenticated, shouldAutoConnectWallet, hasTriggered, login, resetAutoConnect]);

  // This component doesn't render anything visible
  return null;
};

export default AutoWalletConnect;