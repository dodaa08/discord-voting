"use client";

import { useState } from "react";
import Link from "next/link";
import AirdropProbability from "../common/AirdropProbability";
import CheckEligibility from "../common/CheckEligibility";
import PrivyLoginButton from "../privy/PrivyLoginButton";
import { LogoLightTextSvg } from "~~/icons/logos";
import { usePrivy } from "@privy-io/react-auth";

export default function MobileTopbar() {
  const { authenticated, ready } = usePrivy();
  const isWalletConnected = authenticated && ready;

  return (
    <>
      <nav className="py-[calc(var(--container-py)*2)] px-[var(--container-px)] sm:hidden">
        {/* Top row - Logo and Wallet Connection */}
        <div className="flex items-center justify-between mb-3">
          <Link href="/" aria-label="Logo">
            <LogoLightTextSvg />
          </Link>
          
          {/* Always show wallet connection area */}
          <div className="flex items-center">
            <PrivyLoginButton />
          </div>
        </div>

        {/* Bottom row - Reputation Score and Check Eligibility (only when connected) */}
        {isWalletConnected && (
          <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/10">
            {/* Reputation Score - Full size on mobile */}
            <div className="flex-1" data-tour="reputation-score">
              <AirdropProbability />
            </div>
            
            {/* Check Eligibility Button - Full size on mobile */}
            <div className="flex-shrink-0">
              <CheckEligibility />
            </div>
          </div>
        )}
      </nav>
    </>
  );
}
