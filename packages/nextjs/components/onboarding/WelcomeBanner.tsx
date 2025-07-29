"use client";

import React, { useEffect, useState } from "react";
import { useTour } from "./TourContext";
import { Sparkles, X } from "lucide-react";
import { useOnboardingComplete } from "~~/hooks/useOnboardingComplete";

const WelcomeBanner: React.FC = () => {
  const { restartTour, tourState } = useTour();
  const { justCompletedOnboarding } = useOnboardingComplete();
  const [isVisible, setIsVisible] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    // Show banner only for users who just completed onboarding and reached platform
    const hasSeenWelcome = localStorage.getItem("cult-welcome-banner-seen");
    const hasCompletedTour = localStorage.getItem("cult-tour-state");

    // Only show if user just completed onboarding and hasn't seen welcome banner or completed tour
    // Note: We don't check tourDismissed here because that would prevent new users from seeing the welcome banner
    if (justCompletedOnboarding && !hasSeenWelcome && !hasCompletedTour) {
      // Small delay to let page load and feel natural
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [justCompletedOnboarding]);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsVisible(false);
      localStorage.setItem("cult-welcome-banner-seen", "true");
      localStorage.setItem("cult-tour-dismissed", "true"); // Prevent any future tour prompts
    }, 300);
  };

  const handleTakeTour = () => {
    handleClose();
    setTimeout(() => {
      restartTour();
    }, 400);
  };

  // Don't show if tour is active or banner is not visible
  if (!isVisible || tourState.isActive) {
    return null;
  }

  return (
    <div
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 ${isClosing ? "translate-y-[-100%] opacity-0" : "translate-y-0 opacity-100"}`}
    >
      <div className="bg-gradient-to-r from-accent-500/20 via-accent-500/15 to-accent-500/20 border-b-2 border-accent-500/40 backdrop-blur-md shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4 sm:py-5">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-accent-500 to-accent-600 rounded-full flex items-center justify-center flex-shrink-0 animate-pulse">
                <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-black" />
              </div>
              <div className="flex flex-col gap-1">
                <p className="text-white font-bold text-base sm:text-lg">
                   Welcome to <span className="text-accent-500">CULT</span>!
                </p>
                <p className="text-white/80 text-sm sm:text-base font-medium">
                  Take our <span className="text-accent-500">2-minute tour</span> to learn how everything works
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <button
                onClick={handleTakeTour}
                className="bg-gradient-to-r from-accent-500 to-accent-600 hover:from-accent-400 hover:to-accent-500 text-black font-bold px-3 py-2 sm:px-6 sm:py-3 rounded-full text-xs sm:text-base transition-all duration-200 hover:scale-105 shadow-lg hover:shadow-xl flex items-center gap-1 sm:gap-2 flex-shrink-0"
              >
                <Sparkles className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden xs:inline">Start Tour</span>
                <span className="xs:hidden">Tour</span>
              </button>
              <button
                onClick={handleClose}
                className="p-1.5 sm:p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-full transition-colors flex-shrink-0"
                aria-label="Close welcome banner"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeBanner;
