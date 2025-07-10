import React from "react";
import Link from "next/link";
import { Button } from "../common/button";
import { RightChevronArrow } from "~~/icons/actions";
import { cn } from "~~/lib/utils";

const BuyButton = ({ className }: { className?: string }) => {
  return (
    <Button asChild className={cn("flex items-center gap-0 uppercase font-semibold", className)} size="sm">
      <Link href="/">
        Buy
        <RightChevronArrow className="w-[1.6rem] h-[1.6rem]" />
      </Link>
    </Button>
  );
};

export default BuyButton;
