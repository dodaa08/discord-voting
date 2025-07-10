import React from "react";
import Image from "next/image";
import Noise from "../common/Noise";
import { LogoLightTextSvg } from "~~/icons/logos";
import { cn } from "~~/lib/utils";

const MAX_STEP = 3;

const Onboarding = ({
  text,
  sprite,
  imgPos,
  currentStep,
  handleNextStep,
}: {
  text: string;
  sprite: string;
  imgPos: string;
  currentStep: number;
  handleNextStep: () => void;
}) => {
  // console.log(currentStep);
  return (
    <div className="min-h-screen text-accent-500 grid place-content-center fixed z-[9999] top-0 bg-primary-800 px-[var(--container-px)]">
      <div className="absolute top-[3.2rem] left-1/2 -translate-x-1/2">
        <LogoLightTextSvg />
      </div>
      <Noise className="opacity-[0.05]" />
      <div
        className={cn(
          "absolute top-1/2 -translate-y-1/2  mix-blend-difference pointer-events-none",
          imgPos === "right" && "right-[-16vw]",
          imgPos === "left" && "left-[-16vw]",
          imgPos === "center" && "left-1/2 -translate-x-1/2",
        )}
      >
        <div className={cn("sprite", sprite)}></div>
        {/* <Image src={imgSrc} alt="" width={1130} height={1080} /> */}
      </div>
      <div className="flex flex-col items-center justify-center gap-[3.2rem]">
        <h2 className="font-area uppercase text-center text-[4.8rem] leading-tight">{text}</h2>
        <button onClick={handleNextStep} className="font-mono text-[2.4rem] font-bold group">
          <span>[</span>
          <span className="group-hover:underline">
            {currentStep === MAX_STEP ? "Join the cult" : `Next(${currentStep}/3)`}
          </span>
          <span>]</span>
        </button>
      </div>
    </div>
  );
};

export default Onboarding;
