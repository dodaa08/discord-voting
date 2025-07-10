"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { Button, ButtonProps } from "./button";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { cn } from "~~/lib/utils";

type HoverButtonProps = ButtonProps & {
  isLink?: boolean;
  href?: string;
  handleOnClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
};

const ease = "secondary";
const duration = 0.3;

const HoverButton = ({
  children,
  className,
  handleOnClick,
  isLink = false,
  href = "#",
  ...props
}: HoverButtonProps) => {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const { contextSafe } = useGSAP(
    () => {
      //
    },
    {
      scope: buttonRef,
    },
  );

  const handleMouseEnter = contextSafe(function () {
    gsap.to(".primary", {
      y: "-100%",
      duration,
      ease,
    });
    gsap.to(".secondary", {
      y: 0,
      duration,
      ease,
    });
  });

  const handleMouseLeave = contextSafe(function () {
    gsap.to(".primary", {
      y: 0,
      duration,
      ease,
    });
    gsap.to(".secondary", {
      y: "100%",
      duration,
      ease,
    });
  });

  const content = (
    <div>
      <div className="overflow-hidden">
        <span className="primary inline-block">{children}</span>
      </div>
      <div className="absolute inset-0 m-auto w-fit h-fit overflow-hidden grid place-content-center">
        <span className="secondary inline-block translate-y-full">{children}</span>
      </div>
    </div>
  );

  const sharedProps = {
    onMouseEnter: handleMouseEnter,
    onMouseLeave: handleMouseLeave,
    className: cn("relative cursor-pointer", className),
  };

  if (isLink) {
    return (
      <Button ref={buttonRef} {...sharedProps} asChild {...props}>
        <Link href={href}>{content}</Link>
      </Button>
    );
  }

  return (
    <Button onClick={handleOnClick} ref={buttonRef} {...sharedProps} {...props}>
      {content}
    </Button>
  );
};

export default HoverButton;
