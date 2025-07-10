"use client";

import React, { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { cn } from "~~/lib/utils";

const GradientBackground = ({ className }: { className?: string }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    function () {
      gsap.to(containerRef.current, {
        x: "10%",
        y: "10%",
        rotation: 2,
        duration: 4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      gsap.to(containerRef.current, {
        scale: 1.1,
        duration: 15,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    },
    { scope: containerRef },
  );
  return (
    <div
      ref={containerRef}
      className={cn(
        "z-[-1] absolute inset-y-0 right-[-50vw] w-[50vw] h-[50vw] rounded-full pointer-events-none blur-[300px]",
        className,
      )}
      style={{
        backgroundImage:
          "radial-gradient(circle farthest-corner at 50% 50%, hsl(var(--color-accent-500)), hsl(var(--color-primary-800)))",
      }}
    />
  );
};

export default GradientBackground;
