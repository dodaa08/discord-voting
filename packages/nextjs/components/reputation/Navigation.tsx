"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const Navigation = () => {
  const pathname = usePathname();

  const isActive = (path: string) => {
    if (path === "/") {
      return pathname === "/";
    }
    return pathname.startsWith(path);
  };

  return (
    <div className="px-[var(--container-px)]">
      <div className="border-b-white/20 border-b text-white/60 rounded-none w-full mb-[3.2rem] flex items-center">
        <Link
          className={`px-[1.6rem] py-[2.4rem] relative ${isActive("/") ? "text-accent-500 border-b-accent-500 border-b" : ""}`}
          href="/"
        >
          Overview
        </Link>
        <Link
          href="/tokens"
          className={`px-[1.6rem] py-[2.4rem] relative ${isActive("/tokens") ? "text-accent-500 border-b-accent-500 border-b" : ""}`}
        >
          Tokens
        </Link>
        <Link
          href="/leaderboards"
          className={`px-[1.6rem] py-[2.4rem] relative ${isActive("/leaderboards") ? "text-accent-500 border-b-accent-500 border-b" : ""}`}
        >
          Leaderboards
        </Link>
        <Link
          href="/charts"
          className={`px-[1.6rem] py-[2.4rem] relative ${isActive("/charts") ? "text-accent-500 border-b-accent-500 border-b" : ""}`}
        >
          Gecko Charts
        </Link>
      </div>
    </div>
  );
};

export default Navigation;
