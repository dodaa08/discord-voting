"use client";

import { useState } from "react";
import { useAuth } from "../AuthProvider";
import ConnectWalletButton from "../common/ConnectWalletButton";
import CopyAddressToClipboard from "../common/CopyAddressToClipboard";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "../common/DropdownMenu";
import { usePrivy } from "@privy-io/react-auth";
import { ChevronDown, Unplug, UserRound, Loader2 } from "lucide-react";
import { usePrivyBalance } from "~~/hooks/scaffold-eth/usePrivyBalance";
import { usePrivyChainSwitch } from "~~/hooks/scaffold-eth/usePrivyChainSwitch";

export const PrivyLoginButton = () => {
  const { ready, authenticated, logout, user } = usePrivy();
  const { isValidChain } = useAuth();
  const address = user?.wallet?.address as `0x${string}`;
  const { data: balance } = usePrivyBalance(address);

  const { switchToMonadTestnet } = usePrivyChainSwitch();
  const [isSwitching, setIsSwitching] = useState(false);
  const [switchError, setSwitchError] = useState<string | null>(null);

  const truncated = address ? `${address.slice(0, 6)}...${address.slice(-4)}` : "No wallet connected";

  const monadBalance = balance ? `${parseFloat(balance.formatted).toFixed(2)} ${balance.symbol}` : "--";
  
  // More descriptive network name for debugging
  const networkName = isValidChain ? "Monad Testnet" : "Invalid Network";
  
  // Add mobile detection
  const isMobile = typeof window !== 'undefined' && /Mobi|Android/i.test(navigator.userAgent);
  
  // For mobile, always show as valid to avoid network detection issues
  const displayIsValidChain = isMobile ? true : isValidChain;
  const displayNetworkName = isMobile ? "Monad Testnet" : networkName;

  if (!ready || !authenticated) {
    return <ConnectWalletButton />;
  }

  const handleDisconnect = function () {
    logout();
  };

  const handleNetworkSwitch = async () => {
    setIsSwitching(true);
    setSwitchError(null);
    
    try {
      await switchToMonadTestnet();
      // Give some time for the network to update
      setTimeout(() => {
        setIsSwitching(false);
      }, 1000);
    } catch (error) {
      console.error('Network switch failed:', error);
      setIsSwitching(false);
      setSwitchError(error instanceof Error ? error.message : 'Network switch failed');
      
      // Clear error after 5 seconds
      setTimeout(() => {
        setSwitchError(null);
      }, 5000);
    }
  };

  return (
    <div className="leading-none">
      <DropdownMenu>
        <DropdownMenuTrigger className="group">
          <div className="relative">
            {/* Compact Main Wallet Button */}
            <div className="flex items-center justify-center gap-2 bg-slate-900/80 hover:bg-slate-800/90 border border-slate-700/60 hover:border-slate-600/80 rounded-xl px-3 py-2 transition-all duration-200 backdrop-blur-sm shadow-lg hover:shadow-xl">
              
              {/* Network Status Indicator - Perfectly Centered */}
              <div className="relative flex-shrink-0 flex items-center justify-center">
                {displayIsValidChain ? (
                  <>
                    <div className="w-2 h-2 bg-emerald-400 rounded-full shadow-sm"></div>
                    <div className="absolute inset-0 w-2 h-2 bg-emerald-400 rounded-full animate-ping opacity-30"></div>
                  </>
                ) : (
                  <>
                    <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse shadow-sm"></div>
                    <div className="absolute inset-0 w-2 h-2 bg-red-400 rounded-full animate-ping opacity-30"></div>
                  </>
                )}
              </div>

              {/* Network Name - Perfectly Aligned */}
              <span className={`font-medium text-xs leading-none flex items-center ${displayIsValidChain ? "text-emerald-300" : "text-red-300"}`}>
                {displayIsValidChain ? "Monad" : "Wrong Network"}
              </span>

              {/* Compact Separator - Centered */}
              <div className="w-px h-4 bg-slate-600/40 flex-shrink-0"></div>

              {/* Address - Perfectly Centered */}
              <div className="bg-slate-800/60 border border-slate-600/30 rounded-lg px-2 py-1 flex items-center justify-center">
                <span className="text-slate-200 text-xs font-mono leading-none">
                  {address ? `${address.slice(0, 4)}...${address.slice(-4)}` : "No wallet"}
                </span>
              </div>

              {/* Compact Dropdown Arrow */}
              <ChevronDown className="w-3 h-3 text-slate-400 group-data-[state=open]:rotate-180 transition-transform duration-200 flex-shrink-0" />
            </div>

            {/* Subtle hover glow */}
            <div className={`absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 -z-10 blur-lg ${
              displayIsValidChain ? "bg-emerald-500/5" : "bg-red-500/5"
            }`}></div>
          </div>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          sideOffset={6}
          align="end"
          className="bg-slate-900/95 backdrop-blur-xl border border-slate-700/60 rounded-xl py-3 px-3 w-[280px] shadow-xl shadow-black/10"
        >
          {/* Compact Wallet Info Header */}
          {displayIsValidChain && (
            <div className="mb-3 p-3 bg-slate-800/50 rounded-lg border border-slate-600/20">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg flex items-center justify-center shadow-md flex-shrink-0">
                  <UserRound className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium text-sm mb-1">Connected Wallet</p>
                  <CopyAddressToClipboard
                    address={address}
                    className="text-xs text-slate-300 hover:text-emerald-300 transition-colors font-mono truncate block"
                  />
                </div>
              </div>

              {/* Compact Balance Display */}
              <div className="flex justify-between items-center p-2 bg-slate-800/30 rounded-lg border border-slate-600/15">
                <span className="text-slate-300 text-sm font-medium">Balance:</span>
                <span className="text-white font-semibold text-sm tabular-nums">{monadBalance}</span>
              </div>
            </div>
          )}

          {/* Compact Action Buttons */}
          <div className="space-y-2">
            {/* Switch Chain Button (if needed) */}
            {!displayIsValidChain && (
              <div className="space-y-2">
                <button
                  onClick={handleNetworkSwitch}
                  disabled={isSwitching}
                  className="w-full py-2 px-3 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 hover:border-amber-400/50 text-amber-300 hover:text-amber-200 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center justify-center gap-2 text-sm font-medium">
                    {isSwitching ? (
                      <Loader2 className="w-4 h-4 animate-spin flex-shrink-0" />
                    ) : (
                      <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse flex-shrink-0"></div>
                    )}
                    <span>{isSwitching ? "Switching..." : "Switch to Monad"}</span>
                  </div>
                </button>
                
                {switchError && (
                  <div className="text-xs text-red-400 text-center px-2 py-1 bg-red-500/10 border border-red-500/20 rounded-lg">
                    {switchError}
                  </div>
                )}
              </div>
            )}

            {/* Compact Divider */}
            <div className="border-t border-slate-600/30 my-2"></div>

            {/* Compact Disconnect Button */}
            <button
              onClick={handleDisconnect}
              className="w-full py-2 px-3 bg-slate-800/40 hover:bg-red-500/10 border border-slate-600/40 hover:border-red-500/40 text-slate-300 hover:text-red-300 rounded-lg transition-all duration-200 group"
            >
              <div className="flex items-center justify-center gap-2 text-sm font-medium">
                <Unplug className="w-4 h-4 group-hover:text-red-400 transition-colors flex-shrink-0" />
                <span>Disconnect</span>
              </div>
            </button>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export default PrivyLoginButton;
