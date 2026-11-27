import { Link } from "react-router-dom";
import Reveal from "../Reveal";

const BRANDS = ["Casio", "Seiko", "Citizen", "Tissot"];

export default function BrandsSection() {
  return (
    <section className="container-x py-16">
      <Reveal>
        <h2 className="text-center font-serif text-3xl sm:text-4xl">Shop by Brand</h2>
        <p className="mx-auto mt-2 max-w-lg text-center text-gray-500">Browse watches from well-known names.</p>
      </Reveal>
      <Reveal className="mt-10 grid grid-cols-2 gap-5 lg:grid-cols-4">
        {BRANDS.map((b) => (
          <Link
            key={b}
            to={`/shop?brand=${b}`}
            className="flex h-32 items-center justify-center border border-gray-200 font-serif text-2xl tracking-[0.2em] text-charcoal transition hover:border-gold hover:text-gold-dark hover:shadow-lg"
          >
            {b.toUpperCase()}
          </Link>
        ))}
      </Reveal>
      <p className="mt-6 text-center text-xs text-gray-400">
        Brand names are shown only to help you find products. Bamboo Watch is not officially affiliated with these brands.
      </p>
    </section>
  );
}
