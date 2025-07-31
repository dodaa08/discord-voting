import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ZapIcon } from "~~/icons/symbols";
import { XIcon } from "~~/icons/socials";
import { cn } from "~~/lib/utils";
import { UpcomingTokenData, getCurrentUpcomingToken } from "~~/constants/upcomingToken";

interface UpcomingTokenProps {
  className?: string;
  tokenData?: UpcomingTokenData;
}

const UpcomingToken = ({ className, tokenData }: UpcomingTokenProps) => {
  // Use provided tokenData or fallback to the first upcoming token for backward compatibility
  const token = tokenData || getCurrentUpcomingToken();

  return (
    <article
      className={cn(
        "bg-primary-400 w-full relative rounded-sm p-[1.2rem] border border-white/10 h-[520px] flex flex-col",
        className,
      )}
    >
      <div className="absolute inset-0 bg-primary-radial opacity-80 z-[-1] rounded-sm"></div>
      
      {/* Fixed height image section */}
      <div className="relative w-full aspect-square overflow-hidden rounded-sm border border-white/10 flex-shrink-0">
        <Image
          src={token.image}
          alt={`${token.name} Token`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover"
          priority={false}
        />
      </div>

      {/* Header section - fixed height */}
      <div className="flex items-center justify-between w-full mt-[0.8rem] mb-[0.8rem] flex-shrink-0">
        <h3 className="font-bold text-accent-500 truncate pr-2">{token.name}</h3>
        <div className="font-mono uppercase text-[0.9rem] rounded-full bg-white/5 px-[0.6rem] py-[0.3rem] border border-white/10 flex gap-[0.4rem] leading-none items-center flex-shrink-0">
          <ZapIcon className="w-[0.7rem] text-yellow-400" />
          <p>Upcoming</p>
        </div>
      </div>

      {/* Social Links - fixed height */}
      <div className="flex-shrink-0 h-[32px] flex items-center">
        {token.twitter ? (
          <div className="flex items-center gap-2">
            <span className="text-[0.8rem] text-white/60 font-medium">Links:</span>
            <Link
              href={token.twitter}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center w-7 h-7 bg-white/5 hover:bg-blue-500/20 border border-white/10 hover:border-blue-500/30 rounded-lg transition-all duration-200 group"
              title="Twitter/X"
            >
              <XIcon className="w-3.5 h-3.5 text-white/60 group-hover:text-blue-400 transition-colors" />
            </Link>
          </div>
        ) : (
          <div className="h-[28px]"></div> // Placeholder to maintain consistent spacing
        )}
      </div>

      {/* Time info section - fixed height */}
      <div className="bg-white/5 border border-white/10 text-[0.9rem] font-mono w-full p-[0.8rem] leading-tight rounded-xs flex gap-[1.2rem] mt-[0.8rem] flex-shrink-0">
        <div className="flex-1">
          <p className="text-white/60 text-[0.8rem]">Time Left:</p>
          <p className="truncate">{token.timeLeft}</p>
        </div>
        <div className="flex-1">
          <p className="text-white/60 text-[0.8rem]">Date of launch:</p>
          <p className="truncate">{token.launchDate}</p>
        </div>
      </div>

      {/* Description section - flexible height with overflow handling */}
      <div className="flex-1 mt-[0.8rem] overflow-hidden">
        <p 
          className="text-[0.95rem] text-white/60 leading-relaxed"
          style={{
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }}
        >
          {token.description}
        </p>
      </div>
    </article>
  );
};

export default UpcomingToken;
