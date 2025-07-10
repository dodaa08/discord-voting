"use client";

import React, { useEffect, useState } from "react";
import Onboarding from "./Onboarding";
import { useRouter } from "next-nprogress-bar";

const ONBOARDINGS = [
  {
    text: "Hold tokens to grow your reputation — the more and longer you hold, the higher your score climbs, boosting your chances of receiving exclusive airdrops for new tokens. It’s not just about holding; it’s about loyalty.",
    imgSrc: "/onboarding-1.png",
    imgPos: "right",
  },
  {
    text: "Climb the leaderboard by increasing your reputation score. Your score grows the longer and more tokens you hold — the higher it gets, the better your chances of receiving airdrops",
    imgSrc: "/onboarding-2.png",
    imgPos: "left",
  },
  {
    text: "Hold your tokens, build your reputation, and earn early access to airdrops from upcoming tokens before the rest of the world catches on",
    imgSrc: "/onboarding-3.png",
    imgPos: "center",
  },
];

const Onboardings = () => {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    // Check if onboarding cookie exists
    const hasSeen = document.cookie.includes("hasSeenOnboarding=true");
    if (!hasSeen) {
      setShowOnboarding(true);
    } else {
      router.push("/"); // Already seen onboarding
    }

    // Preload images
    ONBOARDINGS.forEach(({ imgSrc }) => {
      const img = new Image();
      img.src = imgSrc;
    });
  }, [router]);

  const activeOnboarding = ONBOARDINGS[currentStep];

  const handleNextStep = () => {
    if (currentStep === ONBOARDINGS.length - 1) {
      // ✅ Set cookie
      document.cookie = "hasSeenOnboarding=true; path=/; max-age=31536000"; // 1 year
      router.push("/");
      return;
    }

    setIsTransitioning(true);
    setCurrentStep(step => step + 1);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 100); // match any CSS transitions
  };

  return (
    <div>
      {showOnboarding && (
        <Onboarding
          handleNextStep={handleNextStep}
          text={activeOnboarding.text}
          imgSrc={activeOnboarding.imgSrc}
          currentStep={currentStep + 1}
          imgPos={activeOnboarding.imgPos}
        />
      )}
      {isTransitioning && <div className="min-h-screen w-full fixed bg-accent-500 z-[999999] top-0"></div>}
    </div>
  );
};

export default Onboardings;
