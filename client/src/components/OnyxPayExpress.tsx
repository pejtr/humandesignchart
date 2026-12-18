"use client";

import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Lock, Sparkles, Crown, FileText, ArrowRight, Loader2, Heart, ShieldCheck } from "lucide-react";
import { readChartDraft } from "@/lib/chartDraft";
import { isCompleteBlueprintChartJson } from "@shared/chartSchemas";
import { toast } from "sonner";
import { trackConversionEvent } from "@/lib/conversionEvents";
import { measureOpenAIAdsEvent, getOpenAIAdsClickRef, isOpenAIAdsConsentGranted } from "@/hooks/useOpenAIAdsPixel";
import { trackGA4Event } from "@/hooks/useGA4";

interface OnyxPayExpressProps {
  onClose?: () => void;
  onSuccess?: () => void;
}

const GOLD = "#C59235";
const PURPLE = "#7C3AED";

export function OnyxPayExpress({ onClose, onSuccess }: OnyxPayExpressProps) {
  const { locale } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  const isCs = locale === "cs";
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkout = trpc.subscription.createCheckout.useMutation({
    onSuccess: (data) => {
      setIsProcessing(false);
      setError(null);

      // Conversion intelligence: checkout opened / payment started
      trackConversionEvent("checkout_started", {
        plan: "blueprint",
        amountMinor: 29000,
        currency: "CZK",
      });

      const valueMajor = 29000 / 100;
      if (data.url) trackGA4Event("begin_checkout", {
        value: valueMajor,
        currency: "CZK",
        items: [{ item_id: "blueprint", item_name: "Human Design Blueprint" }],
      });

      if (data.url) {
        sessionStorage.setItem(
          "hd_onyx_pending_checkout",
          JSON.stringify({
            refId: data.refId,
            sessionId: data.sessionId,
            timestamp: Date.now(),
          })
        );
        window.location.assign(data.url);
      }
      if (onSuccess) onSuccess();
    },
    onError: (err) => {
      setIsProcessing(false);
      const msg =
        err.message === "CHECKOUT_TEMPORARILY_UNAVAILABLE"
          ? isCs
            ? "Bezpečná platba je momentálně nedostupná. Zkuste to prosím později."
            : "Secure checkout is temporarily unavailable. Please try again later."
          : err.message;
      setError(msg);
      trackConversionEvent("payment_failed", {
        plan: "blueprint",
        reason: err.message,
      });
      toast.error(msg);
    },
  });

  const handlePay = () => {
    if (!isAuthenticated || !user?.email) {
      toast.error(isCs ? "Před platbou je nutné přihlášení." : "Sign-in is required before payment.");
      return;
    }
    setError(null);
    setIsProcessing(true);

    // Conversion intelligence: payment method selected (Comgate)
    trackConversionEvent("payment_method_selected", {
      method: "comgate",
      plan: "blueprint",
      amountMinor: 29000,
      currency: "CZK",
    });

    const chartDraft = readChartDraft();
    if (!isCompleteBlueprintChartJson(chartDraft?.chart)) {
      setIsProcessing(false);
      setError(isCs ? "Nejprve vypočítejte svou mapu." : "Please calculate your chart first.");
      return;
    }

    const valueMajor = 29000 / 100;
    const currencyCode = "CZK";

    // OpenAI Ads measurement (consent-gated)
    if (isOpenAIAdsConsentGranted()) {
      measureOpenAIAdsEvent("checkout_started", {
        type: "contents",
        amount: 29000,
        currency: currencyCode,
      });
    }

    checkout.mutate({
      plan: "blueprint",
      locale: isCs ? "cs" : "en",
      origin: window.location.origin,
      customerEmail: user.email,
      digitalDeliveryConsent: true,
      chartDataJson: chartDraft.chart,
      redditClickId: undefined,
      openAIAdsMarketingConsent: isOpenAIAdsConsentGranted(),
      openAIAdsOppref: getOpenAIAdsClickRef(),
    });

    trackConversionEvent("payment_started", {
      plan: "blueprint",
      amountMinor: 29000,
      currency: currencyCode,
    });
  };

  const priceCs = "290 Kč";
  const priceEn = "€15.90";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={isCs ? "Platební okno ONYX PAY" : "ONYX PAY payment window"}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />
      {/* Premium payment panel */}
      <div
        className="relative w-full max-w-md rounded-[2rem] border border-gold/20 bg-white shadow-2xl shadow-gold/20 overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-b from-gold via-purple-900 to-purple-950 p-6 md:p-8">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-gold/10 flex items-center justify-center text-gold">
              <Crown className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold tracking-wider text-gold/80 uppercase">
              {isCs ? "ONYX PAY EXPRESS" : "ONYX PAY EXPRESS"}
            </span>
          </div>
          <h2 className="font-serif text-2xl md:text-3xl text-white font-bold mb-2">
            {isCs ? "Osobní Human Design Blueprint" : "Personal Human Design Blueprint"}
          </h2>
          <p className="text-sm text-gold-100">
            {isCs
              ? "Jednorázový nákup, trvalý přístup. Bez předplatného."
              : "One-time purchase, lifetime access. No subscription."}
          </p>
        </div>

        {/* Product & price */}
        <div className="p-6 md:p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-sm font-semibold text-slate-700">{isCs ? "Produkt" : "Product"}</p>
              <p className="font-serif font-bold text-lg text-slate-900">
                {isCs ? "Osobní PDF Blueprint + 5 AI výkladů" : "Personal PDF Blueprint + 5 AI readings"}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold text-slate-500 uppercase">{isCs ? "Konečná cena" : "Final price"}</p>
              <p className={`font-serif text-3xl font-bold text-purple-700`}>
                {isCs ? priceCs : priceEn}
              </p>
            </div>
          </div>

          {/* Included content */}
          <div className="space-y-3 mb-8">
            {[isCs
              ? ["Osobní PDF Blueprint vaší mapy", "5 navazujících AI výkladů", "Výklad typu, autority a profilu", "Praktická doporučení pro práci a vztahy"]
              : ["Personal PDF Blueprint of your chart", "5 follow-up AI readings", "Interpretation of type, authority and profile", "Practical guidance for work and relationships"]].map((feature, i) => (
              <div key={i} className="flex items-center gap-3">
                <Checkmark className="w-4 h-4 text-gold" />
                <span className="text-sm text-slate-700">{feature}</span>
              </div>
            ))}
          </div>

          {/* Error state */}
          {error && (
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              {error}
            </div>
          )}

          {/* Primary CTA */}
          <Button
            onClick={handlePay}
            disabled={isProcessing || !isAuthenticated || !user?.email}
            className={`w-full h-14 rounded-xl font-bold text-lg flex items-center justify-center gap-2 shadow-lg shadow-purple-200/60 transition-all hover:scale-[1.01] active:scale-[0.99]
              ${isProcessing ? "opacity-80 cursor-not-allowed" : `bg-gradient-to-r from-gold via-purple-600 to-purple-700 text-white hover:from-[#B88326] hover:to-purple-600`}
            `}
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>{isCs ? "Připojuji platební bránu…" : "Connecting to payment gateway…"}</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-5 h-5" />
                <span>{isCs ? "Zaplatit přes Comgate" : "Pay with Comgate"}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </Button>

          {/* Secondary info */}
          <p className="mt-5 text-center text-xs text-slate-500 leading-relaxed">
            {isCs
              ? "Zabezpečená platební brána Comgate · Platební karta, QR platba, bankovní tlačítka · Žádné ukládání karet"
              : "Secure Comgate payment gateway · Card, QR payment, bank buttons · No card storage"}
          </p>

          {/* Trust badges */}
          <div className="mt-6 flex items-center justify-center gap-4 text-xs text-slate-400">
            <div className="flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-slate-500" />
              <span>SSL zabezpečeno</span>
            </div>
            <div className="flex items-center gap-1">
              <Lock className="w-3 h-3 text-slate-500" />
              <span>Osobní data chráněna</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50/50 p-4 border-t border-slate-100">
          <p className="text-xs text-center text-slate-500">
            {isCs
              ? "ONYX PAY EXPRESS — Human Design Mapa · Commercial in confidence"
              : "ONYX PAY EXPRESS — Human Design Chart · Commercial in confidence"}
          </p>
        </div>
      </div>
    </div>
  );
}

function Checkmark({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
