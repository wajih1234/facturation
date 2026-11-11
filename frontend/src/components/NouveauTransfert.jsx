import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import { libelleUnite } from "../utils/unites";

const champ =
  "w-full rounded-lg border-2 border-slate-500 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-300";
const champLecture =
  "w-full rounded-lg border-2 border-slate-400 bg-slate-200 px-3 py-2 text-sm text-slate-700";
const etiquette = "mb-1 block text-sm font-medium text-slate-700";

// French messages for the browser's built-in validation
const messageFrancais = (message) => ({
  onInvalid: (e) => e.target.setCustomValidity(message),
  onInput: (e) => e.target.setCustomValidity(""),
});

export default function NouveauTransfert() {
  const navigate = useNavigate();
  const [stocks, setStocks] = useState([]);
  const [emplacements, setEmplacements] = useState([]);
  const [ligneId, setLigneId] = useState("");
  const [destination, setDestination] = useState("");
  const [quantite, setQuantite] = useState(1);
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);

  useEffect(() => {
    const charger = async () => {
      try {
        const [s, e] = await Promise.all([
          api.get("/transferts/stocks"),
          api.get("/transferts/emplacements"),
        ]);
        setStocks(s.data.filter((x) => x.emplacement && x.article));
        setEmplacements(e.data);
      } catch (err) {
        setErreur(err.response?.data?.message || "Erreur de chargement");
      }
    };
    charger();
  }, []);

  const ligne = stocks.find((s) => s._id === ligneId);
  const destinations = emplacements.filter((e) => e._id !== ligne?.emplacement._id);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur("");
    setChargement(true);
    try {
      await api.post("/transferts", {
        article: ligne.article._id,
        source: ligne.emplacement._id,
        destination,
        quantite: Number(quantite),
      });
      navigate("/transferts");
    } catch (err) {
      setErreur(err.response?.data?.message || "Une erreur est survenue");
    } finally {
      setChargement(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-3xl px-6 py-8">
        <h1 className="mb-6 text-2xl font-bold text-slate-900">Nouveau transfert</h1>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border-2 border-slate-600 bg-slate-100 p-6 shadow-lg"
        >
          <div>
            <label className={etiquette}>Article et emplacement sortie</label>
            <select
              value={ligneId}
              onChange={(e) => {
                setLigneId(e.target.value);
                setDestination("");
              }}
              required
              {...messageFrancais("Veuillez choisir un article et son emplacement")}
              className={champ}
            >
              <option value="">Choisir...</option>
              {stocks.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.article.code} – {s.article.designation} · {s.emplacement.nom} ({s.quantite}{" "}
                  {libelleUnite(s.article.unite)} en stock)
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className={etiquette}>Emplacement destination</label>
              <select
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                required
                disabled={!ligne}
                {...messageFrancais("Veuillez choisir l'emplacement de destination")}
                className={champ}
              >
                <option value="">Choisir...</option>
                {destinations.map((e) => (
                  <option key={e._id} value={e._id}>
                    {e.nom}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={etiquette}>Quantité à transférer</label>
              <input
                type="number"
                min="1"
                max={ligne?.quantite}
                step="1"
                value={quantite}
                onChange={(e) => setQuantite(e.target.value)}
                onInvalid={(e) => {
                  const t = e.target;
                  if (t.validity.rangeOverflow) {
                    t.setCustomValidity(`Stock insuffisant : maximum ${t.max} à cet emplacement`);
                  } else if (t.validity.rangeUnderflow) {
                    t.setCustomValidity("La quantité doit être au moins 1");
                  } else if (t.validity.valueMissing) {
                    t.setCustomValidity("Veuillez saisir une quantité");
                  } else {
                    t.setCustomValidity("Quantité invalide");
                  }
                }}
                onInput={(e) => e.target.setCustomValidity("")}
                required
                className={champ}
              />
            </div>
            <div>
              <label className={etiquette}>Unité de mesure</label>
              <div className={champLecture}>
                {ligne ? libelleUnite(ligne.article.unite) : "—"}
              </div>
            </div>
          </div>

          {erreur && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{erreur}</p>
          )}

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={chargement}
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {chargement ? "Transfert..." : "Transférer"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/transferts")}
              className="rounded-lg border-2 border-slate-500 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}