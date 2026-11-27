import { useCallback, useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import api, { getErrorMessage } from "../../api/client";
import Spinner from "../../components/Spinner";
import { PageTitle } from "../../components/admin/ui";
import { useToast } from "../../context/ToastContext";

export default function AdminMessages() {
  const toast = useToast();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api
      .get("/admin/messages")
      .then((r) => setMessages(r.data.messages))
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const remove = async (m) => {
    if (!window.confirm("Delete this message?")) return;
    try {
      await api.delete(`/admin/messages/${m._id}`);
      toast.success("Message deleted");
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <>
      <PageTitle title="Messages" />
      {loading && <Spinner />}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && !error && messages.length === 0 && <p className="text-gray-500">No messages yet.</p>}
      <div className="space-y-4">
        {messages.map((m) => (
          <article key={m._id} className="border border-gray-200 p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-semibold">{m.name}</p>
                <a href={`mailto:${m.email}`} className="text-sm text-gold-dark hover:underline">{m.email}</a>
                <p className="text-xs text-gray-400">{new Date(m.createdAt).toLocaleString("en-GB")}</p>
              </div>
              <button onClick={() => remove(m)} aria-label="Delete message" className="p-2 text-gray-400 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm text-gray-700">{m.message}</p>
          </article>
        ))}
      </div>
    </>
  );
}
