"use client";

import { usePathname } from "next/navigation";
import HoverButton from "./HoverButton";
import { NavigationItem } from "~~/types/types";

function Nabar({ navItems, className }: { navItems: NavigationItem[]; className?: string }) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    // Don't mark external links as active
    if (href.startsWith("http")) return false;
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  const isExternalLink = (href: string) => href.startsWith("http");

  return (
    <div className={`flex gap-[0.8rem] md:gap-[2.4rem] ${className}`}>
      {navItems.map(({ id, href, label }) => {
        const external = isExternalLink(href);
        return (
          <div key={id}>
            {external ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/60 sm:font-medium bg-transparent p-0 hover:text-white transition-colors duration-200 font-mono text-[0.8rem] sm:text-[1rem] md:text-[1.4rem] uppercase leading-none"
              >
                {label}
              </a>
            ) : (
              <HoverButton
                isLink
                href={href}
                className={`${isActive(href) ? "text-white-500" : "text-white/60"} sm:font-medium bg-transparent p-0 hover:bg-transparent md:p-0`}
              >
                {label}
              </HoverButton>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default Nabar;
