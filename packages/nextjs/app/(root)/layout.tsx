import { Suspense } from "react";
import Footer from "~~/components/Footer";
import MobileTopbar from "~~/components/MobileTopbar";
import Topbar from "~~/components/Topbar";
import Navigation from "~~/components/reputation/Navigation";
import AddTokenButton from "~~/components/common/AddTokenButton";
import TourFloatingButton from "~~/components/onboarding/TourFloatingButton";
import "~~/styles/globals.css";
import { getMetadata } from "~~/utils/scaffold-eth/getMetadata";

export const metadata = getMetadata({ 
  title: "CULT", 
  description: "The new meta for launching meme coins on Monad", 
  imageRelativePath: "/cultLogo.jpg" 
});

const ScaffoldEthApp = ({ children }: { children: React.ReactNode }) => {
  return (
    <Suspense fallback={null}>
      <div className={`flex flex-col min-h-screen `}>
        <Topbar />
        <MobileTopbar />
        <main className="relative flex flex-col flex-1">
          <Navigation />
          {children}
        </main>
        <Footer />
        <AddTokenButton />
        <TourFloatingButton />
      </div>
    </Suspense>
  );
};

export default ScaffoldEthApp;
