const COLORS = {
  placed: "bg-blue-100 text-blue-800",
  processing: "bg-amber-100 text-amber-800",
  shipped: "bg-indigo-100 text-indigo-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
  pending: "bg-gray-100 text-gray-700",
  paid: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-800",
};

export default function OrderStatusBadge({ value }) {
  return (
    <span className={`inline-block px-2 py-1 text-xs font-semibold capitalize ${COLORS[value] || "bg-gray-100 text-gray-700"}`}>
      {value}
    </span>
  );
}
