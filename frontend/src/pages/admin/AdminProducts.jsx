import { useCallback, useEffect, useState } from "react";
import { Pencil, Trash2, Plus, Search } from "lucide-react";
import api, { getErrorMessage } from "../../api/client";
import ImageWithFallback from "../../components/ImageWithFallback";
import Spinner from "../../components/Spinner";
import Pagination from "../../components/shop/Pagination";
import ProductForm from "../../components/admin/ProductForm";
import { PageTitle, TableWrap, Th, Td } from "../../components/admin/ui";
import { useToast } from "../../context/ToastContext";
import { formatNPR } from "../../utils/format";

function StockCell({ product, onSaved }) {
  const toast = useToast();
  const [value, setValue] = useState(String(product.stock));
  const [busy, setBusy] = useState(false);
  const changed = value !== String(product.stock) && /^\d+$/.test(value);

  const save = async () => {
    setBusy(true);
    try {
      await api.put(`/products/${product._id}`, { stock: parseInt(value, 10) });
      toast.success("Stock updated");
      onSaved();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <input type="number" min="0" value={value} onChange={(e) => setValue(e.target.value)} aria-label={`Stock for ${product.name}`} className={`w-20 border px-2 py-1 text-sm ${product.stock === 0 ? "border-red-400" : "border-gray-300"}`} />
      {changed && <button onClick={save} disabled={busy} className="text-xs font-semibold text-gold-dark underline">{busy ? "..." : "Save"}</button>}
    </div>
  );
}

export default function AdminProducts() {
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null); // null | "new" | product

  const load = useCallback(() => {
    setLoading(true);
    api
      .get("/products", { params: { page, limit: 20, sort: "newest", ...(q ? { q } : {}) } })
      .then((r) => {
        setProducts(r.data.products);
        setPages(r.data.pages);
        setError("");
      })
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  }, [page, q]);

  useEffect(load, [load]);
  useEffect(() => {
    api.get("/categories").then((r) => setCategories(r.data.categories)).catch(() => {});
  }, []);

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}"? Its reviews will be removed too. This cannot be undone.`)) return;
    try {
      await api.delete(`/products/${p._id}`);
      toast.success("Watch deleted");
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <>
      <PageTitle title="Products & inventory">
        <button onClick={() => setEditing("new")} disabled={categories.length === 0} className="btn-gold px-4 py-2"><Plus className="h-4 w-4" /> Add watch</button>
      </PageTitle>

      {categories.length === 0 && <p className="mb-4 text-sm text-amber-700">Create a category first, then you can add watches.</p>}

      {editing && (
        <ProductForm
          key={editing === "new" ? "new" : editing._id}
          product={editing === "new" ? null : editing}
          categories={categories}
          onCancel={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}

      <form onSubmit={(e) => { e.preventDefault(); setPage(1); setQ(search.trim()); }} className="mb-4 flex max-w-sm border border-gray-300 focus-within:border-gold">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or brand" aria-label="Search products" className="w-full px-3 py-2 text-sm outline-none" />
        <button type="submit" aria-label="Search" className="px-3"><Search className="h-4 w-4" /></button>
      </form>

      {loading && <Spinner />}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && !error && products.length === 0 && <p className="text-gray-500">No watches found.</p>}

      {!loading && !error && products.length > 0 && (
        <>
          <TableWrap>
            <thead className="bg-gray-50"><tr><Th>Watch</Th><Th>Category</Th><Th>Price</Th><Th>Stock</Th><Th>Flags</Th><Th className="text-right">Actions</Th></tr></thead>
            <tbody className="divide-y divide-gray-100">
              {products.map((p) => (
                <tr key={p._id}>
                  <Td>
                    <div className="flex items-center gap-3">
                      <ImageWithFallback src={p.images?.[0]} alt="" className="h-12 w-12 shrink-0 object-cover" />
                      <div><p className="font-medium">{p.name}</p><p className="text-xs text-gray-500">{p.brand}</p></div>
                    </div>
                  </Td>
                  <Td>{p.category?.name}</Td>
                  <Td>
                    {formatNPR(p.finalPrice)}
                    {p.discountPercent > 0 && <span className="block text-xs text-gray-400">-{p.discountPercent}% from {formatNPR(p.price)}</span>}
                  </Td>
                  <Td><StockCell key={p._id + p.stock} product={p} onSaved={load} /></Td>
                  <Td className="text-xs text-gray-500">{[p.isFeatured && "Featured", p.isBestSeller && "Best seller"].filter(Boolean).join(", ") || "-"}</Td>
                  <Td className="text-right">
                    <button onClick={() => { setEditing(p); window.scrollTo({ top: 0, behavior: "smooth" }); }} aria-label={`Edit ${p.name}`} className="p-2 text-gray-500 hover:text-gold-dark"><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => remove(p)} aria-label={`Delete ${p.name}`} className="p-2 text-gray-500 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
          <Pagination page={page} pages={pages} onChange={setPage} />
        </>
      )}
    </>
  );
}
