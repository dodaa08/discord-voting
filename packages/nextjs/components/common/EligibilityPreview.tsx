"use client";

import React from "react";
import HoverButton from "./HoverButton";
import { Check, X } from "lucide-react";

const EligibilityPreview = () => {
  // Pre-buy Eligible State
  const PrebuyEligibleState = () => (
    <div className="text-center space-y-6 sm:space-y-8">
      {/* Success Icon */}
      <div className="relative">
        <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto bg-gradient-to-br from-accent-500 to-accent-600 rounded-2xl flex items-center justify-center shadow-lg shadow-accent-500/20">
          <div className="w-10 h-10 sm:w-12 sm:h-12 text-black text-2xl font-bold">✓</div>
        </div>
        <div className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 w-6 h-6 sm:w-8 sm:h-8 bg-green-500 rounded-full flex items-center justify-center">
          <div className="w-3 h-3 sm:w-4 sm:h-4 text-white text-xs font-bold">✓</div>
        </div>
      </div>

      {/* Content */}
      <div className="space-y-3 sm:space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-accent-500/10 border border-accent-500/30 rounded-full">
          <div className="w-2 h-2 bg-accent-500 rounded-full animate-pulse"></div>
          <span className="text-accent-500 text-xs sm:text-sm font-medium uppercase tracking-wider">Diamond Hands</span>
        </div>

        <h2 className="text-xl sm:text-2xl font-semibold text-white">Congratulations!</h2>
        <p className="text-white/70 text-base sm:text-lg leading-relaxed max-w-md mx-auto px-4 sm:px-0">
          You&apos;ve made it to the Diamond Hands list! You now have exclusive access to pre-buy new token launches before they go public.
        </p>
      </div>

      {/* Action Buttons */}
      <div className="space-y-4">
        <HoverButton className="w-full bg-accent-500 hover:bg-accent-600 text-black font-semibold text-base sm:text-lg py-3 sm:py-4">
          Pre-buy Now
        </HoverButton>

        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 text-xs sm:text-sm text-white/50">
          <div className="flex items-center gap-1">
            <div className="w-1 h-1 bg-accent-500 rounded-full"></div>
            <span>Exclusive access</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-1 h-1 bg-accent-500 rounded-full"></div>
            <span>Early pricing</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-1 h-1 bg-accent-500 rounded-full"></div>
            <span>Priority allocation</span>
          </div>
        </div>
      </div>
    </div>
  );

  // Pre-buy Already Claimed State
  const PrebuyAlreadyClaimedState = () => (
    <div className="text-center space-y-6 sm:space-y-8">
      {/* Success Icon */}
      <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center shadow-lg shadow-green-500/20">
        <div className="w-10 h-10 sm:w-12 sm:h-12 text-white text-2xl font-bold">✓</div>
      </div>

      {/* Content */}
      <div className="space-y-3 sm:space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-500/10 border border-green-500/30 rounded-full">
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          <span className="text-green-400 text-xs sm:text-sm font-medium uppercase tracking-wider">Pre-bought</span>
        </div>

        <h2 className="text-xl sm:text-2xl font-semibold text-white">Already Pre-bought</h2>
        <p className="text-white/70 text-base sm:text-lg leading-relaxed max-w-md mx-auto px-4 sm:px-0">
          You have already used your diamond hand status to pre-buy the current token. Keep maintaining your reputation through strategic trading to stay eligible for future launches.
        </p>
      </div>

      {/* Navigation */}
      <div className="space-y-3">
        <a href="/" className="block">
          <HoverButton className="w-full bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-white text-base sm:text-lg py-3 sm:py-4">
            Browse Available Tokens
          </HoverButton>
        </a>
        <p className="text-white/50 text-xs sm:text-sm px-4 sm:px-0">
          Visit the homepage to see other pre-buy opportunities
        </p>
      </div>
    </div>
  );

  // Pre-buy Not Eligible State
  const PrebuyNotEligibleState = () => (
    <div className="text-center space-y-6 sm:space-y-8">
      {/* Not Eligible Icon */}
      <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto bg-gradient-to-br from-white/10 to-white/5 rounded-2xl flex items-center justify-center border border-white/20">
        <div className="w-10 h-10 sm:w-12 sm:h-12 text-white/60 text-2xl font-bold">✕</div>
      </div>

      {/* Content */}
      <div className="space-y-3 sm:space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/20 rounded-full">
          <div className="w-2 h-2 bg-white/40 rounded-full"></div>
          <span className="text-white/60 text-xs sm:text-sm font-medium uppercase tracking-wider">Not Eligible</span>
        </div>

        <h2 className="text-xl sm:text-2xl font-semibold text-white">Not a Diamond Hands Holder Yet</h2>
        <p className="text-white/70 text-base sm:text-lg leading-relaxed max-w-md mx-auto px-4 sm:px-0">
          You haven&apos;t reached diamond hands status yet. Build your reputation through strategic trading to unlock exclusive pre-buy access.
        </p>
      </div>

      {/* Action Steps */}
      <div className="space-y-4 sm:space-y-6">
        <div className="bg-white/[0.02] border border-white/10 rounded-lg p-4 sm:p-6 space-y-3 sm:space-y-4">
          <h3 className="text-white font-medium text-base sm:text-lg">How to Become a Diamond Hands Holder:</h3>
          <div className="space-y-2 sm:space-y-3 text-left">
            <div className="flex items-start gap-2 sm:gap-3">
              <div className="w-5 h-5 sm:w-6 sm:h-6 bg-accent-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-accent-500 text-xs font-bold">1</span>
              </div>
              <p className="text-white/70 text-xs sm:text-sm">Buy tokens launched on CULT</p>
            </div>
            <div className="flex items-start gap-2 sm:gap-3">
              <div className="w-5 h-5 sm:w-6 sm:h-6 bg-accent-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-accent-500 text-xs font-bold">2</span>
              </div>
              <p className="text-white/70 text-xs sm:text-sm">Hold positions for extended periods</p>
            </div>
            <div className="flex items-start gap-2 sm:gap-3">
              <div className="w-5 h-5 sm:w-6 sm:h-6 bg-accent-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-accent-500 text-xs font-bold">3</span>
              </div>
              <p className="text-white/70 text-xs sm:text-sm">Build your reputation score through consistent trading</p>
            </div>
          </div>
        </div>

        <a href="/guide" className="block">
          <HoverButton className="w-full bg-accent-500 hover:bg-accent-600 text-black font-semibold text-sm sm:text-base py-3 sm:py-4 px-4">
            Learn How to Become Diamond Hands
          </HoverButton>
        </a>
      </div>
    </div>
  );

  // Pre-buy Interface - Can Pre-buy
  const PrebuyInterfaceCanClaim = () => (
    <div className="bg-primary-400 rounded-sm p-6 border border-white/10">
      <h3 className="font-bold leading-tight text-[1.8rem] mb-[1rem] text-white">Pre-buy Tokens</h3>

      <div className="text-[1rem] md:text-[1.6rem] mb-[0.8rem] md:mb-[1.6rem] w-auto">
        <p className="flex flex-col">
          <span className="font-mono leading-none mb-[0.4rem] space-x-[0.4rem] inline-flex items-baseline">
            <span className="tracking-wider text-[2.4rem] md:text-[3rem] font-semibold text-accent-500">1,250.00</span>
            <span className="uppercase text-white">GMONAD</span>
          </span>
          <span className="text-[1.2rem] text-white/80">( Your diamond hands allocation )</span>
        </p>
      </div>

      <div className="space-y-3">
        <div className="bg-white/5 border border-white/10 rounded-lg p-4">
          <div className="flex justify-between items-center mb-3">
            <span className="text-white/70 text-sm">Pre-buy Cost:</span>
            <span className="text-accent-500 font-bold text-lg">1 MON</span>
          </div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-white/70 text-sm">You&apos;ll Receive:</span>
            <span className="text-white font-semibold">1,250.00 GMONAD</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-white/70 text-sm">Status:</span>
            <span className="text-green-400 font-medium">Diamond Hands Verified</span>
          </div>
        </div>

        <HoverButton className="w-full bg-accent-500 hover:bg-accent-600 text-black font-bold py-3">
          Pre-buy for 1 MON
        </HoverButton>
      </div>
    </div>
  );

  // Pre-buy Interface - Already Pre-bought
  const PrebuyInterfaceAlreadyClaimed = () => (
    <div className="bg-primary-400 rounded-sm p-6 border border-white/10">
      <h3 className="font-bold leading-tight text-[1.8rem] mb-[1rem] text-white">Pre-buy Tokens</h3>

      <div className="text-[1rem] md:text-[1.6rem] mb-[0.8rem] md:mb-[1.6rem] w-auto">
        <div className="space-y-[0.4rem]">
          <p className="flex flex-col">
            <span className="font-mono leading-none mb-[0.4rem] space-x-[0.4rem] text-white/40 inline-flex items-baseline">
              <span className="tracking-wider text-[2.4rem] md:text-[3rem] font-semibold relative">
                <span>1,250.00</span>
                <span className="inline-block h-[4px] absolute w-full top-1/2 -translate-y-1/2 bg-white right-0"></span>
              </span>
              <span className="uppercase">GMONAD</span>
            </span>
            <span className="text-[0.8rem] md:text-[1.2rem] text-white/80">( You have already pre-bought )</span>
          </p>

          <div className="bg-white/5 border border-white/10 rounded-lg p-4 mt-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-white/70 text-sm">Amount Paid:</span>
              <span className="text-accent-500 font-semibold">1 MON</span>
            </div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-white/70 text-sm">Tokens Received:</span>
              <span className="text-white/60">1,250.00 GMONAD</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-white/70 text-sm">Status:</span>
              <span className="text-green-400 font-medium">Pre-buy Complete</span>
            </div>
          </div>

          <p className="text-[0.8rem] md:text-[1.2rem] text-white/80 mt-3">
            Keep maintaining your diamond hands status for future pre-buy opportunities.{" "}
            <a href="/guide" className="text-accent-500 hover:underline">
              Learn more
            </a>
          </p>
        </div>
      </div>

      <HoverButton className="w-full bg-white/10 text-white/50 py-3" disabled>
        Already Pre-bought
      </HoverButton>
    </div>
  );

  // Eligible State
  const EligibleState = () => (
    <div className="text-center space-y-6 sm:space-y-8">
      {/* Success Icon */}
      <div className="relative">
        <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto bg-gradient-to-br from-accent-500 to-accent-600 rounded-2xl flex items-center justify-center shadow-lg shadow-accent-500/20">
          <Check className="w-10 h-10 sm:w-12 sm:h-12 text-black" />
        </div>
        <div className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 w-6 h-6 sm:w-8 sm:h-8 bg-green-500 rounded-full flex items-center justify-center">
          <Check className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
        </div>
      </div>

      {/* Content */}
      <div className="space-y-3 sm:space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-accent-500/10 border border-accent-500/30 rounded-full">
          <div className="w-2 h-2 bg-accent-500 rounded-full animate-pulse"></div>
          <span className="text-accent-500 text-xs sm:text-sm font-medium uppercase tracking-wider">Diamond Hands</span>
        </div>

        <h2 className="text-xl sm:text-2xl font-semibold text-white">Congratulations!</h2>
        <p className="text-white/70 text-base sm:text-lg leading-relaxed max-w-md mx-auto px-4 sm:px-0">
          You&apos;ve made it to the Diamond Hands list! You now have exclusive access to pre-buy new token launches before they go public.
        </p>
      </div>

      {/* Action Buttons */}
      <div className="space-y-4">
        <a href="/" className="block">
          <HoverButton className="w-full bg-accent-500 hover:bg-accent-600 text-black font-semibold text-base sm:text-lg py-3 sm:py-4">
            Browse Available Tokens
          </HoverButton>
        </a>

        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 text-xs sm:text-sm text-white/50">
          <div className="flex items-center gap-1">
            <div className="w-1 h-1 bg-accent-500 rounded-full"></div>
            <span>Exclusive access</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-1 h-1 bg-accent-500 rounded-full"></div>
            <span>Early pricing</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-1 h-1 bg-accent-500 rounded-full"></div>
            <span>Priority allocation</span>
          </div>
        </div>
      </div>
    </div>
  );

  // Already Claimed State
  const AlreadyClaimedState = () => (
    <div className="text-center space-y-6 sm:space-y-8">
      {/* Success Icon */}
      <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center shadow-lg shadow-green-500/20">
        <Check className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
      </div>

      {/* Content */}
      <div className="space-y-3 sm:space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-500/10 border border-green-500/30 rounded-full">
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          <span className="text-green-400 text-xs sm:text-sm font-medium uppercase tracking-wider">Pre-bought</span>
        </div>

        <h2 className="text-xl sm:text-2xl font-semibold text-white">Already Pre-bought</h2>
        <p className="text-white/70 text-base sm:text-lg leading-relaxed max-w-md mx-auto px-4 sm:px-0">
          You have already used your diamond hand status to pre-buy the current token. Keep maintaining your reputation through strategic trading to stay eligible for future launches.
        </p>
      </div>

      {/* Navigation */}
      <div className="space-y-3">
        <a href="/" className="block">
          <HoverButton className="w-full bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-white text-base sm:text-lg py-3 sm:py-4">
            Browse Available Tokens
          </HoverButton>
        </a>
        <p className="text-white/50 text-xs sm:text-sm px-4 sm:px-0">
          Visit the homepage to see other pre-buy opportunities
        </p>
      </div>
    </div>
  );

  // Not Eligible State
  const NotEligibleState = () => (
    <div className="text-center space-y-6 sm:space-y-8">
      {/* Not Eligible Icon */}
      <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto bg-gradient-to-br from-white/10 to-white/5 rounded-2xl flex items-center justify-center border border-white/20">
        <X className="w-10 h-10 sm:w-12 sm:h-12 text-white/60" />
      </div>

      {/* Content */}
      <div className="space-y-3 sm:space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/20 rounded-full">
          <div className="w-2 h-2 bg-white/40 rounded-full"></div>
          <span className="text-white/60 text-xs sm:text-sm font-medium uppercase tracking-wider">Not Eligible</span>
        </div>

        <h2 className="text-xl sm:text-2xl font-semibold text-white">Not a Diamond Hands Holder Yet</h2>
        <p className="text-white/70 text-base sm:text-lg leading-relaxed max-w-md mx-auto px-4 sm:px-0">
          You haven&apos;t reached diamond hands status yet. Build your reputation through strategic trading to unlock exclusive pre-buy access.
        </p>
      </div>

      {/* Action Steps */}
      <div className="space-y-4 sm:space-y-6">
        <div className="bg-white/[0.02] border border-white/10 rounded-lg p-4 sm:p-6 space-y-3 sm:space-y-4">
          <h3 className="text-white font-medium text-base sm:text-lg">How to Become a Diamond Hands Holder:</h3>
          <div className="space-y-2 sm:space-y-3 text-left">
            <div className="flex items-start gap-2 sm:gap-3">
              <div className="w-5 h-5 sm:w-6 sm:h-6 bg-accent-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-accent-500 text-xs font-bold">1</span>
              </div>
              <p className="text-white/70 text-xs sm:text-sm">Buy tokens launched on CULT </p>
            </div>
            <div className="flex items-start gap-2 sm:gap-3">
              <div className="w-5 h-5 sm:w-6 sm:h-6 bg-accent-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-accent-500 text-xs font-bold">2</span>
              </div>
              <p className="text-white/70 text-xs sm:text-sm">Hold positions for extended periods</p>
            </div>
            <div className="flex items-start gap-2 sm:gap-3">
              <div className="w-5 h-5 sm:w-6 sm:h-6 bg-accent-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-accent-500 text-xs font-bold">3</span>
              </div>
              <p className="text-white/70 text-xs sm:text-sm">Build your reputation score through consistent trading</p>
            </div>
          </div>
        </div>

        <a href="/guide" className="block">
          <HoverButton className="w-full bg-accent-500 hover:bg-accent-600 text-black font-semibold text-sm sm:text-base py-3 sm:py-4 px-4">
            Learn How to Become Diamond Hands
          </HoverButton>
        </a>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-primary-500 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">Eligibility Dialog Preview</h1>
          <p className="text-white/60 text-lg">Preview of all three eligibility states</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Eligible State */}
          <div className="bg-primary-300 border border-white/20 rounded-lg p-8">
            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-white mb-2">Eligible State</h2>
              <p className="text-white/60 text-sm">User is a diamond hands holder</p>
            </div>
            <EligibleState />
          </div>

          {/* Already Pre-bought State */}
          <div className="bg-primary-300 border border-white/20 rounded-lg p-8">
            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-white mb-2">Already Pre-bought</h2>
              <p className="text-white/60 text-sm">User already used diamond hands status</p>
            </div>
            <AlreadyClaimedState />
          </div>

          {/* Not Eligible State */}
          <div className="bg-primary-300 border border-white/20 rounded-lg p-8">
            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-white mb-2">Not Eligible</h2>
              <p className="text-white/60 text-sm">User needs to build reputation</p>
            </div>
            <NotEligibleState />
          </div>
        </div>

        <div className="text-center mt-12 mb-16">
          <p className="text-white/50 text-sm">
            These are the three states users will see when clicking &quot;Check Eligibility&quot;
          </p>
        </div>

        {/* Pre-buy Dialog States */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">Pre-buy Dialog Preview</h1>
          <p className="text-white/60 text-lg">Preview of all three pre-buy eligibility states</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Pre-buy Eligible State */}
          <div className="bg-primary-300 border border-white/20 rounded-lg p-8">
            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-white mb-2">Pre-buy Eligible</h2>
              <p className="text-white/60 text-sm">User can pre-buy tokens</p>
            </div>
            <PrebuyEligibleState />
          </div>

          {/* Pre-buy Already Claimed State */}
          <div className="bg-primary-300 border border-white/20 rounded-lg p-8">
            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-white mb-2">✅ Already Pre-bought</h2>
              <p className="text-white/60 text-sm">User already pre-bought tokens</p>
            </div>
            <PrebuyAlreadyClaimedState />
          </div>

          {/* Pre-buy Not Eligible State */}
          <div className="bg-primary-300 border border-white/20 rounded-lg p-8">
            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-white mb-2">Pre-buy Not Eligible</h2>
              <p className="text-white/60 text-sm">User needs to build reputation</p>
            </div>
            <PrebuyNotEligibleState />
          </div>
        </div>

        <div className="text-center mt-12 mb-16">
          <p className="text-white/50 text-sm">
            These are the three states users will see when clicking &quot;Pre-buy&quot; button
          </p>
        </div>

        {/* Pre-buy Action Dialog - What happens after clicking Pre-buy Now */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">After Clicking &quot;Pre-buy Now&quot;</h1>
          <p className="text-white/60 text-lg">The actual pre-buy interface that opens next</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {/* Pre-buy Interface - Can Pre-buy */}
          <div className="bg-primary-300 border border-white/20 rounded-lg p-8">
            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-white mb-2">Pre-buy Interface - Available</h2>
              <p className="text-white/60 text-sm">User can pre-buy their token allocation</p>
            </div>
            <PrebuyInterfaceCanClaim />
          </div>

          {/* Pre-buy Interface - Already Pre-bought */}
          <div className="bg-primary-300 border border-white/20 rounded-lg p-8">
            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-white mb-2">Pre-buy Interface - Complete</h2>
              <p className="text-white/60 text-sm">User already pre-bought their allocation</p>
            </div>
            <PrebuyInterfaceAlreadyClaimed />
          </div>
        </div>

        <div className="text-center mt-12">
          <p className="text-white/50 text-sm">
            This is what users see after clicking &quot;Pre-buy Now&quot; from the eligible state
          </p>
        </div>
      </div>
    </div>
  );
};

export default EligibilityPreview;