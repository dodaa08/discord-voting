"use client";

import { useState } from "react";
import Link from "next/link";
import AirdropProbability from "../common/AirdropProbability";
import CheckEligibility from "../common/CheckEligibility";
import PrivyLoginButton from "../privy/PrivyLoginButton";
import { LogoLightTextSvg } from "~~/icons/logos";

// Replace with whether user is connected or not from the backend
const isWalletConnected = false;

export default function MobileTopbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <>
      <nav className="py-[calc(var(--container-py)*2)] px-[var(--container-px)] flex items-center justify-between sm:hidden">
        {/* Left side - Login and Menu Button */}
        <Link href="/" aria-label="Logo">
          <LogoLightTextSvg />
        </Link>
        <div className="flex flex-col gap-3 items-center">
          {isWalletConnected ? <CheckEligibility /> : <PrivyLoginButton />}
        </div>
      </nav>
    </>
  );
}
