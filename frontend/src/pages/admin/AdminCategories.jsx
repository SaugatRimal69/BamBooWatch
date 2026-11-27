import { useCallback, useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import api, { getErrorMessage } from "../../api/client";
import Spinner from "../../components/Spinner";
import { PageTitle, TableWrap, Th, Td } from "../../components/admin/ui";
import { useToast } from "../../context/ToastContext";

export default function AdminCategories() {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null); // category being edited
  const [form, setForm] = useState({ name: "", description: "" });
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api
      .get("/categories")
      .then((r) => setCategories(r.data.categories))
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const reset = () => {
    setEditing(null);
    setForm({ name: "", description: "" });
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (editing) await api.put(`/categories/${editing._id}`, form);
      else await api.post("/categories", form);
      toast.success(editing ? "Category updated" : "Category added");
      reset();
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (c) => {
    if (!window.confirm(`Delete category "${c.name}"?`)) return;
    try {
      await api.delete(`/categories/${c._id}`);
      toast.success("Category deleted");
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <>
      <PageTitle title="Categories" />

      <form onSubmit={submit} className="mb-8 grid max-w-2xl gap-3 border border-gray-200 p-5 sm:grid-cols-[1fr_2fr_auto]">
        <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Name" aria-label="Category name" className="input py-2" />
        <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Short description" aria-label="Description" className="input py-2" />
        <div className="flex gap-2">
          <button type="submit" disabled={busy} className="btn-gold px-4 py-2">{editing ? "Save" : "Add"}</button>
          {editing && <button type="button" onClick={reset} className="btn-outline px-4 py-2 text-charcoal">Cancel</button>}
        </div>
      </form>

      {loading && <Spinner />}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && !error && (
        <TableWrap>
          <thead className="bg-gray-50"><tr><Th>Name</Th><Th>Description</Th><Th className="text-right">Actions</Th></tr></thead>
          <tbody className="divide-y divide-gray-100">
            {categories.map((c) => (
              <tr key={c._id}>
                <Td className="font-medium">{c.name}</Td>
                <Td className="text-gray-500">{c.description}</Td>
                <Td className="text-right">
                  <button onClick={() => { setEditing(c); setForm({ name: c.name, description: c.description || "" }); }} aria-label={`Edit ${c.name}`} className="p-2 text-gray-500 hover:text-gold-dark"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => remove(c)} aria-label={`Delete ${c.name}`} className="p-2 text-gray-500 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      )}
      <p className="mt-3 text-xs text-gray-400">A category that still has watches cannot be deleted.</p>
    </>
  );
}
