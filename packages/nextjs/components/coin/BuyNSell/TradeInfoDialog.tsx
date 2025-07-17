"use client";

import React, { useEffect } from "react";
import AirdropSection from "../AirdropSection";
import { Dialog, DialogContent, DialogTrigger } from "~~/components/common/Dialog";
import HoverButton from "~~/components/common/HoverButton";
const TradeInfoDialog = ({
  className,
}: {
  className: string | undefined;
}) => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <HoverButton className={className} size="sm">
          <div>Prebuy</div>
        </HoverButton>
      </DialogTrigger>
      <DialogContent className="bg-primary-300 border-white/20 pt-[2.4rem] border">
        <AirdropSection />
      </DialogContent>
    </Dialog>
  );
};

export default TradeInfoDialog;
