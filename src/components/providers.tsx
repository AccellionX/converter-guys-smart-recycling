"use client";

import { useEffect } from "react";
import { Toaster } from "@/components/ui/sonner";
import { RegisterSW } from "@/components/register-sw";
import { useAppStore } from "@/store/use-app-store";

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    void useAppStore.persist.rehydrate().then(() => {
      useAppStore.getState().setHydrated(true);
    });
  }, []);

  return (
    <>
      <RegisterSW />
      {children}
      <Toaster position="top-center" richColors closeButton />
    </>
  );
}
