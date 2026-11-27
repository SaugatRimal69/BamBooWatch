import { Link } from "react-router-dom";
import { FREE_SHIPPING_THRESHOLD } from "../utils/constants";
import { formatNPR } from "../utils/format";

// Edit this text so it describes your real business.
export default function About() {
  return (
    <>
      <section className="bg-ink py-16 text-center text-white">
        <div className="container-x">
          <p className="text-xs uppercase tracking-[0.4em] text-gold">About</p>
          <h1 className="mt-3 font-serif text-5xl">The Bamboo Watch Story</h1>
        </div>
      </section>

      <div className="container-x max-w-3xl space-y-10 py-16">
        <section>
          <h2 className="font-serif text-3xl">Why we exist</h2>
          <p className="mt-3 leading-relaxed text-gray-700">
            A good watch is more than a way to tell time. Bamboo Watch is an online store for people in Nepal who want a
            well-made watch, with a clear choice of styles and honest information about every piece.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-3xl">What you will find here</h2>
          <p className="mt-3 leading-relaxed text-gray-700">
            Luxury, men's, women's, smart, sports and minimalist watches from well-known brands. Every product page lists
            the movement, case size, water resistance and warranty so you can compare before you buy.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-3xl">Ordering and delivery</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-gray-700">
            <li>Pay with Cash on Delivery when your order arrives.</li>
            <li>Free shipping on orders over {formatNPR(FREE_SHIPPING_THRESHOLD)}.</li>
            <li>Track every order from My Account.</li>
          </ul>
        </section>

        <div className="flex flex-col gap-4 sm:flex-row">
          <Link to="/shop" className="btn-gold">Shop watches</Link>
          <Link to="/contact" className="btn-outline text-charcoal">Contact us</Link>
        </div>
      </div>
    </>
  );
}
