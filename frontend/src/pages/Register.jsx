import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getErrorMessage } from "../api/client";

export default function Register() {
  const { user, register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const payload = { name: form.name, email: form.email, password: form.password };
      if (form.phone.trim()) payload.phone = form.phone.trim(); // optional field
      await register(payload);
      toast.success("Account created");
      navigate("/");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-x flex justify-center py-16">
      <form onSubmit={onSubmit} className="w-full max-w-md space-y-5 border border-gray-200 p-8 shadow-sm">
        <h1 className="text-center font-serif text-3xl">Create account</h1>
        {error && <p className="bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
        <div>
          <label className="mb-1 block text-sm" htmlFor="name">Full name</label>
          <input id="name" name="name" required value={form.name} onChange={onChange} className="input" autoComplete="name" />
        </div>
        <div>
          <label className="mb-1 block text-sm" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required value={form.email} onChange={onChange} className="input" autoComplete="email" />
        </div>
        <div>
          <label className="mb-1 block text-sm" htmlFor="phone">Phone (optional)</label>
          <input id="phone" name="phone" type="tel" value={form.phone} onChange={onChange} className="input" autoComplete="tel" placeholder="98XXXXXXXX" />
        </div>
        <div>
          <label className="mb-1 block text-sm" htmlFor="password">Password</label>
          <input id="password" name="password" type="password" required minLength={8} value={form.password} onChange={onChange} className="input" autoComplete="new-password" />
          <p className="mt-1 text-xs text-gray-500">At least 8 characters.</p>
        </div>
        <button type="submit" disabled={busy} className="btn-gold w-full">{busy ? "Creating..." : "Create account"}</button>
        <p className="text-center text-sm text-gray-600">
          Already registered? <Link to="/login" className="text-gold-dark underline">Log in</Link>
        </p>
      </form>
    </div>
  );
}
