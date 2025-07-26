/**
 * Utility functions for testing the onboarding flow during development
 * These functions help simulate the onboarding completion state
 */

export const onboardingTestUtils = {
  /**
   * Simulate completing the 3-screen onboarding
   * This sets the cookie that indicates onboarding completion
   */
  simulateOnboardingCompletion: () => {
    document.cookie = "hasSeenOnboarding=true; path=/; max-age=31536000"; // 1 year
    console.log("✅ Simulated onboarding completion");
  },

  /**
   * Reset all onboarding-related state to test the flow again
   * This clears all localStorage items and cookies related to onboarding
   */
  resetOnboardingState: () => {
    // Clear localStorage items
    localStorage.removeItem("cult-platform-welcome-shown");
    localStorage.removeItem("cult-auto-wallet-connect-triggered");
    localStorage.removeItem("cult-should-auto-connect");
    localStorage.removeItem("cult-welcome-banner-seen");
    localStorage.removeItem("cult-tour-state");
    
    // Clear cookie
    document.cookie = "hasSeenOnboarding=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    
    console.log("🔄 Reset all onboarding state - refresh page to test flow");
  },

  /**
   * Check current onboarding state for debugging
   */
  checkOnboardingState: () => {
    const state = {
      hasSeenOnboarding: document.cookie.includes("hasSeenOnboarding=true"),
      platformWelcomeShown: !!localStorage.getItem("cult-platform-welcome-shown"),
      autoWalletConnectTriggered: !!localStorage.getItem("cult-auto-wallet-connect-triggered"),
      shouldAutoConnect: !!localStorage.getItem("cult-should-auto-connect"),
      welcomeBannerSeen: !!localStorage.getItem("cult-welcome-banner-seen"),
      tourState: localStorage.getItem("cult-tour-state"),
    };
    
    console.log("📊 Current onboarding state:", state);
    return state;
  },

  /**
   * Simulate the complete flow for testing
   * 1. Reset state
   * 2. Set onboarding completion
   * 3. Refresh page to trigger flow
   */
  testCompleteFlow: () => {
    onboardingTestUtils.resetOnboardingState();
    setTimeout(() => {
      onboardingTestUtils.simulateOnboardingCompletion();
      setTimeout(() => {
        window.location.reload();
      }, 100);
    }, 100);
  }
};

// Make it available globally in development
if (typeof window !== "undefined" && process.env.NODE_ENV === "development") {
  (window as any).onboardingTest = onboardingTestUtils;
}