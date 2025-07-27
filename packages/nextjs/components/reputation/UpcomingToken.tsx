import React from "react";
import Image from "next/image";
import { ZapIcon } from "~~/icons/symbols";
import { cn } from "~~/lib/utils";
import { getCurrentUpcomingToken } from "~~/constants/upcomingToken";

const UpcomingToken = ({ className }: { className?: string }) => {
  const token = getCurrentUpcomingToken();
  
  return (
    <article
      className={cn(
        "bg-primary-400 w-full max-w-[320px] mx-auto relative rounded-sm p-[1.2rem] border border-white/10",
        className,
      )}
    >
      <div className="absolute inset-0 bg-primary-radial opacity-80 z-[-1] rounded-sm"></div>
      <div className="flex flex-col gap-[0.8rem]">
        <div className="grid grid-rows-[auto_auto] gap-[0.8rem]">
          <div className="relative w-full aspect-square overflow-hidden rounded-sm border border-white/10">
            <Image
              src={token.image}
              alt={`${token.name} Token`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover"
              priority={false}
            />
          </div>
          <div className="flex items-start gap-[0.8rem] flex-col w-full">
            <div className="flex items-center justify-between w-full">
              <h3 className="font-bold text-accent-500">{token.name}</h3>
              <div className="font-mono uppercase text-[1rem] rounded-full bg-white/5 px-[0.8rem] p-[0.4rem] border border-white/10 flex gap-[0.6rem] leading-none items-center">
                <ZapIcon className="w-[0.8rem] text-yellow-400" />
                <p>Upcoming</p>
              </div>
            </div>
            <div className="bg-white/5 border border-white/10 text-[1rem] sm:text-[1.2rem] font-mono w-full  p-[0.8rem] leading-tight rounded-xs flex gap-[1.2rem]">
              <div>
                <p className="text-white/60">Time Left:</p>
                <p>{token.timeLeft}</p>
              </div>
              <div>
                <p className="text-white/60">Date of launch:</p>
                <p>{token.launchDate}</p>
              </div>
            </div>
          </div>
        </div>
        <p className="col-span-2 text-[1rem] sm:text-[1.2rem] text-white/60">
          {token.description}
        </p>
      </div>
    </article>
  );
};

export default UpcomingToken;
