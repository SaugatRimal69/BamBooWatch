import { formatNPR } from "../utils/format";

export default function OrderSummary({ subtotal, discount, shipping, total, estimate = false }) {
  return (
    <dl className="space-y-3 text-sm">
      <div className="flex justify-between">
        <dt className="text-gray-600">Subtotal</dt>
        <dd>{formatNPR(subtotal)}</dd>
      </div>
      {discount > 0 && (
        <div className="flex justify-between text-green-700">
          <dt>You save (discounts included above)</dt>
          <dd>{formatNPR(discount)}</dd>
        </div>
      )}
      <div className="flex justify-between">
        <dt className="text-gray-600">Shipping</dt>
        <dd>{shipping === 0 ? "Free" : formatNPR(shipping)}</dd>
      </div>
      <div className="flex justify-between border-t border-gray-200 pt-3 text-lg font-semibold">
        <dt>Total</dt>
        <dd>{formatNPR(total)}</dd>
      </div>
      {estimate && <p className="text-xs text-gray-400">Final prices and stock are confirmed when you place the order.</p>}
    </dl>
  );
}
