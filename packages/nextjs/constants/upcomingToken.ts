export interface UpcomingTokenData {
  id: string;
  name: string;
  symbol: string;
  image: string;
  description: string;
  timeLeft: string;
  launchDate: string;
  status: "upcoming" | "launching" | "launched";
  twitter?: string;
}

// Multiple upcoming tokens - GMONAD + 4 new tokens
export const upcomingTokens: UpcomingTokenData[] = [
  {
    id: "gmonad",
    name: "GMONAD",
    symbol: "GMONAD",
    image: "/gmonad1.jpeg",
    description: "The most memeable official gmonad coin on Monad",
    timeLeft: "TBA",
    launchDate: "TBA",
    status: "upcoming",
    twitter: "https://twitter.com/gmonadofficial"
  },
  {
    id: "mongang",
    name: "MONGANG",
    symbol: "GANG",
    image: "/mongang.jpeg",
    description: "3D NFT Collection on Monad",
    timeLeft: "TBA",
    launchDate: "TBA",
    status: "upcoming",
    twitter: "https://twitter.com/mongang_xyz"
  },
  {
    id: "boba",
    name: "BOBR",
    symbol: "BOBR",
    image: "/bobr.jpeg",
    description: "First only and official BOBR on Monad.",
    timeLeft: "TBA",
    launchDate: "TBA",
    status: "upcoming",
    twitter: "https://twitter.com/bober_xyz"
  },
  {
    id: "anago",
    name: "ANAGO",
    symbol: "ANAGO",
    image: "/anago.jpg",
    description: "The Biggest Anago Cult.",
    timeLeft: "TBA",
    launchDate: "TBA",
    status: "upcoming",
    twitter: "https://twitter.com/anagocult"
  },
  // {
  //   id: "tunez",
  //   name: "TUNEZ",
  //   symbol: "TUNEZ",
  //   image: "/tunez.jpg",
  //   description: "Growth @monad, prev. @delphi_digital",
  //   timeLeft: "TBA",
  //   launchDate: "TBA",
  //   status: "upcoming",
  //   twitter: "https://twitter.com/cryptunez"
  // }
];

// Helper function to get all upcoming tokens
export const getUpcomingTokens = (): UpcomingTokenData[] => {
  return upcomingTokens;
};

// Helper function to get the current upcoming token (first one for backward compatibility)
export const getCurrentUpcomingToken = (): UpcomingTokenData => {
  return upcomingTokens[0];
};