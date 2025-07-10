"use client";

import React, { useRef } from "react";
import LaunchToken from "./LaunchToken";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { SplitText } from "gsap/all";

const HeroSectionCopy = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const homeHeading = SplitText.create("h1", {
        type: "words",
        mask: "words",
      });

      gsap
        .timeline({
          defaults: {
            ease: "secondary",
            duration: 0.7,
          },
        })
        .set("h1", {
          display: "block",
        })
        .from(homeHeading.words, {
          y: "300%",
          stagger: 0.08,
        })
        .to(
          "p",
          {
            opacity: 1,
          },
          0.3,
        )
        .to(
          "a",
          {
            scale: 1,
            transformOrigin: "bottom",
          },
          0.3,
        );
    },
    {
      scope: containerRef,
    },
  );

  return (
    <div
      ref={containerRef}
      className="flex flex-col gap-[1rem] md:gap-[1.6rem] px-[var(--container-px)] my-auto text-center items-center md:text-left md:items-start"
    >
      <h1 className="h1 hidden">
        The First
        <span className="text-accent-500"> Cult Tokens </span>
        <br />
        platform on Monad.
      </h1>
      <p className="font-medium text-white/60 opacity-0 w-4/5 md:w-3/5">
        Your ultimate destination for meme coins. Join the fun and explore the latest trends in the crypto world!
      </p>
      <LaunchToken className="scale-0" />
    </div>
  );
};

export default HeroSectionCopy;
