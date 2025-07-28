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
      <nav className="py-[calc(var(--container-py)*2)] px-[var(--container-px)] flex items-center justify-between sm:hidden">
        {/* Left side - Logo */}
        <Link href="/" aria-label="Logo">
          <LogoLightTextSvg />
        </Link>
        
        {/* Right side - Wallet actions */}
        <div className="flex flex-col gap-2 items-end">
          {isWalletConnected ? (
            <>
              {/* Reputation Score - Mobile optimized */}
              <div className="scale-90 origin-right">
                <AirdropProbability />
              </div>
              {/* Check Eligibility Button - Mobile optimized */}
              <div className="scale-90 origin-right">
                <CheckEligibility />
              </div>
            </>
          ) : (
            <PrivyLoginButton />
          )}
        </div>
      </nav>
    </>
  );
}
