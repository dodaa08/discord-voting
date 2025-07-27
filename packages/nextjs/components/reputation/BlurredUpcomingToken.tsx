import React from "react";
import { ZapIcon } from "~~/icons/symbols";
import { cn } from "~~/lib/utils";

const BlurredUpcomingToken = ({ className }: { className?: string }) => {
  return (
    <article
      className={cn(
        "bg-primary-400 w-full max-w-[320px] mx-auto relative rounded-sm p-[1.2rem] border border-white/10",
        className,
      )}
    >
      <div className="absolute inset-0 bg-primary-radial opacity-80 z-[-1] rounded-sm"></div>
      
      {/* Blur overlay for entire card */}
      <div className="absolute inset-0 backdrop-blur-sm bg-black/30 rounded-sm z-10"></div>
      
      <div className="flex flex-col gap-[0.8rem] relative z-20">
        <div className="grid grid-rows-[auto_auto] gap-[0.8rem]">
          {/* Blurred image placeholder with same dimensions */}
          <div className="relative w-full aspect-square overflow-hidden rounded-sm border border-white/10">
            <div className="w-full h-full bg-gradient-to-br from-gray-800 via-gray-700 to-gray-900 relative">
              {/* Abstract pattern to simulate blurred content */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.1)_0%,transparent_50%),radial-gradient(circle_at_70%_80%,rgba(255,255,255,0.05)_0%,transparent_50%)]"></div>
            </div>
            {/* Question mark overlay */}
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-sm">
              <div className="text-white/80 text-[3rem] font-bold">?</div>
            </div>
          </div>
          
          <div className="flex items-start gap-[0.8rem] flex-col w-full">
            <div className="flex items-center justify-between w-full">
              <h3 className="font-bold text-white/40 blur-[2px]">Coming Soon</h3>
              <div className="font-mono uppercase text-[1rem] rounded-full bg-white/5 px-[0.8rem] p-[0.4rem] border border-white/10 flex gap-[0.6rem] leading-none items-center">
                <ZapIcon className="w-[0.8rem] text-yellow-400/40" />
                <p className="text-white/40">Soon</p>
              </div>
            </div>
            
            <div className="bg-white/5 border border-white/10 text-[1rem] sm:text-[1.2rem] font-mono w-full p-[0.8rem] leading-tight rounded-xs flex gap-[1.2rem]">
              <div>
                <p className="text-white/40">Time Left:</p>
                <p className="text-white/40 blur-[2px]">???</p>
              </div>
              <div>
                <p className="text-white/40">Date of launch:</p>
                <p className="text-white/40 blur-[2px]">???</p>
              </div>
            </div>
          </div>
        </div>
        
        <p className="col-span-2 text-[1rem] sm:text-[1.2rem] text-white/40 blur-[2px]">
          More exciting tokens are coming soon. Stay tuned for announcements!
        </p>
      </div>
      
      {/* "Coming Soon" badge */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-30">
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-[1rem] py-[0.4rem] rounded-full font-bold text-xs shadow-lg border border-white/20">
          Coming Soon
        </div>
      </div>
    </article>
  );
};

export default BlurredUpcomingToken;