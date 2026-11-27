import { Fragment, useCallback, useEffect, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import api, { getErrorMessage } from "../../api/client";
import Spinner from "../../components/Spinner";
import { PageTitle, TableWrap, Th, Td, selectCls } from "../../components/admin/ui";
import { useToast } from "../../context/ToastContext";
import { formatNPR } from "../../utils/format";

const STATUSES = ["placed", "processing", "shipped", "delivered", "cancelled"];
const PAYMENTS = ["pending", "paid", "failed"];

export default function AdminOrders() {
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("");
  const [open, setOpen] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    api
      .get("/admin/orders", { params: filter ? { status: filter } : {} })
      .then((r) => {
        setOrders(r.data.orders);
        setError("");
      })
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  }, [filter]);
  useEffect(load, [load]);

  const update = async (order, changes) => {
    if (changes.status === "cancelled" && !window.confirm("Cancel this order? The items will be returned to stock and it cannot be reopened.")) return;
    try {
      const { data } = await api.put(`/admin/orders/${order._id}`, changes);
      setOrders((prev) => prev.map((o) => (o._id === order._id ? { ...o, ...data.order, user: o.user } : o)));
      toast.success("Order updated");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <>
      <PageTitle title="Orders">
        <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by status" className={selectCls}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </PageTitle>
      <p className="mb-4 text-xs text-gray-500">For Cash on Delivery, set payment to "paid" only after the cash has actually been collected.</p>

      {loading && <Spinner />}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && !error && orders.length === 0 && <p className="text-gray-500">No orders found.</p>}

      {!loading && !error && orders.length > 0 && (
        <TableWrap>
          <thead className="bg-gray-50"><tr><Th></Th><Th>Order</Th><Th>Customer</Th><Th>Date</Th><Th>Total</Th><Th>Status</Th><Th>Payment</Th></tr></thead>
          <tbody className="divide-y divide-gray-100">
            {orders.map((o) => (
              <Fragment key={o._id}>
                <tr>
                  <Td>
                    <button onClick={() => setOpen(open === o._id ? null : o._id)} aria-label="Show details">
                      {open === o._id ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </button>
                  </Td>
                  <Td className="font-medium">#{o._id.slice(-8).toUpperCase()}</Td>
                  <Td>{o.user?.name || "Deleted user"}</Td>
                  <Td>{new Date(o.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</Td>
                  <Td>{formatNPR(o.total)}</Td>
                  <Td>
                    <select value={o.status} disabled={o.status === "cancelled"} onChange={(e) => update(o, { status: e.target.value })} aria-label="Order status" className={selectCls}>
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </Td>
                  <Td>
                    <select value={o.paymentStatus} onChange={(e) => update(o, { paymentStatus: e.target.value })} aria-label="Payment status" className={selectCls}>
                      {PAYMENTS.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </Td>
                </tr>
                {open === o._id && (
                  <tr className="bg-gray-50">
                    <td colSpan={7} className="px-6 py-4 text-sm">
                      <div className="grid gap-6 md:grid-cols-2">
                        <div>
                          <p className="mb-1 font-semibold">Items</p>
                          {o.items.map((i) => (
                            <p key={i.product}>{i.quantity} × {i.name} ({formatNPR(i.price)} each)</p>
                          ))}
                          <p className="mt-2 text-gray-500">Subtotal {formatNPR(o.subtotal)} · Shipping {o.shippingFee ? formatNPR(o.shippingFee) : "Free"} · Total {formatNPR(o.total)}</p>
                        </div>
                        <div>
                          <p className="mb-1 font-semibold">Deliver to</p>
                          <p>{o.shipping.fullName}</p>
                          <p>{o.shipping.address}, {o.shipping.city}{o.shipping.district ? `, ${o.shipping.district}` : ""}</p>
                          <p>{o.shipping.phone} · {o.shipping.email}</p>
                          <p className="mt-2 text-gray-500">Payment method: {o.paymentMethod}</p>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </TableWrap>
      )}
    </>
  );
}
