"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePrivy } from "@privy-io/react-auth";
import { useAuth } from "~~/components/AuthProvider";
import CheckEligibility from "~~/components/common/CheckEligibility";
import ConnectWalletButton from "~~/components/common/ConnectWalletButton";
import GradientBackground from "~~/components/common/GradientBackground";
import TokensWheel from "~~/components/common/TokensWheel";

// const TokensWheel = dynamic(() => import("~~/components/common/TokensWheel"), { ssr: false });

const AuthPage = () => {
  const { ready, user } = usePrivy();
  const { isLoading } = useAuth();
  const [hasCheckedEligibility, setHasCheckedEligibility] = useState(false);

  useEffect(() => {
    setHasCheckedEligibility(document.cookie.includes("hasCheckedEligibility"));
  }, []);

  return (
    <div className="relative z-0 min-h-screen">
      <header className="py-[calc(var(--container-py)*2)]  flex justify-center z-50 fixed top-0 left-0 w-full">
        <Link href="/">
          <Image src="/logo-light-text.svg" width={150} height={30} alt="Cult Trade" />
        </Link>
      </header>
      <main className="h-screen relative">
        <div className="text-center h-screen md:h-[70vh] flex items-center justify-center gap-[1rem] md:gap-[2.4rem] flex-col md:absolute top-[30%] left-1/2 md:-translate-x-1/2">
          <h1 className="h1">
            Gather
            <span className="text-accent-500"> here</span>
          </h1>
          <p className="text-white/80 w-4/5 md:w-3/5">
            Our platform is currently in beta and limited to invite-only access while we continue testing and
            improvements.
          </p>

          {ready && user && !hasCheckedEligibility ? (
            <CheckEligibility />
          ) : (
            <ConnectWalletButton isLoading={isLoading} />
          )}
          {/* {isNewUser ? ( */}
          {/*   <div className="space-y-[1.6rem] text-center"> */}
          {/*     <ReferralFormWrapper /> */}
          {/*     <div className="text-[1.4rem] text-white/60 flex items-center gap-[0.8rem]"> */}
          {/*       <div className="h-[1px] bg-white/60 flex-grow"></div> */}
          {/*       <p>Or Disconnect</p> */}
          {/*       <div className="h-[1px] bg-white/60 flex-grow"></div> */}
          {/*     </div> */}
          {/*     <div className="space-y-[0.8rem]"> */}
          {/*       <HoverButton variant="outline" handleOnClick={logout}> */}
          {/*         <div className="flex items-center gap-[0.8rem]"> */}
          {/*           <span>Disconnect</span> */}
          {/*           <Unplug /> */}
          {/*         </div> */}
          {/*       </HoverButton> */}
          {/*       <p className="text-[1.2rem]">Disconnect your wallet to sign in with a different account.</p> */}
          {/*     </div> */}
          {/*   </div> */}
          {/* ) : ( */}
          {/*   <ConnectWalletButton isLoading={isLoading} /> */}
          {/* )} */}
        </div>
      </main>
      <div className="md:block hidden">
        <TokensWheel />
      </div>
      <GradientBackground />
    </div>
  );
};

export default AuthPage;
