import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { LOANS } from "@/lib/loans";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("matches every public financial tool route and knowledge article route", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const paths = [
      "/emi-calculator",
      "/loan-eligibility",
      "/credit-score",
      "/loan-affordability-calculator",
      "/balance-transfer-analyzer",
      "/prepayment-calculator",
      "/financial-tools",
      "/financial-knowledge",
    ];

    for (const path of paths) {
      expect(router.matchRoutes(path).at(-1)?.routeId, path).not.toBe(rootRouteId);
    }
    expect(router.matchRoutes("/financial-knowledge/example-article").at(-1)?.routeId).toBe("/financial-knowledge/$slug");
  });

  it("matches every loan category and the primary customer pages", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const paths = [
      ...LOANS.map((loan) => `/loan-services/${loan.slug}`),
      "/loan-services",
      "/government-schemes",
      "/faq",
      "/contact",
      "/auth",
    ];

    for (const path of paths) {
      expect(router.matchRoutes(path).at(-1)?.routeId, path).not.toBe(rootRouteId);
    }
  });
});
