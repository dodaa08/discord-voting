"use client";

import ConnectWalletButton from "../common/ConnectWalletButton";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "../common/DropdownMenu";
import HoverButton from "../common/HoverButton";
import { usePrivy } from "@privy-io/react-auth";
import { ChevronDown, Unplug, UserRound } from "lucide-react";

export const PrivyLoginButton = () => {
  const { ready, authenticated, logout, user } = usePrivy();

  if (!ready || !authenticated) {
    return <ConnectWalletButton />;
  }

  const handleDisconnect = function () {
    console.log("------------------------");
    console.log(ready);
    logout();
    console.log(ready);
    console.log("------------------------");
  };

  return (
    <div className="leading-none">
      {/* Connection status and address */}
      <DropdownMenu className="flex flex-col">
        <DropdownMenuTrigger className="h-full group">
          <div className="flex items-center gap-4 bg-primary-400 border border-white/10 rounded-full py-[1.2rem] px-[1.6rem] group hover:bg-primary-500 transition-colors h-full">
            <span className="text-white/80 underline text-[1.2rem] group-hover:text-white transition-colors flex items-center gap-[4px]">
              {user?.wallet?.address
                ? `${user?.wallet?.address.slice(0, 8)}...${user?.wallet?.address.slice(-8)}`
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
          {/* <HoverButton className="py-[1rem]" variant="secondary" isLink size="sm" href="/profile">
            <div className="flex items-center gap-[0.8rem]">
              <span>Profile</span>
              <UserRound className="h-[1.8rem]" />
            </div>
          </HoverButton> */}
          <HoverButton className="py-[1rem]" variant="secondary" size="sm" handleOnClick={handleDisconnect}>
            <div className="flex items-center gap-[0.8rem]">
              <span>Disconnect</span>
              <Unplug />
            </div>
          </HoverButton>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export default PrivyLoginButton;
