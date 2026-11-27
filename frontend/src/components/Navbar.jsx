import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Search, User, Heart, ShoppingBag, Menu, X, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useToast } from "../context/ToastContext";

const LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/shop", label: "Shop" },
  { to: "/collections", label: "Collections" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

const Badge = ({ n }) =>
  n > 0 ? (
    <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-ink">
      {n}
    </span>
  ) : null;

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const { user, isAdmin, logout } = useAuth();
  const { count: cartCount } = useCart();
  const { count: wishCount } = useWishlist();
  const toast = useToast();

  const submitSearch = (e) => {
    e.preventDefault();
    const term = q.trim();
    navigate(term ? `/shop?q=${encodeURIComponent(term)}` : "/shop");
    setOpen(false);
  };

  const handleLogout = () => {
    logout();
    setOpen(false);
    toast.info("You have been logged out");
    navigate("/");
  };

  const linkClass = ({ isActive }) =>
    `text-sm uppercase tracking-widest transition hover:text-gold ${isActive ? "text-gold" : "text-white"}`;

  return (
    <header className="sticky top-0 z-50 bg-charcoal/95 backdrop-blur">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <button className="text-white lg:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
          {open ? <X /> : <Menu />}
        </button>

        <Link to="/" className="font-serif text-lg font-semibold tracking-[0.15em] text-white sm:text-2xl sm:tracking-[0.2em]">
          BAMBOO <span className="text-gold">WATCH</span>
        </Link>

        <nav className="hidden items-center gap-8 lg:flex">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
          {isAdmin && (
            <NavLink to="/admin" className={linkClass}>
              Admin
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-4 text-white">
          <form onSubmit={submitSearch} className="hidden items-center border-b border-white/30 md:flex">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name or brand"
              aria-label="Search watches"
              className="w-44 bg-transparent px-1 py-1 text-sm text-white placeholder-white/50 outline-none"
            />
            <button type="submit" aria-label="Search" className="p-1 hover:text-gold">
              <Search className="h-4 w-4" />
            </button>
          </form>

          <Link to={user ? "/profile" : "/login"} aria-label="Account" title={user ? user.name : "Log in"} className="hover:text-gold">
            <User className="h-5 w-5" />
          </Link>
          <Link to="/wishlist" aria-label="Wishlist" className="relative hover:text-gold">
            <Heart className="h-5 w-5" />
            <Badge n={wishCount} />
          </Link>
          <Link to="/cart" aria-label="Cart" className="relative hover:text-gold">
            <ShoppingBag className="h-5 w-5" />
            <Badge n={cartCount} />
          </Link>
          {user && (
            <button onClick={handleLogout} aria-label="Log out" title="Log out" className="hidden hover:text-gold sm:block">
              <LogOut className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-white/10 bg-charcoal px-4 pb-6 pt-4 lg:hidden">
          <form onSubmit={submitSearch} className="mb-4 flex items-center border border-white/30 px-3">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name or brand"
              aria-label="Search watches"
              className="w-full bg-transparent py-2 text-sm text-white placeholder-white/50 outline-none"
            />
            <button type="submit" aria-label="Search" className="text-white">
              <Search className="h-4 w-4" />
            </button>
          </form>
          <nav className="flex flex-col gap-4">
            {LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={linkClass} onClick={() => setOpen(false)}>
                {l.label}
              </NavLink>
            ))}
            {isAdmin && (
              <NavLink to="/admin" className={linkClass} onClick={() => setOpen(false)}>
                Admin
              </NavLink>
            )}
            {user ? (
              <button onClick={handleLogout} className="text-left text-sm uppercase tracking-widest text-white hover:text-gold">
                Log out
              </button>
            ) : (
              <NavLink to="/login" className={linkClass} onClick={() => setOpen(false)}>
                Log in
              </NavLink>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
