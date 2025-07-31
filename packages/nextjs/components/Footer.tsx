import Navbar from "./common/Navbar";
import Socials from "./common/Socials";
import { contentPagesList, routerItemsList } from "~~/constants/routes";
import { LogoLightTextSvg } from "~~/icons/logos";

function Footer() {
  return (
    <footer className="border-t border-white/10 py-[3.2rem] md:py-[6rem] flex flex-col gap-[2.4rem] md:gap-[4rem] items-center justify-center sm:mt-[8rem] mt-[3.2rem]">
      <LogoLightTextSvg />
      <Navbar navItems={[...routerItemsList, ...contentPagesList]} />
      
      {/* Social Media Links */}
      <div className="flex flex-col items-center gap-[1.2rem]">
        <p className="text-[1.2rem] md:text-[1.4rem] font-medium text-white/80">Follow Us</p>
        <Socials 
          links={{ 
            x: "https://twitter.com/cultdottrade" 
          }} 
          className="gap-[0.8rem]" 
        />
      </div>
      
      <div className="flex justify-center border-t border-white/10 w-4/5 pt-[1.2rem] md:pt-[4rem]">
        <p className="text-[1rem] text-center md:text-left md:text-[1.4rem] font-medium text-white/60 justify-center">
          © 2025 Cult.Trade All rights reserved
        </p>
      </div>
    </footer>
  );
}

export default Footer;
