"use client";

import { useEffect } from "react";
import siteConfig from "../lib/site-config.json";

type Tags = {
  ga4?: string;
  clarity?: string;
  gtm?: string;
  cloudflare?: string;
  plausible?: { src: string; domain: string };
};

type AnalyticsWindow = Window & {
  dataLayer: unknown[];
  gtag: (...args: unknown[]) => void;
  clarity: ((...args: unknown[]) => void) & { q?: IArguments[] };
};

export default function ProductionAnalytics() {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    const tags = (siteConfig as { analyticsTags?: Tags }).analyticsTags;
    if (!tags) return;
    const { ga4, clarity, gtm, cloudflare, plausible } = tags;
    const w = window as Window & typeof globalThis & AnalyticsWindow;

    function append(src: string, attributes: Record<string, string> = {}) {
      const script = document.createElement("script");
      script.async = true;
      script.src = src;
      for (const [key, value] of Object.entries(attributes)) script.setAttribute(key, value);
      document.head.appendChild(script);
    }

    if (ga4) {
      w.dataLayer = w.dataLayer || [];
      w.gtag = function () { w.dataLayer.push(arguments); };
      w.gtag("js", new Date());
      w.gtag("config", ga4);
      append(`https://www.googletagmanager.com/gtag/js?id=${ga4}`);
    }
    if (clarity) {
      w.clarity = w.clarity || function () {
        (w.clarity.q = w.clarity.q || []).push(arguments);
      };
      append(`https://www.clarity.ms/tag/${clarity}`);
    }
    if (gtm) {
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      append(`https://www.googletagmanager.com/gtm.js?id=${gtm}`);
    }
    if (cloudflare) {
      append("https://static.cloudflareinsights.com/beacon.min.js", {
        "data-cf-beacon": JSON.stringify({ token: cloudflare }),
      });
    }
    if (plausible?.src && plausible.domain) {
      append(plausible.src, { "data-domain": plausible.domain });
    }
  }, []);
  return null;
}
