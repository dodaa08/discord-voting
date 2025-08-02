"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { getUpcomingTokens, UpcomingTokenData } from "~~/constants/upcomingToken";
import DiscordAuthButton from "~~/components/DiscordAuthButton";

interface VotingToken extends UpcomingTokenData {
  upvotes: number;
  downvotes: number;
  userVote?: 'up' | 'down' | null;
}

const VotingPage = () => {
  const [tokens, setTokens] = useState<VotingToken[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasDiscordRole, setHasDiscordRole] = useState(false);

  // Load votes from localStorage on mount
  useEffect(() => {
    const loadVotesFromStorage = () => {
      try {
        const savedVotes = localStorage.getItem('voting_tokens');
        if (savedVotes) {
          return JSON.parse(savedVotes);
        }
      } catch (error) {
        console.error('Failed to load votes from localStorage:', error);
      }
      return null;
    };

    // Fetch upcoming tokens and add voting data
    const upcomingTokens = getUpcomingTokens();
    const savedVotes = loadVotesFromStorage();
    
    const votingTokens: VotingToken[] = upcomingTokens.map(token => {
      const savedToken = savedVotes?.find((saved: any) => saved.id === token.id);
      return {
        ...token,
        upvotes: savedToken?.upvotes || 0,
        downvotes: savedToken?.downvotes || 0,
        userVote: savedToken?.userVote || null
      };
    });
    
    setTokens(votingTokens);
    setLoading(false);
  }, []);

  // Save votes to localStorage whenever they change
  const saveVotesToStorage = (updatedTokens: VotingToken[]) => {
    try {
      localStorage.setItem('voting_tokens', JSON.stringify(updatedTokens));
    } catch (error) {
      console.error('Failed to save votes to localStorage:', error);
    }
  };

  const handleVote = (tokenId: string, voteType: 'up' | 'down') => {
    if (!hasDiscordRole) {
      alert('You need to connect Discord and have the required role to vote!');
      return;
    }

    setTokens(prevTokens => {
      const updatedTokens = prevTokens.map(token => {
        if (token.id === tokenId) {
          const currentVote = token.userVote;
          let newUpvotes = token.upvotes;
          let newDownvotes = token.downvotes;
          let newUserVote: 'up' | 'down' | null = voteType;

          // Handle vote logic
          if (currentVote === voteType) {
            // Remove vote
            if (voteType === 'up') {
              newUpvotes -= 1;
            } else {
              newDownvotes -= 1;
            }
            newUserVote = null;
          } else {
            // Add or change vote
            if (voteType === 'up') {
              newUpvotes += 1;
              if (currentVote === 'down') {
                newDownvotes -= 1;
              }
            } else {
              newDownvotes += 1;
              if (currentVote === 'up') {
                newUpvotes -= 1;
              }
            }
          }

          return {
            ...token,
            upvotes: newUpvotes,
            downvotes: newDownvotes,
            userVote: newUserVote
          };
        }
        return token;
      });

      // Save to localStorage
      saveVotesToStorage(updatedTokens);
      return updatedTokens;
    });
  };

  const handleDiscordAuthSuccess = (hasRole: boolean) => {
    setHasDiscordRole(hasRole);
  };

  const clearAllVotes = () => {
    const resetTokens = tokens.map(token => ({
      ...token,
      upvotes: 0,
      downvotes: 0,
      userVote: null
    }));
    setTokens(resetTokens);
    saveVotesToStorage(resetTokens);
    localStorage.removeItem('voting_tokens');
  };

  if (loading) {
    return (
      <div className="px-[var(--container-px)] py-[1.6rem] sm:py-[3.2rem]">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent-500"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-[var(--container-px)] py-[1.6rem] sm:py-[3.2rem]">
      <div className="max-w-4xl mx-auto">
        {/* Voting Container */}
        <div className="bg-white/5 border border-white/10 rounded-[1.6rem] p-[2rem]">
          {/* Header with Apply Button */}
          <div className="flex items-center justify-between mb-[1.6rem]">
            <h2 className="text-[1.8rem] font-bold text-white">Token Proposals</h2>
            <div className="flex items-center gap-4">
              {/* <button
                onClick={clearAllVotes}
                className="text-sm border border-red-500/20 text-red-400 hover:text-red-300 hover:border-red-400/40 px-3 py-1 rounded-lg transition-all duration-200"
              >
                Clear Votes
              </button> */}
              <DiscordAuthButton onAuthSuccess={handleDiscordAuthSuccess} />
            </div>
          </div>

          {/* Tokens List */}
          <div className="space-y-[0.8rem]">
            {tokens.map((token, index) => (
              <div
                key={token.id}
                className="flex items-center gap-[1.6rem] p-[1.6rem] hover:bg-gradient-to-r hover:from-white/5 hover:to-transparent transition-all duration-300 border-b border-white/10 last:border-b-0 group"
              >
                {/* Position Number */}
                <div className={`size-6 sm:size-[3rem] rounded-full grid place-content-center text-xs sm:text-base font-bold flex-shrink-0 transition-all duration-300 ${
                  index === 0 
                    ? 'bg-gradient-to-br from-yellow-400 to-yellow-500 text-black shadow-lg shadow-yellow-500/30' 
                    : index === 1 
                    ? 'bg-gradient-to-br from-gray-300 to-gray-400 text-black shadow-lg shadow-gray-400/30'
                    : index === 2
                    ? 'bg-gradient-to-br from-amber-600 to-amber-700 text-white shadow-lg shadow-amber-600/30'
                    : 'bg-gradient-to-br from-white/10 to-white/5 text-white border border-white/20'
                }`}>
                  {index + 1}
                </div>

                {/* Token Image */}
                <div className="relative w-12 h-12 sm:w-16 sm:h-16 rounded-xl overflow-hidden border-2 border-white/20 flex-shrink-0 group-hover:border-accent-500/50 transition-all duration-300 shadow-lg">
                  <Image
                    src={token.image}
                    alt={`${token.name} Token`}
                    fill
                    sizes="64px"
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>

                {/* Token Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-[1.2rem] font-bold text-white truncate group-hover:text-accent-500 transition-colors duration-300">{token.name}</h3>
                  <p className="text-white/60 text-sm truncate group-hover:text-white/80 transition-colors duration-300">{token.description}</p>
                </div>

                {/* Voting Interface */}
                <div className="flex items-center gap-[1.2rem] flex-shrink-0">
                  {/* Upvote */}
                  <div className="flex flex-col items-center gap-[0.4rem]">
                    <button
                      onClick={() => handleVote(token.id, 'up')}
                      disabled={!hasDiscordRole}
                      className={`w-10 h-10 flex items-center justify-center rounded-xl border-2 transition-all duration-300 ${
                        !hasDiscordRole 
                          ? 'opacity-50 cursor-not-allowed bg-white/5 border-white/10 text-white/40'
                          : token.userVote === 'up'
                          ? 'bg-gradient-to-br from-green-500/20 to-green-400/20 border-green-400 text-green-400 shadow-lg shadow-green-500/20'
                          : 'bg-gradient-to-br from-white/5 to-white/10 border-white/20 text-white/60 hover:bg-gradient-to-br hover:from-green-500/10 hover:to-green-400/10 hover:border-green-400/50 hover:text-green-400'
                      }`}
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M7 14l5-5 5 5z"/>
                      </svg>
                    </button>
                    <span className="text-white/80 text-xs font-bold">{token.upvotes.toString().padStart(2, '0')}</span>
                  </div>

                  {/* Downvote */}
                  <div className="flex flex-col items-center gap-[0.4rem]">
                    <button
                      onClick={() => handleVote(token.id, 'down')}
                      disabled={!hasDiscordRole}
                      className={`w-10 h-10 flex items-center justify-center rounded-xl border-2 transition-all duration-300 ${
                        !hasDiscordRole 
                          ? 'opacity-50 cursor-not-allowed bg-white/5 border-white/10 text-white/40'
                          : token.userVote === 'down'
                          ? 'bg-gradient-to-br from-red-500/20 to-red-400/20 border-red-400 text-red-400 shadow-lg shadow-red-500/20'
                          : 'bg-gradient-to-br from-white/5 to-white/10 border-white/20 text-white/60 hover:bg-gradient-to-br hover:from-red-500/10 hover:to-red-400/10 hover:border-red-400/50 hover:text-red-400'
                      }`}
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M7 10l5 5 5-5z"/>
                      </svg>
                    </button>
                    <span className="text-white/80 text-xs font-bold">{token.downvotes.toString().padStart(2, '0')}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Info Message */}
        <div className="mt-[2.4rem] bg-white/5 border border-white/10 rounded-[1.2rem] p-[1.6rem]">
          <h3 className="text-accent-500 font-medium mb-[0.8rem]">How Voting Works</h3>
          <p className="text-white/80 text-sm leading-relaxed">
            Vote for tokens you believe should be prioritized for launch. Tokens with higher approval rates 
            and more votes will be considered for earlier launch dates. You can change your vote at any time.
            <span className="text-accent-500 font-medium"> To vote, you need to have a role in our Discord server.</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default VotingPage;