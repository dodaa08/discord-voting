import React, { useMemo, useEffect, useState } from "react";
import { usePrivy, useWallets } from "@privy-io/react-auth";
import { createWalletClient, custom, WalletClient } from "viem";
import { monadTestnet } from "viem/chains";

/**
 * Privy-compatible replacement for wagmi's useWalletClient hook
 * Returns a wallet client using Privy's wallet system
 */
export function usePrivyWalletClient(): { data: WalletClient | undefined } {
  const { ready, authenticated, user } = usePrivy();
  const { wallets } = useWallets();

  const walletClient = useMemo(async () => {
    if (!ready || !authenticated || !user?.wallet?.address) {
      return undefined;
    }

    // Find the active wallet
    const activeWallet = wallets.find(
      (wallet) => wallet.address === user.wallet.address
    );

    if (!activeWallet) {
      return undefined;
    }

    try {
      // Get the Ethereum provider from the Privy wallet
      const provider = await activeWallet.getEthereumProvider();
      
      // Create a wallet client using the provider
      const client = createWalletClient({
        account: user.wallet.address as `0x${string}`,
        chain: monadTestnet,
        transport: custom(provider),
      });

      return client;
    } catch (error) {
      console.error("Error creating wallet client:", error);
      return undefined;
    }
  }, [ready, authenticated, user, wallets]);

  // Since we need to handle async, we'll use a different approach
  const [client, setClient] = useState<WalletClient | undefined>(undefined);

  useEffect(() => {
    const getClient = async () => {
      if (!ready || !authenticated || !user?.wallet?.address) {
        setClient(undefined);
        return;
      }

      const activeWallet = wallets.find(
        (wallet) => wallet.address === user.wallet.address
      );

      if (!activeWallet) {
        setClient(undefined);
        return;
      }

      try {
        const provider = await activeWallet.getEthereumProvider();
        
        const walletClient = createWalletClient({
          account: user.wallet.address as `0x${string}`,
          chain: monadTestnet,
          transport: custom(provider),
        });

        setClient(walletClient);
      } catch (error) {
        console.error("Error creating wallet client:", error);
        setClient(undefined);
      }
    };

    getClient();
  }, [ready, authenticated, user, wallets]);

  return { data: client };
}