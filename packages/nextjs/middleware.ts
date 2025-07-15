import { NextRequest, NextResponse } from "next/server";

export async function middleware(req: NextRequest) {
  const pathname = req.nextUrl.pathname;

  // Step 2: Onboarding check AFTER auth
  const hasSeenOnboarding = req.cookies.get("hasSeenOnboarding")?.value;
  const isOnboardingPage = pathname.startsWith("/onboarding");

  if (!hasSeenOnboarding && !isOnboardingPage) {
    const onboardingUrl = req.nextUrl.clone();
    onboardingUrl.pathname = "/onboarding";
    return NextResponse.redirect(onboardingUrl);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\..*|auth).*)"],
};
