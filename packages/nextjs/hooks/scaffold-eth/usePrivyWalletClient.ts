import { useEffect, useState } from "react";
import { usePrivy, useWallets } from "@privy-io/react-auth";
import { WalletClient, createWalletClient, custom } from "viem";
import { monadTestnet } from "viem/chains";

/**
 * Privy-compatible replacement for wagmi's useWalletClient hook
 * Returns a wallet client using Privy's wallet system
 * Fixed: Removed async useMemo anti-pattern for better mobile performance
 */
export function usePrivyWalletClient(): { data: WalletClient | undefined } {
  const { ready, authenticated, user } = usePrivy();
  const { wallets } = useWallets();
  const [client, setClient] = useState<WalletClient | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const getClient = async () => {
      // Reset client if not ready or not authenticated
      if (!ready || !authenticated || !user?.wallet?.address) {
        setClient(undefined);
        return;
      }

      // Prevent multiple simultaneous calls
      if (isLoading) {
        return;
      }

      setIsLoading(true);

      try {
        // Find the active wallet
        const activeWallet = wallets.find(wallet => wallet.address === user.wallet.address);

        if (!activeWallet) {
          setClient(undefined);
          return;
        }

        // Get the Ethereum provider from the Privy wallet
        const provider = await activeWallet.getEthereumProvider();

        // Create a wallet client using the provider
        const walletClient = createWalletClient({
          account: user.wallet.address as `0x${string}`,
          chain: monadTestnet,
          transport: custom(provider),
        });

        setClient(walletClient);
      } catch (error) {
        console.error("Error creating wallet client:", error);
        setClient(undefined);
      } finally {
        setIsLoading(false);
      }
    };

    getClient();
  }, [ready, authenticated, user?.wallet?.address, wallets, isLoading]);

  return { data: client };
}
