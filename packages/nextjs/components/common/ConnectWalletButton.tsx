"use client";

import React from "react";
import HoverButton from "~~/components/common/HoverButton";
import { Spinner } from "~~/components/common/Spinner";
import { useAuthModal, useSignerStatus, useUser } from "@account-kit/react";
import { Plug } from "lucide-react";
import { cn } from "~~/lib/utils";

// Extend standard button props
export type ConnectWalletButtonProps =
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    loadingText?: string;
  };

const ConnectWalletButton: React.FC<ConnectWalletButtonProps> = ({
  className,
  children = "Connect Wallet",
  onClick,
  type = "button",
  loadingText = "Checking Connection",
  ...props
}) => {
  const { openAuthModal } = useAuthModal();
  const user = useUser();
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    openAuthModal();
    if (onClick) onClick(e);
  };

  return (
    <HoverButton
      type={type}
      {...props}
      disabled={user?.address ? true : false}
      className={cn(
        "bg-primary-400 hover:bg-primary-500 text-white font-medium py-[1.2rem] relative z-0 px-[1.6rem] rounded-full transition-colors overflow-hidden font-mono uppercase text-[1rem] scramble disabled:opacity-80 border border-white/10",
        className
      )}
      onClick={handleClick}
    >
      {!user?.address ? (
        <span className="flex items-center gap-[0.8rem]">
          {loadingText}
          <Spinner />
        </span>
      ) : (
        <span className="primary-span flex items-center gap-[0.8rem]">
          {children}
          <Plug />
        </span>
      )}
    </HoverButton>
  );
};

export default ConnectWalletButton;
