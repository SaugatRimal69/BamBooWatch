import { useEffect, useState } from "react";

const heading = "mb-3 font-serif text-lg";

export default function FilterPanel({ categories, brandsList, category, brands, minPrice, maxPrice, rating, setFilter, onClear, hasFilters }) {
  const [min, setMin] = useState(minPrice);
  const [max, setMax] = useState(maxPrice);

  // keep inputs in sync when the URL changes (e.g. "Clear filters")
  useEffect(() => setMin(minPrice), [minPrice]);
  useEffect(() => setMax(maxPrice), [maxPrice]);

  const toggleBrand = (b) => {
    const next = brands.includes(b) ? brands.filter((x) => x !== b) : [...brands, b];
    setFilter({ brand: next.join(",") });
  };

  const applyPrice = (e) => {
    e.preventDefault();
    setFilter({ minPrice: min, maxPrice: max });
  };

  return (
    <aside className="space-y-8">
      {hasFilters && (
        <button onClick={onClear} className="text-sm text-gold-dark underline">
          Clear all filters
        </button>
      )}

      <div>
        <h3 className={heading}>Category</h3>
        <label className="flex cursor-pointer items-center gap-2 py-1 text-sm">
          <input type="radio" name="category" checked={!category} onChange={() => setFilter({ category: "" })} className="accent-[#c9a24b]" />
          All
        </label>
        {categories.map((c) => (
          <label key={c._id} className="flex cursor-pointer items-center gap-2 py-1 text-sm">
            <input type="radio" name="category" checked={category === c.slug} onChange={() => setFilter({ category: c.slug })} className="accent-[#c9a24b]" />
            {c.name}
          </label>
        ))}
      </div>

      <div>
        <h3 className={heading}>Brand</h3>
        {brandsList.map((b) => (
          <label key={b} className="flex cursor-pointer items-center gap-2 py-1 text-sm">
            <input type="checkbox" checked={brands.includes(b)} onChange={() => toggleBrand(b)} className="accent-[#c9a24b]" />
            {b}
          </label>
        ))}
      </div>

      <form onSubmit={applyPrice}>
        <h3 className={heading}>Price (NPR)</h3>
        <div className="flex items-center gap-2">
          <input type="number" min="0" value={min} onChange={(e) => setMin(e.target.value)} placeholder="Min" aria-label="Minimum price" className="input px-3 py-2" />
          <span className="text-gray-400">to</span>
          <input type="number" min="0" value={max} onChange={(e) => setMax(e.target.value)} placeholder="Max" aria-label="Maximum price" className="input px-3 py-2" />
        </div>
        <button type="submit" className="btn-outline mt-3 w-full px-4 py-2 text-charcoal">Apply</button>
      </form>

      <div>
        <h3 className={heading}>Rating</h3>
        {[["", "Any rating"], ["4", "4 stars & up"], ["3", "3 stars & up"], ["2", "2 stars & up"]].map(([v, label]) => (
          <label key={v} className="flex cursor-pointer items-center gap-2 py-1 text-sm">
            <input type="radio" name="rating" checked={rating === v} onChange={() => setFilter({ rating: v })} className="accent-[#c9a24b]" />
            {label}
          </label>
        ))}
      </div>
    </aside>
  );
}
