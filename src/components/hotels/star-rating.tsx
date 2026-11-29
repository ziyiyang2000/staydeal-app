import { Star } from "lucide-react";

export function StarRating({ stars }: { stars: number }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-amber-500" aria-label={`${stars} stars`}>
      {Array.from({ length: stars }, (_, i) => (
        <Star key={i} className="size-3.5 fill-current" />
      ))}
    </span>
  );
}

export function RatingPill({ rating }: { rating: number }) {
  const tone =
    rating >= 9
      ? "bg-emerald-600"
      : rating >= 8
        ? "bg-indigo-600"
        : rating >= 7
          ? "bg-sky-600"
          : "bg-slate-500";
  return (
    <span
      className={`inline-flex h-7 min-w-9 items-center justify-center rounded-md px-1.5 text-sm font-bold text-white ${tone}`}
    >
      {rating.toFixed(1)}
    </span>
  );
}
