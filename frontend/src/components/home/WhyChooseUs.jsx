import { ShieldCheck, Gem, BadgeCheck, Headphones } from "lucide-react";
import Reveal from "../Reveal";

// Edit this copy so it matches your store's real policies.
const ITEMS = [
  { icon: ShieldCheck, title: "Safe Ordering", text: "Prices and stock are checked on our server at checkout. Pay with Cash on Delivery." },
  { icon: Gem, title: "Quality Selection", text: "A curated range of watches from well-known brands, from everyday to luxury." },
  { icon: BadgeCheck, title: "Warranty", text: "Warranty details are listed on each product page." },
  { icon: Headphones, title: "Customer Support", text: "Questions about an order or delivery? Get in touch and we will help." },
];

export default function WhyChooseUs() {
  return (
    <section className="bg-ink py-16 text-white">
      <div className="container-x">
        <Reveal>
          <h2 className="text-center font-serif text-3xl sm:text-4xl">Why Choose Us</h2>
        </Reveal>
        <Reveal className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {ITEMS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-gold text-gold">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-serif text-xl">{title}</h3>
              <p className="mt-2 text-sm text-gray-400">{text}</p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
