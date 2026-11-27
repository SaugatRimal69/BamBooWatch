import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE, MAX_QTY_PER_ITEM } from "../utils/constants";

const KEY = "bamboo_cart";
const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
};

export function CartProvider({ children }) {
  const [items, setItems] = useState(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      /* storage unavailable: cart just won't persist */
    }
  }, [items]);

  const addItem = (product, qty = 1) => {
    const max = Math.min(product.stock, MAX_QTY_PER_ITEM);
    setItems((prev) => {
      const line = {
        productId: product._id,
        slug: product.slug,
        name: product.name,
        brand: product.brand,
        image: product.images?.[0],
        price: product.finalPrice,
        listPrice: product.price,
        stock: product.stock,
      };
      const existing = prev.find((i) => i.productId === product._id);
      if (existing) {
        return prev.map((i) =>
          i.productId === product._id ? { ...i, ...line, quantity: Math.min(i.quantity + qty, max) } : i
        );
      }
      return [...prev, { ...line, quantity: Math.min(qty, max) }];
    });
  };

  const updateQty = (productId, qty) =>
    setItems((prev) =>
      prev.map((i) =>
        i.productId === productId
          ? { ...i, quantity: Math.max(1, Math.min(qty, i.stock, MAX_QTY_PER_ITEM)) }
          : i
      )
    );

  const removeItem = (productId) => setItems((prev) => prev.filter((i) => i.productId !== productId));
  const clear = () => setItems([]);

  const totals = useMemo(() => {
    const count = items.reduce((s, i) => s + i.quantity, 0);
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const discount = items.reduce((s, i) => s + (i.listPrice - i.price) * i.quantity, 0);
    const shipping = items.length === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    return { count, subtotal, discount, shipping, total: subtotal + shipping };
  }, [items]);

  return (
    <CartContext.Provider value={{ items, addItem, updateQty, removeItem, clear, ...totals }}>
      {children}
    </CartContext.Provider>
  );
}
