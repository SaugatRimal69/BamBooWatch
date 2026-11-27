import { Link } from "react-router-dom";
import ProductCard from "../ProductCard";
import Spinner from "../Spinner";
import Reveal from "../Reveal";

export default function ProductSection({ title, subtitle, products, loading, error, viewAllTo, tinted = false }) {
  return (
    <section className={tinted ? "bg-gray-50" : ""}>
      <div className="container-x py-16">
        <Reveal>
          <h2 className="text-center font-serif text-3xl sm:text-4xl">{title}</h2>
          {subtitle && <p className="mx-auto mt-2 max-w-lg text-center text-gray-500">{subtitle}</p>}
        </Reveal>

        {loading && <Spinner />}
        {!loading && error && <p className="mt-10 text-center text-red-600">{error}</p>}
        {!loading && !error && products.length === 0 && (
          <p className="mt-10 text-center text-gray-500">No watches to show yet.</p>
        )}

        {!loading && !error && products.length > 0 && (
          <Reveal className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </Reveal>
        )}

        {viewAllTo && (
          <div className="mt-10 text-center">
            <Link to={viewAllTo} className="btn-outline text-charcoal">View all</Link>
          </div>
        )}
      </div>
    </section>
  );
}
