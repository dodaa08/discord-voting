"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "Overview" },
  { href: "/tokens", label: "Tokens" },
  { href: "/leaderboards", label: "Leaderboard" },
  { href: "/guide", label: "Guide" },
  { href: "/coming-soon", label: "Coming Soon" },
  { href: "/voting", label: "Vote for tokens" },
];

const Navigation = () => {
  const pathname = usePathname();

  const isActive = (path: string) => (path === "/" ? pathname === "/" : pathname.startsWith(path));

  return (
    <div className="px-[var(--container-px)]">
      <nav className="border-b border-b-white/20 text-white/60 w-full mb-[1.6rem] sm:mb-[3.2rem] flex items-center">
        <div className="flex items-center overflow-x-auto scrollbar-hide">
          {navItems.map(({ href, label }) => {
            const active = isActive(href);

            return (
              <Link
                key={href}
                href={href}
                className={`px-[0.6rem] py-[1.2rem] sm:px-[0.8rem] sm:py-[1.6rem] lg:px-[1.6rem] lg:py-[2.4rem] relative whitespace-nowrap text-sm sm:text-base ${
                  active ? "text-accent-500 border-b border-b-accent-500" : ""
                }`}
                aria-current={active ? "page" : undefined}
              >
                {label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default Navigation;
