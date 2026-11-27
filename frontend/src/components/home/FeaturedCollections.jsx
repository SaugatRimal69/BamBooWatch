import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Reveal from "../Reveal";

export default function FeaturedCollections({ categories }) {
  if (!categories.length) return null;
  return (
    <section className="container-x py-16">
      <Reveal>
        <h2 className="text-center font-serif text-3xl sm:text-4xl">Featured Collections</h2>
        <p className="mx-auto mt-2 max-w-lg text-center text-gray-500">Find the watch that fits your style.</p>
      </Reveal>
      <Reveal className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <Link
            key={c._id}
            to={`/shop?category=${c.slug}`}
            className="group relative flex h-48 flex-col justify-end overflow-hidden bg-gradient-to-br from-charcoal to-ink p-6 text-white transition hover:shadow-2xl"
          >
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full border-4 border-gold/30 transition duration-500 group-hover:scale-125" />
            <h3 className="font-serif text-2xl">{c.name}</h3>
            {c.description && <p className="mt-1 text-sm text-gray-400">{c.description}</p>}
            <span className="mt-3 inline-flex items-center gap-1 text-xs uppercase tracking-widest text-gold">
              Explore <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
      </Reveal>
    </section>
  );
}
