"use client";

import React, { useEffect, useState } from "react";
import Onboarding from "./Onboarding";
import { useRouter } from "next-nprogress-bar";

// Mobile detection utility
const isMobileDevice = () => {
  if (typeof window === "undefined") return false;
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth <= 768;
};

// Mobile Coming Soon Component
const MobileComingSoon = () => (
  <div className="min-h-screen bg-primary-500 flex items-center justify-center px-6 py-8">
    <div className="max-w-md mx-auto text-center space-y-8">
      {/* Icon */}
      <div className="w-20 h-20 mx-auto bg-accent-500/10 border border-accent-500/30 rounded-2xl flex items-center justify-center">
        <svg
          className="w-10 h-10 text-accent-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
          />
        </svg>
      </div>

      {/* Content */}
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-white">Mobile Version Coming Soon</h1>
        <p className="text-white/70 text-base leading-relaxed">
          We're working hard to bring you an optimized mobile experience. The mobile version of CULT will be available very soon.
        </p>
        <p className="text-white/60 text-sm">
          For the best experience, please visit us on desktop.
        </p>
      </div>

      {/* Info Section */}
      <div className="bg-white/5 border border-white/10 rounded-lg p-4">
        <p className="text-white/80 text-sm font-medium mb-2">Coming Features:</p>
        <ul className="text-white/60 text-xs space-y-1">
          <li>• Optimized mobile interface</li>
          <li>• Touch-friendly trading</li>
          <li>• Mobile wallet integration</li>
          <li>• Responsive token charts</li>
        </ul>
      </div>
    </div>
  </div>
);

const ONBOARDINGS = [
  {
    text: "The holders. The risk-takers. The ones who see value where others see noise. Cult Recognizes you, We Value You.",
    sprite: "sprite-coin",
    imgPos: "right",
    showFlowchart: undefined,
  },
  {
    text: "Climb the leaderboards not with luck, or insider connects but with your Reputation. Higher score gives you a higher chance to get into the diamond hands list that refreshes every day.",
    sprite: "sprite-trophy",
    imgPos: "left",
    showFlowchart: undefined,
  },
  {
    text: "Diamond handers get early access to tokens before the rest of the world catches on. Be a Diamond Hander. We Welcome You To Cult",
    sprite: "sprite-smile",
    imgPos: "center",
    showFlowchart: undefined,
  },
];

const Onboardings = () => {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showMobileMessage, setShowMobileMessage] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Detect mobile device
    setIsMobile(isMobileDevice());
    
    // Check if onboarding cookie exists
    const hasSeen = document.cookie.includes("hasSeenOnboarding=true");
    if (!hasSeen) {
      setShowOnboarding(true);
    } else {
      router.push("/"); // Already seen onboarding
    }
  }, [router]);

  const activeOnboarding = ONBOARDINGS[currentStep];

  const handleNextStep = () => {
    if (currentStep === ONBOARDINGS.length - 1) {
      // ✅ Set cookie
      document.cookie = "hasSeenOnboarding=true; path=/; max-age=31536000"; // 1 year
      
      // Check if mobile - show mobile message instead of redirecting
      if (isMobile) {
        setShowOnboarding(false);
        setShowMobileMessage(true);
        return;
      }
      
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
      {showMobileMessage && <MobileComingSoon />}
      {showOnboarding && (
        <Onboarding
          handleNextStep={handleNextStep}
          text={activeOnboarding.text}
          sprite={activeOnboarding.sprite}
          currentStep={currentStep + 1}
          imgPos={activeOnboarding.imgPos}
          showFlowchart={activeOnboarding.showFlowchart}
        />
      )}
      {isTransitioning && <div className="min-h-screen w-full fixed bg-accent-500 z-[999999] top-0"></div>}
    </div>
  );
};

export default Onboardings;
