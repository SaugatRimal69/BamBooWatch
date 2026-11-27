import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Trash2 } from "lucide-react";
import api, { getErrorMessage } from "../../api/client";
import Spinner from "../../components/Spinner";
import StarRating from "../../components/StarRating";
import { PageTitle, TableWrap, Th, Td } from "../../components/admin/ui";
import { useToast } from "../../context/ToastContext";

export default function AdminReviews() {
  const toast = useToast();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api
      .get("/admin/reviews")
      .then((r) => setReviews(r.data.reviews))
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const remove = async (r) => {
    if (!window.confirm("Delete this review?")) return;
    try {
      await api.delete(`/reviews/${r._id}`);
      toast.success("Review deleted");
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <>
      <PageTitle title="Reviews" />
      {loading && <Spinner />}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && !error && reviews.length === 0 && <p className="text-gray-500">No reviews yet.</p>}
      {!loading && !error && reviews.length > 0 && (
        <TableWrap>
          <thead className="bg-gray-50"><tr><Th>Watch</Th><Th>Customer</Th><Th>Rating</Th><Th>Comment</Th><Th className="text-right">Actions</Th></tr></thead>
          <tbody className="divide-y divide-gray-100">
            {reviews.map((r) => (
              <tr key={r._id}>
                <Td>{r.product ? <Link to={`/product/${r.product.slug}`} className="text-gold-dark hover:underline">{r.product.name}</Link> : "Deleted watch"}</Td>
                <Td>{r.user?.name || "Deleted user"}</Td>
                <Td><StarRating value={r.rating} /></Td>
                <Td className="max-w-md text-gray-600">{r.comment}</Td>
                <Td className="text-right">
                  <button onClick={() => remove(r)} aria-label="Delete review" className="p-2 text-gray-500 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      )}
    </>
  );
}
