import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../api/client";
import Spinner from "../components/Spinner";
import { useCart } from "../context/CartContext";

// Landing page after Khalti / eSewa redirect the customer back to the shop.
// Nothing in the URL is trusted: we only forward it to our server, which asks the gateway.
export default function PaymentResult() {
  const { provider, orderId } = useParams();
  const { search } = useLocation();
  const navigate = useNavigate();
  const { clear } = useCart();
  const [state, setState] = useState("checking"); // checking | pending | failed | error
  const [error, setError] = useState("");
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return; // avoid a double call in React StrictMode
    started.current = true;

    api
      .post(`/payments/${provider}/verify`, { orderId, query: Object.fromEntries(new URLSearchParams(search)) })
      .then(({ data }) => {
        const { paymentStatus } = data.order;
        if (paymentStatus === "paid") {
          clear();
          navigate(`/order/${orderId}`, { replace: true });
        } else setState(paymentStatus === "failed" ? "failed" : "pending");
      })
      .catch((e) => {
        setError(getErrorMessage(e));
        setState("error");
      });
  }, [provider, orderId, search, clear, navigate]);

  if (state === "checking") return <Spinner label="Confirming your payment..." />;

  const messages = {
    pending: ["Payment is still processing", "We have not received confirmation yet. Check your order in a few minutes."],
    failed: ["Payment was not completed", "You have not been charged and the order was cancelled. Your cart is still saved."],
    error: ["We could not confirm your payment", error || "Please check My Account before paying again."],
  };
  const [title, text] = messages[state];

  return (
    <div className="container-x py-24 text-center">
      <h1 className="font-serif text-4xl">{title}</h1>
      <p className="mx-auto mt-3 max-w-md text-gray-600">{text}</p>
      <div className="mt-8 flex justify-center gap-3">
        {state === "failed" ? (
          <Link to="/checkout" className="btn-gold">Try again</Link>
        ) : (
          <Link to="/profile" className="btn-gold">My orders</Link>
        )}
        <Link to="/shop" className="btn-outline text-charcoal">Continue shopping</Link>
      </div>
    </div>
  );
}
