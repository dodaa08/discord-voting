"use client";

import { useAuthModal, useLogout, useUser } from "@account-kit/react";
import { ChevronDown, Unplug } from "lucide-react";
import ConnectWalletButton from "~~/components/common/ConnectWalletButton";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "~~/components/common/DropdownMenu";
import HoverButton from "~~/components/common/HoverButton";

export const LoginButton = () => {
  const user = useUser();
  const { openAuthModal } = useAuthModal();
  const { logout, isLoggingOut, error } = useLogout({
    // these are optional
    onSuccess: () => {
      
    },
    onError: (error) => console.error(error),
  });

  if (!user?.address) {
    return <ConnectWalletButton />;
  }


  const handleClick = async () => {
    if (!user?.address) {
      openAuthModal();
    } else {
      try {
        await logout(); 
        console.log("Logged out successfully");
      } catch (error) {
        console.error("Logout failed:", error);
      }
    }
  };

  return (
    <div className="leading-none">
      {/* Connection status and address */}
      <DropdownMenu className="flex flex-col">
        <DropdownMenuTrigger className="h-full group">
          <div className="flex items-center gap-4 bg-primary-400 border border-white/10 rounded-full py-[1.2rem] px-[1.2rem] group hover:bg-primary-500 transition-colors h-full">
            <span className="text-white/80 underline text-[1.4rem] group-hover:text-white transition-colors flex items-center gap-[4px]">
              {user?.address
                ? `${user?.address.slice(0, 8)}...${user.address.slice(-8)}`
                : "No wallet connected"}
              <ChevronDown className="group-data-[state=open]:rotate-180 transition-transform duration-300 ease-[var(--ease-in-out-cubic)]" />
            </span>
          </div>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          sideOffset={6}
          align="end"
          className="bg-primary-500 rounded-sm py-[0.8rem] px-[0.8rem] w-[24rem] border border-white/10 space-y-[0.8rem]"
        >
          {/* Disconnet Button */}
          {/* <HoverButton
            className="bg-primary-800 hover:bg-primary-800/60 py-[0.8rem] text-white rounded-full transition-colors w-full"
            isLink
            size="sm"
            href="/profile"
          >
            <div className="flex items-center gap-[0.8rem] text-md">
              <span>Profile</span>
              <UserRound className="h-[1.8rem]" />
            </div>
          </HoverButton> */}
          <HoverButton variant="secondary" size="sm" onClick={handleClick}>
            <div className="flex items-center gap-[0.8rem] text-md">
              <span>Disconnect</span>
              <Unplug />
            </div>
          </HoverButton>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export default LoginButton;