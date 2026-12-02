import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

// Vite's `base` (vite.config.ts) is the sub-path the site is served from, so
// the router has to know about it to resolve routes under /damex40/ on GitHub
// Pages. On Lovable hosting the base is "/" and the basepath stays empty.
const BASE_URL = import.meta.env.BASE_URL ?? "/";
const basepath = BASE_URL === "/" ? "" : BASE_URL.replace(/\/$/, "");

export const getRouter = () => {
  // One client per request: a module-level QueryClient leaks cached data between SSR requests.
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    basepath,
    context: { queryClient },
    scrollRestoration: true,
    // Lets Query own freshness; set caching defaults on the QueryClient, not the router.
    defaultPreloadStaleTime: 0,
  });

  return router;
};
