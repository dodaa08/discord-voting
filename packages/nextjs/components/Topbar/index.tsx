import Link from "next/link";
import AirdropProbability from "../common/AirdropProbability";
import Banner from "../common/Banner";
import CheckEligibility from "../common/CheckEligibility";
import { LogoLightTextSvg } from "~~/icons/logos";
import PrivyLoginButton from "../privy/PrivyLoginButton";

export default function Topbar() {
  return (
    <div className="flex flex-col">
      <nav className="py-[var(--container-py)] px-[var(--container-px)] md:flex items-center justify-between h-[15.5rem] hidden">
        <div className="flex gap-[3.2rem] items-center">
          <Link href="/" aria-label="Logo">
            <LogoLightTextSvg />
          </Link>
          <AirdropProbability />
          <CheckEligibility />
         
        </div>
        <div className="flex gap-5 items-stretch">
        <PrivyLoginButton />
        </div>
      </nav>
      <Banner />
    </div>
  );
}
