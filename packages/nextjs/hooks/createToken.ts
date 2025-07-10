import { useState } from "react";
import { usePrivy } from "@privy-io/react-auth";
import { decodeEventLog } from "viem";
import { usePublicClient } from "wagmi";
import { useWriteContract } from "wagmi";
import { CultFactoryABI, CultFactoryAddress } from "~~/constants/abis";
import { useTransactor } from "~~/hooks/scaffold-eth";
import { SocialLink } from "~~/types/types";
import { uploadMetadata, uploadToIPFS } from "~~/utils/externalAPIs/ipfs";

interface TokenCreationData {
  name: string;
  symbol: string;
  description: string;
  socials: SocialLink;
  tokenLogo: File | null;
  airdrop: string[];
  airdropPercentage: number;
  initialBuyAmount?: string | number;
}

interface UseTokenCreationProps {
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

export const useTokenCreation = ({ onSuccess, onError }: UseTokenCreationProps = {}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const { user } = usePrivy();
  const { writeContractAsync } = useWriteContract();
  const writeTx = useTransactor();
  const publicClient = usePublicClient();

  if (!publicClient) {
    throw new Error("Public client not initialized");
  }

  const writeCreateAsyncWithParams = async (args: [string, string, string, string, string[], number]) => {
    try {
      const txHash = await writeTx(() =>
        writeContractAsync({
          address: CultFactoryAddress,
          abi: CultFactoryABI,
          functionName: "deploy",
          args: args,
        }),
      );
      return txHash;
    } catch (e: any) {
      throw new Error(e.message || "Transaction failed");
    }
  };

  const createToken = async (formData: TokenCreationData) => {
    if (isLoading) return;
    setIsLoading(true);
    setError(null);

    try {
      if (!user?.wallet?.address) {
        throw new Error("Wallet not connected");
      }

      if (!formData.tokenLogo) {
        throw new Error("Token logo is required");
      }

      const imageUrl = await uploadToIPFS(formData.tokenLogo);
      if (!imageUrl) {
        throw new Error("Failed to upload image to IPFS");
      }

      const metadataUri = await uploadMetadata(
        imageUrl,
        formData.name,
        formData.symbol,
        formData.description,
        formData.socials,
      );

      if (!metadataUri) {
        throw new Error("Failed to upload metadata to IPFS");
      }

      const airdropMerkleRoot: string[] = formData.airdrop.map(root => (root.startsWith("0x") ? root : `0x${root}`));
      const airdropPercentage = formData.airdropPercentage * 10000;
      const args: [string, string, string, string, string[], number] = [
        user.wallet.address,
        metadataUri,
        formData.name,
        formData.symbol,
        airdropMerkleRoot,
        airdropPercentage,
      ];

      const tx = await writeCreateAsyncWithParams(args);

      if (!tx) {
        throw new Error("TX Is Undefined");
      }
      const receipt = await publicClient.waitForTransactionReceipt({ hash: tx });

      if (process.env.NODE_ENV !== "production") {
        console.log("Transaction Receipt:", receipt);
        console.log("Event Logs:", receipt.logs);
      }

      const event = receipt.logs.find(log => log.address.toLowerCase() === CultFactoryAddress.toLowerCase());

      if (!event) throw new Error("CultTokenCreated event not found in logs");

      const decoded = decodeEventLog({
        abi: CultFactoryABI,
        eventName: "CultTokenCreated",
        data: event.data,
        topics: event.topics,
      });

      const deployedTokenAddress = decoded?.args?.tokenAddress;

      if (process.env.NODE_ENV !== "production") {
        console.log("Deployed Token Address:", deployedTokenAddress);
      }

      onSuccess?.();
      return {
        metadataUri,
        deployedTokenAddress,
      };
    } catch (err) {
      const error = err instanceof Error ? err : new Error("Failed to create token");
      setError(error);
      onError?.(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    createToken,
    isLoading,
    error,
  };
};
