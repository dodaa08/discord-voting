import { useState, useCallback } from "react";
import { usePrivy } from "@privy-io/react-auth";
import toast from "react-hot-toast";

interface UseWalletConnectionReturn {
  checkWalletConnection: () => Promise<boolean>;
  requireWalletConnection: (action: () => Promise<void>) => Promise<void>;
  isWalletConnected: boolean;
  isChecking: boolean;
}

export const useWalletConnection = (): UseWalletConnectionReturn => {
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const { user } = usePrivy();

  const checkWalletConnection = useCallback(async (): Promise<boolean> => {
    if (typeof window === "undefined" || !window.ethereum) {
      return false;
    }

    try {
      setIsChecking(true);
      const ethereum = window.ethereum as any;
      const accounts = await ethereum.request({ 
        method: "eth_accounts" 
      }) as string[];
      
      const connected = accounts.length > 0 && 
        !!user?.wallet?.address && 
        accounts[0].toLowerCase() === user.wallet.address.toLowerCase();
      
      setIsWalletConnected(connected);
      return connected;
    } catch (error) {
      console.error("Error checking wallet connection:", error);
      return false;
    } finally {
      setIsChecking(false);
    }
  }, [user]);

  const requireWalletConnection = useCallback(async (
    action: () => Promise<void>
  ): Promise<void> => {
    // First check if wallet is connected
    const connected = await checkWalletConnection();
    
    if (!connected) {
      // Show a non-intrusive toast instead of logging out
      toast.error("Please reconnect your wallet to continue", {
        duration: 4000,
        position: "top-center",
      });
      
      // Optionally, you could trigger MetaMask to reconnect
      try {
        if (window.ethereum) {
          const ethereum = window.ethereum as any;
          await ethereum.request({
            method: "eth_requestAccounts",
          });
          // Check again after user action
          const nowConnected = await checkWalletConnection();
          if (nowConnected) {
            await action();
          }
        }
      } catch (error) {
        console.error("User rejected wallet connection:", error);
      }
    } else {
      // Wallet is connected, proceed with action
      await action();
    }
  }, [checkWalletConnection]);

  return {
    checkWalletConnection,
    requireWalletConnection,
    isWalletConnected,
    isChecking,
  };
}; 