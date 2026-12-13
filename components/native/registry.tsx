import type { ComponentType } from "react";

import type { Route, SiteConfig } from "../../lib/site-config";

import type { PageContent } from "../../lib/content";

import ShadowingGuide from "./ShadowingGuide";
import Home from "./Home";
import Contact from "./Contact";
import Cookies from "./Cookies";
import Pricing from "./Pricing";
import Privacy from "./Privacy";
import Refund from "./Refund";
import Terms from "./Terms";

// AUTO-COMPOSED by the per-route native authoring pass — entries are
// merged per route from each accepted patch; hand edits are overwritten.
// An unregistered route renders the deterministic composition.

export type NativeRouteProps = {
  route: Route;
  content: PageContent;
  config: SiteConfig;
};

export const nativeRoutes: Record<string, ComponentType<NativeRouteProps>> = {
  "/": Home,
  "/guides/shadow-with-subtitles/": ShadowingGuide,
  "/contact/": Contact,
  "/cookies/": Cookies,
  "/pricing/": Pricing,
  "/privacy/": Privacy,
  "/refund/": Refund,
  "/terms/": Terms,
};

