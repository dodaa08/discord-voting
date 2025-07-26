"use client";

import React from "react";
import Link from "next/link";
import HoverButton from "../common/HoverButton";
import { Spinner } from "../common/Spinner";

import { usePrivy } from "@privy-io/react-auth";
import {
  BarChart3,
  Check,
  Clock,
  Shield,
  TrendingUp,
  Trophy,
  Activity,
  Database,
  Layers,
} from "lucide-react";
import { useGetAccount } from "~~/hooks/api-hooks";

// Reputation metrics with data-driven approach
const ReputationMetrics = [
  {
    id: "entry_timing",
    metric: "Entry Timing",
    impact: "Medium",
    description: "Position entry relative to token launch",
    benchmark: "Top 1000 holders",
    icon: Clock,
    color: "rgb(59, 130, 246)", // blue-500
    bgColor: "rgba(59, 130, 246, 0.1)",
  },
  {
    id: "hold_duration", 
    metric: "Hold Duration",
    impact: "High",
    description: "Average position holding period",
    benchmark: "> 30 days optimal",
    icon: Shield,
    color: "rgb(16, 185, 129)", // emerald-500
    bgColor: "rgba(16, 185, 129, 0.1)",
  },
  {
    id: "trade_pattern",
    metric: "Trade Pattern",
    impact: "High",
    description: "Consistency and organic behavior",
    benchmark: "Human-like patterns",
    icon: Activity,
    color: "rgb(168, 85, 247)", // purple-500
    bgColor: "rgba(168, 85, 247, 0.1)",
  },
  {
    id: "volume_profile",
    metric: "Volume Profile", 
    impact: "Low",
    description: "Position sizing and commitment",
    benchmark: "Meaningful allocations",
    icon: BarChart3,
    color: "rgb(245, 158, 11)", // amber-500
    bgColor: "rgba(245, 158, 11, 0.1)",
  },
  {
    id: "exit_behavior",
    metric: "Exit Behavior",
    impact: "Medium",
    description: "Selling strategy and timing",
    benchmark: "Gradual vs. dump",
    icon: TrendingUp,
    color: "rgb(239, 68, 68)", // red-500
    bgColor: "rgba(239, 68, 68, 0.1)",
  },
];

// Onboarding flow with clear progression
const OnboardingFlow = [
  {
    phase: "Setup",
    title: "Connect Wallet",
    description: "Link your wallet to begin reputation tracking",
    status: "required",
    icon: Database,
  },
  {
    phase: "Activity", 
    title: "Execute Trades",
    description: "Buy tokens launched on CULT platform",
    status: "active",
    icon: Activity,
  },
  {
    phase: "Analysis",
    title: "Build Reputatioh Score", 
    description: "Algorithm evaluates your trading patterns",
    status: "automated",
    icon: Layers,
  },
  {
    phase: "Recognition",
    title: "Diamond Hands List",
    description: "Make it to the List",
    status: "goal",
    icon: Trophy,
  },
];

// Diamond hands benefits
const DiamondHandsBenefits = [
  "Early access to new launches (via pre-buys or airdrops)",
  "Recognition in the Hall of Fame",
  "Exclusive rewards and community perks",
  "Advanced portfolio tracking and insights when CULT V2 goes live",
];

const GuideTab = () => {
  const { user, authenticated } = usePrivy();
  const accountAddress = user?.wallet?.address;
  const { data: accountData, loading: isLoadingAccount } = useGetAccount(accountAddress || "");


  const ReputationScoreCard = () => (
    <div className="bg-gradient-to-br from-accent-500/10 to-accent-600/5 border border-accent-500/20 rounded-lg p-[1.5rem] sm:p-[2.4rem] text-center">
      <div className="flex flex-col items-center gap-[1.2rem] sm:gap-[1.6rem]">
        <div className="w-[5rem] h-[5rem] sm:w-[6rem] sm:h-[6rem] rounded-full bg-gradient-to-br from-accent-500 to-accent-600 flex items-center justify-center">
          <Trophy className="w-[2.5rem] h-[2.5rem] sm:w-[3rem] sm:h-[3rem] text-black" />
        </div>
        <div>
          <h3 className="text-[1.4rem] sm:text-[1.8rem] font-semibold text-white mb-[0.6rem] sm:mb-[0.8rem]">
            Your Reputation Score
          </h3>
          {authenticated && accountAddress ? (
            <div className="flex flex-col items-center gap-[0.6rem] sm:gap-[0.8rem]">
              {isLoadingAccount ? (
                <Spinner className="w-[2rem] h-[2rem] sm:w-[2.4rem] sm:h-[2.4rem]" />
              ) : (
                <p className="text-[2.4rem] sm:text-[3.2rem] font-bold text-accent-500">
                  {(accountData?.reputation ?? 0).toLocaleString()}
                </p>
              )}
              <p className="text-white/70 text-[1rem] sm:text-[1.2rem]">
                Note: Only top traders are eligible for Prebuy access.
              </p>
            </div>
          ) : (
            <div className="text-white/70">
              <p className="mb-[1.2rem] sm:mb-[1.6rem] text-[1rem] sm:text-[1.2rem]">
                Connect your wallet to see your reputation score
              </p>
              <HoverButton>Connect Wallet</HoverButton>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const MetricCard = ({ metric }: { metric: (typeof ReputationMetrics)[0] }) => {
    const IconComponent = metric.icon;
    const impactWidth = metric.impact === "High" ? "75%" : metric.impact === "Medium" ? "50%" : "25%";
    
    return (
      <div className="group relative overflow-hidden bg-white/[0.02] border border-white/[0.06] hover:border-white/[0.12] rounded-lg transition-all duration-200">
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200" 
             style={{ background: `linear-gradient(135deg, ${metric.bgColor} 0%, transparent 100%)` }} />
        
        <div className="relative p-8">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-lg flex items-center justify-center" 
                   style={{ backgroundColor: metric.bgColor }}>
                <IconComponent className="w-8 h-8" style={{ color: metric.color }} />
              </div>
              <div>
                <h3 className="font-medium text-white text-[1.6rem]">{metric.metric}</h3>
                <p className="text-white/50 text-[1.3rem]">{metric.description}</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-white/40 text-[1.1rem] font-mono">IMPACT</div>
              <div className={`text-[1.2rem] font-medium px-3 py-2 rounded-full ${
                metric.impact === "High" 
                  ? "bg-orange-500/15 border border-orange-500/30 text-orange-400"
                  : metric.impact === "Medium"
                    ? "bg-yellow-500/15 border border-yellow-500/30 text-yellow-400"
                    : "bg-blue-500/15 border border-blue-500/30 text-blue-400"
              }`}>
                {metric.impact}
              </div>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="w-full bg-white/[0.05] rounded-full h-3">
              <div className="h-3 rounded-full transition-all duration-300 group-hover:w-full" 
                   style={{ 
                     backgroundColor: metric.color, 
                     width: impactWidth
                   }} />
            </div>
          </div>
        </div>
      </div>
    );
  };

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
              A smart system that tracks on-chain trading behavior to reward long-term, loyal users. Your reputation
              score decides if you&apos;re eligible for special perks and early access to future token drops.
            </p>
            <div className="bg-white/[0.02] border border-white/[0.06] rounded p-[1.2rem] sm:p-[2rem] max-w-[600px] mx-auto">
              <p className="text-[1.1rem] sm:text-[1.3rem] text-white/50 font-light leading-relaxed">
                <span className="text-white/70 font-normal">Experimental Phase:</span> This early version is focused on
                testing the algorithm and growing the community before the full launch.
              </p>
            </div>
          </div>
        </section>

        {/* Onboarding Flow */}
        <section className="space-y-12">
          <div className="space-y-6">
            <h2 className="text-[3.2rem] font-semibold text-white">Getting Started</h2>
            <p className="text-white/60 text-[1.6rem] max-w-4xl leading-relaxed">
              Build your reputation through strategic trading behavior. Our algorithm evaluates your on-chain activity to determine diamond hands status.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {OnboardingFlow.map((phase, index) => {
              const IconComponent = phase.icon;
              const isActive = phase.status === "active";

              
              return (
                <div key={phase.phase} className="relative">
                  <div className={`p-8 rounded-lg border transition-all duration-200 ${
                    isActive 
                      ? "bg-accent-500/5 border-accent-500/20" 
                      : "bg-white/[0.02] border-white/[0.06] hover:border-white/[0.12]"
                  }`}>
                    <div className="flex items-center gap-5 mb-6">
                      <div className={`w-14 h-14 rounded-lg flex items-center justify-center ${
                        isActive ? "bg-accent-500/20" : "bg-white/[0.05]"
                      }`}>
                        <IconComponent className={`w-7 h-7 ${
                          isActive ? "text-accent-500" : "text-white/60"
                        }`} />
                      </div>
                      <div className="text-[1.1rem] font-mono text-white/40 uppercase tracking-wider">
                        {phase.phase}
                      </div>
                    </div>
                    
                    <h3 className="font-medium text-white text-[1.6rem] mb-3">{phase.title}</h3>
                    <p className="text-white/50 text-[1.3rem] leading-relaxed">{phase.description}</p>
                    
                    <div className={`mt-6 text-[1.1rem] font-mono uppercase tracking-wider ${
                      phase.status === "required" ? "text-red-400" :
                      phase.status === "active" ? "text-accent-500" :
                      phase.status === "automated" ? "text-blue-400" :
                      "text-white/40"
                    }`}>
                      {phase.status}
                    </div>
                  </div>
                  
                  {index < OnboardingFlow.length - 1 && (
                    <div className="hidden lg:block absolute top-1/2 -right-4 w-8 h-px bg-white/10" />
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Current Reputation */}
        <section>
          <ReputationScoreCard />
        </section>

        {/* Reputation Metrics */}
        <section className="space-y-12">
          <div className="space-y-6 text-center">
            <div className="flex items-center justify-center gap-4">
              <h2 className="text-[3.2rem] font-semibold text-white">Reputation Metrics</h2>
              <div className="px-4 py-2 bg-white/[0.05] rounded text-[1.1rem] font-mono text-white/60">
                LIVE
              </div>
            </div>
            <p className="text-white/60 text-[1.6rem] max-w-4xl mx-auto leading-relaxed">
              Algorithm evaluates trading behavior across weighted factors. Scores update in real-time based on on-chain activity.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {ReputationMetrics.map((metric) => (
              <MetricCard key={metric.id} metric={metric} />
            ))}
          </div>

          {/* Real-time Analysis */}
          <div className="mt-12 p-10 bg-gradient-to-r from-white/[0.02] to-white/[0.04] border border-white/[0.08] rounded-lg text-center">
            <div className="flex flex-col items-center">
              <div className="w-20 h-20 bg-accent-500/10 rounded-lg flex items-center justify-center mb-6">
                <Activity className="w-10 h-10 text-accent-500" />
              </div>
              <div className="flex items-center justify-center gap-4 mb-4">
                <h3 className="font-medium text-white text-[2rem]">Real-time Analysis Engine</h3>
                <div className="w-4 h-4 bg-accent-500 rounded-full animate-pulse" />
              </div>
              <p className="text-white/60 text-[1.5rem] leading-relaxed mb-8 max-w-4xl">
                Continuous evaluation of trading patterns using machine learning algorithms. 
                Identifies diamond hands behavior through multi-dimensional analysis of on-chain activity.
              </p>
              <div className="grid grid-cols-3 gap-8 text-center">
                <div className="p-6 bg-white/[0.02] rounded-lg">
                  <div className="text-white font-mono text-[2rem] mb-2">24/7</div>
                  <div className="text-white/50 text-[1.3rem]">Monitoring</div>
                </div>
                <div className="p-6 bg-white/[0.02] rounded-lg">
                  <div className="text-white font-mono text-[2rem] mb-2">5</div>
                  <div className="text-white/50 text-[1.3rem]">Factors</div>
                </div>
                <div className="p-6 bg-white/[0.02] rounded-lg">
                  <div className="text-white font-mono text-[2rem] mb-2">∞</div>
                  <div className="text-white/50 text-[1.3rem]">Elite Ranks</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Diamond Hands Benefits */}
        <section className="space-y-[1.5rem] sm:space-y-[2rem]">
          <div className="text-center">
            <h3 className="text-[1.6rem] sm:text-[2rem] font-semibold text-white mb-[1rem] sm:mb-[1.2rem]">
              Diamond Hands Elite
            </h3>
            <p className="text-[1.1rem] sm:text-[1.3rem] text-white/60 max-w-[600px] mx-auto px-4">
              Top traders by reputation score unlock exclusive benefits:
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
                <h5 className="text-[1.3rem] sm:text-[1.5rem] font-semibold text-white mb-[0.8rem] sm:mb-[1rem]">
                  Current Objective
                </h5>
                <p className="text-white/60 text-[1rem] sm:text-[1.2rem] mb-[1.2rem] sm:mb-[1.5rem] leading-relaxed">
                  Hold strong positions, avoid short-term flips, and keep building your reputation.
                </p>
                <Link href="/leaderboard">
                  <HoverButton size="sm" className="w-full">
                    VIEW LEADERBOARD
                  </HoverButton>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Platform Tour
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
        </section> */}

        {/* Call to Action */}
        <section className="text-center bg-white/5 rounded-lg p-[1.5rem] sm:p-[2rem] border border-white/10">
          <h3 className="text-[1.5rem] sm:text-[1.8rem] font-semibold text-white mb-[0.8rem] sm:mb-[1rem]">
            Getting Started
          </h3>
          <p className="text-[1.1rem] sm:text-[1.3rem] text-white/60 mb-[1.2rem] sm:mb-[1.5rem] max-w-[500px] mx-auto px-4">
            Start building your rep by investing in tokens early and holding long-term.
          </p>
          <div className="flex flex-col gap-[1rem] sm:flex-row sm:gap-[1.2rem] justify-center">
            <Link href="/" className="w-full sm:w-auto">
              <HoverButton className="w-full sm:w-auto">VIEW TOKENS</HoverButton>
            </Link>
            <Link href="/leaderboards" className="w-full sm:w-auto">
              <HoverButton variant="outline" className="w-full sm:w-auto">
                VIEW RANKINGS
              </HoverButton>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};

export default GuideTab;
