import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Heart, ShoppingBag, Minus, Plus } from "lucide-react";
import api, { getErrorMessage } from "../api/client";
import ImageWithFallback from "../components/ImageWithFallback";
import ProductCard from "../components/ProductCard";
import ReviewSection from "../components/ReviewSection";
import StarRating from "../components/StarRating";
import Spinner from "../components/Spinner";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { MAX_QTY_PER_ITEM } from "../utils/constants";
import { formatNPR } from "../utils/format";

const SPEC_LABELS = {
  movement: "Movement",
  caseSize: "Case size",
  strap: "Strap / bracelet",
  waterResistance: "Water resistance",
  glass: "Glass",
  warranty: "Warranty",
};

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const wishlist = useWishlist();
  const { user } = useAuth();
  const toast = useToast();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [imgIndex, setImgIndex] = useState(0);
  const [qty, setQty] = useState(1);

  const loadProduct = useCallback(async () => {
    const { data } = await api.get(`/products/${slug}`);
    setProduct(data.product);
    setRelated(data.related);
    return data.product;
  }, [slug]);

  const loadReviews = useCallback(async (id) => {
    try {
      const { data } = await api.get(`/products/${id}/reviews`);
      setReviews(data.reviews);
    } catch {
      setReviews([]);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    setImgIndex(0);
    setQty(1);
    loadProduct()
      .then((p) => !cancelled && loadReviews(p._id))
      .catch((e) => !cancelled && setError(e?.response?.status === 404 ? "not-found" : getErrorMessage(e)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [loadProduct, loadReviews]);

  const refreshAfterReview = async () => {
    const p = await loadProduct();
    await loadReviews(p._id);
  };

  if (loading) return <Spinner label="Loading watch..." />;

  if (error === "not-found") {
    return (
      <div className="container-x py-24 text-center">
        <h1 className="font-serif text-4xl">Watch not found</h1>
        <p className="mt-3 text-gray-500">It may have been removed or the link is incorrect.</p>
        <Link to="/shop" className="btn-gold mt-8">Back to shop</Link>
      </div>
    );
  }
  if (error) {
    return (
      <div className="container-x py-24 text-center">
        <p className="text-red-600">{error}</p>
        <button onClick={() => window.location.reload()} className="btn-gold mt-6">Try again</button>
      </div>
    );
  }

  const outOfStock = product.stock <= 0;
  const maxQty = Math.min(product.stock, MAX_QTY_PER_ITEM);
  const wished = wishlist.has(product._id);
  const images = product.images?.length ? product.images : [null];
  const specs = Object.entries(SPEC_LABELS).filter(([k]) => product.specs?.[k]);

  const handleAdd = () => {
    addItem(product, qty);
    toast.success(`${product.name} added to cart`);
  };

  const handleBuyNow = () => {
    addItem(product, qty);
    navigate("/checkout");
  };

  const handleWishlist = async () => {
    if (!user) {
      toast.info("Please log in to use your wishlist");
      navigate("/login", { state: { from: { pathname: `/product/${product.slug}` } } });
      return;
    }
    try {
      const { added } = await wishlist.toggle(product._id);
      toast.success(added ? "Added to wishlist" : "Removed from wishlist");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="container-x py-10">
      <nav className="mb-6 text-sm text-gray-500" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-gold-dark">Home</Link> /{" "}
        <Link to="/shop" className="hover:text-gold-dark">Shop</Link>
        {product.category && (
          <>
            {" "}/ <Link to={`/shop?category=${product.category.slug}`} className="hover:text-gold-dark">{product.category.name}</Link>
          </>
        )}
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="aspect-square overflow-hidden bg-gray-100">
            <ImageWithFallback src={images[imgIndex]} alt={product.name} className="h-full w-full object-cover" loading="eager" />
          </div>
          {images.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-3">
              {images.map((src, i) => (
                <button
                  key={i}
                  onClick={() => setImgIndex(i)}
                  aria-label={`Show image ${i + 1}`}
                  className={`aspect-square overflow-hidden border-2 ${i === imgIndex ? "border-gold" : "border-transparent"}`}
                >
                  <ImageWithFallback src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <p className="text-xs uppercase tracking-widest text-gray-500">{product.brand}</p>
          <h1 className="mt-1 font-serif text-4xl leading-tight">{product.name}</h1>

          <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-sm text-gray-600">
            <StarRating value={product.rating} />
            {product.numReviews > 0 ? `${product.rating.toFixed(1)} (${product.numReviews} review${product.numReviews === 1 ? "" : "s"})` : "No reviews yet"}
          </a>

          <div className="mt-5 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-semibold">{formatNPR(product.finalPrice)}</span>
            {product.discountPercent > 0 && (
              <>
                <span className="text-lg text-gray-400 line-through">{formatNPR(product.price)}</span>
                <span className="bg-gold px-2 py-1 text-xs font-bold text-ink">Save {product.discountPercent}%</span>
              </>
            )}
          </div>

          <p className={`mt-3 text-sm font-medium ${outOfStock ? "text-red-600" : product.stock <= 5 ? "text-amber-600" : "text-green-700"}`}>
            {outOfStock ? "Out of stock" : product.stock <= 5 ? `Only ${product.stock} left` : "In stock"}
          </p>

          <p className="mt-5 leading-relaxed text-gray-700">{product.description}</p>

          {!outOfStock && (
            <div className="mt-6 flex items-center gap-4">
              <span className="text-sm">Quantity</span>
              <div className="flex items-center border border-gray-300">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Decrease quantity" className="p-3 disabled:opacity-40"><Minus className="h-4 w-4" /></button>
                <span className="w-10 text-center text-sm" aria-live="polite">{qty}</span>
                <button onClick={() => setQty((q) => Math.min(maxQty, q + 1))} disabled={qty >= maxQty} aria-label="Increase quantity" className="p-3 disabled:opacity-40"><Plus className="h-4 w-4" /></button>
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button onClick={handleAdd} disabled={outOfStock} className="btn-gold flex-1">
              <ShoppingBag className="h-4 w-4" /> Add to cart
            </button>
            <button onClick={handleBuyNow} disabled={outOfStock} className="btn-outline flex-1 text-charcoal">Buy now</button>
            <button onClick={handleWishlist} aria-label={wished ? "Remove from wishlist" : "Add to wishlist"} className="flex items-center justify-center border border-gray-300 px-4 py-3 hover:border-gold">
              <Heart className={`h-5 w-5 ${wished ? "fill-gold text-gold" : ""}`} />
            </button>
          </div>

          {specs.length > 0 && (
            <div className="mt-10">
              <h2 className="mb-3 font-serif text-2xl">Specifications</h2>
              <dl className="divide-y divide-gray-200 border-y border-gray-200">
                {specs.map(([k, label]) => (
                  <div key={k} className="flex justify-between gap-4 py-3 text-sm">
                    <dt className="text-gray-500">{label}</dt>
                    <dd className="text-right font-medium">{product.specs[k]}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      <ReviewSection productId={product._id} reviews={reviews} onChanged={refreshAfterReview} />

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-8 text-center font-serif text-3xl">You May Also Like</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
