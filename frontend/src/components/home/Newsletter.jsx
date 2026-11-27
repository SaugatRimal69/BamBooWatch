import { useState } from "react";
import api, { getErrorMessage } from "../../api/client";
import { useToast } from "../../context/ToastContext";
import Reveal from "../Reveal";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post("/newsletter", { email });
      toast.success(data.message);
      setEmail("");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="bg-charcoal py-16 text-white">
      <Reveal className="container-x text-center">
        <h2 className="font-serif text-3xl sm:text-4xl">Join the Bamboo Watch Newsletter</h2>
        <p className="mx-auto mt-2 max-w-md text-gray-400">New arrivals and offers, straight to your inbox.</p>
        <form onSubmit={onSubmit} className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email address"
            aria-label="Email address"
            className="w-full border border-white/20 bg-transparent px-4 py-3 text-sm text-white placeholder-white/40 outline-none focus:border-gold"
          />
          <button type="submit" disabled={busy} className="btn-gold shrink-0">
            {busy ? "Subscribing..." : "Subscribe"}
          </button>
        </form>
      </Reveal>
    </section>
  );
}
