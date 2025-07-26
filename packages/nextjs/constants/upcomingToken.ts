export interface UpcomingTokenData {
  id: string;
  name: string;
  symbol: string;
  image: string;
  description: string;
  timeLeft: string;
  launchDate: string;
  status: "upcoming" | "launching" | "launched";
}

// Single source of truth for upcoming token
// Update this object to change the upcoming token across the entire app
export const upcomingToken: UpcomingTokenData = {
  id: "gmonad",
  name: "GMonad",
  symbol: "GMONAD",
  image: "/gmonad.jpeg",
  description: "The next generation token launching on CULT. Stay tuned for more details and early access opportunities.",
  timeLeft: "TBA",
  launchDate: "Coming Soon",
  status: "upcoming"
};

// Helper function to get the current upcoming token
export const getCurrentUpcomingToken = (): UpcomingTokenData => {
  return upcomingToken;
};