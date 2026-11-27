import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/client";
import { useAuth } from "./AuthContext";

const WishlistContext = createContext(null);
export const useWishlist = () => useContext(WishlistContext);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [ids, setIds] = useState([]);

  useEffect(() => {
    if (!user) {
      setIds([]);
      return;
    }
    api
      .get("/wishlist")
      .then((r) => setIds(r.data.products.map((p) => p._id)))
      .catch(() => {});
  }, [user]);

  // Returns { added } on success. Caller must make sure the user is logged in.
  const toggle = async (productId) => {
    const { data } = await api.post(`/wishlist/${productId}`);
    setIds(data.productIds.map(String));
    return { added: data.added };
  };

  return (
    <WishlistContext.Provider value={{ ids, count: ids.length, has: (id) => ids.includes(id), toggle }}>
      {children}
    </WishlistContext.Provider>
  );
}
