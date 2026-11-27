import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;

  const start = Math.max(1, Math.min(page - 2, pages - 4));
  const end = Math.min(pages, start + 4);
  const numbers = [];
  for (let i = start; i <= end; i++) numbers.push(i);

  const btn = "flex h-10 min-w-10 items-center justify-center border px-3 text-sm transition";

  return (
    <nav className="mt-10 flex flex-wrap items-center justify-center gap-2" aria-label="Pagination">
      <button disabled={page === 1} onClick={() => onChange(page - 1)} className={`${btn} border-gray-300 hover:border-gold disabled:opacity-40`} aria-label="Previous page">
        <ChevronLeft className="h-4 w-4" />
      </button>
      {numbers.map((n) => (
        <button
          key={n}
          onClick={() => onChange(n)}
          aria-current={n === page ? "page" : undefined}
          className={`${btn} ${n === page ? "border-gold bg-gold font-semibold text-ink" : "border-gray-300 hover:border-gold"}`}
        >
          {n}
        </button>
      ))}
      <button disabled={page === pages} onClick={() => onChange(page + 1)} className={`${btn} border-gray-300 hover:border-gold disabled:opacity-40`} aria-label="Next page">
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
