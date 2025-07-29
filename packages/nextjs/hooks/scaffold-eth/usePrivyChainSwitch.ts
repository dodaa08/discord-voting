import { useCallback } from "react";
import { usePrivy, useWallets } from "@privy-io/react-auth";
import { monadTestnet } from "viem/chains";
import { switchNetworkMobile, isMobileEnvironment } from "~~/utils/mobileNetworkDetection";

/**
 * Privy-compatible hook for switching chains
 */
export function usePrivyChainSwitch() {
  const { ready, authenticated, user } = usePrivy();
  const { wallets } = useWallets();

  const switchChain = useCallback(
    async (chainId: number) => {
      if (!ready || !authenticated || !user?.wallet?.address) {
        throw new Error("Wallet not connected");
      }

      // Find the active wallet
      const activeWallet = wallets.find(wallet => wallet.address === user.wallet.address);

      if (!activeWallet) {
        throw new Error("Active wallet not found");
      }

      try {
        const isMobile = isMobileEnvironment();
        
        if (isMobile) {
          // Use mobile-optimized network switching
          const success = await switchNetworkMobile(activeWallet, chainId);
          if (!success) {
            throw new Error("Network switch failed after multiple attempts");
          }
        } else {
          // Use standard chain switching for desktop
          await activeWallet.switchChain(chainId);
        }
      } catch (error) {
        console.error("Error switching chain:", error);
        
        // Provide user-friendly error messages
        const errorMessage = error instanceof Error ? error.message : String(error);
        
        if (errorMessage.includes('rejected') || errorMessage.includes('denied')) {
          throw new Error("Network switch was cancelled by user");
        } else if (errorMessage.includes('multiple attempts')) {
          throw new Error("Network switch failed. Please try switching manually in your wallet.");
        } else if (isMobileEnvironment()) {
          throw new Error("Network switch failed. Please try switching manually in your wallet app.");
        }
        
        throw error;
      }
    },
    [ready, authenticated, user, wallets],
  );

  const switchToMonadTestnet = useCallback(() => {
    return switchChain(monadTestnet.id);
  }, [switchChain]);

  return {
    switchChain,
    switchToMonadTestnet,
  };
}
