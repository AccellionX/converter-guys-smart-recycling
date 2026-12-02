import { Suspense } from "react";
import { IdentifyClient } from "./identify-client";

export default function IdentifyPage() {
  return (
    <Suspense fallback={<div className="metal-panel h-72 animate-pulse rounded-2xl" />}>
      <IdentifyClient />
    </Suspense>
  );
}
