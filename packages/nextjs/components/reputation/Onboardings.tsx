"use client";

import React, { useEffect, useState } from "react";
import Onboarding from "./Onboarding";
import { useRouter } from "next-nprogress-bar";

// Mobile coming soon removed - mobile is now fully supported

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
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Add a small delay to ensure proper hydration
    const checkOnboarding = () => {
      try {
        // Check if onboarding cookie exists
        const hasSeen = document.cookie.includes("hasSeenOnboarding=true");
        if (!hasSeen) {
          setShowOnboarding(true);
        } else {
          // Use replace instead of push to avoid back button issues
          window.location.replace("/");
        }
      } catch (error) {
        console.error("Error checking onboarding status:", error);
        // Default to showing onboarding if there's an error
        setShowOnboarding(true);
      } finally {
        setIsLoading(false);
      }
    };

    // Small delay to ensure proper hydration on mobile
    const timer = setTimeout(checkOnboarding, 150);
    return () => clearTimeout(timer);
  }, [router]);

  const activeOnboarding = ONBOARDINGS[currentStep];

  const handleNextStep = () => {
    if (currentStep === ONBOARDINGS.length - 1) {
      // ✅ Set cookie
      document.cookie = "hasSeenOnboarding=true; path=/; max-age=31536000"; // 1 year
      
      // Redirect to main platform (mobile is now fully supported)
      // Use replace to avoid back button issues
      window.location.replace("/");
      return;
    }

    setIsTransitioning(true);
    setCurrentStep(step => step + 1);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 100); // match any CSS transitions
  };

  // Show loading state while checking onboarding status
  if (isLoading) {
    return (
      <div className="min-h-screen w-full bg-primary-800 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-accent-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/60 text-sm">Checking onboarding status...</p>
        </div>
      </div>
    );
  }

  // If not showing onboarding and not loading, something went wrong
  if (!showOnboarding && !isLoading) {
    return (
      <div className="min-h-screen w-full bg-primary-800 flex items-center justify-center">
        <div className="text-center">
          <p className="text-white/60 text-sm">Redirecting...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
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
