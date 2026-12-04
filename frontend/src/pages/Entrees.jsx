import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import { libelleUnite } from "../utils/unites";

export default function Entrees() {
  const navigate = useNavigate();
  const [entrees, setEntrees] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    const charger = async () => {
      try {
        const { data } = await api.get("/entrees");
        setEntrees(data);
      } catch (err) {
        setErreur(err.response?.data?.message || "Erreur de chargement");
      } finally {
        setChargement(false);
      }
    };
    charger();
  }, []);

  return (
    <div className="flex h-full flex-col overflow-hidden bg-slate-50">
      <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col px-6 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Entrées</h1>
            <p className="text-sm text-slate-500">
              Articles et stock reçu (mis à jour à chaque entrée)
            </p>
          </div>
          <button
            onClick={() => navigate("/entrees/nouveau")}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            + Nouvelle entrée
          </button>
        </div>

        {erreur && (
          <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{erreur}</p>
        )}

        <div className="min-h-0 overflow-auto rounded-2xl bg-white shadow">
          {chargement ? (
            <p className="p-6 text-sm text-slate-500">Chargement...</p>
          ) : entrees.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">Aucune entrée pour le moment.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 z-10 bg-slate-100 text-slate-600">
                <tr>
                  <th className="px-6 py-3 font-semibold">Dernière mise à jour</th>
                  <th className="px-6 py-3 font-semibold">Code</th>
                  <th className="px-6 py-3 font-semibold">Désignation</th>
                  <th className="px-6 py-3 text-right font-semibold">Prix d'achat moyen (HT)</th>
                  <th className="px-6 py-3 text-right font-semibold">Quantité</th>
                  <th className="px-6 py-3 text-right font-semibold">Valeur (HT)</th>
                </tr>
              </thead>
              <tbody>
                {entrees.map((e) => (
                  <tr key={e._id} className="border-t border-slate-100">
                    <td className="px-6 py-4 text-slate-500">
                      {new Date(e.updatedAt || e.createdAt).toLocaleDateString("fr-FR")}
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-900">{e.code}</td>
                    <td className="px-6 py-4 text-slate-700">{e.designation}</td>
                    <td className="px-6 py-4 text-right text-slate-700">
                      {Number(e.prixAchat || 0).toFixed(3)}
                    </td>
                    <td className="px-6 py-4 text-right font-semibold text-slate-900">
                      {e.quantite || 0} {libelleUnite(e.unite)}
                    </td>
                    <td className="px-6 py-4 text-right text-slate-700">
                      {(Number(e.prixAchat || 0) * Number(e.quantite || 0)).toFixed(3)}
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