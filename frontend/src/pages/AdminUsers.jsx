import { useEffect, useState } from "react";
import api from "../api/api";
import UserModal from "../components/UserModal";
import { useNavigate } from "react-router-dom";


export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [editingUser, setEditingUser] = useState(null);


  const navigate = useNavigate();

  const fetchUsers = async () => {
    try {
      const { data } = await api.get("/users");
      setUsers(data);
    } catch (err) {
      setError(err.response?.data?.message || "Erreur de chargement");
    } finally {
      setLoading(false);
    }
  };
    const handleCreate = async (body) => {
    await api.post("/users", body);
    await fetchUsers();
  };

    const handleUpdate = async (body) => {
    await api.put(`/users/${editingUser._id}`, body);
    await fetchUsers();
  };

  const handleDelete = async (u) => {
    if (!window.confirm(`Supprimer l'utilisateur ${u.email} ?`)) return;
    try {
      await api.delete(`/users/${u._id}`);
      await fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de la suppression");
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-6 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Utilisateurs</h1>
            <p className="text-sm text-slate-500">
              Gérez les comptes qui ont accès à la facturation
            </p>
          </div>
          <div className="flex gap-2">
  <button
    onClick={() => navigate("/admin/emplacements")}
    className="rounded-lg border-2 border-slate-500 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
  >
    Emplacements
  </button>
  <button
    onClick={() => navigate("/admin/clients")}
    className="rounded-lg border-2 border-slate-500 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
  >
    Clients
  </button>
  <button
    onClick={() => setShowCreate(true)}
    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
  >
    + Ajouter un utilisateur
  </button>
</div>
        </div>

        {error && (
          <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="overflow-hidden rounded-2xl bg-white shadow">
          {loading ? (
            <p className="p-6 text-sm text-slate-500">Chargement...</p>
          ) : users.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">
              Aucun utilisateur pour le moment.
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  <th className="px-6 py-3 font-semibold">Email</th>
                  <th className="px-6 py-3 font-semibold">Types</th>
                  <th className="px-6 py-3 font-semibold">Créé le</th>
                  <th className="px-6 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="border-t border-slate-100">
                    <td className="px-6 py-4 text-slate-900">{u.email}</td>
                                        <td className="px-6 py-4">
                      <div className="flex gap-1">
                        {(u.typesUtilisateur || []).map((t) => (
                          <span
                            key={t}
                            className="rounded bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {new Date(u.createdAt).toLocaleDateString("fr-FR")}
                    </td>
                                      <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => setEditingUser(u)}
                        className="mr-2 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        Modifier
                      </button>
                      <button
                        onClick={() => handleDelete(u)}
                        className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                      >
                        Supprimer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
       {showCreate && (
        <UserModal
          onClose={() => setShowCreate(false)}
          onSubmit={handleCreate}
        />
      )}
       {editingUser && (
        <UserModal
          user={editingUser}
          onClose={() => setEditingUser(null)}
          onSubmit={handleUpdate}
        />
      )}
    </div>
  );
}