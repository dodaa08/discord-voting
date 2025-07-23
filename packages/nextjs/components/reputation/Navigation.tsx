"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "Overview" },
  { href: "/tokens", label: "Tokens" },
  { href: "/leaderboards", label: "Leaderboards" },
  { href: "/guide", label: "Guide" },
];

const Navigation = () => {
  const pathname = usePathname();
  const [showTourHint, setShowTourHint] = useState(false);

  const isActive = (path: string) => (path === "/" ? pathname === "/" : pathname.startsWith(path));

  useEffect(() => {
    // Show tour hint for new users who haven't completed the tour
    const tourState = localStorage.getItem("cult-tour-state");
    const welcomeBannerSeen = localStorage.getItem("cult-welcome-banner-seen");
    
    if (!tourState && welcomeBannerSeen) {
      // User dismissed welcome banner but hasn't taken tour
      setShowTourHint(true);
      
      // Hide hint after 10 seconds
      const timer = setTimeout(() => {
        setShowTourHint(false);
      }, 10000);
      
      return () => clearTimeout(timer);
    }
  }, []);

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
