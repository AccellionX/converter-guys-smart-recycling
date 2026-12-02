"use client";

import { FlaskConical } from "lucide-react";

export function DemoBanner() {
  return (
    <div className="flex items-center justify-center gap-2 border-t border-copper/25 bg-copper/12 px-3 py-1.5 text-[11px] font-medium text-[#6a3d14]">
      <FlaskConical className="size-3.5 shrink-0" />
      <span>
        Interactive demo · AI ID & pricing are <strong>simulated</strong> · data
        stays on this device
      </span>
    </div>
  );
}
