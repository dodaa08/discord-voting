"use client";

import React from "react";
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

  const isActive = (path: string) => (path === "/" ? pathname === "/" : pathname.startsWith(path));

  return (
    <div className="px-[var(--container-px)]">
      <nav className="border-b border-b-white/20 text-white/60 w-full mb-[3.2rem] flex items-center">
        {navItems.map(({ href, label }) => {
          const active = isActive(href);
          return (
            <Link
              key={href}
              href={href}
              className={`px-[1.6rem] py-[2.4rem] relative ${
                active ? "text-accent-500 border-b border-b-accent-500" : ""
              }`}
              aria-current={active ? "page" : undefined}
            >
              {label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

export default Navigation;
