"use client";

import React, { useRef } from "react";
import { useGSAP } from "@gsap/react";
import {useUser} from "@account-kit/react"
import { horizontalLoop } from "~~/lib/gsap/utils";

const Banner = () => {
  const containerRef = useRef(null);
  const user= useUser();
  const shouldShowBanner = !user;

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
