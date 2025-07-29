import { useMemo } from "react";
import { usePrivy, useWallets } from "@privy-io/react-auth";
import { Chain } from "viem";
import { monadTestnet } from "viem/chains";
import { useAuth } from "~~/components/AuthProvider";

/**
 * Privy-compatible replacement for wagmi's useAccount hook
 * Returns account information using Privy's authentication system
 */
export function usePrivyAccount() {
  const { ready, authenticated, user } = usePrivy();
  const { wallets } = useWallets();
  const { isValidChain } = useAuth();

  const account = useMemo(() => {
    if (!ready || !authenticated || !user?.wallet?.address) {
      return {
        address: undefined,
        isConnected: false,
        isConnecting: false,
        isDisconnected: true,
        chain: undefined,
        chainId: undefined,
      };
    }

    // Find the active wallet
    const activeWallet = wallets.find(
      (wallet) => wallet.address === user.wallet?.address
    );

    // Use the chain validation from AuthProvider for consistency
    const effectiveChain = isValidChain ? monadTestnet : undefined;
    const effectiveChainId = isValidChain ? monadTestnet.id : undefined;

    return {
      address: user.wallet.address as `0x${string}`,
      isConnected: true,
      isConnecting: false,
      isDisconnected: false,
      chain: effectiveChain as Chain,
      chainId: effectiveChainId,
      wallet: activeWallet,
      isValidChain,
    };
  }, [ready, authenticated, user, wallets, isValidChain]);

  return account;
}