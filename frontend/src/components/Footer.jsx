import { Link } from "react-router-dom";
import { Facebook, Instagram, Youtube, Mail, Phone, MapPin } from "lucide-react";

const col = "mb-4 font-serif text-lg text-white";
const link = "block py-1 text-sm text-gray-400 transition hover:text-gold";

export default function Footer() {
  return (
    <footer className="bg-ink text-gray-400">
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="mb-4 font-serif text-2xl tracking-[0.2em] text-white">
            BAMBOO <span className="text-gold">WATCH</span>
          </p>
          <p className="text-sm leading-relaxed">
            A curated online watch store delivering across Nepal. Timeless design, honest service.
          </p>
          <div className="mt-5 flex gap-4 text-white">
            <a href="https://www.facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="hover:text-gold">
              <Facebook className="h-5 w-5" />
            </a>
            <a href="https://www.instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="hover:text-gold">
              <Instagram className="h-5 w-5" />
            </a>
            <a href="https://www.youtube.com" target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="hover:text-gold">
              <Youtube className="h-5 w-5" />
            </a>
          </div>
        </div>

        <div>
          <h3 className={col}>Shop</h3>
          <Link to="/shop" className={link}>All Watches</Link>
          <Link to="/collections" className={link}>Collections</Link>
          <Link to="/wishlist" className={link}>Wishlist</Link>
          <Link to="/cart" className={link}>Cart</Link>
        </div>

        <div>
          <h3 className={col}>Company</h3>
          <Link to="/about" className={link}>About Us</Link>
          <Link to="/contact" className={link}>Contact</Link>
          <Link to="/profile" className={link}>My Account</Link>
        </div>

        <div>
          <h3 className={col}>Contact</h3>
          <p className="flex items-start gap-2 py-1 text-sm"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> Kathmandu, Nepal (sample address)</p>
          <p className="flex items-center gap-2 py-1 text-sm"><Phone className="h-4 w-4 shrink-0 text-gold" /> +977 98XXXXXXXX (sample)</p>
          <p className="flex items-center gap-2 py-1 text-sm"><Mail className="h-4 w-4 shrink-0 text-gold" /> hello@bamboowatch.example</p>
          <p className="mt-4 text-sm text-white">Payments</p>
          <p className="text-sm">Cash on Delivery available. Online payments coming soon.</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs">
        © {new Date().getFullYear()} Bamboo Watch. Brand names shown are for demonstration and do not imply any official affiliation.
      </div>
    </footer>
  );
}
