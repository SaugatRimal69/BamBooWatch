import { Link, useLocation, useNavigate } from "react-router-dom";
import { Heart, Star, ShoppingBag } from "lucide-react";
import ImageWithFallback from "./ImageWithFallback";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getErrorMessage } from "../api/client";
import { formatNPR } from "../utils/format";

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const wishlist = useWishlist();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const outOfStock = product.stock <= 0;
  const wished = wishlist.has(product._id);

  const handleWishlist = async () => {
    if (!user) {
      toast.info("Please log in to use your wishlist");
      navigate("/login", { state: { from: location } });
      return;
    }
    try {
      const { added } = await wishlist.toggle(product._id);
      toast.success(added ? "Added to wishlist" : "Removed from wishlist");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleAdd = () => {
    addItem(product, 1);
    toast.success(`${product.name} added to cart`);
  };

  return (
    <div className="group flex flex-col bg-white shadow-sm transition hover:shadow-xl">
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        <Link to={`/product/${product.slug}`}>
          <ImageWithFallback
            src={product.images?.[0]}
            alt={product.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>
        {product.discountPercent > 0 && (
          <span className="absolute left-3 top-3 bg-gold px-2 py-1 text-xs font-bold text-ink">
            -{product.discountPercent}%
          </span>
        )}
        <button
          onClick={handleWishlist}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute right-3 top-3 rounded-full bg-white p-2 shadow transition hover:scale-110"
        >
          <Heart className={`h-4 w-4 ${wished ? "fill-gold text-gold" : "text-charcoal"}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs uppercase tracking-widest text-gray-500">{product.brand}</p>
        <Link to={`/product/${product.slug}`} className="mt-1 font-serif text-lg leading-snug hover:text-gold-dark">
          {product.name}
        </Link>

        <div className="mt-2 flex items-center gap-1 text-sm text-gray-600">
          <Star className="h-4 w-4 fill-gold text-gold" />
          {product.numReviews > 0 ? (
            <span>
              {product.rating.toFixed(1)} ({product.numReviews})
            </span>
          ) : (
            <span>No reviews yet</span>
          )}
        </div>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-lg font-semibold">{formatNPR(product.finalPrice)}</span>
          {product.discountPercent > 0 && (
            <span className="text-sm text-gray-400 line-through">{formatNPR(product.price)}</span>
          )}
        </div>

        <button onClick={handleAdd} disabled={outOfStock} className="btn-gold mt-4 w-full">
          <ShoppingBag className="h-4 w-4" />
          {outOfStock ? "Out of stock" : "Add to cart"}
        </button>
      </div>
    </div>
  );
}
