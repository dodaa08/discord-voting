"use client";

import React from "react";
import HoverButton from "./HoverButton";
import { Spinner } from "./Spinner";
import { usePrivy } from "@privy-io/react-auth";
import { track } from "@vercel/analytics";
import { Plug } from "lucide-react";
import { cn } from "~~/lib/utils";

// Extend standard button props
export type ConnectWalletButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  loadingText?: string;
  isLoading?: boolean;
};

const ConnectWalletButton: React.FC<ConnectWalletButtonProps> = ({
  className,
  children = "Connect Wallet",
  onClick,
  type = "button",
  loadingText = "Checking Connection",
  isLoading = false,
  ...props
}) => {
  const { login, ready } = usePrivy();

  const disabled = !ready || isLoading;

  // Combine Privy login with any user-provided onClick handler
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    // Track wallet connection attempt
    track('wallet_connection_attempted', {
      context: 'trade_dialog',
      button_text: children?.toString() || 'Connect Wallet'
    });
    
    login();
    if (onClick) onClick(e);
  };

  return (
    <button
      type={type}
      {...props}
      disabled={disabled}
      onClick={handleClick}
      className={cn(
        "flex items-center gap-[0.6rem] sm:gap-[0.8rem] rounded-xl px-[1rem] sm:px-[1.4rem] py-[0.6rem] sm:py-[0.8rem] font-medium text-[0.8rem] sm:text-[1rem] transition-all duration-200 backdrop-blur-sm shadow-lg disabled:opacity-70 disabled:cursor-not-allowed",
        "bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.08] hover:border-white/[0.12] text-white hover:text-white/90",
        "dark:bg-white/[0.02] dark:hover:bg-white/[0.04] dark:border-white/[0.08] dark:hover:border-white/[0.12] dark:text-white dark:hover:text-white/90",
        className,
      )}
    >
      {disabled ? (
        <>
          <span>{loadingText}</span>
          <Spinner className="w-[1.2rem] h-[1.2rem] sm:w-[1.4rem] sm:h-[1.4rem]" />
        </>
      ) : (
        <>
          <span>{children}</span>
          <Plug className="w-[1.2rem] h-[1.2rem] sm:w-[1.4rem] sm:h-[1.4rem]" />
        </>
      )}
    </button>
  );
};

export default ConnectWalletButton;
