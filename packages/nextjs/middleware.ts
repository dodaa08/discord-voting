import { NextRequest, NextResponse } from "next/server";
import { fetchAccount } from "./graphql/graphQlClient2";
import { PrivyClient } from "@privy-io/server-auth";

const PRIVY_APP_SECRET = process.env.NEXT_PUBLIC_PRIVY_API_SECRET_KEY;
const PRIVY_APP_ID = process.env.NEXT_PUBLIC_PRIVY_APP_ID;

if (!PRIVY_APP_ID || !PRIVY_APP_SECRET) {
  throw new Error("Privy secret key or app ID is missing. Please ensure it is set in the environment variables.");
}

const privy = new PrivyClient(PRIVY_APP_ID, PRIVY_APP_SECRET);

export async function middleware(req: NextRequest) {
  const { nextUrl, cookies, url } = req;
  const pathname = nextUrl.pathname;

  // 1) Onboarding check: always redirect to /onboarding if first time
  const hasSeenOnboarding = cookies.get("hasSeenOnboarding")?.value;
  const isOnboardingPage = pathname.startsWith("/onboarding");

  if (!hasSeenOnboarding && !isOnboardingPage) {
    const onboardingUrl = nextUrl.clone();
    onboardingUrl.pathname = "/onboarding";
    return NextResponse.redirect(onboardingUrl);
  }

  // 2) Authentication check for protected routes
  try {
    const accessToken = cookies.get("privy-token")?.value;
    if (!accessToken) {
      throw new Error("Access token is missing from cookies.");
    }

    // verify the JWT
    const verifiedClaims = await privy.verifyAuthToken(accessToken);
    if (!verifiedClaims) {
      throw new Error("Failed to verify Privy JWT token.");
    }

    const user = await privy.getUserById(verifiedClaims.userId);
    if (!user) {
      throw new Error("Failed to get Privy User");
    }

    const accountData = await fetchAccount(user.wallet?.address || "");
    if (!accountData || !accountData.referralCode) {
      throw new Error("No account data or referral code missing for the verified user.");
    }

    // All checks passed
    return NextResponse.next();
  } catch (error) {
    console.error("Verification failed:", error);
    const redirectUrl = new URL("/auth", url);
    redirectUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(redirectUrl);
  }
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\..*|auth|onboarding).*)"],
};
