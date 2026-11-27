import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import api, { getErrorMessage } from "../api/client";
import ProductCard from "../components/ProductCard";
import Spinner from "../components/Spinner";
import { useWishlist } from "../context/WishlistContext";

export default function Wishlist() {
  const wishlist = useWishlist();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/wishlist")
      .then((r) => setProducts(r.data.products))
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  // Un-hearting a card removes it from the page right away
  const visible = products.filter((p) => wishlist.has(p._id));

  return (
    <div className="container-x py-10">
      <h1 className="mb-8 font-serif text-4xl">My Wishlist</h1>
      {loading && <Spinner />}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && !error && visible.length === 0 && (
        <div className="py-16 text-center">
          <Heart className="mx-auto h-14 w-14 text-gray-300" />
          <p className="mt-4 font-serif text-2xl">Your wishlist is empty</p>
          <p className="mt-2 text-gray-500">Tap the heart on any watch to save it here.</p>
          <Link to="/shop" className="btn-gold mt-8">Browse watches</Link>
        </div>
      )}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {visible.map((p) => (
          <ProductCard key={p._id} product={p} />
        ))}
      </div>
    </div>
  );
}
