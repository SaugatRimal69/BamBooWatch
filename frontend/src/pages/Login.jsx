import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getErrorMessage } from "../api/client";

export default function Login() {
  const { user, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const u = await login(form.email, form.password);
      toast.success(`Welcome back, ${u.name.split(" ")[0]}`);
      navigate(from, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-x flex justify-center py-16">
      <form onSubmit={onSubmit} className="w-full max-w-md space-y-5 border border-gray-200 p-8 shadow-sm">
        <h1 className="text-center font-serif text-3xl">Log in</h1>
        {error && <p className="bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
        <div>
          <label className="mb-1 block text-sm" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required value={form.email} onChange={onChange} className="input" autoComplete="email" />
        </div>
        <div>
          <label className="mb-1 block text-sm" htmlFor="password">Password</label>
          <input id="password" name="password" type="password" required value={form.password} onChange={onChange} className="input" autoComplete="current-password" />
        </div>
        <button type="submit" disabled={busy} className="btn-gold w-full">{busy ? "Logging in..." : "Log in"}</button>
        <p className="text-center text-sm text-gray-600">
          New here? <Link to="/register" className="text-gold-dark underline">Create an account</Link>
        </p>
      </form>
    </div>
  );
}
