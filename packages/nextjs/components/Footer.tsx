import Navbar from "./common/Navbar";
import Socials from "./common/Socials";
import { contentPagesList, routerItemsList } from "~~/constants/routes";
import { LogoLightTextSvg } from "~~/icons/logos";

function Footer() {
  return (
    <footer className="border-t border-white/10 py-[3.2rem] md:py-[6rem] flex flex-col gap-[2.4rem] md:gap-[4rem] items-center justify-center sm:mt-[8rem] mt-[3.2rem]">
      <LogoLightTextSvg />
      <Navbar navItems={[...routerItemsList, ...contentPagesList]} />
      <div className="flex justify-center md:justify-between  border-t border-white/10 w-4/5 pt-[1.2rem] md:pt-[4rem]">
        <p className="text-[1rem] text-center md:text-left md:text-[1.4rem] font-medium text-white/60">
          © 2025 Cult.Trade All rights reserved
        </p>
        <Socials
          links={[
            { type: "website", href: "https://example.com" },
            { type: "discord", href: "https://discord.gg/my-server" },
            { type: "telegram", href: "https://t.me/mychannel" },
            { type: "x", href: "https://x.com/myhandle" },
          ]}
          className="gap-[1.6rem]"
        />
      </div>
    </footer>
  );
}

export default Footer;
