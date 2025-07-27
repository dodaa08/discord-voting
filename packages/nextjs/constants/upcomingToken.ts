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

// Single source of truth for upcoming token
// Update this object to change the upcoming token across the entire app
export const upcomingToken: UpcomingTokenData = {
  id: "gmonad",
  name: "GMONAD",
  symbol: "GMONAD",
  image: "/gmonad1.jpeg",
  description: "The most memeable official gmonad coin on Monad",
  timeLeft: "TBA",
  launchDate: "TBA",
  status: "upcoming",
  twitter: "https://twitter.com/gmonadofficial"
};

// Helper function to get the current upcoming token
export const getCurrentUpcomingToken = (): UpcomingTokenData => {
  return upcomingToken;
};