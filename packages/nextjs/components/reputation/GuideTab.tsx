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
    description: "Thoughtful, strategic and organic behavior",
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
    description: "Link your wallet to begin tracking your reputation and trading activity",
    status: "required",
    icon: Database,
  },
  {
    phase: "Activity",
    title: "Execute Trades",
    description: "Buy and trade tokens launched on the CULT platform",
    status: "active",
    icon: Activity,
  },
  {
    phase: "Analysis",
    title: "Reputation",
    description: "Algorithm rewards holding duration and positive trading patterns",
    status: "automated",
    icon: Layers,
  },
  {
    phase: "Recognition",
    title: "Diamond Hands",
    description: "Achieve diamond hands status and unlock exclusive benefits",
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
    <div className="bg-gradient-to-br from-accent-500/10 to-accent-600/5 border border-accent-500/20 rounded-lg p-4 sm:p-[2.4rem] text-center">
      <div className="flex flex-col items-center gap-3 sm:gap-[1.6rem]">
        <div className="w-12 h-12 sm:w-[6rem] sm:h-[6rem] rounded-full bg-gradient-to-br from-accent-500 to-accent-600 flex items-center justify-center">
          <Trophy className="w-6 h-6 sm:w-[3rem] sm:h-[3rem] text-black" />
        </div>
        <div>
          <h3 className="text-[1.1rem] sm:text-[1.8rem] font-semibold text-white mb-2 sm:mb-[0.8rem]">
            Your Reputation Score
          </h3>
          {authenticated && accountAddress ? (
            <div className="flex flex-col items-center gap-2 sm:gap-[0.8rem]">
              {isLoadingAccount ? (
                <Spinner className="w-6 h-6 sm:w-[2.4rem] sm:h-[2.4rem]" />
              ) : (
                <p className="text-[1.8rem] sm:text-[3.2rem] font-bold text-accent-500">
                  {(accountData?.reputation ?? 0).toLocaleString()}
                </p>
              )}
              <p className="text-white/70 text-[0.85rem] sm:text-[1.2rem] px-4 sm:px-0">
                Note: Only top traders are eligible for Prebuy access.
              </p>
            </div>
          ) : (
            <div className="text-white/70">
              <p className="mb-3 sm:mb-[1.6rem] text-[0.9rem] sm:text-[1.2rem] px-4 sm:px-0">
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
    const impactWidth = metric.impact === "High" ? "85%" : metric.impact === "Medium" ? "60%" : "35%";

    return (
      <div className="group relative bg-gradient-to-br from-white/[0.03] to-white/[0.01] border border-white/[0.08] hover:border-white/[0.15] rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-black/20 hover:-translate-y-1">
        {/* Subtle glow effect */}
        <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background: `radial-gradient(600px circle at var(--mouse-x) var(--mouse-y), ${metric.color}15, transparent 40%)`,
            filter: 'blur(1px)'
          }} />

        <div className="relative p-3 sm:p-6">
          {/* Compact header - Mobile optimized */}
          <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
            <div className="w-6 h-6 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: `${metric.color}20` }}>
              <IconComponent className="w-3 h-3 sm:w-5 sm:h-5" style={{ color: metric.color }} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-white text-[0.9rem] sm:text-base leading-tight">
                {metric.metric}
              </h3>
              <div className={`inline-flex items-center gap-1 mt-1 text-[0.7rem] sm:text-sm font-medium px-1.5 sm:px-2 py-0.5 rounded-full ${metric.impact === "High"
                ? "bg-orange-500/10 text-orange-400"
                : metric.impact === "Medium"
                  ? "bg-yellow-500/10 text-yellow-400"
                  : "bg-blue-500/10 text-blue-400"
                }`}>
                <div className={`w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full ${metric.impact === "High" ? "bg-orange-400" :
                  metric.impact === "Medium" ? "bg-yellow-400" : "bg-blue-400"
                  }`} />
                {metric.impact} Impact
              </div>
            </div>
          </div>

          {/* Description - Mobile optimized */}
          <p className="text-white/60 text-[0.8rem] sm:text-base leading-relaxed mb-3 sm:mb-4">
            {metric.description}
          </p>

          {/* Modern progress indicator - Mobile optimized */}
          <div className="space-y-1.5 sm:space-y-2">
            <div className="flex items-center justify-between text-[0.7rem] sm:text-sm">
              <span className="text-white/40 font-mono">WEIGHT</span>
              <span className="text-white/60 font-medium">{metric.impact}</span>
            </div>
            <div className="relative">
              <div className="w-full bg-white/[0.06] rounded-full h-1 sm:h-1.5 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500 ease-out group-hover:scale-x-105 origin-left"
                  style={{
                    backgroundColor: metric.color,
                    width: impactWidth,
                    boxShadow: `0 0 8px ${metric.color}40`
                  }}
                />
              </div>
              {/* Glow effect on hover */}
              <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{
                  background: `linear-gradient(90deg, transparent, ${metric.color}20, transparent)`,
                  animation: 'pulse 2s infinite'
                }}
              />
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
          <div className="bg-white/[0.02] border border-white/[0.08] rounded-lg p-4 sm:p-[3rem] text-center">
            <h3 className="text-[1.5rem] sm:text-[2.4rem] font-light text-white mb-3 sm:mb-[1.6rem] tracking-tight">
              CULT Reputation System
            </h3>
            <p className="text-[1rem] sm:text-[1.5rem] text-white/60 max-w-[700px] mx-auto leading-relaxed mb-4 sm:mb-[2.4rem] font-light px-4 sm:px-0">
              A smart system that tracks on-chain trading behavior to reward long-term, loyal users. Your reputation
              score decides if you&apos;re eligible for special perks and early access to future token drops.
            </p>
            <div className="bg-white/[0.02] border border-white/[0.06] rounded p-3 sm:p-[2rem] max-w-[600px] mx-auto">
              <p className="text-[0.9rem] sm:text-[1.3rem] text-white/50 font-light leading-relaxed">
                <span className="text-white/70 font-normal">Experimental Phase:</span> This early version is focused on
                testing the algorithm and growing the community before the full launch.
              </p>
            </div>
          </div>
        </section>

        {/* Onboarding Flow */}
        <section className="space-y-6 sm:space-y-12">
          <div className="space-y-3 sm:space-y-6 text-center">
            <h2 className="text-[1.8rem] sm:text-[2.4rem] lg:text-[3.2rem] font-semibold text-white">Getting Started</h2>
            <p className="text-white/60 text-[1rem] sm:text-[1.2rem] lg:text-[1.6rem] max-w-4xl mx-auto leading-relaxed px-4 sm:px-0">
              Build your reputation through strategic trading behavior. Our algorithm evaluates your on-chain activity to determine diamond hands status.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 lg:gap-8 max-w-7xl mx-auto">
            {OnboardingFlow.map((phase, index) => {
              const IconComponent = phase.icon;
              const isActive = phase.status === "active";

              return (
                <div key={phase.phase} className="relative">
                  <div className={`min-h-[200px] sm:min-h-[280px] lg:min-h-[360px] p-3 sm:p-6 lg:p-8 rounded-lg border transition-all duration-200 flex flex-col ${isActive
                    ? "bg-accent-500/5 border-accent-500/20"
                    : "bg-white/[0.02] border-white/[0.06] hover:border-white/[0.12]"
                    }`}>

                    {/* Header with icon and phase - Mobile optimized */}
                    <div className="flex items-center gap-2 sm:gap-4 lg:gap-5 mb-3 sm:mb-5 lg:mb-6">
                      <div className={`w-8 h-8 sm:w-12 sm:h-12 lg:w-14 lg:h-14 rounded-lg flex items-center justify-center flex-shrink-0 ${isActive ? "bg-accent-500/20" : "bg-white/[0.05]"
                        }`}>
                        <IconComponent className={`w-4 h-4 sm:w-6 sm:h-6 lg:w-7 lg:h-7 ${isActive ? "text-accent-500" : "text-white/60"
                          }`} />
                      </div>
                      <div className="text-[0.7rem] sm:text-[0.9rem] lg:text-[1rem] font-mono text-white/40 uppercase tracking-wider leading-tight">
                        {phase.phase}
                      </div>
                    </div>

                    {/* Content - Mobile optimized spacing */}
                    <div className="flex-grow flex flex-col justify-between">
                      <div className="space-y-2 sm:space-y-3">
                        <h3 className="font-medium text-white text-[1rem] sm:text-[1.3rem] lg:text-[1.5rem] leading-tight">
                          {phase.title}
                        </h3>
                        <p className="text-white/50 text-[0.85rem] sm:text-[1rem] lg:text-[1.1rem] leading-relaxed">
                          {phase.description}
                        </p>
                      </div>

                      {/* Status badge - Mobile optimized */}
                      <div className={`mt-3 sm:mt-5 lg:mt-6 text-[0.7rem] sm:text-[0.9rem] lg:text-[1rem] font-mono uppercase tracking-wider ${phase.status === "required" ? "text-red-400" :
                        phase.status === "active" ? "text-accent-500" :
                          phase.status === "automated" ? "text-blue-400" :
                            "text-white/40"
                        }`}>
                        {phase.status}
                      </div>
                    </div>
                  </div>

                  {/* Connection line between boxes - only on large screens */}
                  {index < OnboardingFlow.length - 1 && (
                    <div className="hidden lg:block absolute top-1/2 -right-4 w-8 h-px bg-white/10 transform -translate-y-1/2 z-10" />
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Current Reputation */}
        <section className="px-2 sm:px-0">
          <ReputationScoreCard />
        </section>

        {/* Reputation Metrics */}
        <section className="space-y-4 sm:space-y-8">
          <div className="text-center space-y-2 sm:space-y-4 px-4 sm:px-0">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3">
              <h2 className="text-[1.3rem] sm:text-2xl lg:text-3xl font-bold text-white">Reputation Metrics</h2>
              <div className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1 bg-gradient-to-r from-accent-500/10 to-accent-600/10 border border-accent-500/20 rounded-full">
                <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-accent-500 rounded-full animate-pulse" />
                <span className="text-accent-400 text-xs sm:text-sm font-medium">LIVE</span>
              </div>
            </div>
            <p className="text-white/70 text-[0.85rem] sm:text-base max-w-2xl mx-auto leading-relaxed">
              Our algorithm evaluates trading behavior across weighted factors, updating scores based on your on-chain activity.
            </p>
          </div>

          {/* Responsive grid with better spacing */}
          <div className="max-w-6xl mx-auto px-4 sm:px-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {ReputationMetrics.slice(0, 3).map((metric) => (
                <MetricCard key={metric.id} metric={metric} />
              ))}
            </div>
            {ReputationMetrics.length > 3 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mt-4 sm:mt-6 max-w-2xl mx-auto">
                {ReputationMetrics.slice(3).map((metric) => (
                  <MetricCard key={metric.id} metric={metric} />
                ))}
              </div>
            )}
          </div>



          {/* Real-time Analysis */}
          <div className="mt-4 sm:mt-12 p-3 sm:p-6 lg:p-10 bg-gradient-to-r from-white/[0.02] to-white/[0.04] border border-white/[0.08] rounded-lg text-center max-w-5xl mx-auto">
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 sm:w-16 sm:h-16 lg:w-20 lg:h-20 bg-accent-500/10 rounded-lg flex items-center justify-center mb-3 sm:mb-6">
                <Activity className="w-5 h-5 sm:w-8 sm:h-8 lg:w-10 lg:h-10 text-accent-500" />
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-4 mb-3 sm:mb-4">
                <h3 className="font-medium text-white text-[1rem] sm:text-xl lg:text-2xl text-center">Real-time Analysis Engine</h3>
                <div className="w-1.5 h-1.5 sm:w-3 sm:h-3 lg:w-4 lg:h-4 bg-accent-500 rounded-full animate-pulse" />
              </div>
              <p className="text-white/60 text-[0.8rem] sm:text-base lg:text-lg leading-relaxed mb-4 sm:mb-8 max-w-3xl px-4 sm:px-0">
                Smart algorithms track your trading behavior to identify thoughtful trading.
                The system rewards diamond hand holders and penalizes short-term flippers.
              </p>
              <div className="grid grid-cols-3 gap-2 sm:gap-6 text-center w-full max-w-2xl">
                <div className="p-2 sm:p-4 lg:p-6 bg-white/[0.02] rounded-lg">
                  <div className="text-white font-mono text-[1rem] sm:text-xl lg:text-2xl mb-1 sm:mb-2">24/7</div>
                  <div className="text-white/50 text-[0.7rem] sm:text-sm lg:text-base">Monitoring</div>
                </div>
                <div className="p-2 sm:p-4 lg:p-6 bg-white/[0.02] rounded-lg">
                  <div className="text-white font-mono text-[1rem] sm:text-xl lg:text-2xl mb-1 sm:mb-2">5</div>
                  <div className="text-white/50 text-[0.7rem] sm:text-sm lg:text-base">Factors</div>
                </div>
                <div className="p-2 sm:p-4 lg:p-6 bg-white/[0.02] rounded-lg">
                  <div className="text-white font-mono text-[1rem] sm:text-xl lg:text-2xl mb-1 sm:mb-2">💎</div>
                  <div className="text-white/50 text-[0.7rem] sm:text-sm lg:text-base">Diamond Status</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Diamond Hands Benefits */}
        <section className="space-y-3 sm:space-y-[2rem]">
          <div className="text-center px-4 sm:px-0">
            <h3 className="text-[1.2rem] sm:text-[2rem] font-semibold text-white mb-2 sm:mb-[1.2rem]">
              Diamond Hands List
            </h3>
            <p className="text-[0.9rem] sm:text-[1.3rem] text-white/60 max-w-[600px] mx-auto">
              Top traders by reputation score unlock exclusive benefits:
            </p>
          </div>

          <div className="bg-white/5 rounded-lg p-3 sm:p-[2rem] border border-white/10">
            <div className="grid grid-cols-1 gap-3 sm:gap-[2rem]">
              <div className="space-y-2 sm:space-y-[1rem]">
                {DiamondHandsBenefits.map((benefit, index) => (
                  <div key={index} className="flex items-start gap-2 sm:gap-[1rem]">
                    <Check className="w-3 h-3 sm:w-[1.6rem] sm:h-[1.6rem] text-accent-500 flex-shrink-0 mt-1 sm:mt-[0.2rem]" />
                    <p className="text-white/80 text-[0.85rem] sm:text-[1.3rem] leading-relaxed">{benefit}</p>
                  </div>
                ))}
              </div>

              <div className="bg-white/5 rounded-lg p-3 sm:p-[1.6rem] border border-white/10">
                <h5 className="text-[1rem] sm:text-[1.5rem] font-semibold text-white mb-2 sm:mb-[1rem]">
                  Current Objective
                </h5>
                <p className="text-white/60 text-[0.85rem] sm:text-[1.2rem] mb-3 sm:mb-[1.5rem] leading-relaxed">
                  Hold strong positions, avoid short-term flips, and keep building your reputation.
                </p>
                <Link href="/leaderboards">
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
        <section className="text-center bg-white/5 rounded-lg p-3 sm:p-[2rem] border border-white/10">
          <h3 className="text-[1.1rem] sm:text-[1.8rem] font-semibold text-white mb-2 sm:mb-[1rem]">
            Getting Started
          </h3>
          <p className="text-[0.9rem] sm:text-[1.3rem] text-white/60 mb-3 sm:mb-[1.5rem] max-w-[500px] mx-auto px-4">
            Start building your reputation by executing good trades and holding long term.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:gap-[1.2rem] justify-center">
            <Link href="/" className="w-full sm:w-auto">
              <HoverButton className="w-full sm:w-auto text-sm sm:text-base">VIEW TOKENS</HoverButton>
            </Link>
            <Link href="/leaderboards" className="w-full sm:w-auto">
              <HoverButton variant="outline" className="w-full sm:w-auto text-sm sm:text-base">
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





