import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import api, { getErrorMessage } from "../api/client";
import ImageWithFallback from "../components/ImageWithFallback";
import OrderStatusBadge from "../components/OrderStatusBadge";
import OrderSummary from "../components/OrderSummary";
import Spinner from "../components/Spinner";
import { formatNPR } from "../utils/format";

export default function OrderConfirmation() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/orders/${id}`)
      .then((r) => setOrder(r.data.order))
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner label="Loading your order..." />;
  if (error) {
    return (
      <div className="container-x py-24 text-center">
        <p className="text-red-600">{error}</p>
        <Link to="/profile" className="btn-gold mt-6">Go to my orders</Link>
      </div>
    );
  }

  const s = order.shipping;
  return (
    <div className="container-x max-w-3xl py-12">
      <div className="text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-green-600" />
        <h1 className="mt-4 font-serif text-4xl">Order placed</h1>
        <p className="mt-2 text-gray-600">
          Order <strong>#{order._id.slice(-8).toUpperCase()}</strong> has been received. You can follow its status in My Account.
        </p>
      </div>

      <div className="mt-10 grid gap-6 border border-gray-200 p-6 sm:grid-cols-3">
        <div>
          <p className="text-xs uppercase tracking-widest text-gray-500">Order status</p>
          <div className="mt-2"><OrderStatusBadge value={order.status} /></div>
        </div>
        <div>
          <p className="text-xs uppercase tracking-widest text-gray-500">Payment</p>
          <p className="mt-2 text-sm">{order.paymentMethod === "COD" ? "Cash on Delivery" : order.paymentMethod}</p>
          <div className="mt-1"><OrderStatusBadge value={order.paymentStatus} /></div>
        </div>
        <div>
          <p className="text-xs uppercase tracking-widest text-gray-500">Deliver to</p>
          <p className="mt-2 text-sm leading-relaxed">
            {s.fullName}<br />{s.address}, {s.city}{s.district ? `, ${s.district}` : ""}<br />{s.phone}
          </p>
        </div>
      </div>

      <ul className="mt-8 divide-y divide-gray-200 border-y border-gray-200">
        {order.items.map((i) => (
          <li key={i.product} className="flex items-center gap-4 py-4">
            <ImageWithFallback src={i.image} alt="" className="h-16 w-16 shrink-0 object-cover" />
            <div className="flex-1">
              <p className="font-serif text-lg">{i.name}</p>
              <p className="text-sm text-gray-500">Qty {i.quantity} × {formatNPR(i.price)}</p>
            </div>
            <p className="font-semibold">{formatNPR(i.price * i.quantity)}</p>
          </li>
        ))}
      </ul>

      <div className="ml-auto mt-6 max-w-xs">
        <OrderSummary subtotal={order.subtotal} discount={order.discount} shipping={order.shippingFee} total={order.total} />
      </div>
      {order.paymentStatus === "pending" && (
        <p className="mt-4 text-right text-sm text-gray-600">Please keep {formatNPR(order.total)} ready to pay on delivery.</p>
      )}

      <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
        <Link to="/profile" className="btn-gold">View my orders</Link>
        <Link to="/shop" className="btn-outline text-charcoal">Continue shopping</Link>
      </div>
    </div>
  );
}
