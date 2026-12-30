import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WebsitePreloader } from "@/components/website-preloader";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { AppearanceProvider } from "@/hooks/use-appearance";
import { LanguageProvider } from "@/hooks/use-language";
import NotFound from "@/pages/not-found";
import ChatPage from "@/pages/chat";
import LoginPage from "@/pages/login";
import QuestionsHubPage from "@/pages/questions-hub";
import SectionPage from "@/pages/section-page";
import HomePage from "@/pages/home";
import AboutPage from "@/pages/about";
import CreativeWritingPage from "@/pages/creative-writing";
import IndividualWritingPage from "@/pages/individual-writing";
import LiteraryCriticismPage from "@/pages/literary-criticism";
import StudentDashboardPage from "@/pages/student-dashboard";
import WritingSubmissionPage from "@/pages/writing-submission";
import ContactPage from "@/pages/contact";
import SearchPage from "@/pages/search";
import AcademicGuidancePage from "@/pages/academic-guidance";
import { ScrollReveal } from "@/components/scroll-reveal";
import { OnboardingOverlay } from "@/components/onboarding-overlay";
import { Preloader } from "@/components/preloader";
import { ChatErrorBoundary } from "@/components/chat-error-boundary";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { supabase } from "@/integrations/supabase/client";

const queryClient = new QueryClient();

function ChatRoute() {
  return <ChatErrorBoundary><ChatPage /></ChatErrorBoundary>;
}

function AuthCallback() {
  const [, setLocation] = useLocation();
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const next = params.get("next");
    const target = next?.startsWith("/") && !next.startsWith("//") ? next : "/student-portal";
    const hashParams = new URLSearchParams(window.location.hash.slice(1));
    if (params.get("type") === "recovery" || hashParams.get("type") === "recovery") {
      setLocation(`/reset-password?next=${encodeURIComponent(target)}`);
      return;
    }
    void supabase.auth.getSession().then(({ data }) => setLocation(data.session ? target : "/login"));
  }, [setLocation]);
  return <Preloader />;
}

function PasswordRecovery() {
  const [, setLocation] = useLocation();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) { setError(updateError.message); return; }
      const next = new URLSearchParams(window.location.search).get("next");
      setLocation(next?.startsWith("/") && !next.startsWith("//") ? next : "/student-portal");
    } catch {
      setError("Password update failed. Please try again.");
    } finally {
      setSaving(false);
    }
  };
  return <main className="flex min-h-screen items-center justify-center bg-neutral-50 p-4"><form onSubmit={submit} className="w-full max-w-md space-y-4 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm"><h1 className="text-xl font-semibold">Choose a new password</h1><label className="block text-sm font-medium">New password<input required minLength={8} type="password" autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} className="mt-1 block h-11 w-full rounded-xl border border-neutral-300 px-4" /></label>{error && <p role="alert" className="text-sm text-red-700">{error}</p>}<button disabled={saving} className="w-full rounded-xl bg-neutral-900 py-3 text-sm font-semibold text-white disabled:opacity-60">{saving ? "Saving…" : "Update password"}</button></form></main>;
}

function AppRoutes() {
  const [location] = useLocation();
  const isPublicSite = ["/", "/about", "/creative-writing", "/literary-criticism", "/academic-guidance", "/contact", "/search"].includes(location) || location.startsWith("/creative-writing/");
  return (
    <div key={location} className="zt-fade" style={{ minHeight: "100vh" }}>
      {isPublicSite && <SiteHeader />}
      <Switch>
        <Route path="/" component={HomePage} />
        <Route path="/about" component={AboutPage} />
        <Route path="/login" component={LoginPage} />
        <Route path="/creative-writing" component={CreativeWritingPage} />
        <Route path="/creative-writing/:slug" component={IndividualWritingPage} />
        <Route path="/literary-criticism" component={LiteraryCriticismPage} />
        <Route path="/contact" component={ContactPage} />
        <Route path="/search" component={SearchPage} />
        <Route path="/academic-guidance" component={AcademicGuidancePage} />
        <Route path="/student-portal" component={StudentDashboardPage} />
        <Route path="/student-portal/submit" component={WritingSubmissionPage} />
        <Route path="/auth/callback" component={AuthCallback} />
        <Route path="/reset-password" component={PasswordRecovery} />
        <Route path={/^\/ai$/i} component={ChatRoute} />
        <Route path="/questions" component={QuestionsHubPage} />
        <Route path="/questions/:section" component={SectionPage} />
        <Route component={NotFound} />
      </Switch>
      {isPublicSite && <SiteFooter />}
    </div>
  );
}

function Router() {
  const { user, isLoading } = useAuth();
  const [location] = useLocation();
  const [onboardingDone, setOnboardingDone] = useState(() => {
    try { return localStorage.getItem("zei_onboarding_complete") === "true"; }
    catch { return false; }
  });

  if (location.toLowerCase() === "/ai") {
    if (isLoading) return <Preloader />;
    return user ? <AppRoutes /> : <LoginPage />;
  }
  if (location === "/auth/callback") return <AppRoutes />;
  if (location === "/reset-password") {
    if (isLoading) return <Preloader />;
    return user ? <AppRoutes /> : <LoginPage />;
  }

  if (location === "/student-portal" || location.startsWith("/student-portal/")) {
    if (isLoading) return <Preloader />;
    return user ? <AppRoutes /> : <LoginPage />;
  }

  if (location === "/" || location === "/about" || location === "/login" || location === "/contact" || location === "/search" || location.startsWith("/search?") || location === "/academic-guidance" || location === "/creative-writing" || location.startsWith("/creative-writing/") || location === "/literary-criticism") {
    return <AppRoutes />;
  }

  if (isLoading) return <Preloader />;

  const pageKey = !user ? "login" : !user.birthday && !onboardingDone ? "onboarding" : "app";
  return (
    <div key={pageKey} className="zt-page" style={{ minHeight: "100vh" }}>
      {pageKey === "login" && <LoginPage />}
      {pageKey === "onboarding" && <OnboardingOverlay onDone={() => setOnboardingDone(true)} />}
      {pageKey === "app" && <AppRoutes />}
    </div>
  );
}

function App() {
  const [showPreloader, setShowPreloader] = useState(true);
  const finishPreloader = useCallback(() => setShowPreloader(false), []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <LanguageProvider>
          <AppearanceProvider>
            <AuthProvider>
              <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
                <Router />
              </WouterRouter>
              <ScrollReveal />
              <Toaster />
              {showPreloader && <WebsitePreloader onComplete={finishPreloader} />}
            </AuthProvider>
          </AppearanceProvider>
        </LanguageProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
