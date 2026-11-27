import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../api/client";
import FeaturedCollections from "../components/home/FeaturedCollections";
import BrandsSection from "../components/home/BrandsSection";
import Spinner from "../components/Spinner";

export default function Collections() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/categories")
      .then((r) => setCategories(r.data.categories))
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <section className="bg-ink py-16 text-center text-white">
        <div className="container-x">
          <p className="text-xs uppercase tracking-[0.4em] text-gold">Bamboo Watch</p>
          <h1 className="mt-3 font-serif text-5xl">Collections</h1>
          <p className="mx-auto mt-3 max-w-lg text-gray-400">Browse our watches by style, or by brand.</p>
        </div>
      </section>
      {loading && <Spinner />}
      {error && <p className="py-16 text-center text-red-600">{error}</p>}
      {!loading && !error && categories.length === 0 && <p className="py-16 text-center text-gray-500">No collections yet.</p>}
      <FeaturedCollections categories={categories} />
      <BrandsSection />
    </>
  );
}
