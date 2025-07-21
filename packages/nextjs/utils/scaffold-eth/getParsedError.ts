import { BaseError as BaseViemError, ContractFunctionRevertedError } from "viem";

/**
 * Parses an viem/wagmi error to get a displayable string
 * @param e - error object
 * @returns parsed error string
 */
export const getParsedError = (error: any): string => {
  // First check for the raw error message to catch all rejection cases
  const rawErrorMessage = error?.message || '';
  
  // Check for any form of user rejection in the raw error
  if (rawErrorMessage.includes("User rejected") || 
      rawErrorMessage.includes("user rejected") || 
      rawErrorMessage.includes("rejected by user") ||
      rawErrorMessage.includes("rejected the request") ||
      rawErrorMessage.includes("Request Arguments:") ||
      rawErrorMessage.includes("Contract Call:")) {
    return "Transaction cancelled";
  }
  
  const parsedError = error?.walk ? error.walk() : error;

  // Handle user rejection cases with friendly messages
  if (parsedError?.message?.includes("User rejected") || 
      parsedError?.message?.includes("user rejected") || 
      parsedError?.message?.includes("rejected by user") ||
      parsedError?.message?.includes("rejected the request")) {
    return "Transaction cancelled";
  }

  // Handle user denied transaction
  if (parsedError?.code === "ACTION_REJECTED" || 
      parsedError?.code === 4001 || 
      parsedError?.code === "REJECTED" ||
      parsedError?.code === -32603 ||
      parsedError?.code === -32000) {
    return "Transaction cancelled";
  }

  // Handle insufficient funds
  if (parsedError?.message?.includes("insufficient funds")) {
    return "Insufficient funds for this transaction";
  }

  // Handle gas estimation failures
  if (parsedError?.message?.includes("gas required exceeds allowance") || 
      parsedError?.message?.includes("insufficient gas")) {
    return "Transaction would fail - gas estimation error";
  }

  // Handle nonce errors
  if (parsedError?.message?.includes("nonce")) {
    return "Transaction nonce error - please try again";
  }

  if (parsedError instanceof BaseViemError) {
    if (parsedError.details) {
      // Check for rejection in details
      if (parsedError.details.includes("User rejected") || 
          parsedError.details.includes("user rejected") ||
          parsedError.details.includes("Request Arguments:")) {
        return "Transaction cancelled";
      }
      
      // Clean up common error details
      let details = parsedError.details;
      
      // Shorten long contract addresses and data
      details = details.replace(/0x[a-fA-F0-9]{30,}/g, (match: string) => {
        return match.slice(0, 6) + '...' + match.slice(-4);
      });
      
      // Remove excessive technical details
      if (details.length > 100) {
        const firstSentence = details.split('.')[0];
        if (firstSentence && firstSentence.length > 20) {
          return firstSentence;
        }
      }
      
      return details;
    }

    if (parsedError.shortMessage) {
      // Check for rejection in shortMessage
      if (parsedError.shortMessage.includes("User rejected") || 
          parsedError.shortMessage.includes("user rejected")) {
        return "Transaction cancelled";
      }
      
      // Handle contract revert errors more elegantly
      if (
        parsedError instanceof ContractFunctionRevertedError &&
        parsedError.data &&
        parsedError.data.errorName !== "Error"
      ) {
        // Format contract errors in a more user-friendly way
        const errorName = parsedError.data.errorName;
        
        // Map common error names to user-friendly messages
        const errorMappings: Record<string, string> = {
          "InsufficientBalance": "Insufficient balance for this transaction",
          "TransferFailed": "Token transfer failed",
          "Unauthorized": "Unauthorized action",
          "InvalidAmount": "Invalid amount specified",
          "AlreadyClaimed": "Already claimed",
          "InvalidMerkleProof": "Not eligible for this action",
          "MaxSupplyReached": "Maximum supply reached",
          "InvalidTokenId": "Invalid token ID",
          "SaleNotActive": "Sale is not active",
          "ExceedsMaxMint": "Exceeds maximum mint amount",
          "InvalidSignature": "Invalid signature",
          "Paused": "This action is currently paused",
        };
        
        if (errorMappings[errorName]) {
          return errorMappings[errorName];
        }
        
        // Format other contract errors more cleanly
        return `Contract error: ${errorName}`;
      }

      // Clean up the short message
      let shortMessage = parsedError.shortMessage;
      
      // Remove "execution reverted:" prefix
      shortMessage = shortMessage.replace("execution reverted:", "");
      
      // Remove technical details
      shortMessage = shortMessage.replace(/\(.*\)/, "");
      
      return shortMessage.trim();
    }

    return parsedError.message ?? parsedError.name ?? "An unknown error occurred";
  }

  return parsedError?.message ?? "An unknown error occurred";
};
