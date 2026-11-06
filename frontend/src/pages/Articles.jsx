import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

const montant = (n) => `${Number(n || 0).toFixed(3)} DT`;

const champ =
  "w-full rounded-lg border-2 border-slate-500 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-300";

export default function Articles() {
  const navigate = useNavigate();
  const [articles, setArticles] = useState([]);
  const [recherche, setRecherche] = useState("");
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    const charger = async () => {
      try {
        const { data } = await api.get("/articles");
        setArticles(data);
      } catch (err) {
        setErreur(err.response?.data?.message || "Erreur de chargement");
      } finally {
        setChargement(false);
      }
    };
    charger();
  }, []);
    const handleSupprimer = async (a) => {
    if (!window.confirm(`Supprimer l'article ${a.code} (${a.designation}) et son stock ?`)) return;
    setErreur("");
    try {
      await api.delete(`/articles/${a._id}`);
      setArticles((prev) => prev.filter((x) => x._id !== a._id));
    } catch (err) {
      setErreur(err.response?.data?.message || "Erreur lors de la suppression");
    }
  };

  const terme = recherche.trim().toLowerCase();
  const articlesFiltres = articles.filter(
    (a) =>
      a.code.toLowerCase().includes(terme) ||
      a.designation.toLowerCase().includes(terme)
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-6 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Articles</h1>
            <p className="text-sm text-slate-500">
              Gérez vos articles et leur quantité en stock
            </p>
          </div>
          <button
            onClick={() => navigate("/articles/nouveau")}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            + Nouvel article
          </button>
        </div>

        <div className="mb-4 max-w-sm">
          <input
            type="text"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Rechercher par code ou désignation"
            className={champ}
          />
        </div>

        {erreur && (
          <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
            {erreur}
          </p>
        )}

        <div className="overflow-x-auto rounded-2xl bg-white shadow">
          {chargement ? (
            <p className="p-6 text-sm text-slate-500">Chargement...</p>
          ) : articlesFiltres.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">
              {articles.length === 0
                ? "Aucun article pour le moment."
                : "Aucun article ne correspond à la recherche."}
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  <th className="px-6 py-3 font-semibold">Code</th>
                  <th className="px-6 py-3 font-semibold">Désignation</th>
                  <th className="px-6 py-3 text-right font-semibold">Prix achat HT</th>
                  <th className="px-6 py-3 text-right font-semibold">Prix vente HT</th>
                  <th className="px-6 py-3 text-right font-semibold">TVA</th>
                  <th className="px-6 py-3 text-right font-semibold">Stock</th>
                  <th className="px-6 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {articlesFiltres.map((a) => (
                  <tr key={a._id} className="border-t border-slate-100">
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {a.code}
                    </td>
                    <td className="px-6 py-4 text-slate-700">{a.designation}</td>
                    <td className="px-6 py-4 text-right text-slate-700">
                      {montant(a.prixAchat)}
                    </td>
                    <td className="px-6 py-4 text-right text-slate-700">
                      {montant(a.prixVente)}
                    </td>
                    <td className="px-6 py-4 text-right text-slate-500">
                      {a.tauxTVA} %
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          a.quantite === 0
                            ? "bg-red-100 text-red-700"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {a.quantite}
                      </span>
                    </td>
                                        <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleSupprimer(a)}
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