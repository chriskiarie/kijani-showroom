"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics";

export function DemoOpened() {
  useEffect(() => {
    track("demo_open", { page: window.location.pathname });
  }, []);
  return null;
}
