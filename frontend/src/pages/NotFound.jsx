import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="container-x py-24 text-center">
      <p className="text-xs uppercase tracking-[0.4em] text-gold">Error 404</p>
      <h1 className="mt-3 font-serif text-5xl">Page not found</h1>
      <p className="mt-3 text-gray-500">The page you are looking for does not exist or has moved.</p>
      <Link to="/" className="btn-gold mt-8">Back to home</Link>
    </div>
  );
}
