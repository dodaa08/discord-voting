"use client";

import React, { useRef } from "react";
import ComingSoonToken from "./ComingSoonToken";
import { useGSAP } from "@gsap/react";
import { useQuery } from "@tanstack/react-query";
import gsap from "gsap";
import { fetchUpcomingTokens } from "~~/graphql/graphQlClient2";
import { horizontalLoop, verticalLoop } from "~~/lib/gsap/utils";
import { cn } from "~~/lib/utils";

const ComingSoonTokens = ({
  speed = 1,
  reversed = false,
  direction = "vertical",
  className,
}: {
  speed?: number;
  reversed?: boolean;
  direction?: "vertical" | "horizontal";
  className?: string;
}) => {
  const { data, isLoading } = useQuery({
    queryKey: ["upcoming"],
    queryFn: async () => {
      return await fetchUpcomingTokens(undefined);
    },
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const loopTimelineRef = useRef<gsap.core.Timeline>(gsap.timeline({}));

  useGSAP(
    () => {
      if (!data) return;
      if (direction === "vertical") {
        loopTimelineRef.current = verticalLoop(".coming-soon-card", {
          paused: false,
          repeat: -1,
          speed,
          paddingBottom: "48px",
          reversed,
        });
      }
      if (direction === "horizontal") {
        loopTimelineRef.current = horizontalLoop(".coming-soon-card", {
          paused: false,
          repeat: -1,
          speed,
          paddingRight: "48px",
          reversed,
        });
      }
    },
    {
      scope: containerRef,
      dependencies: [data],
    },
  );

  const handleMouseEnter = function () {
    gsap.to(loopTimelineRef.current, {
      timeScale: 0,
      overwrite: true,
      duration: 0.7,
      ease: "power2.inOut",
    });
  };

  const handleMouseLeave = function () {
    gsap.to(loopTimelineRef.current, {
      timeScale: 1,
      overwrite: true,
    });
  };

  return (
    <div
      className={cn("flex flex-col items-center gap-[2.4rem]", className, direction === "horizontal" && "flex-row")}
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {data &&
        [...data, ...data].map((token, i) => (
          <div key={i} className="coming-soon-card w-fit">
            <ComingSoonToken token={token} isLoading={isLoading} />
          </div>
        ))}
    </div>
  );
};

export default ComingSoonTokens;
