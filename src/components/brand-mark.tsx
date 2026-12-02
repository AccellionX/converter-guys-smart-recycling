import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative flex items-center justify-center overflow-hidden rounded-xl bg-primary text-copper copper-glow",
        className
      )}
      aria-hidden
    >
      <svg viewBox="0 0 48 48" className="size-[70%]" fill="none">
        <path
          d="M8 28c4-10 10-16 16-16s12 6 16 16"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M12 28h24"
          stroke="#f3f6f8"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="16" cy="28" r="3.2" fill="#f3f6f8" />
        <circle cx="32" cy="28" r="3.2" fill="#f3f6f8" />
        <path
          d="M18 18.5c2.2-1.4 4.5-2 6-2s3.8.6 6 2"
          stroke="#f3f6f8"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.7"
        />
      </svg>
    </div>
  );
}
