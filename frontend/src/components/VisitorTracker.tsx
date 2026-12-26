"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import api from "@/utils/api";
import {
  AnalyticsConsent,
  consumeNewSessionFlag,
  detectDeviceType,
  detectTrafficSource,
  extractProjectFromPath,
  getConsentStatus,
  getOrCreateVisitorId,
  setConsentStatus,
} from "@/utils/visitor";

export default function VisitorTracker() {
  const pathname = usePathname();
  const [consent, setConsent] = useState<AnalyticsConsent>("declined");
  const [showBanner, setShowBanner] = useState(false);
  const lastTrackedRef = useRef<string>("");

  useEffect(() => {
    const status = getConsentStatus();
    setConsent(status);
    if (status === null) {
      setShowBanner(true);
    }
  }, []);

  useEffect(() => {
    if (consent !== "accepted" || !pathname) return;
    if (pathname.startsWith("/admin") || pathname.startsWith("/login")) return;

    const dedupeKey = `${pathname}`;
    if (lastTrackedRef.current === dedupeKey) return;
    lastTrackedRef.current = dedupeKey;

    const visitorId = getOrCreateVisitorId();
    if (!visitorId) return;

    const isNewSession = consumeNewSessionFlag();
    const deviceType = detectDeviceType();
    const trafficSource = detectTrafficSource();
    const project = extractProjectFromPath(pathname);

    api
      .post("/visitors/track", {
        visitorId,
        page: pathname,
        project,
        deviceType,
        trafficSource,
        isNewSession,
      })
      .catch(() => {
        // Fail silently so analytics never interrupts UX
      });
  }, [consent, pathname]);

  const handleAccept = () => {
    setConsentStatus("accepted");
    setConsent("accepted");
    setShowBanner(false);
    lastTrackedRef.current = "";
  };

  const handleDecline = () => {
    setConsentStatus("declined");
    setConsent("declined");
    setShowBanner(false);
  };

  if (!showBanner) return null;

  return (
    <div
      role="dialog"
      aria-label="Privacy & Analytics Consent"
      className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-sm z-[9990] bg-[#FDFCFB]/95 backdrop-blur-md border border-[#C5A059]/30 rounded-2xl shadow-xl p-4 sm:p-5 text-left"
    >
      <p className="text-[10px] uppercase tracking-[0.2em] text-[#C5A059] font-semibold mb-1">
        Privacy Preference
      </p>
      <p className="text-xs text-stone-700 leading-relaxed mb-3">
        We use a privacy-friendly first-party cookie to understand popular
        projects and improve your experience. No sensitive personal data is
        collected.
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleAccept}
          className="px-4 py-2 rounded-full bg-[#1A1A1A] text-white text-[11px] uppercase tracking-wider font-medium hover:bg-[#C5A059] transition-colors cursor-pointer"
        >
          Accept
        </button>
        <button
          type="button"
          onClick={handleDecline}
          className="px-4 py-2 rounded-full border border-stone-300 text-stone-600 text-[11px] uppercase tracking-wider font-medium hover:bg-stone-100 transition-colors cursor-pointer"
        >
          Decline
        </button>
      </div>
    </div>
  );
}
