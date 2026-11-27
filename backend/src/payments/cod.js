// Cash on Delivery: no money moves online. The order stays "pending" until an admin
// marks it paid after the cash is actually collected.
export default {
  id: "COD",
  label: "Cash on Delivery",
  description: "Pay in cash when your order is delivered.",
  initialStatus: "pending",
};
