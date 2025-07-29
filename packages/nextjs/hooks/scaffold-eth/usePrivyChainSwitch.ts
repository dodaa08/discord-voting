import { useCallback } from "react";
import { usePrivy, useWallets } from "@privy-io/react-auth";
import { monadTestnet } from "viem/chains";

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
        // Use Privy's built-in chain switching
        await activeWallet.switchChain(chainId);
      } catch (error) {
        console.error("Error switching chain:", error);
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
