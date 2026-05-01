import { Toaster } from "@/components/ui/sonner";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { ThemeProvider } from "next-themes";
import { useEffect, useState } from "react";
import Footer from "./components/Footer";
import Header from "./components/Header";
import OnboardingModal from "./components/OnboardingModal";
import ProfileSetupModal from "./components/ProfileSetupModal";
import { useGetCallerUserProfile } from "./hooks/useQueries";
import DashboardPage from "./pages/DashboardPage";
import FeedPage from "./pages/FeedPage";
import RecoveryPage from "./pages/RecoveryPage";

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const {
    data: userProfile,
    isLoading: profileLoading,
    isFetched,
  } = useGetCallerUserProfile();
  const [currentView, setCurrentView] = useState<
    "feed" | "dashboard" | "recovery"
  >("feed");
  const [showOnboarding, setShowOnboarding] = useState(false);

  const isAuthenticated = !!identity;
  const showProfileSetup =
    isAuthenticated && !profileLoading && isFetched && userProfile === null;

  // Auto-trigger onboarding after first successful login if profile incomplete
  useEffect(() => {
    if (
      isAuthenticated &&
      !profileLoading &&
      isFetched &&
      userProfile === null
    ) {
      setShowOnboarding(true);
    }
  }, [isAuthenticated, profileLoading, isFetched, userProfile]);

  if (isInitializing) {
    return (
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
        <div className="flex min-h-screen items-center justify-center bg-background">
          <div className="text-center">
            <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
            <p className="text-muted-foreground">Loading Linkora...</p>
          </div>
        </div>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <div className="flex min-h-screen flex-col bg-background">
        <Header currentView={currentView} onViewChange={setCurrentView} />
        <main className="flex-1">
          {currentView === "recovery" ? (
            <RecoveryPage />
          ) : currentView === "feed" ? (
            <FeedPage onShowOnboarding={() => setShowOnboarding(true)} />
          ) : (
            <DashboardPage />
          )}
        </main>
        <Footer />
        {showProfileSetup && (
          <ProfileSetupModal onComplete={() => setShowOnboarding(false)} />
        )}
        {showOnboarding && !showProfileSetup && (
          <OnboardingModal onClose={() => setShowOnboarding(false)} />
        )}
        <Toaster />
      </div>
    </ThemeProvider>
  );
}
