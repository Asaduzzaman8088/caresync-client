import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function RatingStars({
  rating,
  size = "sm",
  showValue = false,
  className,
}: {
  rating: number;
  size?: "sm" | "md";
  showValue?: boolean;
  className?: string;
}) {
  const rounded = Math.round(rating);
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4",
            star <= rounded ? "fill-amber-400 text-amber-400" : "text-navy-200",
          )}
        />
      ))}
      {showValue && (
        <span className="ml-1 text-xs font-semibold text-navy-800">{rating.toFixed(1)}</span>
      )}
    </span>
  );
}
