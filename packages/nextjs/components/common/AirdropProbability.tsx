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
      {/* Main Container */}
      <div className="flex items-center gap-3 bg-gradient-to-r from-slate-900/90 to-slate-800/90 hover:from-slate-800/95 hover:to-slate-700/95 border border-slate-700/50 hover:border-slate-600/60 rounded-2xl px-4 py-3 transition-all duration-300 backdrop-blur-md shadow-xl hover:shadow-2xl">
        
        {/* Icon & Label Section */}
        <div className="flex items-center gap-2.5">
          {/* Status Indicator */}
          <div className="relative">
            <div className="w-2.5 h-2.5 bg-gradient-to-r from-purple-400 to-violet-500 rounded-full animate-pulse shadow-lg shadow-purple-500/30"></div>
            <div className="absolute inset-0 w-2.5 h-2.5 bg-gradient-to-r from-purple-400 to-violet-500 rounded-full animate-ping opacity-20"></div>
          </div>
          
          {/* Label */}
          <span className="text-slate-200 font-semibold text-sm tracking-wide">
            Reputation Score
          </span>
        </div>

        {/* Score Display */}
        <div className="relative">
          <div className="bg-gradient-to-r from-slate-800/80 to-slate-700/80 border border-slate-600/40 rounded-xl px-3.5 py-2 shadow-inner">
            {isLoading ? (
              <div className="flex items-center justify-center min-w-[60px]">
                <Spinner className="w-4 h-4 text-purple-400" />
              </div>
            ) : (
              <div className="flex items-center gap-1">
                <span className="text-white font-bold text-base tabular-nums tracking-tight">
                  {(data?.reputation ?? 0).toLocaleString()}
                </span>
                {/* Subtle trend indicator */}
                <div className="w-1 h-1 bg-green-400 rounded-full opacity-60 animate-pulse"></div>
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
