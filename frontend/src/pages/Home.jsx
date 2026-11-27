import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../api/client";
import Hero from "../components/home/Hero";
import FeaturedCollections from "../components/home/FeaturedCollections";
import ProductSection from "../components/home/ProductSection";
import PromoBanner from "../components/home/PromoBanner";
import BrandsSection from "../components/home/BrandsSection";
import WhyChooseUs from "../components/home/WhyChooseUs";
import Testimonials from "../components/home/Testimonials";
import Newsletter from "../components/home/Newsletter";

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [best, setBest] = useState([]);
  const [fresh, setFresh] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      api.get("/categories"),
      api.get("/products", { params: { bestSeller: true, limit: 8, sort: "popular" } }),
      api.get("/products", { params: { limit: 8, sort: "newest" } }),
      api.get("/reviews/latest", { params: { limit: 3 } }).catch(() => ({ data: { reviews: [] } })), // optional section
    ])
      .then(([c, b, n, r]) => {
        setCategories(c.data.categories);
        setBest(b.data.products);
        setFresh(n.data.products);
        setReviews(r.data.reviews);
      })
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Hero />
      <FeaturedCollections categories={categories} />
      <ProductSection
        title="Best Sellers"
        subtitle="The watches our customers love most."
        products={best}
        loading={loading}
        error={error}
        viewAllTo="/shop?sort=popular"
        tinted
      />
      <ProductSection
        title="New Arrivals"
        subtitle="The latest additions to our collection."
        products={fresh}
        loading={loading}
        error={error}
        viewAllTo="/shop?sort=newest"
      />
      <PromoBanner products={[...best, ...fresh]} />
      <BrandsSection />
      <WhyChooseUs />
      <Testimonials reviews={reviews} />
      <Newsletter />
    </>
  );
}
