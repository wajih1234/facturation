import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import { libelleUnite } from "../utils/unites";

const dateFr = (d) => (d ? new Date(d).toLocaleDateString("fr-FR") : "—");

export default function Prets() {
  const navigate = useNavigate();
  const [prets, setPrets] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  const charger = async () => {
    try {
      const { data } = await api.get("/prets");
      setPrets(data);
    } catch (err) {
      setErreur(err.response?.data?.message || "Erreur de chargement");
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    charger();
  }, []);

  const marquerRendu = async (id) => {
    setErreur("");
    try {
      await api.patch(`/prets/${id}/retour`);
      charger();
    } catch (err) {
      setErreur(err.response?.data?.message || "Une erreur est survenue");
    }
  };

  return (
    <div className="flex h-full flex-col overflow-hidden bg-slate-50">
      <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col px-6 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Prêts</h1>
            <p className="text-sm text-slate-500">Suivez les articles prêtés et leur retour</p>
          </div>
          <button
            onClick={() => navigate("/prets/nouveau")}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            + Nouveau prêt
          </button>
        </div>

        {erreur && (
          <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{erreur}</p>
        )}

        <div className="min-h-0 overflow-auto rounded-2xl bg-white shadow">
          {chargement ? (
            <p className="p-6 text-sm text-slate-500">Chargement...</p>
          ) : prets.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">Aucun prêt pour le moment.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 z-10 bg-slate-100 text-slate-600">
                <tr>
                  <th className="px-6 py-3 font-semibold">Article</th>
                  <th className="px-6 py-3 font-semibold">Emprunteur</th>
                  <th className="px-6 py-3 text-right font-semibold">Qté</th>
                  <th className="px-6 py-3 font-semibold">Prêté le</th>
                  <th className="px-6 py-3 font-semibold">Retour prévu</th>
                  <th className="px-6 py-3 font-semibold">Statut</th>
                  <th className="px-6 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {prets.map((p) => (
                  <tr key={p._id} className="border-t border-slate-100">
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {p.article?.code} – {p.article?.designation}
                    </td>
                    <td className="px-6 py-4 text-slate-700">{p.emprunteur}</td>
                    <td className="px-6 py-4 text-right text-slate-700">
                      {p.quantite} {libelleUnite(p.article?.unite)}
                    </td>
                    <td className="px-6 py-4 text-slate-500">{dateFr(p.datePret)}</td>
                    <td className="px-6 py-4 text-slate-500">{dateFr(p.dateRetourPrevue)}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          p.statut === "rendu"
                            ? "bg-green-100 text-green-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {p.statut === "rendu" ? "Rendu" : "En cours"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {p.statut === "en_cours" && (
                        <button
                          onClick={() => marquerRendu(p._id)}
                          className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                        >
                          Marquer rendu
                        </button>
                      )}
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