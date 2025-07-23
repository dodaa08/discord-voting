"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "Overview" },
  { href: "/tokens", label: "Tokens" },
  { href: "/leaderboards", label: "Leaderboards" },
  { href: "/guide", label: "Guide" },
  { href: "/tips", label: "Coming Soon" },
];

const Navigation = () => {
  const pathname = usePathname();
  const [showTourHint, setShowTourHint] = useState(false);

  const isActive = (path: string) => (path === "/" ? pathname === "/" : pathname.startsWith(path));

  useEffect(() => {
    // Show tour hint for users who completed onboarding but haven't taken platform tour
    const hasCompletedOnboarding = document.cookie.includes("hasSeenOnboarding=true");
    const tourState = localStorage.getItem("cult-tour-state");
    const welcomeBannerSeen = localStorage.getItem("cult-welcome-banner-seen");
    const isOnPlatformPage = pathname.startsWith("/") && !pathname.includes("/onboarding");
    
    if (hasCompletedOnboarding && isOnPlatformPage && !tourState && welcomeBannerSeen) {
      // User completed onboarding, dismissed welcome banner but hasn't taken platform tour
      setShowTourHint(true);
      
      // Hide hint after 15 seconds
      const timer = setTimeout(() => {
        setShowTourHint(false);
      }, 15000);
      
      return () => clearTimeout(timer);
    }
  }, [pathname]);

  return (
    <div className="px-[var(--container-px)]">
      <nav className="border-b border-b-white/20 text-white/60 w-full mb-[1.6rem] sm:mb-[3.2rem] flex items-center">
        {navItems.map(({ href, label }) => {
          const active = isActive(href);
          const isGuide = href === "/guide";
          
          return (
            <Link
              key={href}
              href={href}
              className={`px-[0.8rem] py-[1.6rem] sm:px-[1.6rem] sm:py-[2.4rem] relative ${
                active ? "text-accent-500 border-b border-b-accent-500" : ""
              }`}
              aria-current={active ? "page" : undefined}
            >
              {label}
              {/* Tour hint for Guide tab */}
              {isGuide && showTourHint && (
                <div className="absolute -top-1 -right-1">
                  <div className="w-2 h-2 bg-accent-500 rounded-full animate-pulse"></div>
                  <div className="absolute inset-0 w-2 h-2 bg-accent-500/30 rounded-full animate-ping"></div>
                </div>
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

export default Navigation;
