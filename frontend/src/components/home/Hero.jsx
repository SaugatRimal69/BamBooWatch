import { Link } from "react-router-dom";

// Decorative inline SVG watch (no external image needed). Swap for a real photo anytime.
function WatchIllustration() {
  return (
    <svg viewBox="0 0 400 400" className="mx-auto w-full max-w-md drop-shadow-[0_20px_60px_rgba(201,162,75,0.25)]" role="img" aria-label="Illustration of a luxury watch">
      <defs>
        <radialGradient id="face" cx="50%" cy="40%" r="70%">
          <stop offset="0%" stopColor="#2a2a2e" />
          <stop offset="100%" stopColor="#0b0b0c" />
        </radialGradient>
        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e3c77d" />
          <stop offset="100%" stopColor="#a8832f" />
        </linearGradient>
      </defs>
      <rect x="150" y="0" width="100" height="400" fill="#1c1c1f" />
      <circle cx="200" cy="200" r="170" fill="url(#gold)" />
      <circle cx="200" cy="200" r="154" fill="#0b0b0c" />
      <circle cx="200" cy="200" r="146" fill="url(#face)" />
      {Array.from({ length: 12 }).map((_, i) => (
        <line
          key={i}
          x1="200"
          y1="64"
          x2="200"
          y2={i % 3 === 0 ? 92 : 80}
          stroke="#c9a24b"
          strokeWidth={i % 3 === 0 ? 5 : 2.5}
          strokeLinecap="round"
          transform={`rotate(${i * 30} 200 200)`}
        />
      ))}
      <text x="200" y="150" textAnchor="middle" fontSize="14" letterSpacing="4" fill="#e3c77d" fontFamily="serif">BAMBOO WATCH</text>
      <line x1="200" y1="200" x2="200" y2="125" stroke="#fff" strokeWidth="7" strokeLinecap="round" transform="rotate(305 200 200)" />
      <line x1="200" y1="200" x2="200" y2="88" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" transform="rotate(60 200 200)" />
      <g className="animate-[spin_60s_linear_infinite] motion-reduce:animate-none" style={{ transformOrigin: "200px 200px" }}>
        <line x1="200" y1="220" x2="200" y2="78" stroke="#c9a24b" strokeWidth="2" strokeLinecap="round" />
      </g>
      <circle cx="200" cy="200" r="8" fill="url(#gold)" />
    </svg>
  );
}

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-ink via-charcoal to-ink text-white">
      <div className="container-x grid items-center gap-10 py-16 md:grid-cols-2 lg:py-24">
        <div className="text-center md:text-left">
          <p className="text-xs uppercase tracking-[0.4em] text-gold">New season collection</p>
          <h1 className="mt-4 font-serif text-5xl font-semibold leading-tight sm:text-6xl lg:text-7xl">
            TIMELESS <span className="text-gold">ELEGANCE</span>
          </h1>
          <p className="mx-auto mt-6 max-w-md text-gray-400 md:mx-0">
            Discover watches that mark every moment in style. Classic design and modern engineering, delivered to your door across Nepal.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row md:justify-start">
            <Link to="/shop" className="btn-gold">Shop Now</Link>
            <Link to="/collections" className="btn-outline text-white">Explore Collection</Link>
          </div>
        </div>
        <WatchIllustration />
      </div>
    </section>
  );
}
