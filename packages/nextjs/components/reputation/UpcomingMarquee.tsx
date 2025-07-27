"use client";

import React from "react";
import UpcomingToken from "./UpcomingToken";
import BlurredUpcomingToken from "./BlurredUpcomingToken";

const UpcomingMarquee = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-[1.6rem]">
      <UpcomingToken />
      {/* Blurred placeholder tokens for anticipation */}
      {[...Array(3)].map((_, index) => (
        <BlurredUpcomingToken key={`homepage-blurred-${index}`} />
      ))}
    </div>
  );
};

export default UpcomingMarquee;
