import { cn } from "@/lib/utils";
import type { ConverterCatalogItem } from "@/lib/types";

const SHAPES: Record<string, string> = {
  Breadloaf: "M8 22h32l-3 10H11L8 22Zm4-8h24l2 8H10l2-8Z",
  "Oval OEM": "M8 24c0-8 7-14 16-14s16 6 16 14-7 14-16 14S8 32 8 24Z",
  "Manifold / pipe-mounted":
    "M10 18h8v16h-8zm10 4h18v8H20zm-2-8h6v6h-6z",
  Torpedo: "M6 24c0-6 8-10 18-10s18 4 18 10-8 10-18 10S6 30 6 24Z",
  "Round foreign": "M10 24a14 14 0 1 1 28 0 14 14 0 0 1-28 0Z",
  "Oval foreign": "M7 24c0-7 8-12 17-12s17 5 17 12-8 12-17 12S7 31 7 24Z",
  "European multi-cat": "M8 16h14v20H8zm18 4h14v12H26z",
  "Diesel oxidation catalyst": "M9 14h30v20H9zm4 4h22v12H13z",
  "Diesel particulate filter": "M10 12h28v24H10zm5 5h18v14H15z",
  "Universal round": "M12 24a12 12 0 1 1 24 0 12 12 0 0 1-24 0Z",
};

export function ConverterVisual({
  item,
  className,
  photoDataUrl,
}: {
  item: ConverterCatalogItem;
  className?: string;
  photoDataUrl?: string;
}) {
  if (photoDataUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={photoDataUrl}
        alt={item.vehicle}
        className={cn("h-full w-full object-cover", className)}
      />
    );
  }

  const path = SHAPES[item.shape] ?? SHAPES["Oval OEM"];

  return (
    <div
      className={cn(
        "relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#1a2b36] via-[#243844] to-[#3d5a6c]",
        className
      )}
    >
      <div className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "radial-gradient(circle at 30% 20%, rgb(196 122 58 / 35%), transparent 40%), repeating-linear-gradient(90deg, transparent, transparent 6px, rgb(255 255 255 / 4%) 6px, rgb(255 255 255 / 4%) 7px)",
        }}
      />
      <svg viewBox="0 0 48 48" className="relative z-10 size-[68%] text-copper">
        <path d={path} fill="currentColor" opacity="0.92" />
        <path
          d="M14 24h20"
          stroke="#f3f6f8"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.55"
        />
      </svg>
      <span className="absolute bottom-2 left-2 rounded-md bg-black/35 px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wide text-white/90 backdrop-blur-sm">
        {item.grade}
      </span>
    </div>
  );
}
