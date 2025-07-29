"use client";

import React, { useEffect, useState } from "react";
import { useTour } from "./TourContext";
import { getTourSteps, tourSteps } from "./TourSteps";
import { useMobileTour } from "~~/hooks/useMobileTour";
import Joyride, { CallBackProps, EVENTS, STATUS, ACTIONS } from "react-joyride";

const TourComponent: React.FC = () => {
  const { tourState, setTourStep, completeTour, skipTour } = useTour();
  const { config, getTourStyles, getMobileProps } = useMobileTour();
  const [dynamicSteps, setDynamicSteps] = useState(tourSteps);

  // Update steps when screen size changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setDynamicSteps(getTourSteps());
    }
  }, [config.isMobile, config.screenWidth]);

  const handleJoyrideCallback = (data: CallBackProps) => {
    const { status, type, index, action } = data;

    // Debug logging to understand what's happening
    console.log('Tour callback:', { status, type, index, action });

    if (type === EVENTS.STEP_AFTER) {
      setTourStep(index + 1);
      
      // Handle custom scrolling for mobile when moving to specific steps
      if (config.isMobile) {
        const nextIndex = index + 1;
        
        // Step 6 is the leaderboard step (0-indexed, so step 5 going to 6)
        if (nextIndex === 6) {
          // Scroll to leaderboard link with a delay to ensure step transition
          setTimeout(() => {
            const leaderboardLink = document.querySelector('[data-tour="leaderboard-link"]');
            if (leaderboardLink) {
              // Calculate offset to center the element better on mobile
              const elementRect = leaderboardLink.getBoundingClientRect();
              const absoluteElementTop = elementRect.top + window.pageYOffset;
              const middle = absoluteElementTop - (window.innerHeight / 2);
              
              window.scrollTo({
                top: Math.max(0, middle),
                behavior: 'smooth'
              });
            }
          }, 300);
        }
        
        // Handle other steps that might need scrolling
        // Step 2 is reputation score, Step 3 is check eligibility - ensure they're visible
        if (nextIndex === 2 || nextIndex === 3) {
          setTimeout(() => {
            const target = nextIndex === 2 
              ? document.querySelector('[data-tour="reputation-score"]')
              : document.querySelector('[data-tour="check-eligibility"]');
            
            if (target) {
              target.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
                inline: 'nearest'
              });
            }
          }, 300);
        }
      }
    }

    // Handle all ways the tour can end - treat them all as dismissals to prevent green dots
    if (status === STATUS.FINISHED) {
      completeTour(); // Only completed tours get the "completed" treatment
    } else if (status === STATUS.SKIPPED) {
      skipTour(); // Skip button clicked
    } else if (action === ACTIONS.CLOSE) {
      skipTour(); // Close button (X) clicked
    } else if (status === STATUS.ERROR) {
      console.warn('Tour error:', data);
      skipTour(); // Handle errors
    }
    
    // Don't handle TARGET_NOT_FOUND here as it's part of normal tour flow
    // React Joyride will handle missing targets gracefully

    // Handle special navigation steps
    if (index === 6 && type === EVENTS.STEP_AFTER) {
      // Navigate to leaderboards page if needed
      // This would be handled by your routing system
    }
  };

  // Removed aggressive unmount cleanup that was interfering with normal tour flow

  // Add CSS classes to elements for tour targeting
  useEffect(() => {
    if (tourState.isActive) {
      // Small delay to ensure DOM is ready
      const timer = setTimeout(() => {
        // Add targeting classes to elements
        const reputationScore = document.querySelector('[data-tour="reputation-score"]');
        if (reputationScore) {
          reputationScore.classList.add("reputation-score-display");
        }

        const checkEligibilityBtn = document.querySelector('[data-tour="check-eligibility"]');
        if (checkEligibilityBtn) {
          checkEligibilityBtn.classList.add("check-eligibility-button");
        }

        // Add classes to token cards
        const tokenCards = document.querySelectorAll('[data-tour="token-card"]');
        tokenCards.forEach((card, index) => {
          card.classList.add("token-card");
          if (index === 0) {
            // Find phase indicator and buttons within first card
            const phaseIndicator = card.querySelector('[data-tour="phase-indicator"]');
            if (phaseIndicator) {
              phaseIndicator.classList.add("token-phase-indicator");
            }

            const buttons = card.querySelector('[data-tour="card-buttons"]');
            if (buttons) {
              // Check if it's prebuy or live stage
              const stage = card.getAttribute("data-stage");
              if (stage === "Prebuy") {
                buttons.classList.add("prebuy-stage-buttons");
              } else {
                buttons.classList.add("live-stage-buttons");
              }
              // Always add the combined class for targeting
              buttons.classList.add("token-stage-buttons");
            }
          }
        });

        // Add class to leaderboard link
        const leaderboardLink = document.querySelector('[data-tour="leaderboard-link"]');
        if (leaderboardLink) {
          leaderboardLink.classList.add("leaderboard-link");
        }
      }, 100);

      return () => clearTimeout(timer);
    }

    return () => {
      // Cleanup classes when tour ends
      document
        .querySelectorAll(
          ".reputation-score-display, .check-eligibility-button, .token-card, .token-phase-indicator, .prebuy-stage-buttons, .live-stage-buttons, .token-stage-buttons, .leaderboard-link",
        )
        .forEach(el => {
          el.classList.remove(
            "reputation-score-display",
            "check-eligibility-button",
            "token-card",
            "token-phase-indicator",
            "prebuy-stage-buttons",
            "live-stage-buttons",
            "token-stage-buttons",
            "leaderboard-link",
          );
        });
    };
  }, [tourState.isActive]);

  if (!tourState.isActive) {
    return null;
  }

  const mobileProps = getMobileProps();
  const dynamicStyles = getTourStyles();

  return (
    <Joyride
      steps={dynamicSteps}
      run={tourState.isActive}
      stepIndex={tourState.currentStep}
      callback={handleJoyrideCallback}
      continuous={true}
      showProgress={true}
      showSkipButton={true}
      styles={dynamicStyles}
      locale={{
        back: "BACK",
        close: "CLOSE",
        last: "FINISH",
        next: "NEXT",
        skip: config.isMobile ? "SKIP" : "SKIP TOUR", // Shorter text on mobile
      }}
      floaterProps={{
        disableAnimation: false,
        hideArrow: mobileProps.hideArrow,
        styles: {
          arrow: {
            length: config.isMobile ? 6 : 8,
            spread: config.isMobile ? 12 : 16,
          },
        },
        placement: mobileProps.placement,
      }}
      disableOverlayClose={false}
      disableScrollParentFix={true}
      spotlightClicks={true}
      hideCloseButton={false}
      disableScrolling={mobileProps.disableScrolling}
      scrollToFirstStep={mobileProps.scrollToFirstStep}
      scrollOffset={mobileProps.scrollOffset}
      spotlightPadding={mobileProps.spotlightPadding}
      debug={false}
      disableCloseOnEsc={false}
      disableOverlay={false}
    />
  );
};

export default TourComponent;
