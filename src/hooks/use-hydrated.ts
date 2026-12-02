"use client";

import { useAppStore } from "@/store/use-app-store";

export function useHydrated() {
  return useAppStore((s) => s.hydrated);
}
