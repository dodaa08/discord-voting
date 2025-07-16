"use client";

import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./Dialog";
import Cookies from "js-cookie";

const EligibilityDialog = () => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const hasSeenDialog = Cookies.get("seenEligibilityDialog");
    if (!hasSeenDialog) {
      setIsOpen(true);
      Cookies.set("seenEligibilityDialog", "true", { expires: 30 }); // expires in 30 days
    }
  }, []);

  const renderEligibilityContent = () => (
    <>
      <div className="border border-accent-500 rounded-full mx-auto grid place-content-center size-[7rem]">
        <div className="text-[4rem] text-accent-500">i</div>
      </div>
      <div className="flex flex-col items-center gap-[0.6rem]">
        <DialogTitle className="text-[2rem]">Please Check Your Eligibility</DialogTitle>
        <DialogDescription className="md:text-[1.4rem] leading-[150%] text-center font-semibold text-white/60">
          Please connect your wallet first. Then, use the{" "}
          <strong className="text-accent-500">“Check Eligibility”</strong> button beside the logo to see if you qualify.
        </DialogDescription>
      </div>
    </>
  );

  return (
    <Dialog onOpenChange={open => setIsOpen(open)} open={isOpen}>
      <DialogContent className="bg-primary-800 border border-white/20 max-w-xl p-[2.4rem] gap-0 sm:rounded-sm space-y-[1.6rem]">
        {renderEligibilityContent()}
      </DialogContent>
    </Dialog>
  );
};

export default EligibilityDialog;
