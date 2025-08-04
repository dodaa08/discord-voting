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
      <div className="min-h-screen">
        <div className="px-[var(--container-px)] py-[1.6rem] sm:py-[3.2rem]">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-center h-64">
              <div className="flex flex-col items-center gap-4">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent-500"></div>
                <p className="text-white/60 text-lg">Loading token proposals...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="">
      <div className="px-[var(--container-px)] py-[1.6rem] sm:py-[3.2rem]">
        <div className="max-w-6xl mx-auto">
          {/* Header Section */}
          <div className="mb-8">

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
              <div className="flex items-center gap-3 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-4">
                <Addproposal />
                <div className="h-6 w-px bg-white/20"></div>
                <DiscordAuthButton onAuthSuccess={handleDiscordAuthSuccess} />
              </div>
            </div>
          </div>

          {/* Voting Container */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl">
            {/* Section Header */}
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">Active Proposals</h2>
                <p className="text-white/60 text-sm">
                  {tokens.length} proposal{tokens.length !== 1 ? 's' : ''} available for voting
                </p>
              </div>
              <div className="flex items-center gap-2 text-sm text-white/40">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Connected</span>
              </div>
            </div>

            {/* Tokens List */}
            <div className="space-y-4">
              {tokens.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">No proposals yet</h3>
                  <p className="text-white/60 text-sm mb-6">Be the first to submit a token proposal!</p>
                  <Addproposal />
                </div>
              ) : (
                tokens.map((token, index) => (
                  <div
                    key={token.id}
                    className="group relative bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 hover:bg-white/10 hover:border-white/20 transition-all duration-300"
                  >
                    {/* Position Badge */}
                    <div className="absolute -top-3 -left-3">
                      <div className={`w-8 h-8 rounded-full grid place-content-center text-sm font-bold shadow-lg ${
                        index === 0 
                          ? 'bg-gradient-to-br from-yellow-400 to-yellow-500 text-black shadow-yellow-500/30' 
                          : index === 1 
                          ? 'bg-gradient-to-br from-gray-300 to-gray-400 text-black shadow-gray-400/30'
                          : index === 2
                          ? 'bg-gradient-to-br from-amber-600 to-amber-700 text-white shadow-amber-600/30'
                          : 'bg-gradient-to-br from-white/20 to-white/10 text-white border border-white/20'
                      }`}>
                        #{index + 1}
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                      {/* Token Image */}
                      <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-white/20 flex-shrink-0 group-hover:border-accent-500/50 transition-all duration-300 shadow-lg">
                        <IPFSImage
                          src={token.imageUrl}
                          alt={`${token.name} Token`}
                          fill
                          sizes="80px"
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>

                      {/* Token Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-xl font-bold text-white group-hover:text-accent-500 transition-colors duration-300">
                            {token.name}
                          </h3>
                          <span className="text-sm font-mono text-white/60 bg-white/10 px-2 py-1 rounded-lg">
                            {token.symbol}
                          </span>
                        </div>
                        <p className="text-white/70 text-sm leading-relaxed mb-3 line-clamp-2">
                          {token.description}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-white/50">
                          <span>by {token.submittedByUsername}</span>
                          <span>•</span>
                          <span>{new Date(token.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>

                      {/* Voting Interface */}
                      <div className="flex items-center gap-4 flex-shrink-0">
                        {/* Upvote */}
                        <div className="flex flex-col items-center gap-2">
                          <button
                            onClick={() => handleVote(token.id, 'up')}
                            disabled={!hasDiscordRole}
                            className={`w-12 h-12 flex items-center justify-center rounded-xl border-2 transition-all duration-300 ${
                              !hasDiscordRole 
                                ? 'opacity-50 cursor-not-allowed bg-white/5 border-white/10 text-white/40'
                                : token.userVote === 'up'
                                ? 'bg-gradient-to-br from-green-500/20 to-green-400/20 border-green-400 text-green-400 shadow-lg shadow-green-500/20'
                                : 'bg-gradient-to-br from-white/5 to-white/10 border-white/20 text-white/60 hover:bg-gradient-to-br hover:from-green-500/10 hover:to-green-400/10 hover:border-green-400/50 hover:text-green-400'
                            }`}
                          >
                            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M7 14l5-5 5 5z"/>
                            </svg>
                          </button>
                          <span className="text-white/80 text-sm font-bold">{token.upvotes.toString().padStart(2, '0')}</span>
                        </div>

                        {/* Downvote */}
                        <div className="flex flex-col items-center gap-2">
                          <button
                            onClick={() => handleVote(token.id, 'down')}
                            disabled={!hasDiscordRole}
                            className={`w-12 h-12 flex items-center justify-center rounded-xl border-2 transition-all duration-300 ${
                              !hasDiscordRole 
                                ? 'opacity-50 cursor-not-allowed bg-white/5 border-white/10 text-white/40'
                                : token.userVote === 'down'
                                ? 'bg-gradient-to-br from-red-500/20 to-red-400/20 border-red-400 text-red-400 shadow-lg shadow-red-500/20'
                                : 'bg-gradient-to-br from-white/5 to-white/10 border-white/20 text-white/60 hover:bg-gradient-to-br hover:from-red-500/10 hover:to-red-400/10 hover:border-red-400/50 hover:text-red-400'
                            }`}
                          >
                            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M7 10l5 5 5-5z"/>
                            </svg>
                          </button>
                          <span className="text-white/80 text-sm font-bold">{token.downvotes.toString().padStart(2, '0')}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Info Section */}
          <div className="mt-8 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-accent-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-accent-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white mb-3">How Voting Works</h3>
                <div className="space-y-2 text-sm text-white/70 leading-relaxed">
                  <p>
                    Vote for tokens you believe should be prioritized for launch. Tokens with higher approval rates 
                    and more votes will be considered for earlier launch dates.
                  </p>
                  <p>
                    <span className="text-accent-500 font-medium">Requirements:</span> You need to connect your wallet and have a role in our Discord server to vote.
                  </p>
                  <p>
                    You can change your vote at any time, and the community's collective voice determines which tokens get launched first.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VotingPage;