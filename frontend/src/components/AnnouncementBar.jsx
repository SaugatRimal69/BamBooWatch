import { Link } from "react-router-dom";
import { FREE_SHIPPING_THRESHOLD } from "../utils/constants";
import { formatNPR } from "../utils/format";

export default function AnnouncementBar() {
  return (
    <div className="bg-ink px-4 py-2 text-center text-xs tracking-wide text-gold-light sm:text-sm">
      Free shipping on orders over {formatNPR(FREE_SHIPPING_THRESHOLD)} · Cash on Delivery available ·{" "}
      <Link to="/shop" className="underline underline-offset-2 hover:text-white">
        Shop now
      </Link>
    </div>
  );
}
