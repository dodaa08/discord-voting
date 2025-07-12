import React, { useState } from "react";
import { useAuth } from "../AuthProvider";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "./Dialog";
import HoverButton from "./HoverButton";
import { Spinner } from "./Spinner";
import confetti from "canvas-confetti";
import { Check, X } from "lucide-react";

const CheckEligibility = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [confettiShown, setConfettiShown] = useState(false);
  const { isEligible, setIsEligible } = useAuth();

  const triggerConfetti = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
    });
    setConfettiShown(true);
  };

  const handleOpen = async (open: boolean) => {
    if (!open) {
      setIsOpen(false);
      setConfettiShown(false); // Reset for next time
      return;
    }

    try {
      setIsLoading(true);

      // Checking Eligibility Simulation
      const data = await new Promise(resolve => setTimeout(resolve, 1000));

      // Set cookies based on Eligibility and client side Eligibility is important too
      // if (data.isEligible) {
      //   document.cookie = "hasCheckedEligibility=true";
      //   setIsEligible(true);
      // }

      setIsOpen(open);
      // Trigger confetti once per open for eligible users (instead of isEligible use the one from the backend)
      if (open && !confettiShown && isEligible) {
        triggerConfetti();
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderEligibilityContent = () => {
    if (isEligible) {
      return (
        <>
          <div className="border border-accent-500 rounded-full mx-auto grid place-content-center size-[8rem]">
            <Check className="size-[4rem] mt-[0.4rem] text-accent-500" />
          </div>
          <div className="flex flex-col items-center gap-[0.4rem]">
            <DialogTitle className="text-[2rem]">You&apos;re a Diamond Hand holder! 🎉</DialogTitle>
            <DialogDescription className="md:text-[1.4rem] leading-[150%] text-center font-semibold text-white/60">
              You qualify for the early contribution phase. You can now buy before graduation.
            </DialogDescription>
          </div>
          <HoverButton isLink href="/" className="md:text-[1.6rem] md:py-[1.4rem] w-full mx-auto">
            Start Trading
          </HoverButton>
        </>
      );
    }

    return (
      <>
        <div className="border border-accent-500 rounded-full mx-auto grid place-content-center size-[8rem]">
          <X className="size-[4rem] mt-[0.4rem] text-accent-500" />
        </div>
        <div className="flex flex-col items-center gap-[0.4rem]">
          <DialogTitle className="text-[2rem]">You&apos;re not eligible yet! 🎉</DialogTitle>
          <DialogDescription className="md:text-[1.4rem] leading-[150%] text-center font-semibold text-white/60">
            To qualify for early access, buy and hold more tokens. You&apos;ll be able to join the next round once you
            meet the holding requirement.
          </DialogDescription>
        </div>
        <HoverButton isLink href="/" className="md:text-[1.6rem] md:py-[1.4rem] w-full mx-auto">
          Start Trading
        </HoverButton>
      </>
    );
  };

  return (
    <Dialog onOpenChange={handleOpen} open={isOpen}>
      <DialogTrigger asChild>
        <HoverButton disabled={isLoading}>
          <div className="flex items-center gap-[0.4rem]">
            <span>Check Eligibility</span>
            {isLoading ? <Spinner /> : <Check className="h-[2rem]" />}
          </div>
        </HoverButton>
      </DialogTrigger>
      <DialogContent className="bg-primary-800 border border-white/20 max-w-xl p-[2.4rem] gap-0 sm:rounded-sm space-y-[1.6rem]">
        {renderEligibilityContent()}
      </DialogContent>
    </Dialog>
  );
};

export default CheckEligibility;
