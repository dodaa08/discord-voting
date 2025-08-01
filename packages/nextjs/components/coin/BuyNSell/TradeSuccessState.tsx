"use client";

import React from "react";
import { ExternalLink } from "lucide-react";
import HoverButton from "~~/components/common/HoverButton";

interface TradeSuccessStateProps {
  tradeType: "buy" | "sell";
  tokenName: string;
  tokenSymbol: string;
  amount: string;
  tokensReceived?: string;
  transactionHash?: string;
  onClose: () => void;
}

const TradeSuccessState: React.FC<TradeSuccessStateProps> = ({
  tradeType,
  tokenName,
  tokenSymbol,
  amount,
  tokensReceived,
  transactionHash,
  onClose
}) => {
  const getExplorerUrl = (hash: string) => {
    return `https://testnet.monadexplorer.com/tx/${hash}`;
  };

  return (
    <div className="space-y-[2rem]">
      {/* Success Header */}
      <div className="text-center space-y-[1rem]">
        <div className="w-16 h-16 mx-auto bg-success-500 rounded-full flex items-center justify-center">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <div>
          <h3 className="text-[1.8rem] font-bold text-foreground mb-[0.4rem]">Transaction Successful</h3>
          <p className="text-[1.2rem] text-foreground/60">
            Successfully {tradeType === "buy"
              ? `bought ${tokensReceived || "tokens"} ${tokenSymbol} with ${amount} MON`
              : `sold ${amount} ${tokenSymbol}`}
          </p>
        </div>
      </div>

      {/* Transaction Details */}
      <div className="space-y-[1.2rem]">
        <div className="border border-white/10 bg-white/5 rounded-md p-[1.6rem] space-y-[1.2rem]">
          <div className="flex justify-between items-center">
            <span className="text-[1.2rem] text-foreground/60">Transaction Type</span>
            <span className="text-[1.2rem] font-medium text-foreground capitalize">{tradeType}</span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-[1.2rem] text-foreground/60">Amount</span>
            <span className="text-[1.2rem] font-medium text-foreground">
              {amount} {tradeType === "buy" ? "MON" : tokenSymbol}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-[1.2rem] text-foreground/60">Status</span>
            <div className="flex items-center gap-[0.4rem]">
              <div className="w-2 h-2 bg-success-500 rounded-full"></div>
              <span className="text-[1.2rem] font-medium text-success-500">Confirmed</span>
            </div>
          </div>
        </div>

        {/* Explorer Link */}
        {transactionHash && (
          <div className="text-center">
            <a
              href={getExplorerUrl(transactionHash)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-[0.4rem] text-[1.2rem] text-accent-500 hover:text-accent-600 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              View on Block Explorer
            </a>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-[1.2rem] justify-center">
        <HoverButton
          onClick={onClose}
          className="bg-accent-500 hover:bg-accent-600 text-black font-bold px-[2rem] py-[1rem]"
        >
          Continue Trading
        </HoverButton>
      </div>
    </div>
  );
};

export default TradeSuccessState;