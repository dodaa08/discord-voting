"use client";

import HoverButton from "~~/components/common/HoverButton";
import { RightArrow } from "~~/icons/actions";

export default function LaunchToken({ className }: { className?: string }) {
  return (
    <HoverButton className={className} isLink href="/create">
      <div className="flex items-center gap-[0.8rem]">
        <span>Launch Token</span>
        <RightArrow />
      </div>
    </HoverButton>
  );
}
