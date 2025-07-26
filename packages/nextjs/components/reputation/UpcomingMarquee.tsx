"use client";

import React from "react";
import UpcomingToken from "./UpcomingToken";
import BlurredUpcomingToken from "./BlurredUpcomingToken";

const UpcomingMarquee = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-[1.6rem] mx-auto w-fit">
      <UpcomingToken className="mx-auto" />
      {/* Blurred placeholder tokens for anticipation */}
      {[...Array(3)].map((_, index) => (
        <BlurredUpcomingToken key={`homepage-blurred-${index}`} className="mx-auto" />
      ))}
    </div>
  );
};

export default UpcomingMarquee;
