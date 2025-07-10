"use client";

import { usePathname } from "next/navigation";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { CustomEase, ScrambleTextPlugin, ScrollTrigger, SplitText } from "gsap/all";

gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin, CustomEase);

// Register a custom ease named "primary"
CustomEase.create("primary", "0.83, 0, 0.17, 1");
CustomEase.create("secondary", "0.16, 1, 0.3, 1");

const InitAnimation = () => {
  const pathname = usePathname();
  useGSAP(
    () => {
      gsap.config({
        nullTargetWarn: false,
      });

      const splitLines = SplitText.create(".split-lines", {
        type: "lines",
        mask: "lines",
      });

      const splitWords = SplitText.create(".split-words", {
        type: "words",
        mask: "words",
        wordsClass: "word",
      });

      const splitChars = SplitText.create(".split-chars", {
        type: "chars",
        mask: "chars",
      });

      gsap.from(splitLines.lines, {
        y: "100%",
        ease: "secondary",
        stagger: 0.1,
      });

      gsap.from(splitWords.words, {
        y: "300%",
        ease: "secondary",
        stagger: 0.08,
        duration: 0.7,
      });

      gsap.from(splitChars.chars, {
        y: "100%",
        ease: "expo",
        stagger: 0.05,
      });

      if (!document.querySelector(".home-hero")) return;

      const h = gsap.utils.selector(".home-hero");

      const homeHeading = SplitText.create(h("h1"), {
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
        .set(h("h1"), {
          display: "block",
        })
        .from(homeHeading.words, {
          y: "300%",
          stagger: 0.08,
        })
        .to(
          h("p"),
          {
            opacity: 1,
          },
          0.3,
        )
        .to(
          h("a"),
          {
            scale: 1,
            transformOrigin: "bottom",
          },
          0.3,
        );
    },
    {
      dependencies: [pathname],
    },
  );
  return <></>;
};

export default InitAnimation;
