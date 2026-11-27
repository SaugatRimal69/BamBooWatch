import { useRef, useState } from "react";
import { Upload, X } from "lucide-react";
import api, { getErrorMessage } from "../../api/client";
import ImageWithFallback from "../ImageWithFallback";
import { useToast } from "../../context/ToastContext";

const SPEC_FIELDS = [
  ["movement", "Movement"],
  ["caseSize", "Case size"],
  ["strap", "Strap / bracelet"],
  ["waterResistance", "Water resistance"],
  ["glass", "Glass"],
  ["warranty", "Warranty"],
];

export default function ProductForm({ product, categories, onSaved, onCancel }) {
  const toast = useToast();
  const fileRef = useRef(null);
  const isNew = !product;

  const [form, setForm] = useState({
    name: product?.name || "",
    brand: product?.brand || "",
    category: product?.category?._id || categories[0]?._id || "",
    description: product?.description || "",
    price: product?.price ?? "",
    discountPercent: product?.discountPercent ?? 0,
    stock: product?.stock ?? 0,
    isFeatured: !!product?.isFeatured,
    isBestSeller: !!product?.isBestSeller,
    specs: { ...Object.fromEntries(SPEC_FIELDS.map(([k]) => [k, ""])), ...(product?.specs || {}) },
  });
  const [images, setImages] = useState(product?.images || []);
  const [urlInput, setUrlInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  const setSpec = (k) => (e) => setForm({ ...form, specs: { ...form.specs, [k]: e.target.value } });

  const addUrl = () => {
    const u = urlInput.trim();
    if (!/^https?:\/\//.test(u)) return setError("Image links must start with http:// or https://");
    if (images.length >= 8) return setError("You can add up to 8 images");
    setError("");
    setImages([...images, u]);
    setUrlInput("");
  };

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (images.length >= 8) return setError("You can add up to 8 images");
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("image", file);
      const { data } = await api.post("/admin/upload", fd);
      setImages((prev) => [...prev, data.url]);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const makeMain = (i) => setImages([images[i], ...images.filter((_, idx) => idx !== i)]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        discountPercent: Number(form.discountPercent) || 0,
        stock: parseInt(form.stock, 10),
        images,
      };
      if (isNew) await api.post("/products", payload);
      else await api.put(`/products/${product._id}`, payload);
      toast.success(isNew ? "Watch added" : "Watch updated");
      onSaved();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const label = "mb-1 block text-sm";

  return (
    <form onSubmit={submit} className="mb-8 space-y-6 border border-gold p-5 sm:p-6">
      <h2 className="font-serif text-2xl">{isNew ? "Add a watch" : `Edit: ${product.name}`}</h2>
      {error && <p className="bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className={label}>Name</label><input required value={form.name} onChange={set("name")} className="input" /></div>
        <div><label className={label}>Brand</label><input required value={form.brand} onChange={set("brand")} className="input" /></div>
        <div>
          <label className={label}>Category</label>
          <select required value={form.category} onChange={set("category")} className="input">
            {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </div>
        <div><label className={label}>Price (NPR)</label><input required type="number" min="0" value={form.price} onChange={set("price")} className="input" /></div>
        <div><label className={label}>Discount (%)</label><input type="number" min="0" max="90" value={form.discountPercent} onChange={set("discountPercent")} className="input" /></div>
        <div><label className={label}>Stock</label><input required type="number" min="0" step="1" value={form.stock} onChange={set("stock")} className="input" /></div>
        <div className="sm:col-span-2">
          <label className={label}>Description</label>
          <textarea required rows={4} value={form.description} onChange={set("description")} className="input" />
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold">Specifications</p>
        <div className="grid gap-4 sm:grid-cols-3">
          {SPEC_FIELDS.map(([k, l]) => (
            <div key={k}><label className={label}>{l}</label><input value={form.specs[k]} onChange={setSpec(k)} className="input" /></div>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold">Images (first image is the main one)</p>
        <div className="flex flex-wrap gap-3">
          {images.map((src, i) => (
            <div key={src + i} className="relative h-24 w-24 border border-gray-200">
              <ImageWithFallback src={src} alt="" className="h-full w-full object-cover" />
              <button type="button" onClick={() => setImages(images.filter((_, idx) => idx !== i))} aria-label="Remove image" className="absolute -right-2 -top-2 rounded-full bg-red-600 p-1 text-white"><X className="h-3 w-3" /></button>
              {i === 0 ? (
                <span className="absolute bottom-0 left-0 right-0 bg-gold text-center text-[10px] font-bold text-ink">MAIN</span>
              ) : (
                <button type="button" onClick={() => makeMain(i)} className="absolute bottom-0 left-0 right-0 bg-black/60 text-center text-[10px] text-white">Make main</button>
              )}
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <div className="flex flex-1 gap-2">
            <input value={urlInput} onChange={(e) => setUrlInput(e.target.value)} placeholder="Paste an image link (https://...)" className="input py-2" />
            <button type="button" onClick={addUrl} className="btn-outline px-4 py-2 text-charcoal">Add</button>
          </div>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={onFile} className="hidden" />
          <button type="button" onClick={() => fileRef.current.click()} disabled={uploading} className="btn-outline px-4 py-2 text-charcoal">
            <Upload className="h-4 w-4" /> {uploading ? "Uploading..." : "Upload image"}
          </button>
        </div>
        <p className="mt-2 text-xs text-gray-400">JPG, PNG or WebP, up to 3 MB each.</p>
      </div>

      <div className="flex flex-wrap gap-6 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" checked={form.isFeatured} onChange={set("isFeatured")} className="accent-[#c9a24b]" /> Featured</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={form.isBestSeller} onChange={set("isBestSeller")} className="accent-[#c9a24b]" /> Best seller</label>
      </div>

      <div className="flex gap-3">
        <button type="submit" disabled={busy || uploading} className="btn-gold">{busy ? "Saving..." : isNew ? "Add watch" : "Save changes"}</button>
        <button type="button" onClick={onCancel} className="btn-outline text-charcoal">Cancel</button>
      </div>
    </form>
  );
}
