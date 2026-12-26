export type AnalyticsConsent = "accepted" | "declined" | null;

const CONSENT_KEY = "omvik_analytics_consent";
const VISITOR_ID_KEY = "omvik_visitor_id";
const SESSION_KEY = "omvik_session_started";

export function isDoNotTrackEnabled(): boolean {
  if (typeof navigator === "undefined") return false;
  return (
    navigator.doNotTrack === "1" ||
    (window as unknown as { doNotTrack?: string }).doNotTrack === "1"
  );
}

export function getConsentStatus(): AnalyticsConsent {
  if (typeof window === "undefined") return null;
  if (isDoNotTrackEnabled()) return "declined";
  const val = localStorage.getItem(CONSENT_KEY);
  if (val === "accepted" || val === "declined") return val;
  return null;
}

export function setConsentStatus(status: "accepted" | "declined"): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(CONSENT_KEY, status);
  if (status === "declined") {
    localStorage.removeItem(VISITOR_ID_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    document.cookie = "omvik_vid=; path=/; max-age=0; SameSite=Lax";
  }
}

export function getExistingVisitorId(): string | null {
  if (typeof window === "undefined") return null;
  if (getConsentStatus() !== "accepted") return null;
  return localStorage.getItem(VISITOR_ID_KEY);
}

export function getOrCreateVisitorId(): string | null {
  if (typeof window === "undefined") return null;
  if (getConsentStatus() !== "accepted") return null;

  let vid = localStorage.getItem(VISITOR_ID_KEY);
  if (!vid) {
    const randomPart =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    vid = `ovk_${randomPart}`;
    localStorage.setItem(VISITOR_ID_KEY, vid);
    document.cookie = `omvik_vid=${vid}; path=/; max-age=31536000; SameSite=Lax`;
  }
  return vid;
}

export function consumeNewSessionFlag(): boolean {
  if (typeof window === "undefined") return false;
  if (!sessionStorage.getItem(SESSION_KEY)) {
    sessionStorage.setItem(SESSION_KEY, "1");
    return true;
  }
  return false;
}

export function detectDeviceType(): "mobile" | "tablet" | "desktop" {
  if (typeof window === "undefined") return "desktop";
  const ua = navigator.userAgent.toLowerCase();
  if (/ipad|tablet|(android(?!.*mobile))/.test(ua)) return "tablet";
  if (/mobi|iphone|ipod|android/.test(ua) || window.innerWidth < 768) {
    return "mobile";
  }
  return "desktop";
}

export function detectTrafficSource(): string {
  if (typeof window === "undefined") return "Direct";

  const params = new URLSearchParams(window.location.search);
  const utm = params.get("utm_source");
  if (utm && utm.trim()) {
    return utm.trim().charAt(0).toUpperCase() + utm.trim().slice(1);
  }

  const ref = (document.referrer || "").toLowerCase();
  if (!ref) return "Direct";
  if (ref.includes("google.")) return "Google";
  if (ref.includes("facebook.") || ref.includes("fb.")) return "Facebook";
  if (ref.includes("instagram.")) return "Instagram";
  if (ref.includes("linkedin.")) return "LinkedIn";
  if (ref.includes("youtube.")) return "YouTube";
  if (ref.includes("twitter.") || ref.includes("x.com")) return "X (Twitter)";
  if (ref.includes("bing.")) return "Bing";

  try {
    const host = new URL(ref).hostname.replace(/^www\./, "");
    if (host.includes("omvikrealcon.com") || host.includes("localhost")) {
      return "Direct";
    }
    return host;
  } catch {
    return "Referral";
  }
}

const PROJECT_PATH_MAP: Record<string, string> = {
  "/services/duplex": "Shreehari City (Duplex)",
  "/services/apartment": "Shreehari Malini (Apartment)",
  "/services/township/infogreencity": "Infogreen City",
  "/services/farmhouse/acre-bhoomi-1": "Acre Bhoomi 1",
  "/services/farmhouse/acre-bhoomi-2": "Acre Bhoomi 2",
  "/services/farmhouse/vasundhara": "Vasundhara",
  "/services/plots": "Plots",
  "/services/commercial": "Commercial",
  "/services/simplex": "Simplexes",
};

export function extractProjectFromPath(pathname: string): string {
  const normalized = pathname.toLowerCase().replace(/\/+$/, "") || "/";
  if (PROJECT_PATH_MAP[normalized]) {
    return PROJECT_PATH_MAP[normalized];
  }
  if (normalized.startsWith("/services/township/")) {
    return normalized.replace("/services/township/", "").replace(/-/g, " ");
  }
  if (normalized.startsWith("/services/farmhouse/")) {
    return normalized.replace("/services/farmhouse/", "").replace(/-/g, " ");
  }
  return "";
}
