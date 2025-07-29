"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next-nprogress-bar";
import { useTour } from "./TourContext";
import { HelpCircle, Sparkles } from "lucide-react";
import { useOnboardingComplete } from "~~/hooks/useOnboardingComplete";

const TourFloatingButton: React.FC = () => {
  const { restartTour, tourState } = useTour();
  const router = useRouter();
  const { justCompletedOnboarding } = useOnboardingComplete();
  const [isVisible, setIsVisible] = useState(false);
  const [isPulsing, setIsPulsing] = useState(false);

  useEffect(() => {
    // Show button for users who haven't taken the tour yet
    const hasCompletedTour = localStorage.getItem("cult-tour-state");
    const hasSeenWelcome = localStorage.getItem("cult-welcome-banner-seen");

    if (!hasCompletedTour) {
      setIsVisible(true);
      
      // If user just completed onboarding, make it pulse for attention
      if (justCompletedOnboarding || !hasSeenWelcome) {
        setIsPulsing(true);
        // Stop pulsing after 10 seconds
        const timer = setTimeout(() => {
          setIsPulsing(false);
        }, 10000);
        return () => clearTimeout(timer);
      }
    }
  }, [justCompletedOnboarding]);

  const handleStartTour = async () => {
    setIsPulsing(false);

    const isHomePage = typeof window !== "undefined" && window.location.pathname === "/";

    if (isHomePage) {
      // Already on home page, start tour directly
      restartTour();
    } else {
      // Mark intent to start tour after redirect
      try {
        localStorage.setItem("cult-start-tour", "true");
      } catch (e) {
        // ignore if storage unavailable
      }

      // Redirect to home page first
      try {
        await router.push("/");
      } catch (e) {
        console.error("Failed to navigate to '/' before starting tour", e);
        // Fallback – start tour on current page
        restartTour();
      }
    }
  };

  // Don't show if tour is active or button is not visible
  if (!isVisible || tourState.isActive) {
    return null;
  }

  return (
    <div className="fixed bottom-6 left-6 z-50 sm:bottom-6 sm:left-6 hidden sm:block">
      <button
        onClick={handleStartTour}
        className={`group relative bg-gradient-to-br from-accent-500 to-accent-600 hover:from-accent-400 hover:to-accent-500 text-black font-semibold px-3 py-2 sm:px-4 sm:py-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 flex items-center gap-1 sm:gap-2 ${
          isPulsing ? 'animate-pulse' : ''
        }`}
        aria-label="Start platform tour"
      >
        {/* Pulsing ring for new users */}
        {isPulsing && (
          <div className="absolute inset-0 rounded-full bg-accent-500/30 animate-ping"></div>
        )}
        
        <div className="relative flex items-center gap-1 sm:gap-2">
          <HelpCircle className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="text-xs sm:text-sm font-medium">Tour</span>
          {isPulsing && (
            <Sparkles className="w-3 h-3 sm:w-4 sm:h-4 animate-bounce" />
          )}
        </div>

        {/* Tooltip */}
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-slate-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none">
          Learn how CULT works
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-slate-900"></div>
        </div>
      </button>
    </div>
  );
};

export default TourFloatingButton;