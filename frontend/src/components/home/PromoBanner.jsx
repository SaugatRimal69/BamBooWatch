import { Link } from "react-router-dom";
import { PROMO_ENDS_ON } from "../../utils/constants";
import Reveal from "../Reveal";

// Shows a real figure: the biggest discount currently on the products loaded on this page.
// No fake countdown. If PROMO_ENDS_ON is set, the end date is shown and the banner hides after it.
export default function PromoBanner({ products }) {
  const maxDiscount = Math.max(0, ...products.map((p) => p.discountPercent || 0));
  if (maxDiscount === 0) return null;

  let endsText = "";
  if (PROMO_ENDS_ON) {
    const end = new Date(`${PROMO_ENDS_ON}T23:59:59`);
    if (end < new Date()) return null;
    endsText = `Offer ends ${end.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}`;
  }

  return (
    <section className="bg-gold">
      <Reveal className="container-x flex flex-col items-center justify-between gap-6 py-12 text-center text-ink md:flex-row md:text-left">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em]">Limited-time offers</p>
          <h2 className="mt-2 font-serif text-3xl sm:text-4xl">Save up to {maxDiscount}% on selected watches</h2>
          {endsText && <p className="mt-2 text-sm">{endsText}</p>}
        </div>
        <Link to="/shop?sort=price_asc" className="inline-flex items-center justify-center bg-ink px-8 py-3 text-sm font-semibold uppercase tracking-wider text-white transition hover:bg-charcoal">
          Shop the offers
        </Link>
      </Reveal>
    </section>
  );
}
