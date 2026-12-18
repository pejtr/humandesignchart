import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, Redirect, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LanguageProvider, useLanguage, isSupportedLocale } from "./contexts/LanguageContext";
import { CurrencyProvider } from "./contexts/CurrencyContext";
import { AbTestingProvider } from "./contexts/AbTestingContext";

import Home from "./pages/Home";
import { lazy, Suspense, useEffect } from "react";
import HDLoader from "./components/HDLoader";
import ReferralApplier from "./components/ReferralApplier";
const ExitIntentPopup = lazy(() => import("./components/ExitIntentPopup"));
const WelcomeModal = lazy(() => import("./components/WelcomeModal").then(module => ({ default: module.WelcomeModalEntry })));
import PageTransition from "./components/PageTransition";
import { ScrollToTop } from "./components/ScrollToTop";
import { CookieConsent } from "./components/CookieConsent";
import { useGA4PageViews } from "./hooks/useGA4";
import { useOpenAIAdsPageViews } from "./hooks/useOpenAIAdsPixel";
import { MobileBottomNav } from "./components/MobileBottomNav";
import { AuthSidebar } from "./components/AuthSidebar";
const FloatingChatGuide = lazy(() => import("./components/FloatingChatGuide").then(m => ({ default: m.FloatingChatGuide })));
import { useUTM } from "./hooks/useUTM";
import { useSklikPageViews } from "./hooks/useSklik";
import { useAuth } from "./_core/hooks/useAuth";
import type { Locale } from "./contexts/LanguageContext";
import { useReportWebVitals } from "./hooks/useReportWebVitals";
import { useRedditPageViews } from "./hooks/useRedditPixel";

const ChartCalculator = lazy(() => import("./pages/ChartCalculator"));
const MotionPreview = lazy(() => import("./pages/MotionPreview"));
const ChartResult = lazy(() => import("./pages/ChartResult"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const ChartComparison = lazy(() => import("./pages/ChartComparison"));
const Transits = lazy(() => import("./pages/Transits"));
const IChing = lazy(() => import("./pages/IChing"));
const Celebrities = lazy(() => import("./pages/Celebrities"));
const Encyclopedia = lazy(() => import("./pages/Encyclopedia"));
const AiGuide = lazy(() => import("./pages/AiGuide"));
const ReturnChart = lazy(() => import("./pages/ReturnChart"));
const TransitCalendar = lazy(() => import("./pages/TransitCalendar"));
const VariablesAnalysis = lazy(() => import("./pages/VariablesAnalysis"));
const SharedChart = lazy(() => import("./pages/SharedChart"));
const EmbedCalculator = lazy(() => import("./pages/EmbedCalculator"));
const TypeDetail = lazy(() => import("./pages/TypeDetail"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogArticle = lazy(() => import("./pages/BlogArticle"));
const IncarnationCross = lazy(() => import("./pages/IncarnationCross"));
const DailyTransit = lazy(() => import("./pages/DailyTransit"));
const Pricing = lazy(() => import("./pages/Pricing"));
const PaymentSuccess = lazy(() => import("./pages/PaymentSuccess"));
const PaymentCancel = lazy(() => import("./pages/PaymentCancel"));
const NewsletterConfirm = lazy(() => import("./pages/NewsletterConfirm"));
const Login = lazy(() => import("./pages/Login"));
const Account = lazy(() => import("./pages/Account"));
const ReferralLanding = lazy(() => import("./pages/ReferralLanding"));
const SocialScheduler = lazy(() => import("./pages/SocialScheduler"));
const CompositeChart = lazy(() => import("./pages/CompositeChart"));
const AndelskaCisla = lazy(() => import("./pages/AndelskaCisla"));
const AndelskaCislaDetail = lazy(() => import("./pages/AndelskaCislaDetail"));
const AdminCRM = lazy(() => import("./pages/AdminCRM"));
const RoleCompatibility = lazy(() => import("./pages/RoleCompatibility"));
const CrmDashboard = lazy(() => import("./pages/CrmDashboard"));
const HumanDesignTest = lazy(() => import("./pages/HumanDesignTest"));
const AdminAds = lazy(() => import("./pages/AdminAds"));
const VslChatFunnel = lazy(() => import("./pages/VslChatFunnel"));
const UgcFactory = lazy(() => import("./pages/UgcFactory"));
const AffiliateProgram = lazy(() => import("./pages/AffiliateProgram"));
const RedditLanding = lazy(() => import("./pages/RedditLanding"));
const KidsHdGuide = lazy(() => import("./pages/KidsHdGuide"));
const CustomerPortal = lazy(() => import("./pages/CustomerPortal"));

function PageLoader() {
  return <HDLoader />;
}

/** Wraps a lazy-loaded component in its own ErrorBoundary so a crash in one route doesn't take down the whole app. */
function SafeRoute({ children }: { children: React.ReactNode }) {
  return <ErrorBoundary>{children}</ErrorBoundary>;
}

/** Social publishing is an internal staff tool, not a public member feature. */
function StaffOnlyRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loading, user } = useAuth();
  if (loading) return <PageLoader />;
  const canUseStaffTools = isAuthenticated && ["admin", "moderator"].includes(String((user as any)?.role ?? "").toLowerCase());
  return canUseStaffTools ? <SafeRoute>{children}</SafeRoute> : <NotFound />;
}

/**
 * Detect preferred language from browser settings.
 * Returns detected locale based on Accept-Language header.
 */
function detectPreferredLocale(): Locale {
  const langs = navigator.languages || [navigator.language];
  for (const lang of langs) {
    const code = lang.toLowerCase().split("-")[0];
    if (code === "cs" || code === "sk") return "cs";
    if (code === "ru") return "ru";
    if (code === "uk") return "uk";
    if (code === "de" || code === "at" || code === "ch") return "de";
    if (code === "fr") return "fr";
    if (code === "es") return "es";
    if (code === "it") return "it";
    if (code === "hu") return "hu";
    if (code === "en") return "en";
  }
  return "en";
}

/**
 * Two distinct storefronts share this SPA. The commercial EN domain must not
 * silently send visitors from English campaigns to a Czech landing page.
 * Explicit /en and /cs routes remain unaffected.
 */
function defaultLocaleForHost(): Locale {
  const hostname = window.location.hostname.toLowerCase();
  if (hostname === "humandesignchart.app" || hostname === "www.humandesignchart.app") {
    return "en";
  }
  if (hostname === "humandesignmapa.cz" || hostname === "www.humandesignmapa.cz") {
    return "cs";
  }
  return detectPreferredLocale();
}

/**
 * Root redirect: / → /cs or /en based on storefront hostname.
 * Also handles legacy routes without locale prefix.
 */
function RootRedirect() {
  const [, setLocation] = useLocation();
  useEffect(() => {
    const locale = defaultLocaleForHost();
    setLocation(`/${locale}/${window.location.search}${window.location.hash}`, { replace: true });
  }, [setLocation]);
  return <HDLoader />;
}

/**
 * Legacy route redirect: /calculate → /cs/calculate (or /en/calculate on EN domain)
 */
function LegacyRedirect({ path }: { path: string }) {
  const locale = defaultLocaleForHost();
  const [, setLocation] = useLocation();
  useEffect(() => {
    setLocation(`/${locale}${path}${window.location.search}`, { replace: true });
  }, [locale, path, setLocation]);
  return <PageLoader />;
}

/** Preserve recovery/voucher parameters while retiring pricing and cenik. */
function HonoraceAliasRedirect({ locale }: { locale: string }) {
  const [, setLocation] = useLocation();
  useEffect(() => {
    setLocation(`/${locale}/honorace${window.location.search}`, { replace: true });
  }, [locale, setLocation]);
  return <PageLoader />;
}

function PartnerInviteRedirect({ locale, code }: { locale: string; code: string }) {
  const [, setLocation] = useLocation();
  useEffect(() => {
    setLocation(`/${locale}/calculate?ref=${encodeURIComponent(code)}&mode=partner`, { replace: true });
  }, [code, locale, setLocation]);
  return <PageLoader />;
}

/** All app routes, rendered inside a locale prefix */
function LocaleRoutes() {
  const { isAuthenticated } = useAuth();
  return (
    <div className={isAuthenticated ? "lg:pl-[var(--sidebar-w,56px)]" : ""} style={{ transition: "padding-left 0.2s" }}>
      <PageTransition>
        <Suspense fallback={<PageLoader />}>
          <Switch>
            {/* Root redirect */}
            <Route path="/">
              <RootRedirect />
            </Route>

            {/* Keep unprefixed routes BEFORE /:locale, otherwise Wouter treats
                single-segment paths like /pricing, /ai-guide, /vsl-chat, /calculate
                as a locale parameter and renders the homepage. */}
            <Route path="/login">
              {() => <SafeRoute><Login /></SafeRoute>}
            </Route>
            <Route path="/404" component={NotFound} />

            {/* Shared charts (no locale prefix — public links) */}
            <Route path="/embed/calculator">
              {() => <SafeRoute><EmbedCalculator /></SafeRoute>}
            </Route>
            <Route path="/shared/:token">
              {(params: any) => <SafeRoute><SharedChart token={params.token} /></SafeRoute>}
            </Route>
            {/* Referral without locale prefix */}
            <Route path="/refer/:code">
              {(params: any) => {
                const locale = defaultLocaleForHost();
                return <Redirect to={`/${locale}/refer/${params.code}`} />;
              }}
            </Route>

            {/* Legacy routes without locale prefix → redirect */}
            <Route path="/calculate"><LegacyRedirect path="/calculate" /></Route>
            <Route path="/motion-preview"><LegacyRedirect path="/motion-preview" /></Route>
            <Route path="/human-design-kalkulacka"><LegacyRedirect path="/human-design-kalkulacka" /></Route>
            <Route path="/human-design-test"><LegacyRedirect path="/human-design-test" /></Route>
            <Route path="/human-design-typy"><LegacyRedirect path="/human-design-typy" /></Route>
            <Route path="/chart/:id">{(params: any) => <LegacyRedirect path={`/chart/${params.id}`} />}</Route>
            <Route path="/dashboard"><LegacyRedirect path="/dashboard" /></Route>
            <Route path="/account"><LegacyRedirect path="/account" /></Route>
            <Route path="/compare"><LegacyRedirect path="/compare" /></Route>
            <Route path="/transits"><LegacyRedirect path="/transits" /></Route>
            <Route path="/iching"><LegacyRedirect path="/iching" /></Route>
            <Route path="/celebrities"><LegacyRedirect path="/celebrities" /></Route>
            <Route path="/encyclopedia"><LegacyRedirect path="/encyclopedia" /></Route>
            <Route path="/ai-guide"><LegacyRedirect path="/ai-guide" /></Route>
            <Route path="/return-chart"><LegacyRedirect path="/return-chart" /></Route>
            <Route path="/transit-calendar"><LegacyRedirect path="/transit-calendar" /></Route>
            <Route path="/variables"><LegacyRedirect path="/variables" /></Route>
            <Route path="/types/:type">{(params: any) => <LegacyRedirect path={`/types/${params.type}`} />}</Route>
            <Route path="/blog"><LegacyRedirect path="/blog" /></Route>
            <Route path="/blog/:slug">{(params: any) => <LegacyRedirect path={`/blog/${params.slug}`} />}</Route>
            <Route path="/incarnation-cross"><LegacyRedirect path="/incarnation-cross" /></Route>
            <Route path="/daily-transit"><LegacyRedirect path="/daily-transit" /></Route>
            <Route path="/honorace"><LegacyRedirect path="/honorace" /></Route>
            <Route path="/pricing"><LegacyRedirect path="/honorace" /></Route>
            <Route path="/cenik"><LegacyRedirect path="/honorace" /></Route>
            <Route path="/reddit-human-design"><LegacyRedirect path="/reddit-human-design" /></Route>
            <Route path="/payment/success"><LegacyRedirect path="/payment/success" /></Route>
            <Route path="/payment/cancel"><LegacyRedirect path="/payment/cancel" /></Route>
            <Route path="/composite"><LegacyRedirect path="/composite" /></Route>
            <Route path="/crm-dashboard"><LegacyRedirect path="/crm-dashboard" /></Route>
            <Route path="/vsl"><LegacyRedirect path="/vsl" /></Route>
            <Route path="/chat-reading"><LegacyRedirect path="/chat-reading" /></Route>
            <Route path="/vsl-chat"><LegacyRedirect path="/vsl-chat" /></Route>
            <Route path="/portal"><LegacyRedirect path="/portal" /></Route>

            {/* Locale root = home (validated against supported locales) */}
            <Route path="/:locale">
              {(params: { locale: string }) =>
                isSupportedLocale(params.locale) ? <Home /> : <NotFound />
              }
            </Route>

            {/* Core pages */}
            <Route path="/:locale/partner/:code">
              {(params: any) => <PartnerInviteRedirect locale={params.locale} code={params.code} />}
            </Route>
            <Route path="/:locale/calculate">
              {() => <SafeRoute><ChartCalculator /></SafeRoute>}
            </Route>
            <Route path="/:locale/motion-preview">
              {() => <SafeRoute><MotionPreview /></SafeRoute>}
            </Route>
            <Route path="/:locale/human-design-kalkulacka">
              {() => <SafeRoute><ChartCalculator seoType="kalkulacka" /></SafeRoute>}
            </Route>
            <Route path="/:locale/human-design-test">
              {() => <SafeRoute><HumanDesignTest /></SafeRoute>}
            </Route>
            <Route path="/:locale/human-design-typy">
              {() => <SafeRoute><ChartCalculator seoType="typy" /></SafeRoute>}
            </Route>
            <Route path="/:locale/chart/:id">
              {(params: any) => <SafeRoute><ChartResult id={params.id} /></SafeRoute>}
            </Route>
            <Route path="/:locale/dashboard">
              {() => <SafeRoute><Dashboard /></SafeRoute>}
            </Route>
            <Route path="/:locale/account">
              {() => <SafeRoute><Account /></SafeRoute>}
            </Route>
            <Route path="/:locale/compare">
              {() => <SafeRoute><ChartComparison /></SafeRoute>}
            </Route>
            <Route path="/:locale/transits">
              {() => <SafeRoute><Transits /></SafeRoute>}
            </Route>
            <Route path="/:locale/iching">
              {() => <SafeRoute><IChing /></SafeRoute>}
            </Route>
            <Route path="/:locale/celebrities">
              {() => <SafeRoute><Celebrities /></SafeRoute>}
            </Route>
            <Route path="/:locale/encyclopedia">
              {() => <SafeRoute><Encyclopedia /></SafeRoute>}
            </Route>
            <Route path="/:locale/ai-guide">
              {() => <SafeRoute><AiGuide /></SafeRoute>}
            </Route>
            <Route path="/:locale/return-chart">
              {() => <SafeRoute><ReturnChart /></SafeRoute>}
            </Route>
            <Route path="/:locale/transit-calendar">
              {() => <SafeRoute><TransitCalendar /></SafeRoute>}
            </Route>
            <Route path="/:locale/variables">
              {() => <SafeRoute><VariablesAnalysis /></SafeRoute>}
            </Route>
            <Route path="/:locale/types/:type">
              {(params: any) => <SafeRoute><TypeDetail type={params.type} /></SafeRoute>}
            </Route>
            <Route path="/:locale/blog">
              {() => <SafeRoute><Blog /></SafeRoute>}
            </Route>
            <Route path="/:locale/blog/:slug">
              {(params: any) => <SafeRoute><BlogArticle slug={params.slug} /></SafeRoute>}
            </Route>
            <Route path="/:locale/incarnation-cross">
              {() => <SafeRoute><IncarnationCross /></SafeRoute>}
            </Route>
            <Route path="/:locale/andelska-cisla">
              {() => <SafeRoute><AndelskaCisla /></SafeRoute>}
            </Route>
            <Route path="/:locale/andelska-cisla/:slug">
              {(params: any) => <SafeRoute><AndelskaCislaDetail slug={params.slug} /></SafeRoute>}
            </Route>
            <Route path="/:locale/daily-transit">
              {() => <SafeRoute><DailyTransit /></SafeRoute>}
            </Route>
            <Route path="/:locale/social-scheduler">
              {() => <StaffOnlyRoute><SocialScheduler /></StaffOnlyRoute>}
            </Route>
            <Route path="/:locale/composite">
              {() => <SafeRoute><CompositeChart /></SafeRoute>}
            </Route>
            <Route path="/:locale/role-compatibility">
              {() => <SafeRoute><RoleCompatibility /></SafeRoute>}
            </Route>
            <Route path="/:locale/admin/crm">
              {() => <SafeRoute><AdminCRM /></SafeRoute>}
            </Route>
            <Route path="/:locale/admin/ads">
              {() => <SafeRoute><AdminAds /></SafeRoute>}
            </Route>
            <Route path="/:locale/crm-dashboard">
              {() => <SafeRoute><CrmDashboard /></SafeRoute>}
            </Route>
            <Route path="/:locale/honorace">
              {() => <SafeRoute><Pricing /></SafeRoute>}
            </Route>
            <Route path="/:locale/pricing">
              {(params: { locale: string }) => <HonoraceAliasRedirect locale={params.locale} />}
            </Route>
            <Route path="/:locale/cenik">
              {(params: { locale: string }) => <HonoraceAliasRedirect locale={params.locale} />}
            </Route>
            <Route path="/:locale/reddit-human-design">
              {() => <SafeRoute><RedditLanding /></SafeRoute>}
            </Route>
            <Route path="/:locale/affiliate">
              {() => <SafeRoute><AffiliateProgram /></SafeRoute>}
            </Route>
            <Route path="/:locale/vsl">
              {() => <SafeRoute><VslChatFunnel /></SafeRoute>}
            </Route>
            <Route path="/:locale/chat-reading">
              {() => <SafeRoute><VslChatFunnel /></SafeRoute>}
            </Route>
            <Route path="/:locale/vsl-chat">
              {() => <SafeRoute><VslChatFunnel /></SafeRoute>}
            </Route>
            <Route path="/:locale/ugc-factory">
              {() => <SafeRoute><UgcFactory /></SafeRoute>}
            </Route>
            <Route path="/:locale/kids-hd">
              {() => <SafeRoute><KidsHdGuide /></SafeRoute>}
            </Route>
            <Route path="/:locale/portal">
              {() => <SafeRoute><CustomerPortal /></SafeRoute>}
            </Route>
            <Route path="/:locale/payment/success">
              {() => <SafeRoute><PaymentSuccess /></SafeRoute>}
            </Route>
            <Route path="/:locale/payment/cancel">
              {() => <SafeRoute><PaymentCancel /></SafeRoute>}
            </Route>
            <Route path="/:locale/newsletter/confirm">
              {() => <SafeRoute><NewsletterConfirm /></SafeRoute>}
            </Route>
            <Route path="/:locale/login">
              {() => <SafeRoute><Login /></SafeRoute>}
            </Route>

            {/* Referral landing pages */}
            <Route path="/:locale/refer/:code">
              {(params: any) => <ReferralLanding code={params.code} />}
            </Route>

            {/* 404 */}
            <Route component={NotFound} />
          </Switch >
        </Suspense >
      </PageTransition >
    </div >
  );
}

function WelcomeModalWrapper() {
  const [path] = useLocation();
  // First visits to the homepage, creation form and payment flow should
  // not download or display a blocking welcome overlay.
  if (!/^\/cs\/(?:dashboard|account)\/?$/.test(path)) return null;
  return <Suspense fallback={null}><WelcomeModal /></Suspense>;
}

const SocialProofTicker = lazy(() => import("./components/SocialProofTicker").then(m => ({ default: m.SocialProofTicker })));
const SeasonalFlashSaleBanner = lazy(() => import("./components/SeasonalFlashSaleBanner").then(m => ({ default: m.SeasonalFlashSaleBanner })));
const WebPushNotificationModal = lazy(() => import("./components/WebPushNotificationModal").then(m => ({ default: m.WebPushNotificationModal })));

function App() {
  useReportWebVitals();
  useUTM();
  useSklikPageViews();
  useGA4PageViews();
  useOpenAIAdsPageViews();
  useRedditPageViews();
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light" switchable>
        <TooltipProvider>
          <LanguageProvider>
            <CurrencyProvider>
              <AbTestingProvider>
                {/* SEO schemas are already supplied by the index shell and route-specific useSEO.
                     Do not inject legacy Avanito/humandesign.cz WebApplication markup. */}
                <Toaster />
              <ReferralApplier />
              <WelcomeModalWrapper />
              <Suspense fallback={null}>
                <ExitIntentPopup />
                <SeasonalFlashSaleBanner />
                <SocialProofTicker />
                <WebPushNotificationModal />
              </Suspense>
              <ScrollToTop />
              <CookieConsent />
              <AuthSidebar />
              <MobileBottomNav />
              <Suspense fallback={null}>
                <FloatingChatGuide />
              </Suspense>
              <LocaleRoutes />
              </AbTestingProvider>
            </CurrencyProvider>
          </LanguageProvider>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
