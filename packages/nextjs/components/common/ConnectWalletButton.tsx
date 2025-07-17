"use client";

import React from "react";
import { useAuthModal, useUser, useLogout } from "@account-kit/react";
import { Plug, LogOut } from "lucide-react";
import HoverButton from "~~/components/common/HoverButton";
import { Spinner } from "~~/components/common/Spinner";
import { cn } from "~~/lib/utils";

export type ConnectWalletButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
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
  const { logout, isLoggingOut } = useLogout();
  
  const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    if (onClick) onClick(e);
  
    if (!user?.address) {
      openAuthModal();
    } else {
      try {
        await logout();
      } catch (err) {
        console.error("Logout failed:", err);
      }
    }
  };
  

  return (
    <HoverButton
      type={type}
      {...props}
      className={cn(
        "bg-primary-400 hover:bg-primary-500 text-white font-medium py-[1.2rem] relative z-0 px-[1.6rem] rounded-full transition-colors overflow-hidden font-mono uppercase text-[1rem] scramble disabled:opacity-80 border border-white/10",
        className,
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
          <LogOut />
        </span>
      )}
    </HoverButton>
  );
};

export default ConnectWalletButton;
