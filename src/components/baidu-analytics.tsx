"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

declare global {
  interface Window {
    _hmt?: unknown[];
  }
}

export function BaiduAnalytics() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const url = pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : "");
    if (typeof window !== "undefined" && Array.isArray(window._hmt)) {
      window._hmt.push(["_trackPageview", url]);
    }
  }, [pathname, searchParams]);

  return null;
}
