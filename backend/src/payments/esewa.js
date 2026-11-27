// eSewa ePay v2.
// Flow: initiate (server signs a form) -> browser POSTs the form to eSewa -> eSewa redirects
// back to success_url?data=<base64> -> we confirm with eSewa's STATUS API (server) and trust only that.
import crypto from "crypto";
import { httpError } from "../utils/helpers.js";

const prod = () => process.env.ESEWA_ENV === "production";
const cfg = () => ({
  formUrl: prod()
    ? "https://epay.esewa.com.np/api/epay/main/v2/form"
    : "https://rc-epay.esewa.com.np/api/epay/main/v2/form",
  statusUrl: prod()
    ? "https://esewa.com.np/api/epay/transaction/status/"
    : "https://rc.esewa.com.np/api/epay/transaction/status/",
  productCode: process.env.ESEWA_PRODUCT_CODE || "EPAYTEST",
  secret: process.env.ESEWA_SECRET_KEY,
});

// HMAC-SHA256 over "name=value,name=value" for the given field names, base64 encoded.
export const sign = (fields, signedFieldNames, secret) =>
  crypto
    .createHmac("sha256", secret)
    .update(signedFieldNames.split(",").map((n) => `${n}=${fields[n]}`).join(","))
    .digest("base64");

const safeEqual = (a, b) => {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

export default {
  id: "ESEWA",
  label: "eSewa",
  description: "Pay with your eSewa wallet.",
  initialStatus: "pending",
  enabled: () => Boolean(process.env.ESEWA_SECRET_KEY),

  async initiate(order, { attemptId, returnUrl }) {
    const { formUrl, productCode, secret } = cfg();
    const total = String(order.total); // must be identical in the form and in the signature
    const signedFieldNames = "total_amount,transaction_uuid,product_code";
    const fields = {
      amount: total,
      tax_amount: "0",
      product_service_charge: "0",
      product_delivery_charge: "0",
      total_amount: total,
      transaction_uuid: attemptId, // letters, digits and hyphen only; unique per attempt
      product_code: productCode,
      success_url: returnUrl,
      failure_url: returnUrl, // same page; the server decides using the status API
      signed_field_names: signedFieldNames,
    };
    fields.signature = sign(fields, signedFieldNames, secret);
    return { kind: "form", url: formUrl, fields, reference: attemptId };
  },

  async verify(order, query = {}) {
    const { statusUrl, productCode, secret } = cfg();
    const uuid = order.payment?.attemptId;
    if (!uuid) return { status: "failed" };

    // If eSewa sent ?data=..., its signature must be valid (extra tamper check).
    if (query.data) {
      try {
        const body = JSON.parse(Buffer.from(String(query.data), "base64").toString("utf8"));
        const expected = sign(body, body.signed_field_names, secret);
        if (!safeEqual(expected, body.signature) || body.transaction_uuid !== uuid) {
          return { status: "failed" };
        }
      } catch {
        return { status: "failed" };
      }
    }

    // Source of truth: ask eSewa using OUR stored values, not anything from the browser.
    const url = `${statusUrl}?${new URLSearchParams({
      product_code: productCode,
      total_amount: String(order.total),
      transaction_uuid: uuid,
    })}`;
    const res = await fetch(url);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw httpError(502, "Could not reach eSewa to confirm the payment");

    if (data.status === "COMPLETE") {
      if (Number(data.total_amount) !== Number(order.total)) return { status: "failed" };
      return { status: "paid", transactionId: data.ref_id };
    }
    if (data.status === "PENDING" || data.status === "AMBIGUOUS") return { status: "pending" };
    return { status: "failed" }; // NOT_FOUND, CANCELED, refunds...
  },
};
