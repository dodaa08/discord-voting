"use client";

import { useState } from "react";
import Link from "next/link";
import AirdropProbability from "../common/AirdropProbability";
import Navbar from "../common/Navbar";
import LaunchToken from "../home/LaunchToken";
import PrivyLoginButton from "../privy/PrivyLoginButton";
import { routerItemsList } from "~~/constants/routes";
import { LogoLightTextSvg } from "~~/icons/logos";

export default function MobileTopbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <>
      <nav className="py-[calc(var(--container-py)*2)] px-[var(--container-px)] flex items-center justify-between md:hidden">
        {/* Left side - Login and Menu Button */}
        <Link href="/" aria-label="Logo">
          <LogoLightTextSvg />
        </Link>
        <div className="flex flex-col gap-3 items-center">
          <PrivyLoginButton />
          <AirdropProbability />
        </div>
      </nav>
    </>
  );
}
