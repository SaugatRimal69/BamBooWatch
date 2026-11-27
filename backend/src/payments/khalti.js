// Khalti ePayment (KPG-2) web checkout.
// Flow: initiate (server) -> redirect customer to payment_url -> Khalti redirects back
// with ?pidx=...&status=... -> we call the LOOKUP API (server) and trust only that.
import { httpError } from "../utils/helpers.js";

const base = () =>
  process.env.KHALTI_ENV === "production" ? "https://khalti.com/api/v2" : "https://dev.khalti.com/api/v2";

const headers = () => ({
  Authorization: `key ${process.env.KHALTI_SECRET_KEY}`,
  "Content-Type": "application/json",
});

export default {
  id: "KHALTI",
  label: "Khalti",
  description: "Pay with your Khalti wallet or e-banking.",
  initialStatus: "pending",
  enabled: () => Boolean(process.env.KHALTI_SECRET_KEY),

  // Returns what the frontend needs to send the customer to Khalti.
  async initiate(order, { attemptId, returnUrl, websiteUrl }) {
    const res = await fetch(`${base()}/epayment/initiate/`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({
        return_url: returnUrl,
        website_url: websiteUrl,
        amount: Math.round(order.total * 100), // Khalti wants paisa (min Rs 10)
        purchase_order_id: attemptId, // unique per attempt
        purchase_order_name: `Order ${order._id.toString().slice(-8).toUpperCase()}`,
        customer_info: {
          name: order.shipping.fullName,
          email: order.shipping.email,
          phone: order.shipping.phone,
        },
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.payment_url || !data.pidx) {
      console.error("Khalti initiate failed:", res.status, data);
      throw httpError(502, "Could not start Khalti payment. Please try again.");
    }
    return { kind: "redirect", url: data.payment_url, reference: data.pidx };
  },

  // Ask Khalti directly. Never trust the status in the browser's callback URL.
  async verify(order) {
    const pidx = order.payment?.reference;
    if (!pidx) return { status: "failed" };

    const res = await fetch(`${base()}/epayment/lookup/`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({ pidx }),
    });
    const data = await res.json().catch(() => ({}));

    // Khalti can answer 400 for expired/cancelled payments; treat as failed.
    if (!res.ok) return { status: "failed" };

    if (data.status === "Completed") {
      const amountOk = Number(data.total_amount) === Math.round(order.total * 100);
      const idOk = data.purchase_order_id === order.payment.attemptId;
      if (!amountOk || !idOk) {
        console.error("Khalti lookup mismatch", { data, expected: order.total });
        return { status: "failed" };
      }
      return { status: "paid", transactionId: data.transaction_id };
    }
    if (data.status === "Pending" || data.status === "Initiated") return { status: "pending" };
    return { status: "failed" }; // Expired, User canceled, Refunded, ...
  },
};
