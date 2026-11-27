import { useCallback, useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import api, { getErrorMessage } from "../../api/client";
import Spinner from "../../components/Spinner";
import { PageTitle, TableWrap, Th, Td, selectCls } from "../../components/admin/ui";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

export default function AdminUsers() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api
      .get("/admin/users")
      .then((r) => setUsers(r.data.users))
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const setRole = async (u, role) => {
    if (role === "admin" && !window.confirm(`Give admin access to ${u.name}?`)) return;
    try {
      await api.put(`/admin/users/${u._id}/role`, { role });
      toast.success("Role updated");
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const remove = async (u) => {
    if (!window.confirm(`Delete ${u.name} (${u.email})? This cannot be undone.`)) return;
    try {
      await api.delete(`/admin/users/${u._id}`);
      toast.success("User deleted");
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <>
      <PageTitle title="Users" />
      {loading && <Spinner />}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && !error && (
        <TableWrap>
          <thead className="bg-gray-50"><tr><Th>Name</Th><Th>Email</Th><Th>Phone</Th><Th>Joined</Th><Th>Role</Th><Th className="text-right">Actions</Th></tr></thead>
          <tbody className="divide-y divide-gray-100">
            {users.map((u) => {
              const self = u._id === me.id;
              return (
                <tr key={u._id}>
                  <Td className="font-medium">{u.name}{self && <span className="ml-2 text-xs text-gray-400">(you)</span>}</Td>
                  <Td>{u.email}</Td>
                  <Td>{u.phone || "-"}</Td>
                  <Td>{new Date(u.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</Td>
                  <Td>
                    <select value={u.role} disabled={self} onChange={(e) => setRole(u, e.target.value)} aria-label={`Role for ${u.name}`} className={selectCls}>
                      <option value="user">user</option>
                      <option value="admin">admin</option>
                    </select>
                  </Td>
                  <Td className="text-right">
                    <button onClick={() => remove(u)} disabled={self} aria-label={`Delete ${u.name}`} className="p-2 text-gray-500 hover:text-red-600 disabled:opacity-30"><Trash2 className="h-4 w-4" /></button>
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      )}
    </>
  );
}
