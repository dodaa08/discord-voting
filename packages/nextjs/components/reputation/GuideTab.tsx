"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Target, Trophy, Zap, Shield, TrendingUp, Clock, DollarSign, Users, Gem, Award, ChevronRight } from "lucide-react";
import { usePrivy } from "@privy-io/react-auth";
import HoverButton from "../common/HoverButton";
import { useGetAccount } from "~~/hooks/api-hooks";
import { Spinner } from "../common/Spinner";
import { useTour } from "../onboarding/TourContext";

// Factor cards for reputation system
const ReputationFactors = [
  {
    icon: <Clock className="w-[1.8rem] h-[1.8rem] text-white/70" />,
    title: "Early Entry",
    description: "Entry timing relative to token launch and holder count",
    impact: "High",
    tip: "First 100 holders receive maximum scoring weight"
  },
  {
    icon: <Shield className="w-[1.8rem] h-[1.8rem] text-white/70" />,
    title: "Hold Duration",
    description: "Length of time maintaining token positions",
    impact: "Critical",
    tip: "Extended holding periods compound reputation scores"
  },
  {
    icon: <Target className="w-[1.8rem] h-[1.8rem] text-white/70" />,
    title: "Trading Behavior",
    description: "Analysis of transaction patterns and frequency",
    impact: "Medium",
    tip: "Consistent, organic patterns outperform automated strategies"
  },
  {
    icon: <TrendingUp className="w-[1.8rem] h-[1.8rem] text-white/70" />,
    title: "Volume Commitment",
    description: "Total trading volume and position sizing",
    impact: "High",
    tip: "Substantial positions demonstrate ecosystem commitment"
  },
  {
    icon: <DollarSign className="w-[1.8rem] h-[1.8rem] text-white/70" />,
    title: "Exit Strategy",
    description: "Sell timing and percentage of holdings liquidated",
    impact: "Medium",
    tip: "Gradual position management preferred over full exits"
  },
  {
    icon: <Gem className="w-[1.8rem] h-[1.8rem] text-white/70" />,
    title: "Portfolio Composition",
    description: "Diversification and allocation strategy analysis",
    impact: "High",
    tip: "Balanced exposure with concentrated conviction positions"
  }
];

// Journey steps
const JourneySteps = [
  {
    step: 1,
    title: "Connect Your Wallet",
    description: "Connect your wallet to start participating in the reputation system",
    icon: <Users className="w-[3rem] h-[3rem] text-accent-500" />,
    action: "Get Started"
  },
  {
    step: 2,
    title: "Buy and Hold",
    description: "Purchase tokens early and maintain long-term positions",
    icon: <Shield className="w-[3rem] h-[3rem] text-blue-500" />,
    action: "Start Trading"
  },
  {
    step: 3,
    title: "Build Reputation",
    description: "Your trading behavior is continuously analyzed to build your reputation score",
    icon: <Zap className="w-[3rem] h-[3rem] text-purple-500" />,
    action: "Learn More"
  },
  {
    step: 4,
    title: "Climb the Leaderboard",
    description: "Watch your reputation grow as you climb the global rankings",
    icon: <Trophy className="w-[3rem] h-[3rem] text-gold-500" />,
    action: "View Rankings"
  },
  {
    step: 5,
    title: "Earn Airdrops for Upcoming Tokens",
    description: "Top 5000 reputation holders receive airdrops for new token launches",
    icon: <Award className="w-[3rem] h-[3rem] text-green-500" />,
    action: "Check Eligibility"
  }
];

// Diamond hands benefits
const DiamondHandsBenefits = [
  "Higher reputation multipliers for future trades",
  "Airdrop eligibility for Diamond Hand list addresses",
  "Recognition in Hall of Fame",
  "Rewards and community privileges",
  "Enhanced portfolio tracking and analytics upon CULT platform launch"
];

const GuideTab = () => {
  const { user, authenticated } = usePrivy();
  const accountAddress = user?.wallet?.address;
  const { data: accountData, loading: isLoadingAccount } = useGetAccount(accountAddress || "");
  const { startTour, restartTour } = useTour();

  const ReputationScoreCard = () => (
    <div className="bg-gradient-to-br from-accent-500/10 to-accent-600/5 border border-accent-500/20 rounded-lg p-[1.5rem] sm:p-[2.4rem] text-center">
      <div className="flex flex-col items-center gap-[1.2rem] sm:gap-[1.6rem]">
        <div className="w-[5rem] h-[5rem] sm:w-[6rem] sm:h-[6rem] rounded-full bg-gradient-to-br from-accent-500 to-accent-600 flex items-center justify-center">
          <Trophy className="w-[2.5rem] h-[2.5rem] sm:w-[3rem] sm:h-[3rem] text-black" />
        </div>
        <div>
          <h3 className="text-[1.4rem] sm:text-[1.8rem] font-semibold text-white mb-[0.6rem] sm:mb-[0.8rem]">Your Reputation Score</h3>
          {authenticated && accountAddress ? (
            <div className="flex flex-col items-center gap-[0.6rem] sm:gap-[0.8rem]">
              {isLoadingAccount ? (
                <Spinner className="w-[2rem] h-[2rem] sm:w-[2.4rem] sm:h-[2.4rem]" />
              ) : (
                <p className="text-[2.4rem] sm:text-[3.2rem] font-bold text-accent-500">
                  {(accountData?.reputation ?? 0).toLocaleString()}
                </p>
              )}
              <p className="text-white/70 text-[1rem] sm:text-[1.2rem]">Target: Top 5,000 for airdrop eligibility</p>
            </div>
          ) : (
            <div className="text-white/70">
              <p className="mb-[1.2rem] sm:mb-[1.6rem] text-[1rem] sm:text-[1.2rem]">Connect your wallet to see your reputation score</p>
              <HoverButton>Connect Wallet</HoverButton>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const FactorCard = ({ factor, index }: { factor: typeof ReputationFactors[0], index: number }) => (
    <div className="bg-white/[0.02] border border-white/[0.08] rounded-lg p-[1.2rem] sm:p-[2rem] hover:bg-white/[0.04] transition-all duration-200 relative">
      <div className="absolute -left-2 sm:-left-3 top-4 sm:top-6 w-5 h-5 sm:w-6 sm:h-6 bg-accent-500 rounded-full flex items-center justify-center text-black text-xs sm:text-sm font-bold">
        {index + 1}
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center gap-[1rem] sm:gap-[1.2rem] mb-[1rem]">
        <div className="flex items-center gap-[1rem] sm:gap-[1.2rem]">
          {factor.icon}
          <div className="flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center gap-[0.5rem] sm:gap-[1rem] mb-[0.4rem]">
              <h4 className="font-medium text-[1.2rem] sm:text-[1.4rem] text-white">{factor.title}</h4>
              <span className={`text-[0.8rem] sm:text-[0.9rem] px-[0.5rem] sm:px-[0.6rem] py-[0.2rem] rounded-sm font-medium border w-fit ${factor.impact === "Critical" ? "bg-red-500/10 border-red-500/30 text-red-400" :
                factor.impact === "High" ? "bg-orange-500/10 border-orange-500/30 text-orange-400" :
                  "bg-blue-500/10 border-blue-500/30 text-blue-400"
                }`}>
                {factor.impact}
              </span>
            </div>
            <p className="text-white/60 text-[1rem] sm:text-[1.2rem] mb-[0.6rem] sm:mb-[0.8rem] leading-relaxed">{factor.description}</p>
            <p className="text-white/50 text-[0.9rem] sm:text-[1.1rem] italic leading-relaxed">{factor.tip}</p>
          </div>
        </div>
      </div>
    </div>
  );



  return (
    <div className="w-full max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8">
      {/* <h2 className="font-bold text-[3.2rem] mb-[3.2rem] text-center">
        <span>Platform Guide</span>
      </h2> */}

      <div className="space-y-[2rem] sm:space-y-[3.2rem]">
        {/* Hero Section */}
        <section>
          <div className="bg-white/[0.02] border border-white/[0.08] rounded-lg p-[1.5rem] sm:p-[3rem] text-center">
            <h3 className="text-[2rem] sm:text-[2.4rem] font-light text-white mb-[1.2rem] sm:mb-[1.6rem] tracking-tight">
              CULT Reputation System
            </h3>
            <p className="text-[1.2rem] sm:text-[1.5rem] text-white/60 max-w-[700px] mx-auto leading-relaxed mb-[1.5rem] sm:mb-[2.4rem] font-light">
              A sophisticated analysis platform that evaluates trading behavior to identify and reward strategic long-term participants.
              Reputation scores determine eligibility for exclusive benefits and future token allocations.
            </p>
            <div className="bg-white/[0.02] border border-white/[0.06] rounded p-[1.2rem] sm:p-[2rem] max-w-[600px] mx-auto">
              <p className="text-[1.1rem] sm:text-[1.3rem] text-white/50 font-light leading-relaxed">
                <span className="text-white/70 font-normal">Experimental Phase:</span> This initial deployment focuses on algorithm refinement
                and community building ahead of the full platform launch.
              </p>
            </div>
          </div>
        </section>

        {/* Platform Journey */}
        <section className="space-y-[1.5rem] sm:space-y-[2rem]">
          <div className="text-center">
            <h3 className="text-[1.6rem] sm:text-[2rem] font-semibold text-white mb-[1rem] sm:mb-[1.2rem]">
              How to Get Started
            </h3>
            <p className="text-[1.1rem] sm:text-[1.3rem] text-white/60 max-w-[600px] mx-auto px-4">
              Follow these steps to participate in the reputation system and qualify for future airdrops
            </p>
          </div>

          <div className="space-y-[1rem] sm:space-y-[1.2rem]">
            {JourneySteps.map((step, index) => (
              <div key={index} className="bg-white/5 border border-white/10 rounded-lg p-[1.2rem] sm:p-[1.6rem]">
                <div className="flex items-start sm:items-center gap-[1rem] sm:gap-[1.2rem]">
                  <div className="w-[3rem] h-[3rem] sm:w-[4rem] sm:h-[4rem] rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-accent-500 font-bold text-[1rem] sm:text-[1.2rem]">{step.step}</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-[1.2rem] sm:text-[1.4rem] text-white mb-[0.4rem]">{step.title}</h4>
                    <p className="text-white/60 text-[1rem] sm:text-[1.2rem] leading-relaxed">{step.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Current Reputation */}
        <section>
          <ReputationScoreCard />
        </section>

        {/* How Reputation Works */}
        <section className="space-y-[1.5rem] sm:space-y-[2.4rem]">
          <div className="text-center">
            <h3 className="text-[1.6rem] sm:text-[2.2rem] font-medium text-white mb-[0.8rem] sm:mb-[1rem]">
              Reputation Scoring Framework
            </h3>
            <p className="text-[1.1rem] sm:text-[1.4rem] text-white/50 max-w-[650px] mx-auto font-light leading-relaxed px-4">
              Our proprietary analysis engine evaluates trading behavior across multiple dimensions.
              The following factors contribute to your overall reputation score:
            </p>
          </div>

          <div className="grid grid-cols-1 gap-[1.2rem] sm:gap-[1.6rem]">
            {ReputationFactors.map((factor, index) => (
              <FactorCard key={index} factor={factor} index={index} />
            ))}
          </div>

          <div className="bg-white/[0.02] border border-white/[0.08] rounded-lg p-[1.5rem] sm:p-[2.4rem] mt-[1.5rem] sm:mt-[2rem]">
            <div className="flex items-center gap-[1rem] sm:gap-[1.2rem] mb-[1.2rem] sm:mb-[1.6rem]">
              <Zap className="w-[1.6rem] h-[1.6rem] sm:w-[2rem] sm:h-[2rem] text-white/60" />
              <h4 className="text-[1.4rem] sm:text-[1.7rem] font-medium text-white">Continuous Analysis</h4>
            </div>
            <p className="text-white/60 text-[1.1rem] sm:text-[1.4rem] leading-relaxed font-light">
              The reputation engine processes transaction data in real-time, applying sophisticated algorithms to identify
              patterns that distinguish strategic long-term participants from short-term opportunistic behavior.
              All scoring is automated and objective, based on verifiable on-chain activity.
            </p>
          </div>
        </section>

        {/* Diamond Hands Benefits */}
        <section className="space-y-[1.5rem] sm:space-y-[2rem]">
          <div className="text-center">
            <h3 className="text-[1.6rem] sm:text-[2rem] font-semibold text-white mb-[1rem] sm:mb-[1.2rem]">
              Diamond Hands List (Top 5000 Users)
            </h3>
            <p className="text-[1.1rem] sm:text-[1.3rem] text-white/60 max-w-[600px] mx-auto px-4">
              Users ranked in the top 5000 by reputation score qualify for the following benefits
            </p>
          </div>

          <div className="bg-white/5 rounded-lg p-[1.2rem] sm:p-[2rem] border border-white/10">
            <div className="grid grid-cols-1 gap-[1.5rem] sm:gap-[2rem]">
              <div className="space-y-[0.8rem] sm:space-y-[1rem]">
                {DiamondHandsBenefits.map((benefit, index) => (
                  <div key={index} className="flex items-start gap-[0.8rem] sm:gap-[1rem]">
                    <Check className="w-[1.4rem] h-[1.4rem] sm:w-[1.6rem] sm:h-[1.6rem] text-accent-500 flex-shrink-0 mt-[0.2rem]" />
                    <p className="text-white/80 text-[1.1rem] sm:text-[1.3rem] leading-relaxed">{benefit}</p>
                  </div>
                ))}
              </div>

              <div className="bg-white/5 rounded-lg p-[1.2rem] sm:p-[1.6rem] border border-white/10">
                <h5 className="text-[1.3rem] sm:text-[1.5rem] font-semibold text-white mb-[0.8rem] sm:mb-[1rem]">Current Objective</h5>
                <p className="text-white/60 text-[1rem] sm:text-[1.2rem] mb-[1.2rem] sm:mb-[1.5rem] leading-relaxed">
                  Maintain strategic long-term positions and avoid short-term trading patterns to maximize your reputation score.
                </p>
                <Link href="/leaderboards">
                  <HoverButton size="sm" className="w-full">
                    View Leaderboards
                  </HoverButton>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Platform Tour */}
        <section className="text-center bg-gradient-to-br from-accent-500/10 to-accent-600/5 border border-accent-500/20 rounded-lg p-[1.5rem] sm:p-[2rem] relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-accent-500/5 to-transparent"></div>
          <div className="relative">
            <div className="w-[4rem] h-[4rem] bg-gradient-to-br from-accent-500 to-accent-600 rounded-full flex items-center justify-center mx-auto mb-[1.2rem]">
              <span className="text-black text-[1.5rem]">🎯</span>
            </div>
            <h3 className="text-[1.5rem] sm:text-[1.8rem] font-semibold text-white mb-[0.8rem] sm:mb-[1rem]">
              Take the Platform Tour
            </h3>
            <p className="text-[1.1rem] sm:text-[1.3rem] text-white/70 mb-[1.2rem] sm:mb-[1.5rem] max-w-[500px] mx-auto px-4 leading-relaxed">
              New to CULT? Take our interactive tour to learn how the platform works and how to build your reputation.
            </p>
            <div className="flex items-center justify-center gap-[0.5rem] mb-[1.5rem] text-[0.875rem] text-white/60">
              <div className="w-[0.375rem] h-[0.375rem] bg-accent-500 rounded-full"></div>
              <span>8 steps • 2 minutes</span>
            </div>
            <HoverButton 
              onClick={restartTour}
              className="bg-accent-500 hover:bg-accent-600 text-black font-medium"
              size="default"
            >
              Start Platform Tour
            </HoverButton>
          </div>
        </section>

        {/* Call to Action */}
        <section className="text-center bg-white/5 rounded-lg p-[1.5rem] sm:p-[2rem] border border-white/10">
          <h3 className="text-[1.5rem] sm:text-[1.8rem] font-semibold text-white mb-[0.8rem] sm:mb-[1rem]">
            Getting Started
          </h3>
          <p className="text-[1.1rem] sm:text-[1.3rem] text-white/60 mb-[1.2rem] sm:mb-[1.5rem] max-w-[500px] mx-auto px-4">
            Begin building your reputation by making strategic token investments and maintaining long-term positions.
          </p>
          <div className="flex flex-col gap-[1rem] sm:flex-row sm:gap-[1.2rem] justify-center">
            <Link href="/" className="w-full sm:w-auto">
              <HoverButton className="w-full sm:w-auto">
                View Tokens
              </HoverButton>
            </Link>
            <Link href="/leaderboards" className="w-full sm:w-auto">
              <HoverButton variant="outline" className="w-full sm:w-auto">
                View Rankings
              </HoverButton>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};

export default GuideTab; 