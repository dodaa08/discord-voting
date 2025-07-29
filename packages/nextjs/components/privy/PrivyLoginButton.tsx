"use client";

import { useState } from "react";
import { useAuth } from "../AuthProvider";
import ConnectWalletButton from "../common/ConnectWalletButton";
import CopyAddressToClipboard from "../common/CopyAddressToClipboard";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "../common/DropdownMenu";
import HoverButton from "../common/HoverButton";
import { usePrivy } from "@privy-io/react-auth";
import { ChevronDown, Unplug, UserRound, Loader2 } from "lucide-react";
import { monadTestnet } from "viem/chains";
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
            {/* Main Wallet Button */}
            <div className="flex items-center gap-1.5 sm:gap-3 bg-gradient-to-r from-slate-900/90 to-slate-800/90 hover:from-slate-800/95 hover:to-slate-700/95 border border-slate-700/50 hover:border-slate-600/60 rounded-lg sm:rounded-2xl px-2 sm:px-4 py-1.5 sm:py-3 transition-all duration-300 backdrop-blur-md shadow-xl hover:shadow-2xl max-w-fit">
              {/* Network Status Section - Simplified for mobile */}
              {!isMobile && (
                <div className="flex items-center gap-1.5 sm:gap-2.5">
                  {/* Network Status Indicator */}
                  <div className="relative flex-shrink-0">
                    {displayIsValidChain ? (
                      <>
                        <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 bg-gradient-to-r from-emerald-400 to-green-500 rounded-full shadow-lg shadow-green-500/30"></div>
                        <div className="absolute inset-0 w-2 h-2 sm:w-2.5 sm:h-2.5 bg-gradient-to-r from-emerald-400 to-green-500 rounded-full animate-ping opacity-20"></div>
                      </>
                    ) : (
                      <>
                        <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 bg-gradient-to-r from-red-400 to-red-500 rounded-full animate-pulse shadow-lg shadow-red-500/30"></div>
                        <div className="absolute inset-0 w-2 h-2 sm:w-2.5 sm:h-2.5 bg-gradient-to-r from-red-400 to-red-500 rounded-full animate-ping opacity-20"></div>
                      </>
                    )}
                  </div>

                  {/* Network Name - Hidden on very small screens */}
                  <span
                    className={`hidden xs:inline font-semibold text-xs sm:text-sm tracking-wide ${displayIsValidChain ? "text-emerald-300" : "text-red-300"
                      }`}
                  >
                    {displayNetworkName}
                  </span>

                  {/* Mobile Network Name - Shorter version */}
                  <span
                    className={`xs:hidden font-semibold text-xs ${displayIsValidChain ? "text-emerald-300" : "text-red-300"}`}
                  >
                    {displayIsValidChain ? "Monad" : "Invalid"}
                  </span>
                </div>
              )}

              {/* Mobile: Show wallet icon instead of network status */}
              {isMobile && (
                <div className="flex items-center gap-1">
                  <div className="w-1.5 h-1.5 bg-gradient-to-r from-blue-400 to-blue-500 rounded-full shadow-lg shadow-blue-500/30"></div>
                  <span className="font-semibold text-[10px] text-blue-300">Wallet</span>
                </div>
              )}

              {/* Separator - Only show if network section is visible */}
              {!isMobile && (
                <div className="w-px h-4 sm:h-6 bg-gradient-to-b from-transparent via-slate-600/50 to-transparent flex-shrink-0"></div>
              )}

              {/* Address Section */}
              <div className="flex items-center gap-1 sm:gap-2.5 min-w-0">
                {/* Address Display */}
                <div className="bg-gradient-to-r from-slate-800/80 to-slate-700/80 border border-slate-600/40 rounded-md sm:rounded-xl px-1.5 sm:px-3 py-0.5 sm:py-1.5 shadow-inner min-w-0">
                  <span className="text-slate-200 text-[10px] sm:text-sm font-mono tabular-nums tracking-tight block truncate">
                    <span className="hidden sm:inline">{truncated}</span>
                    <span className="sm:hidden">
                      {address ? `${address.slice(0, 4)}...${address.slice(-3)}` : "No wallet"}
                    </span>
                  </span>
                </div>

                {/* Dropdown Arrow */}
                <div className="flex items-center justify-center w-4 h-4 sm:w-6 sm:h-6 rounded-sm sm:rounded-lg bg-slate-800/60 border border-slate-600/30 flex-shrink-0">
                  <ChevronDown className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-slate-400 group-data-[state=open]:rotate-180 transition-transform duration-300" />
                </div>
              </div>
            </div>

            {/* Subtle glow effect on hover */}
            <div
              className={`absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10 blur-xl ${displayIsValidChain
                ? "bg-gradient-to-r from-emerald-500/10 to-green-500/10"
                : isMobile 
                  ? "bg-gradient-to-r from-blue-500/10 to-blue-500/10"
                  : "bg-gradient-to-r from-red-500/10 to-red-500/10"
                }`}
            ></div>
          </div>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          sideOffset={8}
          align="end"
          className="bg-gradient-to-b from-slate-900/95 to-slate-800/95 backdrop-blur-xl border border-slate-700/50 rounded-xl sm:rounded-2xl py-3 sm:py-4 px-3 sm:px-4 w-[260px] sm:w-[320px] shadow-2xl shadow-black/20 mr-2 sm:mr-0"
        >
          {/* Wallet Info Header */}
          {displayIsValidChain && (
            <div className="mb-3 sm:mb-4 p-3 sm:p-4 bg-gradient-to-r from-slate-800/60 to-slate-700/60 rounded-lg sm:rounded-xl border border-slate-600/30 shadow-inner">
              <div className="flex items-center gap-2.5 sm:gap-3 mb-2.5 sm:mb-3">
                <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-emerald-500 to-green-600 rounded-lg sm:rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20 flex-shrink-0">
                  <UserRound className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-semibold text-xs sm:text-sm mb-1">Connected Wallet</p>
                  <CopyAddressToClipboard
                    address={address}
                    className="text-xs text-slate-300 hover:text-emerald-300 transition-colors font-mono truncate block"
                  />
                </div>
              </div>

              {/* Balance Display */}
              <div className="flex justify-between items-center p-2 sm:p-2.5 bg-slate-800/40 rounded-md sm:rounded-lg border border-slate-600/20">
                <span className="text-slate-300 text-xs sm:text-sm font-medium">Balance:</span>
                <span className="text-white font-bold text-xs sm:text-sm tabular-nums">{monadBalance}</span>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-2.5 sm:space-y-3">
            {/* Switch Chain Button (if needed) - Hidden on mobile */}
            {!displayIsValidChain && !isMobile && (
              <div className="space-y-2">
                <button
                  onClick={handleNetworkSwitch}
                  disabled={isSwitching}
                  className="w-full py-2.5 sm:py-3 px-3 sm:px-4 bg-gradient-to-r from-amber-500/10 to-orange-500/10 hover:from-amber-500/20 hover:to-orange-500/20 border border-amber-500/30 hover:border-amber-400/50 text-amber-300 hover:text-amber-200 rounded-lg sm:rounded-xl transition-all duration-300 group shadow-lg hover:shadow-amber-500/10 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center justify-center gap-2 sm:gap-2.5 text-xs sm:text-sm font-semibold">
                    {isSwitching ? (
                      <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin flex-shrink-0" />
                    ) : (
                      <div className="w-3.5 h-3.5 sm:w-4 sm:h-4 bg-amber-400 rounded-full animate-pulse flex-shrink-0"></div>
                    )}
                    <span className="truncate">
                      {isSwitching ? "Switching..." : "Switch to Monad Testnet"}
                    </span>
                  </div>
                </button>
                
                {/* Mobile-specific help text */}
                {isMobile && (
                  <div className="text-xs text-slate-400 text-center px-2">
                    If you're already on Monad Testnet, try refreshing the page or switching networks manually in your wallet app.
                  </div>
                )}
                
                {switchError && (
                  <div className="text-xs text-red-400 text-center px-2 py-1 bg-red-500/10 border border-red-500/20 rounded-lg">
                    {switchError}
                  </div>
                )}
              </div>
            )}

            {/* Divider */}
            <div className="relative my-3 sm:my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-600/30"></div>
              </div>
            </div>

            {/* Disconnect Button */}
            <button
              onClick={handleDisconnect}
              className="w-full py-2.5 sm:py-3 px-3 sm:px-4 bg-gradient-to-r from-slate-800/60 to-slate-700/60 hover:from-red-500/10 hover:to-red-600/10 border border-slate-600/40 hover:border-red-500/40 text-slate-300 hover:text-red-300 rounded-lg sm:rounded-xl transition-all duration-300 group shadow-lg hover:shadow-red-500/10"
            >
              <div className="flex items-center justify-center gap-2 sm:gap-2.5 text-xs sm:text-sm font-semibold">
                <Unplug className="w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:text-red-400 transition-colors flex-shrink-0" />
                <span>Disconnect Wallet</span>
              </div>
            </button>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export default PrivyLoginButton;
