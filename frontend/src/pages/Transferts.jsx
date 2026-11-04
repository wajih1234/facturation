import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

const champ =
  "w-full rounded-lg border-2 border-slate-500 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-300";

export default function Transferts() {
  const navigate = useNavigate();
  const [transferts, setTransferts] = useState([]);
  const [emplacements, setEmplacements] = useState([]);
  const [nom, setNom] = useState("");
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  const charger = async () => {
    try {
      const [t, e] = await Promise.all([
        api.get("/transferts"),
        api.get("/transferts/emplacements"),
      ]);
      setTransferts(t.data);
      setEmplacements(e.data);
    } catch (err) {
      setErreur(err.response?.data?.message || "Erreur de chargement");
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    charger();
  }, []);

  const ajouterEmplacement = async (e) => {
    e.preventDefault();
    setErreur("");
    try {
      await api.post("/transferts/emplacements", { nom });
      setNom("");
      charger();
    } catch (err) {
      setErreur(err.response?.data?.message || "Une erreur est survenue");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-6 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Transferts</h1>
            <p className="text-sm text-slate-500">
              Déplacez des articles d'un emplacement à un autre
            </p>
          </div>
          <button
            onClick={() => navigate("/transferts/nouveau")}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            + Nouveau transfert
          </button>
        </div>

        <form
          onSubmit={ajouterEmplacement}
          className="mb-6 rounded-2xl border-2 border-slate-600 bg-slate-100 p-4 shadow"
        >
          <p className="mb-2 text-sm font-bold text-slate-900">
            Emplacements : {emplacements.length === 0 ? "aucun" : emplacements.map((e) => e.nom).join(", ")}
          </p>
          <div className="flex max-w-md gap-2">
            <input
              type="text"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              placeholder="Nouvel emplacement"
              required
              className={champ}
            />
            <button
              type="submit"
              className="rounded-lg border-2 border-slate-500 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Ajouter
            </button>
          </div>
        </form>

        {erreur && (
          <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{erreur}</p>
        )}

        <div className="overflow-x-auto rounded-2xl bg-white shadow">
          {chargement ? (
            <p className="p-6 text-sm text-slate-500">Chargement...</p>
          ) : transferts.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">Aucun transfert pour le moment.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  <th className="px-6 py-3 font-semibold">Date</th>
                  <th className="px-6 py-3 font-semibold">Article</th>
                  <th className="px-6 py-3 font-semibold">De</th>
                  <th className="px-6 py-3 font-semibold">Vers</th>
                  <th className="px-6 py-3 text-right font-semibold">Quantité</th>
                </tr>
              </thead>
              <tbody>
                {transferts.map((t) => (
                  <tr key={t._id} className="border-t border-slate-100">
                    <td className="px-6 py-4 text-slate-500">
                      {new Date(t.createdAt).toLocaleDateString("fr-FR")}
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {t.article?.code} – {t.article?.designation}
                    </td>
                    <td className="px-6 py-4 text-slate-700">{t.source?.nom}</td>
                    <td className="px-6 py-4 text-slate-700">{t.destination?.nom}</td>
                    <td className="px-6 py-4 text-right font-semibold text-slate-900">
                      {t.quantite}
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