"use client";

import React from "react";
import UpcomingToken from "./UpcomingToken";
import BlurredUpcomingToken from "./BlurredUpcomingToken";

const UpcomingMarquee = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-[1.6rem] justify-items-center">
      <UpcomingToken />
      {/* Blurred placeholder tokens for anticipation */}
      {[...Array(3)].map((_, index) => (
        <BlurredUpcomingToken key={`homepage-blurred-${index}`} />
      ))}
    </div>
  );
};

export default UpcomingMarquee;
