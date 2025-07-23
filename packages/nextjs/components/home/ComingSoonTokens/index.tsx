"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { XIcon } from "~~/icons/socials";
import { cn } from "~~/lib/utils";

const ComingSoonTokens = ({
  className,
}: {
  speed?: number;
  reversed?: boolean;
  direction?: "vertical" | "horizontal";
  className?: string;
}) => {
  return (
    <div className={cn("flex justify-start", className)}>
      <article
        className="relative bg-primary-400 z-0 w-[24rem] md:w-[32rem] rounded-lg p-[1.2rem] py-[1.2rem] pb-[1.6rem] border-white/10 border-[1px] hover:-translate-y-[0.8rem] transition-all duration-300 ease-[var(--ease-in-quad)] hover:border-white/40 overflow-hidden"
      >
        <div className="absolute rounded-lg inset-0 bg-primary-radial opacity-80 z-[-1]"></div>

        <span className="bg-black w-full h-[22.4rem] rounded-lg mb-[1.2rem] block relative overflow-hidden">
          <p className="bg-white text-primary-800 rounded-full absolute top-[1.2rem] right-[1.2rem] px-[1.2rem] py-[0.4rem] font-medium">
            Coming Soon
          </p>
          <Image
            src="/gmonad.jpeg"
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw"
            className="object-cover h-full w-full"
            alt="GMonad Token"
          />
        </span>
        <div className="pl-[0.8rem] flex flex-col gap-[1.2rem]">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[1.6rem] font-bold text-white">GMonad</h3>
              <p className="text-white/60 text-[1rem]">Coming soon to CULT</p>
            </div>
          </div>
        </div>
        <Link href="/" className="rounded-full bg-black w-fit px-[1.2rem] py-[0.4rem] ml-auto block">
          <XIcon className="w-6 h-6" />
        </Link>
      </article>
    </div>
  );
};

export default ComingSoonTokens;
