import { getPublicClient } from "@wagmi/core";
import { Hash, SendTransactionParameters, TransactionReceipt, WalletClient } from "viem";
import { Config, useWalletClient } from "wagmi";
import { SendTransactionMutate } from "wagmi/query";
import { wagmiConfig } from "~~/services/web3/wagmiConfig";
import { getBlockExplorerTxLink, getParsedError, notification } from "~~/utils/scaffold-eth";
import { TransactorFuncOptions } from "~~/utils/scaffold-eth/contract";

type TransactionFunc = (
  tx: (() => Promise<Hash>) | Parameters<SendTransactionMutate<Config, undefined>>[0],
  options?: TransactorFuncOptions,
) => Promise<Hash | undefined>;

/**
 * Custom notification content for TXs.
 */
const TxnNotification = ({ message, blockExplorerLink }: { message: string; blockExplorerLink?: string }) => {
  return (
    <div className={`flex flex-col ml-1 cursor-default`}>
      <p className="my-0">{message}</p>
      {blockExplorerLink && blockExplorerLink.length > 0 ? (
        <a href={blockExplorerLink} target="_blank" rel="noreferrer" className="block link text-md">
          check out transaction
        </a>
      ) : null}
    </div>
  );
};

/**
 * Runs Transaction passed in to returned function showing UI feedback.
 * @param _walletClient - Optional wallet client to use. If not provided, will use the one from useWalletClient.
 * @returns function that takes in transaction function as callback, shows UI feedback for transaction and returns a promise of the transaction hash
 */
export const useTransactor = (_walletClient?: WalletClient): TransactionFunc => {
  const { data: walletData } = useWalletClient();

  const walletClient = _walletClient ?? walletData;

  const result: TransactionFunc = async (tx, options) => {
    if (!walletClient) {
      notification.error("Wallet not connected");
      throw new Error("Wallet client is not available");
    }

    const publicClient = getPublicClient(wagmiConfig);
    let notificationId: string | null = null;
    let transactionHash: Hash | undefined = undefined;
    let transactionReceipt: TransactionReceipt | undefined;

    try {
      const network = await walletClient.getChainId();

      notificationId = notification.loading(<TxnNotification message="Awaiting user confirmation" />);

      transactionHash =
        typeof tx === "function"
          ? await tx()
          : await walletClient.sendTransaction(tx as SendTransactionParameters);

      notification.remove(notificationId);
      
      // Generate block explorer URL AFTER we have the transaction hash
      const blockExplorerTxURL = getBlockExplorerTxLink(network, transactionHash);

      notificationId = notification.loading(
        <TxnNotification message="Waiting for transaction to complete." blockExplorerLink={blockExplorerTxURL} />
      );

      transactionReceipt = await publicClient.waitForTransactionReceipt({
        hash: transactionHash,
        confirmations: options?.blockConfirmations ?? 1,
      });

      notification.remove(notificationId);

      if (transactionReceipt.status === "reverted") {
        throw new Error("Transaction reverted");
      }

      notification.success(
        <TxnNotification message="Transaction completed successfully!" blockExplorerLink={blockExplorerTxURL} />,
        { icon: "🎉" }
      );

      if (options?.onBlockConfirmation) {
        options.onBlockConfirmation(transactionReceipt);
      }

      return transactionHash;
    } catch (error: any) {
      if (notificationId) notification.remove(notificationId);

      const message = getParsedError(error);
      if (transactionReceipt?.status === "reverted") {
        const network = walletClient.chain?.id || await walletClient.getChainId();
        notification.error(
          <TxnNotification message={message} blockExplorerLink={getBlockExplorerTxLink(network, transactionHash!)} />
        );
        throw error;
      }

      notification.error(message);
      throw error;
    }
  };

  return result;
};

