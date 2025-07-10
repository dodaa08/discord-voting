"use client";

import React, { useRef } from "react";
import { useAuth } from "../AuthProvider";
import { useGSAP } from "@gsap/react";
import { usePrivy } from "@privy-io/react-auth";
import { horizontalLoop } from "~~/lib/gsap/utils";

const Banner = () => {
  const containerRef = useRef(null);
  const { isMetaMaskUnlocked } = useAuth();
  const { user, ready } = usePrivy();

  // Don't show banner if:
  // - Privy is not ready
  // - No user is logged in
  // - Still checking MetaMask status
  // - MetaMask IS unlocked (no need to show warning)
  const shouldShowBanner = ready && user && !isMetaMaskUnlocked;

  useGSAP(
    () => {
      if (shouldShowBanner) {
        horizontalLoop(".banner-item", {
          paused: false,
          repeat: -1,
          paddingRight: "16px",
        });
      }
    },
    {
      scope: containerRef,
      dependencies: [shouldShowBanner], // Re-run when banner visibility changes
    },
  );

  if (!shouldShowBanner) {
    return null;
  }

  return (
    <div
      className="flex items-center gap-[1.6rem] md:py-[0.8rem] py-[0.4rem] bg-accent-500 text-black fixed top-0 md:text-[1.4rem] text-[0.8rem] z-[9999]"
      ref={containerRef}
    >
      {[...new Array(12)].map((_, i) => (
        <div key={i} className="flex items-center banner-item gap-[1.6rem]">
          <p className="whitespace-nowrap">Metamask extension is not unlocked</p>
          <span>•</span>
        </div>
      ))}
    </div>
  );
};

export default Banner;
