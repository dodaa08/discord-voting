"use client";

import React from "react";
import Image from "next/image";

const MaintenancePage = () => {
  return (
    <div className="min-h-screen bg-primary-500 flex items-center justify-center px-6 py-12">
      <div className="max-w-lg mx-auto text-center space-y-10">
        {/* Logo */}
        <div className="flex justify-center">
          <div className="relative w-16 h-16 bg-accent-500/20 rounded-xl flex items-center justify-center border border-accent-500/30">
            <Image
              src="/cultLogo.jpg"
              alt="CULT"
              width={40}
              height={40}
              className="rounded-lg"
            />
          </div>
        </div>

        {/* Main Message */}
        <div className="space-y-6">
          <h1 className="text-3xl font-bold text-white leading-tight">
            Under Maintenance
          </h1>
          
          <div className="space-y-5 text-white/85 leading-relaxed">
            <p className="text-base">
              Our platform is currently undergoing maintenance due to an overwhelming influx of users. We're working on upgrades to ensure smoother access and better performance.
            </p>
            
            <p className="text-base">
              The pre-buy window has been extended by 24 hours (now a total of 48 hours) to accommodate everyone. We expect to be back online by tomorrow.
            </p>
            
            <p className="text-base font-medium text-white/90">
              Thank you for your patience and understanding.
            </p>
          </div>
        </div>

        {/* Status */}
        <div className="bg-white/5 border border-white/10 rounded-lg p-5">
          <div className="flex items-center justify-center gap-2 text-sm">
            <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
            <span className="text-yellow-400 font-medium">Systems Upgrading</span>
          </div>
        </div>

        {/* Footer */}
        <p className="text-white/50 text-sm pt-2">
          Thank you for your patience.
        </p>
      </div>
    </div>
  );
};

export default MaintenancePage; 