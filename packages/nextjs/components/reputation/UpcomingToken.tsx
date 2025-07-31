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
  variant?: "overview" | "page";
}

const UpcomingToken = ({ className, tokenData, variant = "overview" }: UpcomingTokenProps) => {
  // Use provided tokenData or fallback to the first upcoming token for backward compatibility
  const token = tokenData || getCurrentUpcomingToken();

  return (
    <article
      className={cn(
        "bg-primary-400 w-full relative rounded-sm border border-white/10 hover:border-white/40 transition-all duration-200 flex flex-col",
        variant === "overview" ? "p-[0.8rem] pb-[1.8rem] h-[480px] sm:h-[450px]" : "p-[1.2rem] pb-[2rem] h-[520px] sm:h-[500px]",
        className,
      )}
    >
      <div className="absolute inset-0 bg-primary-radial opacity-80 z-[-1] rounded-sm"></div>

      {/* Image section with conditional sizing */}
      <div className={cn(
        "relative w-full overflow-hidden rounded-sm border border-white/10 flex-shrink-0",
        variant === "overview" ? "aspect-[4/5] max-h-[240px]" : "aspect-square"
      )}>
        <Image
          src={token.image}
          alt={`${token.name} Token`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover"
          priority={false}
        />
      </div>

      {/* Header section - improved layout */}
      <div className={cn(
        "w-full flex-shrink-0",
        variant === "overview" ? "mt-[0.4rem] mb-[0.2rem]" : "mt-[0.8rem] mb-[0.8rem]"
      )}>
        <div className={cn(
          "flex items-start justify-between gap-2",
          variant === "overview" ? "mb-1" : "mb-2"
        )}>
          <h3 className="font-bold text-accent-500 leading-tight text-[1.1rem] flex-1">{token.name}</h3>
          <div className="font-mono uppercase text-[0.8rem] rounded-full bg-white/5 px-[0.5rem] py-[0.2rem] border border-white/10 flex gap-[0.3rem] leading-none items-center flex-shrink-0">
            <ZapIcon className="w-[0.6rem] text-yellow-400" />
            <p>Upcoming</p>
          </div>
        </div>
      </div>

      {/* Social Links - compact */}
      <div className={cn(
        "flex-shrink-0 flex items-center",
        variant === "overview" ? "h-[24px] mb-1" : "h-[28px] mb-2"
      )}>
        {token.twitter ? (
          <div className="flex items-center gap-2">
            <span className="text-[0.75rem] text-white/60 font-medium">Links:</span>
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
          <div className={cn(
            variant === "overview" ? "h-[20px]" : "h-[28px]"
          )}></div> // Placeholder to maintain consistent spacing
        )}
      </div>

      {/* Time info section - improved */}
      <div className={cn(
        "bg-white/5 border border-white/10 font-mono w-full leading-tight rounded-xs flex gap-[1rem] flex-shrink-0",
        variant === "overview" ? "p-[0.6rem] mt-[0.4rem]" : "p-[0.8rem] mt-[0.8rem]"
      )}>
        <div className="flex-1">
          <p className="text-white/60 text-[0.75rem] mb-1">Time Left:</p>
          <p className="text-[0.85rem] font-medium">{token.timeLeft}</p>
        </div>
        <div className="flex-1">
          <p className="text-white/60 text-[0.75rem] mb-1">Launch Date:</p>
          <p className="text-[0.85rem] font-medium">{token.launchDate}</p>
        </div>
      </div>

      {/* Description section - flexible height with better text handling */}
      <div className={cn(
        "flex-1 overflow-hidden flex flex-col justify-start",
        variant === "overview" ? "mt-[0.5rem] min-h-[60px]" : "mt-[0.8rem] min-h
      )}>
        <p
          className="text-[0.9rem] text-white/70 leading-relaxed mb-4"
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
