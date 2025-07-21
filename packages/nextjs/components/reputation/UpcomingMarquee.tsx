"use client";

import React, { useRef } from "react";
import UpcomingToken from "./UpcomingToken";
import { useGSAP } from "@gsap/react";
import { horizontalLoop } from "~~/lib/gsap/utils";

const UpcomingMarquee = () => {
  const containerRef = useRef(null);
  useGSAP(
    () => {
      horizontalLoop(".card", {
        paused: false,
        repeat: -1,
        paddingRight: "16px",
      });
    },
    { scope: containerRef },
  );

  return (
    <div ref={containerRef}>
      <div className="flex items-center overflow-hidden gap-[0.8rem] sm:gap-[1.6rem]" data-fade-x="2">
        {[...new Array(12)].map((_, i) => (
          <div key={i} className="card">
            <UpcomingToken className="shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default UpcomingMarquee;
