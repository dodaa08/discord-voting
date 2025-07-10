import React from "react";
import { useScramble } from "use-scramble";
import { Button, ButtonProps } from "~~/components/common/button";

type ScrambleButtonProps = ButtonProps & {
  /** Scramble animation duration in seconds */
  duration?: number;
  /** Scramble speed factor (0–1) */
  speed?: number;
  text: string;
};

const ScrambleButton: React.FC<ScrambleButtonProps> = ({ children, text, duration, speed, ...buttonProps }) => {
  // Initialize useScramble with children text and options
  const { ref, replay } = useScramble({
    text,
    speed: speed ?? 1,
    tick: 1,
    step: 1,
    scramble: typeof duration === "number" ? Math.ceil(duration * 60) : 4,
    seed: 0,
    playOnMount: false,
    // You can also pass `range` or `ignore` here if desired
  });

  return (
    <Button ref={ref} {...buttonProps} onMouseEnter={replay}>
      {children}
    </Button>
  );
};

export default ScrambleButton;
