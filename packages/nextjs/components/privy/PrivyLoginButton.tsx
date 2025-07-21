"use client";

import ConnectWalletButton from "../common/ConnectWalletButton";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "../common/DropdownMenu";
import HoverButton from "../common/HoverButton";
import { usePrivy } from "@privy-io/react-auth";
import { switchChain } from "@wagmi/core";
import { ChevronDown, Unplug, UserRound } from "lucide-react";
import { useBalance, useChainId } from "wagmi";
import { wagmiConfig } from "~~/services/web3/wagmiConfig";

export const PrivyLoginButton = () => {
  const { ready, authenticated, logout, user } = usePrivy();
  const chainId = useChainId();

  const address = user?.wallet?.address as `0x${string}`;
  const { data: balance } = useBalance({
    address,
  });

  const handleSwitchChain = async () => {
    await switchChain(wagmiConfig, { chainId: 10143 });
  };

  const truncated = address ? `${address.slice(0, 6)}...${address.slice(-4)}` : "No wallet connected";

  const monadBalance = balance ? `${parseFloat(balance.formatted).toFixed(2)} ${balance.symbol}` : "--";
  const networkName = chainId === 10143 ? "Monad Testnet" : "Invalid Network";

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
      <DropdownMenu>
        <DropdownMenuTrigger className="group">
          <div className="flex items-center gap-3 bg-primary-400 border border-white/10 rounded-full px-[1.6rem] py-[1.2rem] hover:bg-primary-500 transition-colors">
            {chainId == 10143 ? (
              <>
                <div className="text-left flex gap-2">
                  <span className="text-[1.3rem] text-blue-400">{networkName}</span>
                  <span className="text-white/80 font-semibold text-[1.3rem]">{monadBalance}</span>
                </div>
                <span className="text-white/80 text-[1.3rem] flex items-center gap-1">
                  {truncated}
                  <ChevronDown className="group-data-[state=open]:rotate-180 transition-transform duration-300 ease-[var(--ease-in-out-cubic)]" />
                </span>
              </>
            ) : (
              <>
                <span className="text-red-400 text-[1.4rem] flex items-center gap-1">Invalid Network</span>
              </>
            )}
          </div>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          sideOffset={6}
          align="end"
          className="bg-primary-500 rounded-sm py-[0.8rem] px-[0.8rem] w-[24rem] border border-white/10 space-y-[0.8rem]"
        >
          <HoverButton className="py-[1rem]" variant="secondary" size="sm" handleOnClick={handleDisconnect}>
            <div className="flex items-center gap-[0.8rem]">
              <span>Disconnect</span>
              <Unplug />
            </div>
          </HoverButton>

          {chainId !== 10143 ? (
            <HoverButton className="py-[1rem]" variant="secondary" size="sm" handleOnClick={handleSwitchChain}>
              <div className="flex items-center gap-[0.8rem]">
                <span>Switch to Monad</span>
              </div>
            </HoverButton>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export default PrivyLoginButton;
