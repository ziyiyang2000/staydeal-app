import { BedDouble } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Deterministic gradient "photo" for a hotel. Keeps the demo free of
 * third-party images while still looking distinct per property.
 */
export function HotelCover({
  hue,
  label,
  className,
  size = "md",
}: {
  hue: number;
  label: string;
  className?: string;
  size?: "md" | "lg";
}) {
  const h2 = (hue + 40) % 360;
  const h3 = (hue + 300) % 360;
  return (
    <div
      className={cn("relative overflow-hidden", className)}
      style={{
        background: `radial-gradient(120% 120% at 0% 0%, hsl(${hue} 80% 62%) 0%, transparent 55%), radial-gradient(120% 120% at 100% 100%, hsl(${h2} 75% 45%) 0%, transparent 60%), linear-gradient(135deg, hsl(${h3} 60% 35%), hsl(${hue} 55% 25%))`,
      }}
      aria-hidden
    >
      <div className="bg-grid absolute inset-0 opacity-20 mix-blend-overlay" />
      <svg
        className="absolute right-0 bottom-0 h-3/4 w-auto text-white/15"
        viewBox="0 0 200 120"
        fill="currentColor"
      >
        <rect x="10" y="40" width="36" height="80" rx="2" />
        <rect x="52" y="12" width="44" height="108" rx="2" />
        <rect x="102" y="52" width="30" height="68" rx="2" />
        <rect x="138" y="28" width="52" height="92" rx="2" />
      </svg>
      <div
        className={cn(
          "absolute bottom-3 left-3 flex items-center gap-2 font-semibold text-white/90 drop-shadow",
          size === "lg" ? "text-2xl" : "text-sm",
        )}
      >
        <BedDouble className={size === "lg" ? "size-7" : "size-4"} />
        <span className="line-clamp-1">{label}</span>
      </div>
    </div>
  );
}
