"use client";

import React, { ReactNode, createContext, useContext, useEffect, useState } from "react";

interface TourState {
  isActive: boolean;
  currentStep: number;
  hasCompletedTour: boolean;
  isFirstVisit: boolean;
}

interface TourContextType {
  tourState: TourState;
  startTour: () => void;
  skipTour: () => void;
  restartTour: () => void;
  setTourStep: (step: number) => void;
  completeTour: () => void;
}

const TourContext = createContext<TourContextType | undefined>(undefined);

export const useTour = () => {
  const context = useContext(TourContext);
  if (!context) {
    throw new Error("useTour must be used within a TourProvider");
  }
  return context;
};

interface TourProviderProps {
  children: ReactNode;
}

export const TourProvider: React.FC<TourProviderProps> = ({ children }) => {
  const [tourState, setTourState] = useState<TourState>({
    isActive: false,
    currentStep: 0,
    hasCompletedTour: false,
    isFirstVisit: true,
  });

  // Load tour state from localStorage on mount
  useEffect(() => {
    const savedTourState = localStorage.getItem("cult-tour-state");
    const hasCompletedOnboarding = document.cookie.includes("hasSeenOnboarding=true");
    const isOnPlatformPage =
      typeof window !== "undefined" &&
      window.location.pathname.startsWith("/") &&
      !window.location.pathname.includes("/onboarding");

    if (savedTourState) {
      const parsed = JSON.parse(savedTourState);
      setTourState(prev => ({
        ...prev,
        hasCompletedTour: parsed.hasCompletedTour || false,
        isFirstVisit: parsed.isFirstVisit || false,
      }));
    } else if (hasCompletedOnboarding && isOnPlatformPage) {
      // User completed onboarding but no tour state exists = first platform visit
      setTourState(prev => ({
        ...prev,
        isFirstVisit: true,
        hasCompletedTour: false,
      }));
    }
  }, []);

  // Start tour automatically if intent flag is set (e.g., after redirect from another page)
  useEffect(() => {
    if (typeof window === "undefined") return;

    const shouldStart = localStorage.getItem("cult-start-tour");
    if (shouldStart) {
      // Remove flag to avoid repeated auto-starts
      localStorage.removeItem("cult-start-tour");
      startTour();
    }
  }, []);

  // Removed auto-start tour logic - tour only starts from welcome banner or manual trigger

  const saveTourState = (newState: Partial<TourState>) => {
    const updatedState = { ...tourState, ...newState };
    localStorage.setItem(
      "cult-tour-state",
      JSON.stringify({
        hasCompletedTour: updatedState.hasCompletedTour,
        isFirstVisit: updatedState.isFirstVisit,
      }),
    );
    setTourState(updatedState);
  };

  const startTour = () => {
    setTourState(prev => ({
      ...prev,
      isActive: true,
      currentStep: 0,
    }));
  };

  const skipTour = () => {
    saveTourState({
      isActive: false,
      hasCompletedTour: true, // Mark as completed even if skipped
      isFirstVisit: false,
    });

    // Mark welcome banner as seen and prevent any future tour prompts
    localStorage.setItem("cult-welcome-banner-seen", "true");
    localStorage.setItem("cult-tour-dismissed", "true");
  };

  const restartTour = () => {
    setTourState(prev => ({
      ...prev,
      isActive: true,
      currentStep: 0,
    }));
  };

  const setTourStep = (step: number) => {
    setTourState(prev => ({
      ...prev,
      currentStep: step,
    }));
  };

  const completeTour = () => {
    saveTourState({
      isActive: false,
      hasCompletedTour: true,
      isFirstVisit: false,
    });

    // Mark welcome banner as seen and tour as completed
    localStorage.setItem("cult-welcome-banner-seen", "true");
    localStorage.setItem("cult-tour-dismissed", "true");
  };

  return (
    <TourContext.Provider
      value={{
        tourState,
        startTour,
        skipTour,
        restartTour,
        setTourStep,
        completeTour,
      }}
    >
      {children}
    </TourContext.Provider>
  );
};
