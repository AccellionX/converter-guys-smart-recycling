import { cn } from "@/lib/utils";
import { statusLabel } from "@/lib/format";

const TONES: Record<string, string> = {
  paid: "bg-success/15 text-success",
  valued: "bg-success/15 text-success",
  received: "bg-steel/15 text-steel",
  pickup_scheduled: "bg-copper/15 text-copper",
  picked_up: "bg-copper/15 text-copper",
  label_created: "bg-steel/15 text-steel",
  in_transit: "bg-steel/15 text-steel",
  awaiting_shipment: "bg-warning/15 text-warning",
  quote_accepted: "bg-secondary text-secondary-foreground",
  assaying: "bg-warning/15 text-warning",
  processing: "bg-warning/15 text-warning",
  pending: "bg-muted text-muted-foreground",
  held: "bg-warning/15 text-warning",
  cancelled: "bg-destructive/10 text-destructive",
  offered: "bg-copper/15 text-copper",
  accepted: "bg-success/15 text-success",
  expired: "bg-muted text-muted-foreground",
};

export function StatusPill({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize",
        TONES[status] ?? "bg-muted text-muted-foreground",
        className
      )}
    >
      {statusLabel(status)}
    </span>
  );
}
