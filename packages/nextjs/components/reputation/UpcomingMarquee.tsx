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
              className="flex-shrink-0 w-[220px] sm:w-[240px] md:w-[260px] lg:w-[280px] xl:w-[300px]"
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
