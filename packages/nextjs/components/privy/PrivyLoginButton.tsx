"use client";

import ConnectWalletButton from "../common/ConnectWalletButton";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "../common/DropdownMenu";
import HoverButton from "../common/HoverButton";
import CopyAddressToClipboard from "../common/CopyAddressToClipboard";
import { usePrivy } from "@privy-io/react-auth";
import { ChevronDown, Unplug, UserRound } from "lucide-react";
import { monadTestnet } from "viem/chains";
import { useBalance, useSwitchChain } from "wagmi";
import { wagmiConfig } from "~~/services/web3/wagmiConfig";
import { useAuth } from "../AuthProvider";

export const PrivyLoginButton = () => {
  const { ready, authenticated, logout, user } = usePrivy();
  const { isValidChain } = useAuth();
  const address = user?.wallet?.address as `0x${string}`;
  const { data: balance } = useBalance({
    address,
  });

  const { switchChain } = useSwitchChain({ config: wagmiConfig });


  const truncated = address ? `${address.slice(0, 6)}...${address.slice(-4)}` : "No wallet connected";

  const monadBalance = balance ? `${parseFloat(balance.formatted).toFixed(2)} ${balance.symbol}` : "--";
  const networkName = isValidChain ? "Monad Testnet" : "Invalid Network";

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
          <div className="flex items-center gap-2 sm:gap-3 bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.08] hover:border-white/[0.12] rounded-xl px-[1rem] sm:px-[1.4rem] py-[0.7rem] sm:py-[0.9rem] transition-all duration-200 backdrop-blur-sm shadow-lg">


            {/* Network and Balance Section */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-0 sm:gap-3">
              {isValidChain ? <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-[0.9rem] sm:text-[1rem] text-blue-400 font-medium">{networkName}</span>
              </div> : <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse"></div>
                <span className="text-[0.9rem] sm:text-[1rem] text-red-400 font-medium">{networkName}</span>
              </div>}

            </div>

            {/* Address Section */}
            <div className="flex items-center gap-2 pl-2 sm:pl-3 border-l border-white/10">
              <div className="bg-white/[0.05] rounded-lg px-2 py-1">
                <span className="text-white/90 text-[0.8rem] sm:text-[0.9rem] font-mono">
                  <span className="hidden sm:inline">{truncated}</span>
                  <span className="sm:hidden">
                    {address ? `${truncated}` : "No wallet"}
                  </span>
                </span>
              </div>
              <ChevronDown className="w-4 h-4 text-white/60 group-data-[state=open]:rotate-180 transition-transform duration-200" />
            </div>
          </div>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          sideOffset={8}
          align="end"
          className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.08] rounded-xl py-[1rem] px-[1rem] w-[22rem] sm:w-[26rem] shadow-2xl"
        >
          {/* Wallet Info Header */}
          {isValidChain && <div className="mb-4 p-3 bg-white/[0.03] rounded-lg border border-white/[0.05]">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 bg-gradient-to-br from-accent-500 to-accent-600 rounded-full flex items-center justify-center">
                <UserRound className="w-4 h-4 text-black" />
              </div>
              <div>
                <p className="text-white font-medium text-sm">Connected Wallet</p>
                {/* <p className="text-white/60 text-xs font-mono">{truncated}</p> */}
                <CopyAddressToClipboard address={address} className="text-xs text-white/60 transition-colors" />
              </div>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-white/70">Balance:</span>
              <span className="text-white font-semibold">{monadBalance}</span>
            </div>
          </div>}

          {/* Action Buttons */}
          <div className="space-y-3">
            {/* {!isValidChain && (
              <HoverButton
                className="w-full py-[0.9rem] bg-accent-500/10 hover:bg-accent-500/20 border border-accent-500/30 text-accent-400 hover:text-accent-300 rounded-lg font-medium"
                variant="outline"
                size="sm"
                handleOnClick={() => switchChain({ chainId: monadTestnet.id })}
              >
                <div className="flex items-center justify-center gap-[0.8rem]">
                  <span>Switch to Monad Testnet</span>
                </div>
              </HoverButton>
            )} */}

            {/* Divider */}
            <div className="border-t border-white/[0.05] my-3"></div>

            {/* Disconnect Button - More subtle design */}
            <button
              onClick={handleDisconnect}
              className="w-full py-[0.7rem] px-[1rem] bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.06] hover:border-red-500/30 text-white/70 hover:text-red-400 rounded-lg transition-all duration-200 group"
            >
              <div className="flex items-center justify-center gap-[0.6rem] text-sm">
                <Unplug className="w-3.5 h-3.5 group-hover:text-red-400 transition-colors" />
                <span className="font-medium">Disconnect</span>
              </div>
            </button>

            {!isValidChain && (<button
              onClick={() => switchChain({ chainId: monadTestnet.id })}
              className="w-full py-[0.7rem] px-[1rem] bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.06] hover:border-red-500/30 text-white/70 hover:text-red-400 rounded-lg transition-all duration-200 group"
            >
              <div className="flex items-center justify-center gap-[0.6rem] text-sm">
                <Unplug className="w-3.5 h-3.5 group-hover:text-red-400 transition-colors" />
                <span className="font-medium text-red-400">Switch Chain</span>
              </div>
            </button>)}
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export default PrivyLoginButton;
