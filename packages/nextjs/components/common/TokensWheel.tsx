"use client";

import { useRef } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useResize } from "~~/hooks/utils";

const TokensWheel = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { width, height } = useResize();

  useGSAP(
    () => {
      const wheel = containerRef.current;
      const images = gsap.utils.toArray<HTMLDivElement>(".wheel-card");

      if (!wheel) return;

      const radius = wheel.offsetWidth / 2;
      const center = wheel.offsetWidth / 2;
      const total = images.length;
      const slice = (2 * Math.PI) / total;

      images.forEach((item, i) => {
        const angle = i * slice;

        const x = center + radius * Math.sin(angle);
        const y = center - radius * Math.cos(angle);

        gsap.set(item, {
          autoAlpha: 1,
          rotation: angle + "_rad",
          xPercent: -50,
          yPercent: -50,
          x: x,
          y: y,
        });
      });

      gsap.to(containerRef.current, {
        rotate: () => -360,
        ease: "none",
        duration: images.length * 1.5,
        repeat: -1,
      });
    },
    {
      scope: containerRef,
      dependencies: [width, height],
    },
  );

  return (
    <div
      data-fade-y="2"
      className="fixed top-[25%] left-[50%] -translate-x-1/2 w-[100vw] min-h-[1224px] min-w-[1440px] h-[85vw]  z-[-1] pointer-events-none"
    >
      <div
        className="flex justify-center items-center absolute h-[85vw] left-1/2 -translate-x-1/2 w-[85vw] top-[5%]"
        ref={containerRef}
      >
        {[...new Array(20)].map((_, i) => (
          <div
            key={i}
            className="w-[12rem] absolute top-0 left-0  h-[12rem] bg-black rounded-sm wheel-card invisible opacity-0 overflow-hidden"
          >
            <Image
              width={120}
              height={120}
              src={`/auth/${i}.jpg`}
              priority
              alt=""
              className="object-cover absolute w-full h-full inset-0"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default TokensWheel;
