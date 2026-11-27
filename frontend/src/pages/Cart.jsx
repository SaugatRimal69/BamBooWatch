import { Link } from "react-router-dom";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import ImageWithFallback from "../components/ImageWithFallback";
import OrderSummary from "../components/OrderSummary";
import { useCart } from "../context/CartContext";
import { FREE_SHIPPING_THRESHOLD, MAX_QTY_PER_ITEM } from "../utils/constants";
import { formatNPR } from "../utils/format";

export default function Cart() {
  const { items, updateQty, removeItem, clear, subtotal, discount, shipping, total } = useCart();

  if (items.length === 0) {
    return (
      <div className="container-x py-24 text-center">
        <ShoppingBag className="mx-auto h-14 w-14 text-gray-300" />
        <h1 className="mt-4 font-serif text-4xl">Your cart is empty</h1>
        <p className="mt-2 text-gray-500">Find a watch you love and add it to your cart.</p>
        <Link to="/shop" className="btn-gold mt-8">Continue shopping</Link>
      </div>
    );
  }

  const remaining = FREE_SHIPPING_THRESHOLD - subtotal;

  return (
    <div className="container-x py-10">
      <div className="mb-8 flex items-end justify-between">
        <h1 className="font-serif text-4xl">Shopping Cart</h1>
        <button onClick={clear} className="text-sm text-gray-500 underline hover:text-red-600">Clear cart</button>
      </div>

      <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="divide-y divide-gray-200 border-y border-gray-200">
          {items.map((i) => (
            <div key={i.productId} className="flex gap-4 py-5">
              <Link to={`/product/${i.slug}`} className="h-24 w-24 shrink-0 overflow-hidden bg-gray-100 sm:h-28 sm:w-28">
                <ImageWithFallback src={i.image} alt={i.name} className="h-full w-full object-cover" />
              </Link>
              <div className="flex flex-1 flex-col justify-between">
                <div className="flex justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-gray-500">{i.brand}</p>
                    <Link to={`/product/${i.slug}`} className="font-serif text-lg hover:text-gold-dark">{i.name}</Link>
                    <p className="mt-1 text-sm">
                      {formatNPR(i.price)}
                      {i.listPrice > i.price && <span className="ml-2 text-gray-400 line-through">{formatNPR(i.listPrice)}</span>}
                    </p>
                  </div>
                  <button onClick={() => removeItem(i.productId)} aria-label={`Remove ${i.name}`} className="self-start text-gray-400 hover:text-red-600">
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center border border-gray-300">
                    <button onClick={() => updateQty(i.productId, i.quantity - 1)} disabled={i.quantity <= 1} aria-label="Decrease quantity" className="p-2 disabled:opacity-40"><Minus className="h-4 w-4" /></button>
                    <span className="w-9 text-center text-sm">{i.quantity}</span>
                    <button onClick={() => updateQty(i.productId, i.quantity + 1)} disabled={i.quantity >= Math.min(i.stock, MAX_QTY_PER_ITEM)} aria-label="Increase quantity" className="p-2 disabled:opacity-40"><Plus className="h-4 w-4" /></button>
                  </div>
                  <p className="font-semibold">{formatNPR(i.price * i.quantity)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <aside className="h-fit border border-gray-200 p-6">
          <h2 className="mb-5 font-serif text-2xl">Order summary</h2>
          <OrderSummary subtotal={subtotal} discount={discount} shipping={shipping} total={total} estimate />
          {remaining > 0 && (
            <p className="mt-4 bg-gray-50 p-3 text-xs text-gray-600">Add {formatNPR(remaining)} more for free shipping.</p>
          )}
          <Link to="/checkout" className="btn-gold mt-6 w-full">Proceed to checkout</Link>
          <Link to="/shop" className="mt-3 block text-center text-sm text-gray-500 underline">Continue shopping</Link>
        </aside>
      </div>
    </div>
  );
}
