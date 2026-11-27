// EXAMPLE ONLY. Not imported anywhere and NOT a working integration.
//
// How to add an online gateway (e.g. Khalti or eSewa) safely:
//
// 1. Get merchant credentials from the gateway and put them in backend/.env
//    (never in frontend code). Follow the gateway's current developer docs for endpoints.
// 2. Add the new id to the paymentMethod enum in src/models/Order.js.
// 3. Create a provider like the one below and register it in src/payments/index.js.
// 4. At checkout, create the order with paymentStatus "pending", then call initiate()
//    and send the customer to the gateway's payment page.
// 5. When the gateway redirects back (or calls your webhook), call verify() ON THE SERVER
//    with the gateway's API. ONLY if the gateway confirms the payment, set
//    order.paymentStatus = "paid". Never trust a "success" flag sent by the browser.
// 6. Add routes such as POST /api/payments/:provider/initiate and /verify.

export default {
  id: "EXAMPLE_GATEWAY",
  label: "Online payment (example)",
  description: "Pay online with the gateway.",
  initialStatus: "pending",

  // Return { redirectUrl } for the customer to complete payment.
  async initiate(/* order */) {
    throw new Error("Not implemented: call the gateway's initiate API here");
  },

  // Ask the gateway whether the payment really succeeded. Return true/false.
  async verify(/* order, payload */) {
    throw new Error("Not implemented: call the gateway's lookup/verify API here");
  },
};
