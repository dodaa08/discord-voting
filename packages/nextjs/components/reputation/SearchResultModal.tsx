"use client";

import React from "react";
import { X } from "lucide-react";
import { shortenAddress } from "~~/utils/addressShort";
import CopyAddressToClipboard from "../common/CopyAddressToClipboard";

interface SearchResultModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: {
    address: string;
    rank: number;
    score: string;
    isOutsideTop100?: boolean;
  } | null;
  notFound?: boolean;
  searchTerm?: string;
}

const SearchResultModal: React.FC<SearchResultModalProps> = ({
  isOpen,
  onClose,
  result,
  notFound = false,
  searchTerm = "",
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gradient-to-br from-slate-900/95 to-slate-800/95 border border-slate-700/50 rounded-2xl max-w-md w-full mx-4 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-700/50">
          <h3 className="text-xl font-bold text-white">
            {notFound ? "Address Not Found" : "Search Result"}
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors p-1 hover:bg-slate-700/50 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {notFound ? (
            <div className="text-center">
              <p className="text-slate-300 mb-2">
                The address <span className="font-mono text-white">{shortenAddress(searchTerm)}</span> was not found in the reputation system.
              </p>
              <p className="text-slate-400 text-sm">
                This user may not have traded any tokens on CULT yet.
              </p>
            </div>
          ) : result ? (
            <div className="space-y-4">
              {/* User Details */}
              <div className="bg-slate-800/50 rounded-xl p-4 space-y-4">
                {/* Address */}
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 text-sm font-medium">Address</span>
                  <div className="flex items-center gap-2">
                    <CopyAddressToClipboard address={result.address} />
                  </div>
                </div>

                {/* Rank */}
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 text-sm font-medium">Rank</span>
                  <div className="flex items-center gap-2">
                    <span className="text-white font-bold text-lg">#{result.rank.toLocaleString()}</span>
                    {result.rank <= 3 && (
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        result.rank === 1 ? 'bg-yellow-500 text-black' :
                        result.rank === 2 ? 'bg-gray-400 text-black' :
                        'bg-amber-600 text-white'
                      }`}>
                        {result.rank}
                      </div>
                    )}
                  </div>
                </div>

                {/* Score */}
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 text-sm font-medium">Reputation Score</span>
                  <span className="text-accent-500 font-bold text-lg">{result.score}</span>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-700/50">
          <button
            onClick={onClose}
            className="w-full bg-slate-700/50 hover:bg-slate-600/50 text-white font-medium py-3 px-4 rounded-xl transition-colors border border-slate-600/30"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default SearchResultModal;