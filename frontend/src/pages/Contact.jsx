import { useState } from "react";
import { Mail, Phone, MapPin } from "lucide-react";
import api, { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function Contact() {
  const { user } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: user?.name || "", email: user?.email || "", message: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { data } = await api.post("/contact", form);
      toast.success(data.message);
      setSent(true);
      setForm({ ...form, message: "" });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <section className="bg-ink py-16 text-center text-white">
        <div className="container-x">
          <p className="text-xs uppercase tracking-[0.4em] text-gold">Contact</p>
          <h1 className="mt-3 font-serif text-5xl">Get in touch</h1>
          <p className="mx-auto mt-3 max-w-lg text-gray-400">Questions about an order, delivery or a watch? Send us a message.</p>
        </div>
      </section>

      <div className="container-x grid gap-12 py-16 lg:grid-cols-[1fr_360px]">
        <form onSubmit={submit} className="space-y-5">
          {sent && <p className="bg-green-50 p-3 text-sm text-green-800" role="status">Your message was sent. We will reply by email.</p>}
          {error && <p className="bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
          <div>
            <label htmlFor="name" className="mb-1 block text-sm">Name</label>
            <input id="name" name="name" required maxLength={80} value={form.name} onChange={onChange} className="input" />
          </div>
          <div>
            <label htmlFor="email" className="mb-1 block text-sm">Email</label>
            <input id="email" name="email" type="email" required value={form.email} onChange={onChange} className="input" />
          </div>
          <div>
            <label htmlFor="message" className="mb-1 block text-sm">Message</label>
            <textarea id="message" name="message" required minLength={10} maxLength={2000} rows={6} value={form.message} onChange={onChange} className="input" />
          </div>
          <button type="submit" disabled={busy} className="btn-gold">{busy ? "Sending..." : "Send message"}</button>
        </form>

        <aside className="space-y-4 border border-gray-200 p-6 text-sm">
          <h2 className="font-serif text-2xl">Store details</h2>
          <p className="flex items-start gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> Kathmandu, Nepal </p>
          <p className="flex items-center gap-3"><Phone className="h-4 w-4 shrink-0 text-gold" /> +977 9819191919</p>
          <p className="flex items-center gap-3"><Mail className="h-4 w-4 shrink-0 text-gold" /> hello@bamboowatch.com.np</p>
        </aside>
      </div>
    </>
  );
}
