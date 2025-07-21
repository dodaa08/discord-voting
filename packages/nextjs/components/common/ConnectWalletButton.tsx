"use client";

import React from "react";
import HoverButton from "./HoverButton";
import { Spinner } from "./Spinner";
import { usePrivy } from "@privy-io/react-auth";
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
    login();
    if (onClick) onClick(e);
  };

  return (
    <HoverButton
      type={type}
      {...props}
      disabled={disabled}
      className={cn(
        "bg-primary-400 hover:bg-primary-500 text-white font-medium sm:py-[1.2rem] relative z-0 sm:px-[1.6rem] rounded-full transition-colors overflow-hidden font-mono uppercase text-sm sm:text-[1.4rem] scramble disabled:opacity-80 border border-white/10",
        className,
      )}
      handleOnClick={handleClick}
    >
      {disabled ? (
        <span className="flex items-center gap-[0.8rem]">
          {loadingText}
          <Spinner />
        </span>
      ) : (
        <span className="primary-span flex items-center gap-[0.4rem] sm:gap-[0.8rem]">
          {children}
          <Plug className="w-[1.4rem] sm:w-[2rem]" />
        </span>
      )}
    </HoverButton>
  );
};

export default ConnectWalletButton;
