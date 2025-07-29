import { useEffect, useState } from 'react';

interface MobileTourConfig {
  isMobile: boolean;
  isTablet: boolean;
  isLandscape: boolean;
  screenWidth: number;
  screenHeight: number;
}

/**
 * Hook to manage mobile-specific tour configurations
 */
export const useMobileTour = () => {
  const [config, setConfig] = useState<MobileTourConfig>({
    isMobile: false,
    isTablet: false,
    isLandscape: false,
    screenWidth: 0,
    screenHeight: 0,
  });

  useEffect(() => {
    const updateConfig = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      
      setConfig({
        isMobile: width <= 768,
        isTablet: width > 768 && width <= 1024,
        isLandscape: width > height,
        screenWidth: width,
        screenHeight: height,
      });
    };

    // Initial setup
    updateConfig();

    // Listen for resize events
    window.addEventListener('resize', updateConfig);
    window.addEventListener('orientationchange', () => {
      // Delay to ensure orientation change is complete
      setTimeout(updateConfig, 100);
    });

    return () => {
      window.removeEventListener('resize', updateConfig);
      window.removeEventListener('orientationchange', updateConfig);
    };
  }, []);

  // Generate responsive tour styles based on current config
  const getTourStyles = () => {
    const baseWidth = config.isMobile 
      ? Math.min(config.screenWidth - 32, 360)
      : 380;

    return {
      options: {
        primaryColor: "#C2FF2C",
        backgroundColor: "hsl(var(--color-primary-400))",
        textColor: "#ffffff",
        overlayColor: "rgba(0, 0, 0, 0.85)",
        spotlightShadow: "0 0 20px rgba(194, 255, 44, 0.4), 0 0 40px rgba(194, 255, 44, 0.2)",
        zIndex: 10000,
        width: baseWidth,
        arrowColor: "hsl(var(--color-primary-400))",
      },
      tooltip: {
        backgroundColor: "hsl(var(--color-primary-400))",
        borderRadius: "0.375rem",
        border: "1px solid rgba(255, 255, 255, 0.08)",
        color: "#ffffff",
        fontSize: config.isMobile ? "0.875rem" : "1rem",
        fontFamily: "var(--font-manrope-sans), sans-serif",
        padding: "0",
        boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.2), 0 0 0 1px rgba(255, 255, 255, 0.05)",
        maxWidth: config.isMobile ? "calc(100vw - 32px)" : "380px",
        minHeight: "auto",
        width: config.isMobile ? "calc(100vw - 32px)" : "auto",
      },
      tooltipContent: {
        padding: config.isMobile ? "1rem" : "1.5rem",
        lineHeight: "1.6",
      },
      tooltipFooter: {
        backgroundColor: "rgba(255, 255, 255, 0.02)",
        borderTop: "1px solid rgba(255, 255, 255, 0.06)",
        padding: config.isMobile ? "0.75rem 1rem" : "1rem 1.5rem",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: config.isMobile ? "0.5rem" : "0.75rem",
        borderBottomLeftRadius: "0.375rem",
        borderBottomRightRadius: "0.375rem",
        flexWrap: config.isMobile ? "wrap" : "nowrap",
      },
      buttonNext: {
        backgroundColor: "#C2FF2C",
        color: "#000000",
        border: "none",
        borderRadius: "9999px",
        padding: config.isMobile ? "0.75rem 1rem" : "0.6rem 1.2rem",
        fontWeight: "500",
        fontSize: config.isMobile ? "0.875rem" : "1rem",
        fontFamily: "var(--font-mono), monospace",
        textTransform: "uppercase" as const,
        letterSpacing: "0.025em",
        cursor: "pointer",
        transition: "all 0.2s ease",
        minWidth: config.isMobile ? "70px" : "80px",
        height: config.isMobile ? "44px" : "auto",
        lineHeight: "1",
        touchAction: "manipulation",
      },
      buttonBack: {
        backgroundColor: "transparent",
        color: "#C2FF2C",
        border: "1px solid rgba(255, 255, 255, 0.1)",
        borderRadius: "9999px",
        padding: config.isMobile ? "0.75rem 1rem" : "0.6rem 1.2rem",
        fontWeight: "500",
        fontSize: config.isMobile ? "0.875rem" : "1rem",
        fontFamily: "var(--font-mono), monospace",
        textTransform: "uppercase" as const,
        letterSpacing: "0.025em",
        cursor: "pointer",
        transition: "all 0.2s ease",
        marginRight: config.isMobile ? "0.5rem" : "0.75rem",
        minWidth: config.isMobile ? "70px" : "80px",
        height: config.isMobile ? "44px" : "auto",
        lineHeight: "1",
        touchAction: "manipulation",
      },
      buttonSkip: {
        backgroundColor: "transparent",
        color: "rgba(255, 255, 255, 0.6)",
        border: "1px solid rgba(255, 255, 255, 0.1)",
        borderRadius: "9999px",
        padding: config.isMobile ? "0.75rem 1rem" : "0.5rem 1rem",
        fontSize: config.isMobile ? "0.75rem" : "0.875rem",
        fontFamily: "var(--font-mono), monospace",
        textTransform: "uppercase" as const,
        letterSpacing: "0.025em",
        cursor: "pointer",
        transition: "all 0.2s ease",
        fontWeight: "400",
        height: config.isMobile ? "44px" : "auto",
        lineHeight: "1",
        touchAction: "manipulation",
      },
      buttonClose: {
        backgroundColor: "rgba(255, 255, 255, 0.05)",
        color: "rgba(255, 255, 255, 0.7)",
        border: "1px solid rgba(255, 255, 255, 0.1)",
        borderRadius: "0.25rem",
        fontSize: "0.75rem",
        padding: "0.25rem",
        position: "absolute" as const,
        right: config.isMobile ? "0.5rem" : "0.75rem",
        top: config.isMobile ? "0.5rem" : "0.75rem",
        cursor: "pointer",
        transition: "all 0.2s ease",
        width: config.isMobile ? "32px" : "20px",
        height: config.isMobile ? "32px" : "20px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        lineHeight: "1",
        touchAction: "manipulation",
      },
      spotlight: {
        borderRadius: "0.375rem",
      },
      beacon: {
        inner: "#C2FF2C",
        outer: "rgba(194, 255, 44, 0.3)",
      },
    };
  };

  // Get mobile-specific Joyride props
  const getMobileProps = () => ({
    scrollOffset: config.isMobile ? 20 : 100,
    spotlightPadding: config.isMobile ? 2 : 4,
    disableScrolling: config.isMobile,
    scrollToFirstStep: !config.isMobile,
    hideArrow: config.isMobile,
    placement: config.isMobile ? 'center' : undefined,
  });

  return {
    config,
    getTourStyles,
    getMobileProps,
  };
};