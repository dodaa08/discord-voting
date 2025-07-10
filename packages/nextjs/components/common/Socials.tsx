import Link from "next/link";
import { DiscordIcon, GlobeIcon, TelegramIcon, XIcon } from "~~/icons/socials";
import { TokenMetadata } from "~~/types/types";

export type SocialType = "website" | "discord" | "telegram" | "x";

type SocialsProps = {
  links: TokenMetadata["socials"];
  className?: string;
};

const iconMap: Record<SocialType, React.ComponentType<React.SVGProps<SVGSVGElement>>> = {
  website: GlobeIcon,
  discord: DiscordIcon,
  telegram: TelegramIcon,
  x: XIcon,
};

function Socials({ className = "", links }: SocialsProps) {
  return (
    <div className={`${className} flex gap-[0.4rem] text-white/60`}>
      {links &&
        Object.entries(links).map(([type, href], index) => {
          const typedType = type as SocialType;
          const Icon = iconMap[typedType];

          if (!href || !Icon) return null;

          return (
            <Link
              key={index}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-primary-800 w-[2rem] h-[2rem] rounded-xs grid place-content-center"
            >
              <Icon className="w-[1rem]" />
            </Link>
          );
        })}
    </div>
  );
}

export default Socials;
