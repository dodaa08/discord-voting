import { Step } from "react-joyride";

export const tourSteps: Step[] = [
  {
    target: "body",
    content: (
      <div>
        <h3 className="text-[1.4rem] font-semibold text-white mb-[1rem] leading-tight">
          Welcome to <span className="text-accent-500">CULT</span>!
        </h3>
        <p className="text-[1rem] text-white/80 mb-[1.2rem] leading-relaxed">
          CULT rewards diamond hands holders with exclusive early access to new tokens. Let's show you how everything
          works!
        </p>
        <div className="flex items-center gap-[0.5rem] text-[0.875rem] text-white/60">
          <div className="w-[0.375rem] h-[0.375rem] bg-accent-500 rounded-full"></div>
          <span>This tour takes about 2 minutes</span>
        </div>
      </div>
    ),
    placement: "center",
    disableBeacon: true,
  },
  {
    target: "[data-tour='reputation-score']",
    content: (
      <div>
        <h3 className="text-[1.4rem] font-semibold text-white mb-[1rem] leading-tight">Your Reputation Score</h3>
        <p className="text-[1rem] text-white/80 mb-[1.2rem] leading-relaxed">
          This shows your current reputation score based on your trading activity. The higher your score, the better your access to exclusive pre-buy opportunities!
        </p>
        <div className="bg-gradient-to-r from-purple-500/10 to-violet-500/10 border border-purple-500/20 rounded-md p-[0.75rem]">
          <div className="flex items-center gap-[0.5rem] mb-[0.5rem]">
            <div className="w-[0.75rem] h-[0.75rem] bg-purple-400 rounded-full animate-pulse"></div>
            <span className="text-purple-400 font-medium text-[0.875rem]">Live Score</span>
          </div>
          <p className="text-[0.875rem] text-white/70 leading-relaxed">
            Your score updates in real-time based on your trading behavior and diamond hands holding patterns.
          </p>
        </div>
      </div>
    ),
    placement: "bottom",
    disableBeacon: true,
  },
  {
    target: "button[data-tour='check-eligibility']",
    content: (
      <div>
        <h3 className="text-[1.4rem] font-semibold text-white mb-[1rem] leading-tight">Check Eligibility</h3>
        <p className="text-[1rem] text-white/80 mb-[1.2rem] leading-relaxed">
          Click this button to check if you're a diamond hands holder and eligible for exclusive pre-buy access to new tokens.
        </p>
        <div className="bg-white/[0.02] border border-white/[0.08] rounded-md p-[0.75rem]">
          <p className="text-[0.875rem] text-white/60 leading-relaxed">
            💎 Diamond hands holders get early access with better prices and exclusive opportunities!
          </p>
        </div>
      </div>
    ),
    placement: "bottom",
    disableBeacon: true,
  },
  {
    target: "article[data-tour='token-card']:first-child",
    content: (
      <div>
        <h3 className="text-[1.4rem] font-semibold text-white mb-[1rem] leading-tight">Token Cards & Actions</h3>
        <p className="text-[1rem] text-white/80 mb-[1.2rem] leading-relaxed">
          Each token card shows essential information and has three action buttons. The buttons work differently based on the token's phase:
        </p>
        <div className="space-y-[0.75rem] mb-[1.2rem]">
          <div className="bg-yellow-400/10 border border-yellow-400/20 rounded-md p-[0.75rem]">
            <div className="flex items-center gap-[0.5rem] mb-[0.5rem]">
              <div className="w-[0.75rem] h-[0.75rem] bg-yellow-400 rounded-full"></div>
              <span className="text-yellow-400 font-medium">Pre-buy Phase</span>
            </div>
            <p className="text-[0.8rem] text-white/70 leading-relaxed">
              • <strong>Prebuy:</strong> Active for early access (diamond hands only)<br/>
              • <strong>Chart & Trade:</strong> Disabled until token goes live
            </p>
          </div>
          <div className="bg-green-400/10 border border-green-400/20 rounded-md p-[0.75rem]">
            <div className="flex items-center gap-[0.5rem] mb-[0.5rem]">
              <div className="w-[0.75rem] h-[0.75rem] bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-green-400 font-medium">Live Trading</span>
            </div>
            <p className="text-[0.8rem] text-white/70 leading-relaxed">
              • <strong>Chart & Trade:</strong> Active for everyone to use<br/>
              • <strong>Prebuy:</strong> Disabled (phase ended)
            </p>
          </div>
        </div>
        <div className="bg-white/[0.02] border border-white/[0.08] rounded-md p-[0.75rem]">
          <p className="text-[0.875rem] text-white/60 leading-relaxed">
            💡 Pre-buy gives you early access at better prices before tokens go public!
          </p>
        </div>
      </div>
    ),
    placement: "left",
  },
  {
    target: "body",
    content: (
      <div>
        <h3 className="text-[1.4rem] font-semibold text-white mb-[1rem] leading-tight">Build Your Reputation</h3>
        <p className="text-[1rem] text-white/80 mb-[1.2rem] leading-relaxed">
          Trade tokens to build your reputation score. Higher reputation gives you better access to future pre-buy opportunities and exclusive benefits.
        </p>
        <div className="space-y-[0.75rem] mb-[1.2rem]">
          <div className="flex items-start gap-[0.75rem]">
            <div className="w-[0.375rem] h-[0.375rem] bg-accent-500 rounded-full mt-[0.5rem] flex-shrink-0"></div>
            <p className="text-[0.875rem] text-white/70 leading-relaxed">
              <strong>Hold tokens longer</strong> to increase your diamond hands score
            </p>
          </div>
          <div className="flex items-start gap-[0.75rem]">
            <div className="w-[0.375rem] h-[0.375rem] bg-accent-500 rounded-full mt-[0.5rem] flex-shrink-0"></div>
            <p className="text-[0.875rem] text-white/70 leading-relaxed">
              <strong>Trade consistently</strong> to show active participation
            </p>
          </div>
          <div className="flex items-start gap-[0.75rem]">
            <div className="w-[0.375rem] h-[0.375rem] bg-accent-500 rounded-full mt-[0.5rem] flex-shrink-0"></div>
            <p className="text-[0.875rem] text-white/70 leading-relaxed">
              <strong>Support price action</strong> by buying during dips
            </p>
          </div>
        </div>
      </div>
    ),
    placement: "center",
  },
  {
    target: "a[data-tour='leaderboard-link']",
    content: (
      <div>
        <h3 className="text-[1.4rem] font-semibold text-white mb-[1rem] leading-tight">Leaderboards</h3>
        <p className="text-[1rem] text-white/80 mb-[1.2rem] leading-relaxed">
          Check the leaderboards to see top traders, your current rank, and how you compare to other diamond hands holders in the community.
        </p>
        <div className="bg-gradient-to-r from-accent-500/10 to-accent-600/5 border border-accent-500/20 rounded-md p-[0.75rem]">
          <div className="flex items-center gap-[0.5rem] mb-[0.5rem]">
            <div className="w-[1rem] h-[1rem] bg-accent-500 rounded-full flex items-center justify-center">
              <span className="text-black text-[0.625rem] font-bold">🏆</span>
            </div>
            <span className="text-accent-500 font-medium text-[0.875rem]">Pro Tip</span>
          </div>
          <p className="text-[0.875rem] text-white/70 leading-relaxed">
            You can search for any user's rank and reputation score, even if they're not in the top 100!
          </p>
        </div>
      </div>
    ),
    placement: "bottom",
  },
  {
    target: "body",
    content: (
      <div>
        <div className="text-center mb-[1.5rem]">
          <div className="w-[3rem] h-[3rem] bg-gradient-to-br from-accent-500 to-accent-600 rounded-full flex items-center justify-center mx-auto mb-[1rem]">
            <span className="text-black text-[1.5rem]">🎉</span>
          </div>
          <h3 className="text-[1.4rem] font-semibold text-white mb-[0.5rem] leading-tight">You're Ready to Start!</h3>
        </div>
        <p className="text-[1rem] text-white/80 mb-[1.2rem] leading-relaxed text-center">
          Now you understand the complete CULT ecosystem:
        </p>
        <div className="space-y-[0.75rem] mb-[1.5rem]">
          <div className="flex items-center gap-[0.75rem]">
            <div className="w-[0.375rem] h-[0.375rem] bg-accent-500 rounded-full flex-shrink-0"></div>
            <span className="text-[0.875rem] text-white/80">Check your reputation score and eligibility</span>
          </div>
          <div className="flex items-center gap-[0.75rem]">
            <div className="w-[0.375rem] h-[0.375rem] bg-accent-500 rounded-full flex-shrink-0"></div>
            <span className="text-[0.875rem] text-white/80">Get early access to pre-buy opportunities</span>
          </div>
          <div className="flex items-center gap-[0.75rem]">
            <div className="w-[0.375rem] h-[0.375rem] bg-accent-500 rounded-full flex-shrink-0"></div>
            <span className="text-[0.875rem] text-white/80">Trade tokens to build your reputation</span>
          </div>
          <div className="flex items-center gap-[0.75rem]">
            <div className="w-[0.375rem] h-[0.375rem] bg-accent-500 rounded-full flex-shrink-0"></div>
            <span className="text-[0.875rem] text-white/80">Climb the leaderboards as a diamond hands holder</span>
          </div>
        </div>
        <div className="bg-gradient-to-r from-accent-500/10 to-accent-600/5 border border-accent-500/20 rounded-md p-[1rem] text-center">
          <p className="text-[0.875rem] text-white/80 leading-relaxed">
            Ready to start your diamond hands journey? Check your eligibility first!
          </p>
        </div>
      </div>
    ),
    placement: "center",
  },
];

export const tourStyles = {
  options: {
    primaryColor: "#C2FF2C",
    backgroundColor: "hsl(var(--color-primary-400))",
    textColor: "#ffffff",
    overlayColor: "rgba(0, 0, 0, 0.85)",
    spotlightShadow: "0 0 20px rgba(194, 255, 44, 0.4), 0 0 40px rgba(194, 255, 44, 0.2)",
    zIndex: 10000,
    width: 380,
    arrowColor: "hsl(var(--color-primary-400))",
  },
  tooltip: {
    backgroundColor: "hsl(var(--color-primary-400))",
    borderRadius: "0.375rem", // rounded-md equivalent
    border: "1px solid rgba(255, 255, 255, 0.08)",
    color: "#ffffff",
    fontSize: "1rem",
    fontFamily: "var(--font-manrope-sans), sans-serif",
    padding: "0",
    boxShadow:
      "0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.2), 0 0 0 1px rgba(255, 255, 255, 0.05)",
    maxWidth: "380px",
    minHeight: "auto",
  },
  tooltipContainer: {
    textAlign: "left" as const,
  },
  tooltipContent: {
    padding: "1.5rem",
    lineHeight: "1.6",
  },
  tooltipTitle: {
    fontSize: "1.125rem",
    fontWeight: "600",
    marginBottom: "0.75rem",
    color: "#ffffff",
    fontFamily: "var(--font-manrope-sans), sans-serif",
  },
  tooltipFooter: {
    backgroundColor: "rgba(255, 255, 255, 0.02)",
    borderTop: "1px solid rgba(255, 255, 255, 0.06)",
    padding: "1rem 1.5rem",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "0.75rem",
    borderBottomLeftRadius: "0.375rem",
    borderBottomRightRadius: "0.375rem",
  },
  buttonNext: {
    backgroundColor: "#C2FF2C",
    color: "#000000",
    border: "none",
    borderRadius: "9999px", // rounded-full
    padding: "0.6rem 1.2rem",
    fontWeight: "500",
    fontSize: "1rem",
    fontFamily: "var(--font-mono), monospace",
    textTransform: "uppercase" as const,
    letterSpacing: "0.025em",
    cursor: "pointer",
    transition: "all 0.2s ease",
    minWidth: "80px",
    height: "auto",
    lineHeight: "1",
  },
  buttonBack: {
    backgroundColor: "transparent",
    color: "#C2FF2C",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "9999px",
    padding: "0.6rem 1.2rem",
    fontWeight: "500",
    fontSize: "1rem",
    fontFamily: "var(--font-mono), monospace",
    textTransform: "uppercase" as const,
    letterSpacing: "0.025em",
    cursor: "pointer",
    transition: "all 0.2s ease",
    marginRight: "0.75rem",
    minWidth: "80px",
    height: "auto",
    lineHeight: "1",
  },
  buttonSkip: {
    backgroundColor: "transparent",
    color: "rgba(255, 255, 255, 0.6)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "9999px",
    padding: "0.5rem 1rem",
    fontSize: "0.875rem",
    fontFamily: "var(--font-mono), monospace",
    textTransform: "uppercase" as const,
    letterSpacing: "0.025em",
    cursor: "pointer",
    transition: "all 0.2s ease",
    fontWeight: "400",
    height: "auto",
    lineHeight: "1",
  },
  buttonClose: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    color: "rgba(255, 255, 255, 0.7)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "0.25rem",
    fontSize: "0.75rem",
    padding: "0.25rem",
    position: "absolute" as const,
    right: "0.75rem",
    top: "0.75rem",
    cursor: "pointer",
    transition: "all 0.2s ease",
    width: "20px",
    height: "20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    lineHeight: "1",
  },
  spotlight: {
    borderRadius: "0.375rem",
  },
  beacon: {
    inner: "#C2FF2C",
    outer: "rgba(194, 255, 44, 0.3)",
  },
};
