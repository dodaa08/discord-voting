import { useEffect, useState } from "react";
import { usePrivy, useWallets } from "@privy-io/react-auth";
import { formatEther } from "viem";
import { monadTestnet } from "viem/chains";

interface BalanceData {
  value: bigint;
  decimals: number;
  formatted: string;
  symbol: string;
}

/**
 * Privy-compatible hook to get wallet balance
 * @param address - The wallet address to get balance for
 */
export function usePrivyBalance(address?: `0x${string}`) {
  const { ready, authenticated } = usePrivy();
  const { wallets } = useWallets();
  const [balance, setBalance] = useState<BalanceData | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!ready || !authenticated || !address) {
      setBalance(undefined);
      return;
    }

    const fetchBalance = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // Find the wallet that matches the address
        const wallet = wallets.find(w => w.address === address);
        if (!wallet) {
          throw new Error("Wallet not found");
        }

        // Get the Ethereum provider
        const provider = await wallet.getEthereumProvider();
        
        // Get balance using the provider
        const balanceHex = await provider.request({
          method: "eth_getBalance",
          params: [address, "latest"],
        });

        const balanceValue = BigInt(balanceHex);
        const formattedBalance = formatEther(balanceValue);

        setBalance({
          value: balanceValue,
          decimals: 18,
          formatted: formattedBalance,
          symbol: monadTestnet.nativeCurrency.symbol,
        });
      } catch (err) {
        console.error("Error fetching balance:", err);
        setError(err instanceof Error ? err : new Error("Unknown error"));
        setBalance(undefined);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBalance();

    // Set up polling for balance updates
    const interval = setInterval(fetchBalance, 10000); // Poll every 10 seconds

    return () => clearInterval(interval);
  }, [ready, authenticated, address, wallets]);

  return {
    data: balance,
    isLoading,
    error,
  };
}