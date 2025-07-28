"use client";

import React from "react";
import Image from "next/image";
import { Clock } from "lucide-react";

const TipsPage = () => {
  return (
    <div className="px-[var(--container-px)] pb-[4rem]">
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-[4rem]">
          <div className="inline-flex items-center gap-2 bg-accent-500/10 border border-accent-500/20 rounded-full px-4 py-2 mb-4">
            <Clock className="w-4 h-4 text-accent-500" />
            <span className="text-accent-500 font-medium text-sm">Coming Soon</span>
          </div>

          <h1 className="text-[2rem] sm:text-[3rem] lg:text-[4rem] font-bold text-white mb-4">Cult Trade</h1>

          <p className="text-[1rem] sm:text-[1.1rem] lg:text-[1.2rem] text-white/70 max-w-2xl mx-auto leading-relaxed px-4 sm:px-0">
            You're using our <span className="text-accent-500 font-semibold">reputation engine</span> with limited token launches. <br className="hidden sm:block" />
            Soon, we're unlocking permissionless token creation with bonding curves <br className="hidden sm:block" />
            and powerful features designed for users and communities.
          </p>
        </div>

        {/* Preview Image Section */}
        <div className="relative mb-[4rem]">
          <div className="relative overflow-hidden rounded-lg border border-white/10 bg-black/20">
            {/* Blurred Preview Image */}
            <div className="relative">
              <Image
                src="/cultdemo.png"
                alt="CULT Full Platform Preview"
                width={1200}
                height={800}
                className="w-full h-auto filter blur-sm"
                priority
              />

              {/* Simple blurred overlay */}
              <div className="absolute inset-0 bg-black/30"></div>
            </div>
          </div>

          {/* Image Caption */}
          <p className="text-center text-white/50 text-sm mt-4">Preview of the CULT trading platform</p>
        </div>

        {/* Call to Action */}
        <div className="text-center px-4 sm:px-0">
          <div className="bg-gradient-to-r from-white/5 to-accent-500/5 border border-white/10 rounded-xl p-6 sm:p-8 lg:p-12">
            <div className="max-w-md mx-auto">
              <div className="inline-flex items-center gap-2 sm:gap-3 bg-accent-500/10 border border-accent-500/20 rounded-full px-4 sm:px-6 lg:px-8 py-2 sm:py-3 lg:py-4 mb-4 sm:mb-6">
                <div className="w-2 h-2 sm:w-3 sm:h-3 bg-accent-500 rounded-full animate-pulse"></div>
                <span className="text-accent-500 font-semibold text-sm sm:text-base lg:text-lg">Stay tuned for updates</span>
              </div>

              <p className="text-white/60 text-sm sm:text-base lg:text-lg leading-relaxed">
                Keep building your reputation to get early access to the full platform
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TipsPage;