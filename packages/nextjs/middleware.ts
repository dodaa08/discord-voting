import { NextRequest, NextResponse } from "next/server";

export async function middleware(req: NextRequest) {
  try {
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
  } catch (error) {
    console.error("Verification failed:", error);
    const redirectUrl = new URL("/auth", req.url);
    redirectUrl.searchParams.set("from", req.nextUrl.pathname);
    return NextResponse.redirect(redirectUrl);
  }
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\..*|auth).*)"],
};