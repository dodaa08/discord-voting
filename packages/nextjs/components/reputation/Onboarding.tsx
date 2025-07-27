import React from "react";
import Noise from "../common/Noise";
import { LogoLightTextSvg } from "~~/icons/logos";
import { cn } from "~~/lib/utils";
import { ArrowRight, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

const MAX_STEP = 3;

const steps = [
  {
    title: "Hold & Make Good Trades",
    icon: "🪙",
    gradient: "from-amber-500/20 to-yellow-600/20",
    glowColor: "shadow-amber-500/25",
    borderColor: "border-amber-500/30",
  },
  {
    title: "Build Reputation",
    icon: "📈",
    gradient: "from-emerald-500/20 to-green-600/20",
    glowColor: "shadow-emerald-500/25",
    borderColor: "border-emerald-500/30",
  },
  {
    title: "Be on the Diamond Hand List",
    icon: "💎",
    gradient: "from-blue-500/20 to-cyan-600/20",
    glowColor: "shadow-blue-500/25",
    borderColor: "border-blue-500/30",
  },
];

const Flowchart = () => {
  return (
    <div className="w-full">
      <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4 mt-4 sm:mt-6 mb-2 px-1">
        {steps.map((step, index) => (
          <div
            key={index}
            className="flex flex-col sm:flex-row items-center gap-1 sm:gap-3"
          >
            {/* Step box */}
            <motion.div
              initial={{ opacity: 0, y: 15, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                delay: index * 0.2,
                type: "spring",
                stiffness: 100,
                damping: 10,
              }}
              whileHover={{
                scale: 1.03,
                y: -2,
                transition: { duration: 0.2 },
              }}
              className={cn(
                "relative group cursor-pointer",
                "bg-gradient-to-br from-white/10 to-white/5",
                step.borderColor,
                "border backdrop-blur-md rounded-md",
                "px-2 py-2 sm:px-3 sm:py-3 text-center min-w-[80px] max-w-[100px] sm:min-w-[100px] sm:max-w-[200px]",
                "hover:shadow-md transition-all duration-500",
                step.glowColor,
                "overflow-hidden"
              )}
            >
              {/* Background hover gradient */}
              <div
                className={cn(
                  "absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-300",
                  step.gradient,
                  "rounded-md"
                )}
              />

              {/* Sparkles */}
              <motion.div
                className="absolute top-1 right-1 opacity-0 group-hover:opacity-100"
                initial={{ rotate: 0 }}
                whileHover={{ rotate: 180 }}
                transition={{ duration: 0.3 }}
              >
                <Sparkles className="w-2.5 h-2.5 text-white/60" />
              </motion.div>
              {/* Content */}
              <div className="relative z-10">
                <motion.div
                  className="text-lg sm:text-2xl mb-1" // Bigger icon on large screens
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  transition={{ type: "spring", stiffness: 250 }}
                >
                  {step.icon}
                </motion.div>
                <div className="text-white text-[0.5rem] sm:text-sm md:text-xl font-semibold leading-tight tracking-tight">
                  {step.title}
                </div>
              </div>

              {/* Border pulse */}
              <div className="absolute inset-0 rounded-md bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 group-hover:animate-pulse" />
            </motion.div>

            {/* Arrow */}
            {index < steps.length - 1 && (
  <div className="flex">
    <ArrowRight
      className={cn(
        "text-white/60",
        "w-3.5 h-3.5 sm:w-4 sm:h-4",
        "transition-transform duration-300",
        "sm:rotate-0 rotate-90"
      )}
    />
  </div>
)}

          </div>
        ))}
      </div>
    </div>
  );
};

const Onboarding = ({
  text,
  sprite,
  imgPos,
  currentStep,
  handleNextStep,
  showFlowchart,
}: {
  text: string;
  sprite: string;
  imgPos: string;
  currentStep: number;
  handleNextStep: () => void;
  showFlowchart?: boolean;
}) => {
  return (
    <div className="min-h-screen w-full text-accent-500 grid place-content-center fixed z-0 top-0 bg-primary-800 px-[var(--container-px)] overflow-hidden">
      <div className="absolute top-[2rem] sm:top-[3.2rem] left-1/2 -translate-x-1/2 z-10">
        <div className="text-white mix-blend-normal filter-none drop-shadow-none">
          <LogoLightTextSvg />
        </div>
      </div>
      <Noise className="opacity-[0.05]" />

      <div
        className={cn(
          "absolute top-1/2 -translate-y-1/2 mix-blend-difference pointer-events-none opacity-50",
          imgPos === "right" && "right-[-16vw]",
          imgPos === "left" && "left-[-16vw]",
          imgPos === "center" && "left-1/2 -translate-x-1/2"
        )}
      >
        <div className={cn("sprite", sprite)}></div>
      </div>

      <div className="flex flex-col items-center justify-center gap-4 sm:gap-10 max-w-[95vw] sm:max-w-[70vw] bg-white/10 p-3 sm:p-6 rounded-xl">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="font-area uppercase text-center text-[1.2rem] sm:text-[2rem] md:text-[2.4rem] leading-[1.2] text-white font-bold text-shadow-lg"
        >
          {text}
        </motion.h2>

        {/* Optional paragraph */}
        {/* <p className="text-white/80 text-[0.65rem] sm:text-sm text-center max-w-xs mx-auto leading-tight">
          Welcome to the next generation of reputation-based trading.
        </p> */}

        {showFlowchart && <Flowchart />}

        <motion.button
          onClick={handleNextStep}
          className="font-mono text-[1rem] sm:text-[1.25rem] md:text-[1.5rem] font-bold group relative"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <span>[</span>
          <span className="group-hover:underline text-white transition-all duration-200">
            {currentStep === MAX_STEP ? "Join the cult" : `Next(${currentStep}/3)`}
          </span>
          <span>]</span>
          <div className="absolute inset-0 bg-white/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 -z-10 blur-xl" />
        </motion.button>
      </div>
    </div>
  );
};

export default Onboarding;
