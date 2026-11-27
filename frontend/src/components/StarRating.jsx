import { Star } from "lucide-react";

export default function StarRating({ value = 0, size = "h-4 w-4" }) {
  const filled = Math.round(value);
  return (
    <span className="inline-flex gap-0.5" aria-label={`${value} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={`${size} ${i < filled ? "fill-gold text-gold" : "text-gray-300"}`} />
      ))}
    </span>
  );
}
