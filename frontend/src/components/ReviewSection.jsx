import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Star, Trash2 } from "lucide-react";
import api, { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import StarRating from "./StarRating";

export default function ReviewSection({ productId, reviews, onChanged }) {
  const { user, isAdmin } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post(`/products/${productId}/reviews`, { rating, comment });
      toast.success("Thank you for your review");
      setComment("");
      setRating(5);
      onChanged();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/reviews/${id}`);
      toast.success("Review deleted");
      onChanged();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <section className="mt-16" id="reviews">
      <h2 className="font-serif text-3xl">Customer Reviews</h2>

      {reviews.length === 0 && <p className="mt-4 text-gray-500">No reviews yet.</p>}
      <div className="mt-6 space-y-6">
        {reviews.map((r) => (
          <article key={r._id} className="border-b border-gray-200 pb-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <StarRating value={r.rating} />
                <p className="mt-1 text-sm font-semibold">{r.user?.name || "Customer"}</p>
                <p className="text-xs text-gray-400">{new Date(r.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</p>
              </div>
              {(isAdmin || (user && r.user?._id === user.id)) && (
                <button onClick={() => remove(r._id)} aria-label="Delete review" className="text-gray-400 hover:text-red-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
            <p className="mt-3 text-gray-700">{r.comment}</p>
          </article>
        ))}
      </div>

      <div className="mt-10 max-w-xl">
        <h3 className="font-serif text-xl">Write a review</h3>
        {!user ? (
          <p className="mt-2 text-sm text-gray-600">
            <Link to="/login" state={{ from: location }} className="text-gold-dark underline">Log in</Link> to review this watch. Reviews are open to customers whose order for this watch has been delivered.
          </p>
        ) : (
          <form onSubmit={submit} className="mt-3 space-y-4">
            <div className="flex gap-1" role="radiogroup" aria-label="Your rating">
              {[1, 2, 3, 4, 5].map((n) => (
                <button type="button" key={n} onClick={() => setRating(n)} aria-label={`${n} star${n > 1 ? "s" : ""}`}>
                  <Star className={`h-7 w-7 ${n <= rating ? "fill-gold text-gold" : "text-gray-300"}`} />
                </button>
              ))}
            </div>
            <textarea
              required
              minLength={3}
              maxLength={1000}
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience with this watch"
              aria-label="Your review"
              className="input"
            />
            <button type="submit" disabled={busy} className="btn-gold">{busy ? "Submitting..." : "Submit review"}</button>
          </form>
        )}
      </div>
    </section>
  );
}
