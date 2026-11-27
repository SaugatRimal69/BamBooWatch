import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../../api/client";
import Spinner from "../../components/Spinner";
import OrderStatusBadge from "../../components/OrderStatusBadge";
import { PageTitle, TableWrap, Th, Td } from "../../components/admin/ui";
import { formatNPR } from "../../utils/format";

const Card = ({ label, value, note }) => (
  <div className="border border-gray-200 p-5">
    <p className="text-xs uppercase tracking-widest text-gray-500">{label}</p>
    <p className="mt-2 font-serif text-3xl">{value}</p>
    {note && <p className="mt-1 text-xs text-gray-400">{note}</p>}
  </div>
);

export default function Dashboard() {
  const [s, setS] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/admin/stats").then((r) => setS(r.data)).catch((e) => setError(getErrorMessage(e)));
  }, []);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!s) return <Spinner />;

  return (
    <>
      <PageTitle title="Dashboard" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card label="Orders" value={s.orders} />
        <Card label="Products" value={s.products} />
        <Card label="Users" value={s.users} />
        <Card label="Newsletter subscribers" value={s.subscribers} />
        <Card label="Total sales" value={formatNPR(s.totalSales)} note="All orders except cancelled" />
        <Card label="Payments collected" value={formatNPR(s.collectedRevenue)} note="Orders marked paid" />
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        {Object.entries(s.ordersByStatus).map(([k, v]) => (
          <span key={k} className="flex items-center gap-2 border border-gray-200 px-3 py-2 text-sm">
            <OrderStatusBadge value={k} /> {v}
          </span>
        ))}
      </div>

      <div className="mt-10 grid gap-8 xl:grid-cols-2">
        <section>
          <h2 className="mb-3 font-serif text-2xl">Recent orders</h2>
          {s.recentOrders.length === 0 ? (
            <p className="text-sm text-gray-500">No orders yet.</p>
          ) : (
            <TableWrap>
              <thead className="bg-gray-50"><tr><Th>Order</Th><Th>Customer</Th><Th>Total</Th><Th>Status</Th></tr></thead>
              <tbody className="divide-y divide-gray-100">
                {s.recentOrders.map((o) => (
                  <tr key={o._id}>
                    <Td>#{o._id.slice(-8).toUpperCase()}</Td>
                    <Td>{o.user?.name || "Deleted user"}</Td>
                    <Td>{formatNPR(o.total)}</Td>
                    <Td><OrderStatusBadge value={o.status} /></Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
          )}
          <Link to="/admin/orders" className="mt-3 inline-block text-sm text-gold-dark underline">All orders</Link>
        </section>

        <section>
          <h2 className="mb-3 font-serif text-2xl">Low stock</h2>
          {s.lowStock.length === 0 ? (
            <p className="text-sm text-gray-500">Nothing is running low.</p>
          ) : (
            <TableWrap>
              <thead className="bg-gray-50"><tr><Th>Watch</Th><Th>Brand</Th><Th>Stock</Th></tr></thead>
              <tbody className="divide-y divide-gray-100">
                {s.lowStock.map((p) => (
                  <tr key={p._id}>
                    <Td>{p.name}</Td>
                    <Td>{p.brand}</Td>
                    <Td className={p.stock === 0 ? "font-semibold text-red-600" : "font-semibold text-amber-600"}>{p.stock}</Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
          )}
          <Link to="/admin/products" className="mt-3 inline-block text-sm text-gold-dark underline">Manage inventory</Link>
        </section>
      </div>
    </>
  );
}
