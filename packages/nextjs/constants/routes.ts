import { NavigationItem } from "~~/types/types";

export const enum APP_ROUTES {
  HOME = "/",
  RANKINGS = "/leaderboards",
  VOTING = "/voting",
  LAUNCH = "https://tally.so/r/3x5Zlv",
  HIRING = "https://tally.so/r/wQlOdA",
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
    label: "Launch",
    href: "https://tally.so/r/3x5Zlv",
  },
  {
    id: "rankings",
    label: "Rankings",
    href: "/leaderboards",
  },
  {
    id: "hiring",
    label: "We're hiring",
    href: "https://tally.so/r/wQlOdA",
  },
];

export const contentPagesList: NavigationItem[] = [];
