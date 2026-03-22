import React, { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate, Outlet } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useStore } from "@/store/useStore";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { useEffect, useRef } from "react";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ToastNotification from "@/components/ToastNotification";
import LoadingScreen from "@/components/LoadingScreen";
import ChatWidget from "@/components/ChatWidget";

// Lazy load pages
const HomePage = lazy(() => import("@/pages/HomePage"));
const PropertyPage = lazy(() => import("@/pages/PropertyPage"));
const StaysPage = lazy(() => import("@/pages/StaysPage"));
const VehiclesPage = lazy(() => import("@/pages/VehiclesPage"));
const EventsPage = lazy(() => import("@/pages/EventsPage"));
const DashboardPage = lazy(() => import("@/pages/DashboardPage"));
const AboutPage = lazy(() => import("@/pages/AboutPage"));
const ContactPage = lazy(() => import("@/pages/ContactPage"));
const SettingsPage = lazy(() => import("@/pages/SettingsPage"));
const AuthPage = lazy(() => import("@/pages/AuthPage"));
const SearchResultsPage = lazy(() => import("@/pages/SearchResultsPage"));
const SocialPage = lazy(() => import("@/pages/SocialPage"));
const SMEPage = lazy(() => import("@/pages/SMEPage"));
const TermsPage = lazy(() => import("@/pages/TermsPage"));
const ForBusinessPage = lazy(() => import("@/pages/ForBusinessPage"));
const AdminPage = lazy(() => import("@/pages/AdminPage")); // Legacy
const AdminDashboard = lazy(() => import("@/pages/admin/AdminDashboard")); // New robust
const ProviderDashboard = lazy(() => import("@/pages/provider/ProviderDashboard")); // New robust
const NotFound = lazy(() => import("@/pages/NotFound"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 1,
    },
  },
});

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div className="text-center">
      <div className="w-12 h-12 rounded-full mx-auto mb-4 animate-gold-glow" style={{ background: "linear-gradient(135deg, hsl(42 52% 54%), hsl(33 46% 41%))" }} />
      <p className="text-sm text-muted-foreground">Loading PearlHub-Robust...</p>
    </div>
  </div>
);

const AppLayout = () => {
  const { currentUser, logout, addNotification } = useStore();
  const idleTimer = useRef<NodeJS.Timeout | null>(null);

  const resetTimer = () => {
    if (idleTimer.current) clearTimeout(idleTimer.current);
    if (currentUser) {
      // 30 minutes idle timeout
      idleTimer.current = setTimeout(() => {
        logout();
        addNotification("Session Expired", "You have been logged out due to inactivity for security.");
      }, 30 * 60 * 1000); 
    }
  };

  useEffect(() => {
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    events.forEach(event => document.addEventListener(event, resetTimer));
    resetTimer(); // Initial
    return () => {
      events.forEach(event => document.removeEventListener(event, resetTimer));
      if (idleTimer.current) clearTimeout(idleTimer.current);
    };
  }, [currentUser]);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Sonner />
          <Header />
          <main className="flex-1 min-h-screen">
            <Suspense fallback={<PageLoader />}>
              <Outlet />
            </Suspense>
          </main>
          <Footer />
          <ToastNotification />
          <ChatWidget />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
};

const RequireAuth = ({ children, roles }: { children: React.ReactNode; roles?: string[] }) => {
  const { session, profile, loading } = useAuth();
  
  if (loading) return <PageLoader />;
  if (!session) return <Navigate to="/login" replace />;
  if (roles && profile && !roles.includes(profile.role)) return <Navigate to="/" replace />;
  // Wait for profile to load before enforcing roles if session exists
  if (roles && !profile) return <PageLoader />;
  
  return <>{children}</>;
};

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "property", element: <PropertyPage /> },
      { path: "stays", element: <StaysPage /> },
      { path: "vehicles", element: <VehiclesPage /> },
      { path: "events", element: <EventsPage /> },
      { path: "dashboard", element: <RequireAuth><DashboardPage /></RequireAuth> },
      { path: "about", element: <AboutPage /> },
      { path: "contact", element: <ContactPage /> },
      { path: "settings", element: <RequireAuth><SettingsPage /></RequireAuth> },
      { path: "login", element: <AuthPage /> },
      { path: "search", element: <SearchResultsPage /> },
      { path: "social", element: <SocialPage /> },
      { path: "sme", element: <SMEPage /> },
      { path: "terms", element: <TermsPage /> },
      { path: "privacy", element: <TermsPage /> },
      { path: "for-business", element: <ForBusinessPage /> },
      { path: "admin", element: <RequireAuth roles={["admin"]}><AdminDashboard /></RequireAuth> },
      { path: "provider", element: <RequireAuth roles={["owner", "broker", "stay_provider", "vehicle_provider", "event_provider", "sme"]}><ProviderDashboard /></RequireAuth> },
      { path: "*", element: <NotFound /> },
    ],
  },
]);

export default function App() {
  return null; // All handled via RouterProvider in main.tsx
}
