import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, Search } from "lucide-react";
import api, { getErrorMessage } from "../api/client";
import ProductCard from "../components/ProductCard";
import Spinner from "../components/Spinner";
import FilterPanel from "../components/shop/FilterPanel";
import Pagination from "../components/shop/Pagination";

const SORTS = [
  ["newest", "Newest"],
  ["popular", "Popularity"],
  ["price_asc", "Price: Low to High"],
  ["price_desc", "Price: High to Low"],
];

export default function Shop() {
  const [params, setParams] = useSearchParams();

  const q = params.get("q") || "";
  const category = params.get("category") || "";
  const brands = (params.get("brand") || "").split(",").filter(Boolean);
  const minPrice = params.get("minPrice") || "";
  const maxPrice = params.get("maxPrice") || "";
  const rating = params.get("rating") || "";
  const sort = params.get("sort") || "newest";
  const page = parseInt(params.get("page")) || 1;

  const [products, setProducts] = useState([]);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [categories, setCategories] = useState([]);
  const [brandsList, setBrandsList] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [search, setSearch] = useState(q);
  const [retry, setRetry] = useState(0);

  const hasFilters = !!(q || category || brands.length || minPrice || maxPrice || rating);

  // Change one or more URL params; any filter change goes back to page 1
  const setFilter = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v === "" || v == null ? next.delete(k) : next.set(k, v)));
    if (!("page" in changes)) next.delete("page");
    setParams(next);
  };

  const clearFilters = () => {
    const next = new URLSearchParams();
    if (sort !== "newest") next.set("sort", sort);
    setParams(next);
  };

  useEffect(() => setSearch(q), [q]);

  // Filter options (loaded once)
  useEffect(() => {
    api.get("/categories").then((r) => setCategories(r.data.categories)).catch(() => {});
    api.get("/products/brands").then((r) => setBrandsList(r.data.brands)).catch(() => {});
  }, []);

  // Products (reloaded whenever the URL changes)
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    const query = { q, category, brand: brands.join(","), minPrice, maxPrice, rating, sort, page, limit: 12 };
    Object.keys(query).forEach((k) => query[k] === "" && delete query[k]);

    api
      .get("/products", { params: query })
      .then((r) => {
        if (cancelled) return;
        setProducts(r.data.products);
        setPages(r.data.pages);
        setTotal(r.data.total);
      })
      .catch((e) => !cancelled && setError(getErrorMessage(e)))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.toString(), retry]);

  const goToPage = (n) => {
    setFilter({ page: String(n) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onSearch = (e) => {
    e.preventDefault();
    setFilter({ q: search.trim() });
  };

  return (
    <div className="container-x py-10">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-serif text-4xl">Shop</h1>
          <p className="mt-1 text-sm text-gray-500">
            {loading ? "Loading..." : `${total} watch${total === 1 ? "" : "es"} found`}
            {q && <> for “{q}”</>}
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <form onSubmit={onSearch} className="flex border border-gray-300 focus-within:border-gold">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or brand"
              aria-label="Search watches"
              className="w-full px-3 py-2 text-sm outline-none sm:w-56"
            />
            <button type="submit" aria-label="Search" className="px-3 hover:text-gold-dark">
              <Search className="h-4 w-4" />
            </button>
          </form>
          <select value={sort} onChange={(e) => setFilter({ sort: e.target.value })} aria-label="Sort by" className="border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-gold">
            {SORTS.map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
          <button onClick={() => setShowFilters((s) => !s)} className="btn-outline px-4 py-2 text-charcoal lg:hidden">
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </button>
        </div>
      </div>

      <div className="grid gap-10 lg:grid-cols-[240px_1fr]">
        <div className={`${showFilters ? "block" : "hidden"} lg:block`}>
          <FilterPanel
            categories={categories}
            brandsList={brandsList}
            category={category}
            brands={brands}
            minPrice={minPrice}
            maxPrice={maxPrice}
            rating={rating}
            setFilter={setFilter}
            onClear={clearFilters}
            hasFilters={hasFilters}
          />
        </div>

        <div>
          {loading && <Spinner label="Loading watches..." />}

          {!loading && error && (
            <div className="py-16 text-center">
              <p className="text-red-600">{error}</p>
              <button onClick={() => setRetry((n) => n + 1)} className="btn-gold mt-4">Try again</button>
            </div>
          )}

          {!loading && !error && products.length === 0 && (
            <div className="py-16 text-center">
              <p className="font-serif text-2xl">No watches match your search</p>
              <p className="mt-2 text-gray-500">Try different keywords or remove some filters.</p>
              {hasFilters && <button onClick={clearFilters} className="btn-gold mt-6">Clear filters</button>}
            </div>
          )}

          {!loading && !error && products.length > 0 && (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>
              <Pagination page={page} pages={pages} onChange={goToPage} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
