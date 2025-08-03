"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import DiscordAuthButton from "~~/components/DiscordAuthButton";
import Addproposal from "~~/components/Addproposal";
import IPFSImage from "~~/components/common/IPFSImage";

interface TokenProposal {
  _id: string;
  name: string;
  symbol: string;
  description: string;
  imageUrl: string;
  status: 'pending' | 'approved' | 'rejected' | 'launched';
  upvotes: number;
  downvotes: number;
  submittedBy: string;
  submittedByUsername: string;
  createdAt: string;
  socials?: {
    twitter?: string;
    telegram?: string;
    discord?: string;
    website?: string;
  };
}

interface VotingToken extends TokenProposal {
  id: string; // Add this for compatibility with existing code
  userVote?: 'up' | 'down' | null;
}

const VotingPage = () => {
  const [tokens, setTokens] = useState<VotingToken[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasDiscordRole, setHasDiscordRole] = useState(false);
  const [discordUserId, setDiscordUserId] = useState<string | null>(null);

  // Load token proposals from MongoDB on mount
  useEffect(() => {
    const loadTokenProposals = async () => {
      try {
        // Fetch token proposals from MongoDB
        const response = await fetch('/api/token-proposal?status=pending&sortBy=upvotes&sortOrder=desc');
        
        if (response.ok) {
          const data = await response.json();
          const proposals: TokenProposal[] = data.proposals;
          
          // Get user's votes if they're authenticated
          let userVotes: Record<string, number> = {};
          if (discordUserId) {
            const userResponse = await fetch(`/api/votes/user?discordUserId=${discordUserId}`);
            if (userResponse.ok) {
              const { votes } = await userResponse.json();
              userVotes = votes;
            }
          }

          const votingTokens: VotingToken[] = proposals.map(proposal => {
            const userVote = userVotes[proposal._id];
            
            return {
              ...proposal,
              id: proposal._id, // For compatibility with existing code
              userVote: userVote === 1 ? 'up' : userVote === -1 ? 'down' : null
            };
          });
          
          setTokens(votingTokens);
        } else {
          console.error('Failed to load token proposals');
        }
        
        setLoading(false);
      } catch (error) {
        console.error('Failed to load token proposals:', error);
        setLoading(false);
      }
    };

    loadTokenProposals();
  }, [discordUserId]);

  const handleVote = async (tokenId: string, voteType: 'up' | 'down') => {
    if (!hasDiscordRole || !discordUserId) {
      alert('You need to connect Discord and have the required role to vote!');
      return;
    }

    try {
      const voteValue = voteType === 'up' ? 1 : -1;
      
      const response = await fetch('/api/vote', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          discordUserId,
          tokenId,
          voteType: voteValue
        }),
      });

      if (response.ok) {
        // Reload token proposals from MongoDB
        const proposalsResponse = await fetch('/api/token-proposal?status=pending&sortBy=upvotes&sortOrder=desc');
        
        if (proposalsResponse.ok) {
          const data = await proposalsResponse.json();
          const proposals: TokenProposal[] = data.proposals;
          
          // Get updated user votes
          const userResponse = await fetch(`/api/votes/user?discordUserId=${discordUserId}`);
          let userVotes: Record<string, number> = {};
          if (userResponse.ok) {
            const { votes } = await userResponse.json();
            userVotes = votes;
          }

          const updatedTokens: VotingToken[] = proposals.map(proposal => {
            const userVote = userVotes[proposal._id];
            
            return {
              ...proposal,
              id: proposal._id, // For compatibility with existing code
              userVote: userVote === 1 ? 'up' : userVote === -1 ? 'down' : null
            };
          });

          setTokens(updatedTokens);
        }
      } else {
        console.error('Failed to save vote');
      }
    } catch (error) {
      console.error('Error saving vote:', error);
    }
  };

  const handleDiscordAuthSuccess = (hasRole: boolean) => {
    setHasDiscordRole(hasRole);
    // Get Discord user ID from the auth cookie
    const checkAuthStatus = async () => {
      try {
        const response = await fetch('/api/auth/discord/status');
        if (response.ok) {
          const data = await response.json();
          if (data.authenticated && data.user) {
            setDiscordUserId(data.user.id);
          }
        }
      } catch (error) {
        console.error('Failed to get Discord user ID:', error);
      }
    };
    checkAuthStatus();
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
              <Addproposal />
              <DiscordAuthButton onAuthSuccess={handleDiscordAuthSuccess} />
            </div>
          </div>

          {/* Tokens List */}
          <div className="space-y-[0.8rem]">
            {tokens.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-white/60 text-lg">No token proposals yet</p>
                <p className="text-white/40 text-sm mt-2">Be the first to submit a proposal!</p>
              </div>
            ) : (
              tokens.map((token, index) => (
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
                    <IPFSImage
                      src={token.imageUrl}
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
                    <p className="text-white/40 text-xs mt-1">by {token.submittedByUsername}</p>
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
              ))
            )}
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