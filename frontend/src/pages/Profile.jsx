import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { getErrorMessage } from "../api/client";
import OrderStatusBadge from "../components/OrderStatusBadge";
import Spinner from "../components/Spinner";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { formatNPR } from "../utils/format";

export default function Profile() {
  const { user, setUser, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState("orders");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: user.name || "",
    phone: user.phone || "",
    street: user.address?.street || "",
    city: user.address?.city || "",
    district: user.address?.district || "",
  });
  const [saving, setSaving] = useState(false);

  const loadOrders = useCallback(() => {
    setLoading(true);
    api
      .get("/orders/mine")
      .then((r) => setOrders(r.data.orders))
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(loadOrders, [loadOrders]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put("/auth/me", {
        name: form.name,
        phone: form.phone,
        address: { street: form.street, city: form.city, district: form.district },
      });
      setUser(data.user);
      toast.success("Details saved");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const cancel = async (id) => {
    if (!window.confirm("Cancel this order?")) return;
    try {
      await api.put(`/orders/${id}/cancel`);
      toast.success("Order cancelled");
      loadOrders();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleLogout = () => {
    logout();
    toast.info("You have been logged out");
    navigate("/");
  };

  const tabClass = (t) =>
    `border-b-2 px-4 py-3 text-sm uppercase tracking-widest ${tab === t ? "border-gold text-ink" : "border-transparent text-gray-500 hover:text-ink"}`;

  return (
    <div className="container-x py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl">My Account</h1>
          <p className="mt-1 text-sm text-gray-500">{user.name} · {user.email}</p>
        </div>
        <button onClick={handleLogout} className="btn-outline px-4 py-2 text-charcoal">Log out</button>
      </div>

      <div className="mb-8 flex border-b border-gray-200">
        <button className={tabClass("orders")} onClick={() => setTab("orders")}>Orders</button>
        <button className={tabClass("details")} onClick={() => setTab("details")}>My details</button>
      </div>

      {tab === "orders" && (
        <>
          {loading && <Spinner />}
          {error && <p className="text-red-600">{error}</p>}
          {!loading && !error && orders.length === 0 && (
            <div className="py-12 text-center">
              <p className="font-serif text-2xl">No orders yet</p>
              <Link to="/shop" className="btn-gold mt-6">Start shopping</Link>
            </div>
          )}
          <div className="space-y-4">
            {orders.map((o) => (
              <div key={o._id} className="flex flex-col gap-4 border border-gray-200 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold">#{o._id.slice(-8).toUpperCase()}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(o.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} · {o.items.reduce((s, i) => s + i.quantity, 0)} item(s)
                  </p>
                  <p className="mt-1 text-sm">{o.items.map((i) => i.name).join(", ")}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <OrderStatusBadge value={o.status} />
                  <OrderStatusBadge value={o.paymentStatus} />
                  <span className="font-semibold">{formatNPR(o.total)}</span>
                  <Link to={`/order/${o._id}`} className="text-sm text-gold-dark underline">Details</Link>
                  {o.status === "placed" && (
                    <button onClick={() => cancel(o._id)} className="text-sm text-red-600 underline">Cancel</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === "details" && (
        <form onSubmit={save} className="grid max-w-xl gap-4">
          <div>
            <label htmlFor="email" className="mb-1 block text-sm">Email</label>
            <input id="email" value={user.email} disabled className="input bg-gray-50 text-gray-500" />
          </div>
          <div>
            <label htmlFor="name" className="mb-1 block text-sm">Full name</label>
            <input id="name" name="name" required value={form.name} onChange={onChange} className="input" />
          </div>
          <div>
            <label htmlFor="phone" className="mb-1 block text-sm">Phone</label>
            <input id="phone" name="phone" type="tel" value={form.phone} onChange={onChange} className="input" />
          </div>
          <div>
            <label htmlFor="street" className="mb-1 block text-sm">Address</label>
            <input id="street" name="street" value={form.street} onChange={onChange} className="input" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="city" className="mb-1 block text-sm">City</label>
              <input id="city" name="city" value={form.city} onChange={onChange} className="input" />
            </div>
            <div>
              <label htmlFor="district" className="mb-1 block text-sm">District</label>
              <input id="district" name="district" value={form.district} onChange={onChange} className="input" />
            </div>
          </div>
          <button type="submit" disabled={saving} className="btn-gold w-fit">{saving ? "Saving..." : "Save details"}</button>
        </form>
      )}
    </div>
  );
}
