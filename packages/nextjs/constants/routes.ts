import { NavigationItem } from "~~/types/types";

export const enum APP_ROUTES {
  HOME = "/",
  RANKINGS = "/leaderboards",
  LAUNCH = "https://tally.so/r/3x5Zlv",
  SUPPORT = "/support",
}

export const routerItemsList: NavigationItem[] = [
  {
    id: "home",
    label: "Home",
    href: "/",
  },
  {
    id: "launch",
    label: "LAUNCH",
    href: "https://tally.so/r/3x5Zlv",
  },
  {
    id: "rankings",
    label: "Rankings",
    href: "/leaderboards",
  },
];

export const contentPagesList: NavigationItem[] = [];
