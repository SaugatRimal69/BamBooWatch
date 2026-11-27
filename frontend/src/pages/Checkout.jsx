import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { getErrorMessage } from "../api/client";
import ImageWithFallback from "../components/ImageWithFallback";
import OrderSummary from "../components/OrderSummary";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { formatNPR } from "../utils/format";

const PHONE_RE = /^(\+977)?9[78]\d{8}$/;

// eSewa needs the browser itself to POST signed fields to its page.
const postForm = (action, fields) => {
  const f = document.createElement("form");
  f.method = "POST";
  f.action = action;
  Object.entries(fields).forEach(([name, value]) => {
    const i = document.createElement("input");
    i.type = "hidden";
    i.name = name;
    i.value = value;
    f.appendChild(i);
  });
  document.body.appendChild(f);
  f.submit();
};

export default function Checkout() {
  const { user } = useAuth();
  const { items, subtotal, discount, shipping, total, clear } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: user?.name || "",
    phone: user?.phone || "",
    email: user?.email || "",
    address: user?.address?.street || "",
    city: user?.address?.city || "",
    district: user?.address?.district || "",
  });
  const [methods, setMethods] = useState([{ id: "COD", label: "Cash on Delivery", description: "Pay in cash when your order is delivered." }]);
  const [method, setMethod] = useState("COD");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api
      .get("/payments/methods")
      .then((r) => r.data.methods.length && setMethods(r.data.methods))
      .catch(() => {});
  }, []);

  if (items.length === 0) {
    return (
      <div className="container-x py-24 text-center">
        <h1 className="font-serif text-4xl">Your cart is empty</h1>
        <p className="mt-2 text-gray-500">Add a watch before checking out.</p>
        <Link to="/shop" className="btn-gold mt-8">Go to shop</Link>
      </div>
    );
  }

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = "Full name is required";
    if (!PHONE_RE.test(form.phone.replace(/[\s-]/g, ""))) e.phone = "Enter a valid Nepali mobile number (e.g. 98XXXXXXXX)";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Enter a valid email address";
    if (!form.address.trim()) e.address = "Delivery address is required";
    if (!form.city.trim()) e.city = "City is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;
    setBusy(true);
    try {
      const { data } = await api.post("/orders", {
        items: items.map((i) => ({ product: i.productId, quantity: i.quantity })),
        shipping: { ...form, phone: form.phone.replace(/[\s-]/g, "") },
        paymentMethod: method,
      });
      const order = data.order;

      if (method === "COD") {
        clear();
        toast.success("Order placed");
        navigate(`/order/${order._id}`, { replace: true });
        return;
      }

      // Online payment: ask the server to start it, then send the customer to the gateway.
      // The cart is cleared only after the payment is confirmed (see PaymentResult).
      try {
        const { data: pay } = await api.post(`/payments/${method.toLowerCase()}/initiate`, { orderId: order._id });
        if (pay.kind === "redirect") window.location.assign(pay.url);
        else postForm(pay.url, pay.fields);
        return; // page is navigating away
      } catch (payErr) {
        await api.put(`/orders/${order._id}/cancel`).catch(() => {}); // release reserved stock
        throw payErr;
      }
    } catch (err) {
      setServerError(getErrorMessage(err));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setBusy(false);
    }
  };

  const field = (name, label, props = {}) => (
    <div className={props.wide ? "sm:col-span-2" : ""}>
      <label htmlFor={name} className="mb-1 block text-sm">{label}</label>
      <input id={name} name={name} value={form[name]} onChange={onChange} className={`input ${errors[name] ? "border-red-500" : ""}`} {...props.input} />
      {errors[name] && <p className="mt-1 text-xs text-red-600">{errors[name]}</p>}
    </div>
  );

  return (
    <div className="container-x py-10">
      <h1 className="mb-8 font-serif text-4xl">Checkout</h1>

      {serverError && <p className="mb-6 bg-red-50 p-4 text-sm text-red-700" role="alert">{serverError}</p>}

      <form onSubmit={onSubmit} noValidate className="grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-10">
          <section>
            <h2 className="mb-4 font-serif text-2xl">Delivery details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {field("fullName", "Full name", { wide: true, input: { autoComplete: "name" } })}
              {field("phone", "Phone", { input: { type: "tel", autoComplete: "tel", placeholder: "98XXXXXXXX" } })}
              {field("email", "Email", { input: { type: "email", autoComplete: "email" } })}
              {field("address", "Delivery address", { wide: true, input: { autoComplete: "street-address", placeholder: "Street, tole, landmark" } })}
              {field("city", "City", { input: { autoComplete: "address-level2" } })}
              {field("district", "District (optional)")}
            </div>
          </section>

          <section>
            <h2 className="mb-4 font-serif text-2xl">Payment method</h2>
            <div className="space-y-3">
              {methods.map((m) => (
                <label key={m.id} className={`flex cursor-pointer items-start gap-3 border p-4 ${method === m.id ? "border-gold" : "border-gray-300"}`}>
                  <input type="radio" name="payment" checked={method === m.id} onChange={() => setMethod(m.id)} className="mt-1 accent-[#c9a24b]" />
                  <span>
                    <span className="block font-medium">{m.label}</span>
                    <span className="block text-sm text-gray-500">{m.description}</span>
                  </span>
                </label>
              ))}
            </div>
            <p className="mt-3 text-xs text-gray-400">
              {method === "COD"
                ? "No online payment is taken. Your order is marked unpaid until payment is received."
                : "You will be redirected to a secure payment page to complete your payment."}
            </p>
          </section>
        </div>

        <aside className="h-fit border border-gray-200 p-6">
          <h2 className="mb-4 font-serif text-2xl">Your order</h2>
          <ul className="mb-5 max-h-64 divide-y divide-gray-100 overflow-y-auto">
            {items.map((i) => (
              <li key={i.productId} className="flex gap-3 py-3 text-sm">
                <ImageWithFallback src={i.image} alt="" className="h-14 w-14 shrink-0 object-cover" />
                <div className="flex-1">
                  <p className="font-medium leading-snug">{i.name}</p>
                  <p className="text-gray-500">Qty {i.quantity}</p>
                </div>
                <p>{formatNPR(i.price * i.quantity)}</p>
              </li>
            ))}
          </ul>
          <OrderSummary subtotal={subtotal} discount={discount} shipping={shipping} total={total} estimate />
          <button type="submit" disabled={busy} className="btn-gold mt-6 w-full">{busy ? "Please wait..." : method === "COD" ? "Place order" : "Continue to payment"}</button>
          <Link to="/cart" className="mt-3 block text-center text-sm text-gray-500 underline">Back to cart</Link>
        </aside>
      </form>
    </div>
  );
}
