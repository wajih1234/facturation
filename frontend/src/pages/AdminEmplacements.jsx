import { useEffect, useState } from "react";
import api from "../api/api";
import { useNavigate } from "react-router-dom";

export default function AdminEmplacements() {
  const [emplacements, setEmplacements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [nom, setNom] = useState("");
  const [error, setError] = useState("");
const navigate = useNavigate();
  const fetchEmplacements = async () => {
    try {
      const { data } = await api.get("/users/emplacements");
      setEmplacements(data);
    } catch (err) {
      setError(err.response?.data?.message || "Erreur de chargement");
    } finally {
      setLoading(false);
    }
  };
const handleDelete = async (e) => {
  if (!window.confirm(`Supprimer l'emplacement ${e.nom} ?`)) return;
  try {
    await api.delete(`/users/emplacements/${e._id}`);
    await fetchEmplacements();
  } catch (err) {
    setError(err.response?.data?.message || "Erreur lors de la suppression");
  }
};
const handleAdd = async (e) => {
  e.preventDefault();
  setError("");
  try {
    await api.post("/users/emplacements", { nom });
    setNom("");
    await fetchEmplacements();
  } catch (err) {
    setError(err.response?.data?.message || "Une erreur est survenue");
  }
};
  useEffect(() => {
    fetchEmplacements();
  }, []);

  return (
     <div className="min-h-screen bg-slate-50">
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="mb-6">
  <button
    onClick={() => navigate("/admin")}
    className="mb-3 flex items-center gap-1 text-sm font-medium text-slate-600 transition hover:text-indigo-600"
  >
    <span className="text-lg">←</span> Retour aux utilisateurs
  </button>
  <h1 className="text-2xl font-bold text-slate-900">Emplacements</h1>
  <p className="text-sm text-slate-500">
    Gérez les emplacements utilisés pour les transferts
  </p>
</div>
      <form onSubmit={handleAdd} className="mb-6 flex max-w-md gap-2">
  <input
    type="text"
    value={nom}
    onChange={(e) => setNom(e.target.value)}
    placeholder="Nouvel emplacement"
    required
    className="w-full rounded-lg border-2 border-slate-500 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-300"
  />
  <button
    type="submit"
className="shrink-0 whitespace-nowrap rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"  >
    + Ajouter
  </button>
</form>

      {error && (
        <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="overflow-hidden rounded-2xl bg-white shadow">
        {loading ? (
          <p className="p-6 text-sm text-slate-500">Chargement...</p>
        ) : emplacements.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">
            Aucun emplacement pour le moment.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                <th className="px-6 py-3 font-semibold">Nom</th>
                <th className="px-6 py-3 font-semibold">Créé le</th>
                <th className="px-6 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {emplacements.map((e) => (
                <tr key={e._id} className="border-t border-slate-100">
                  <td className="px-6 py-4 text-slate-900">{e.nom}</td>
                  <td className="px-6 py-4 text-slate-500">
                    {new Date(e.createdAt).toLocaleDateString("fr-FR")}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleDelete(e)}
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
  </div>
  );
}