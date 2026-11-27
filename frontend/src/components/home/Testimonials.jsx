import { Link } from "react-router-dom";
import { Star } from "lucide-react";
import Reveal from "../Reveal";

// Shows real customer reviews from the database. Hidden when there are none.
export default function Testimonials({ reviews }) {
  if (!reviews.length) return null;
  return (
    <section className="container-x py-16">
      <Reveal>
        <h2 className="text-center font-serif text-3xl sm:text-4xl">What Customers Say</h2>
      </Reveal>
      <Reveal className="mt-10 grid gap-6 md:grid-cols-3">
        {reviews.map((r) => (
          <figure key={r._id} className="flex flex-col border border-gray-200 p-6 shadow-sm">
            <div className="flex gap-1" aria-label={`${r.rating} out of 5 stars`}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className={`h-4 w-4 ${i < r.rating ? "fill-gold text-gold" : "text-gray-300"}`} />
              ))}
            </div>
            <blockquote className="mt-4 flex-1 text-gray-700">{r.comment}</blockquote>
            <figcaption className="mt-4 text-sm">
              <span className="font-semibold">{r.user?.name || "Customer"}</span>
              {r.product && (
                <>
                  {" "}on{" "}
                  <Link to={`/product/${r.product.slug}`} className="text-gold-dark hover:underline">
                    {r.product.name}
                  </Link>
                </>
              )}
            </figcaption>
          </figure>
        ))}
      </Reveal>
    </section>
  );
}
