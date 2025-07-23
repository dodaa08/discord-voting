"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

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
    if (savedTourState) {
      const parsed = JSON.parse(savedTourState);
      setTourState(prev => ({
        ...prev,
        hasCompletedTour: parsed.hasCompletedTour || false,
        isFirstVisit: parsed.isFirstVisit || false,
      }));
    }
  }, []);

  // Auto-start tour for first-time visitors (only if they haven't seen the welcome banner)
  useEffect(() => {
    const hasSeenWelcome = localStorage.getItem("cult-welcome-banner-seen");
    
    // Only auto-start if it's truly a first visit and they haven't seen the welcome banner
    if (tourState.isFirstVisit && !tourState.hasCompletedTour && !hasSeenWelcome) {
      // Longer delay to let welcome banner show first
      const timer = setTimeout(() => {
        // Double-check they haven't dismissed the banner or started tour manually
        const currentWelcomeState = localStorage.getItem("cult-welcome-banner-seen");
        if (!currentWelcomeState) {
          startTour();
        }
      }, 5000); // 5 seconds to give time for welcome banner interaction
      return () => clearTimeout(timer);
    }
  }, [tourState.isFirstVisit, tourState.hasCompletedTour]);

  const saveTourState = (newState: Partial<TourState>) => {
    const updatedState = { ...tourState, ...newState };
    localStorage.setItem("cult-tour-state", JSON.stringify({
      hasCompletedTour: updatedState.hasCompletedTour,
      isFirstVisit: updatedState.isFirstVisit,
    }));
    setTourState(updatedState);
  };

  const startTour = () => {
    console.log("Starting tour...");
    setTourState(prev => ({
      ...prev,
      isActive: true,
      currentStep: 0,
    }));
  };

  const skipTour = () => {
    console.log("Tour skipped by user");
    saveTourState({
      isActive: false,
      hasCompletedTour: true, // Mark as completed even if skipped
      isFirstVisit: false,
    });
    
    // Also mark welcome banner as seen if user skips tour
    localStorage.setItem("cult-welcome-banner-seen", "true");
  };

  const restartTour = () => {
    console.log("Restarting tour...");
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
    console.log("Tour completed successfully");
    saveTourState({
      isActive: false,
      hasCompletedTour: true,
      isFirstVisit: false,
    });
    
    // Also mark welcome banner as seen if user completes tour
    localStorage.setItem("cult-welcome-banner-seen", "true");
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