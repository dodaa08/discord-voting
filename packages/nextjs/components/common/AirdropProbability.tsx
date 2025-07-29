"use client";

import { Spinner } from "./Spinner";
import { usePrivy } from "@privy-io/react-auth";
import { useGetAccount } from "~~/hooks/api-hooks";

const AirdropProbability = () => {
  const { user, authenticated, ready } = usePrivy();
  const accountAddress = user?.wallet?.address;
  const isConnected = authenticated && !!accountAddress;
  const { data, loading: isLoading } = useGetAccount(accountAddress || "");
  
  if (!isConnected || !ready || !authenticated) return null;
  
  return (
    <div className="group relative" data-tour="reputation-score">
      {/* Main Container - Mobile optimized with max width */}
      <div className="flex items-center gap-2 sm:gap-3 bg-gradient-to-r from-slate-900/90 to-slate-800/90 hover:from-slate-800/95 hover:to-slate-700/95 border border-slate-700/50 hover:border-slate-600/60 rounded-xl sm:rounded-2xl px-2.5 sm:px-4 py-2 sm:py-3 transition-all duration-300 backdrop-blur-md shadow-xl hover:shadow-2xl max-w-fit">
        
        {/* Icon & Label Section - Mobile optimized */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Status Indicator */}
          <div className="relative">
            <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 bg-gradient-to-r from-purple-400 to-violet-500 rounded-full animate-pulse shadow-lg shadow-purple-500/30"></div>
            <div className="absolute inset-0 w-2 h-2 sm:w-2.5 sm:h-2.5 bg-gradient-to-r from-purple-400 to-violet-500 rounded-full animate-ping opacity-20"></div>
          </div>
          
          {/* Label - Responsive text with mobile abbreviation */}
          <span className="text-slate-200 font-semibold text-xs sm:text-sm tracking-wide whitespace-nowrap">
            <span className="hidden xs:inline">Reputation Score</span>
            <span className="xs:hidden">Reputation</span>
          </span>
        </div>

        {/* Score Display - Mobile optimized for large numbers */}
        <div className="relative flex-shrink-0">
          <div className="bg-gradient-to-r from-slate-800/80 to-slate-700/80 border border-slate-600/40 rounded-lg sm:rounded-xl px-2 sm:px-3.5 py-1.5 sm:py-2 shadow-inner min-w-[60px] sm:min-w-[70px]">
            {isLoading ? (
              <div className="flex items-center justify-center">
                <Spinner className="w-3 h-3 sm:w-4 sm:h-4 text-purple-400" />
              </div>
            ) : (
              <div className="flex items-center justify-center gap-1">
                <span className="text-white font-bold text-xs sm:text-base tabular-nums tracking-tight whitespace-nowrap">
                  {(() => {
                    const score = data?.reputation ?? 0;
                    // For mobile, format large numbers more compactly
                    if (typeof window !== 'undefined' && window.innerWidth < 640) {
                      if (score >= 100000) {
                        return `${Math.floor(score / 1000)}k`;
                      } else if (score >= 10000) {
                        return `${(score / 1000).toFixed(1)}k`;
                      }
                    }
                    return score.toLocaleString();
                  })()}
                </span>
                {/* Subtle trend indicator */}
                <div className="w-0.5 h-0.5 sm:w-1 sm:h-1 bg-green-400 rounded-full opacity-60 animate-pulse flex-shrink-0"></div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Subtle glow effect on hover */}
      <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-violet-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10 blur-xl"></div>
    </div>
  );
};

export default AirdropProbability;
