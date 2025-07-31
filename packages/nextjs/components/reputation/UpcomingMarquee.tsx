"use client";

import React from "react";
import UpcomingToken from "./UpcomingToken";
import { getUpcomingTokens } from "~~/constants/upcomingToken";

const UpcomingMarquee = () => {
  const upcomingTokens = getUpcomingTokens();

  return (
    <div className="w-full">
      {/* Mobile: Horizontal scroll with better spacing */}
      <div className="block md:hidden">
        <div className="overflow-x-auto scrollbar-hide">
          <div className="flex gap-[1.2rem] pb-[1rem] pl-[0.4rem] pr-[1.6rem]" style={{ width: `${upcomingTokens.length * 320}px` }}>
            {upcomingTokens.map((token) => (
              <div key={token.id} className="flex-shrink-0 w-[300px]">
                <UpcomingToken tokenData={token} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tablet: 2 columns with horizontal scroll if needed */}
      <div className="hidden md:block lg:hidden">
        <div className="overflow-x-auto scrollbar-custom">
          <div className="flex gap-[1.4rem] pb-[1rem] min-w-max">
            {upcomingTokens.map((token) => (
              <div key={token.id} className="flex-shrink-0 w-[340px]">
                <UpcomingToken tokenData={token} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Desktop: Horizontal scroll with custom scrollbar - Match featured token size */}
      <div className="hidden lg:block">
        <div className="overflow-x-auto scrollbar-custom">
          <div className="flex gap-[1.6rem] pb-[1rem] min-w-max">
            {upcomingTokens.map((token) => (
              <div key={token.id} className="flex-shrink-0 w-[380px]">
                <UpcomingToken tokenData={token} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UpcomingMarquee;
