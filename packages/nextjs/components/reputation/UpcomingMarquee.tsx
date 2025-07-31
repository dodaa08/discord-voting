"use client";

import React from "react";
import UpcomingToken from "./UpcomingToken";
import { getUpcomingTokens } from "~~/constants/upcomingToken";

const UpcomingMarquee = () => {
  const upcomingTokens = getUpcomingTokens();

  return (
    <div className="w-full">
      {/* Unified horizontal scroll for all screen sizes */}
      <div className="overflow-x-auto scrollbar-hide lg:scrollbar-custom">
        <div className="flex gap-[1.2rem] sm:gap-[1.4rem] lg:gap-[1.6rem] pb-[1rem] min-w-max">
          {upcomingTokens.map((token) => (
            <div 
              key={token.id} 
              className="flex-shrink-0 w-[280px] sm:w-[320px] md:w-[340px] lg:w-[360px] xl:w-[380px]"
            >
              <UpcomingToken tokenData={token} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default UpcomingMarquee;
