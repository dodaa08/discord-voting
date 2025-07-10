"use client";

import React, { useRef } from "react";
import TrendingTokenCard from "./TrendingTokenCard";
import { useGSAP } from "@gsap/react";
import { useQuery } from "@tanstack/react-query";
import gsap from "gsap";
import { fetchTrendingTokensData } from "~~/graphql/graphQlClient2";
import { horizontalLoop } from "~~/lib/gsap/utils";

const ITEMS_PER_PAGE = 12;

const TrendingTokens = () => {
  const { data: tokenListData, isLoading } = useQuery({
    queryKey: ["topCoins"],
    queryFn: () =>
      fetchTrendingTokensData(undefined, {
        offset: 0,
        limit: ITEMS_PER_PAGE,
      }),
  });

  const containerRef = useRef<HTMLElement>(null);
  const loopTimelineRef = useRef<gsap.core.Timeline>(gsap.timeline({}));

  useGSAP(
    () => {
      loopTimelineRef.current = horizontalLoop(".trending-card", {
        paused: false,
        repeat: -1,
        speed: 1.25,
        paddingRight: "48px",
      });
    },
    {
      scope: containerRef,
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
    <section ref={containerRef} className="relative z-10">
      <div className="absolute inset-0 bg-[url(/3d-grid.png)] bg-cover hidden md:block h-[130rem]"></div>
      <h2 className="h2 text-center mb-[4.8rem] split-words">
        Trending<span className="text-accent-500"> Cult</span>
      </h2>
      <div onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave} className="flex items-center">
        {tokenListData &&
          tokenListData.cultTokens.map((token, i) => (
            <div key={i} className="mx-[1.2rem] md:mx-[2.4rem] trending-card">
              <TrendingTokenCard token={token} isLoading={isLoading} />
            </div>
          ))}
      </div>
    </section>
  );
};

export default TrendingTokens;
