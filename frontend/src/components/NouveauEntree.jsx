import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

const champ =
  "w-full rounded-lg border-2 border-slate-500 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-300";
const etiquette = "mb-1 block text-sm font-medium text-slate-700";

export default function NouveauEntree() {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [prixAchat, setPrixAchat] = useState("");
  const [quantite, setQuantite] = useState(1);
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);
  const [articles, setArticles] = useState([]);
  const [emplacements, setEmplacements] = useState([]);
  const [emplacement, setEmplacement] = useState(""); // vide = Dépôt principal

  // On charge les articles existants pour proposer leurs codes
  useEffect(() => {
    const charger = async () => {
      try {
        const { data } = await api.get("/entrees");
        setArticles(data);
      } catch (err) {
        setErreur(err.response?.data?.message || "Erreur de chargement des articles");
      }
    };
    charger();
  }, []);

    // On charge les emplacements pour laisser le choix (facultatif)
  useEffect(() => {
    const chargerEmplacements = async () => {
      try {
        const { data } = await api.get("/transferts/emplacements");
        setEmplacements(data);
      } catch {
        // si la liste n'est pas disponible, l'entrée ira dans le Dépôt principal
      }
    };
    chargerEmplacements();
  }, []);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur("");
    setChargement(true);
    try {
      await api.post("/entrees", {
        code: code.trim().toUpperCase(),
        prixAchat: Number(prixAchat),
        quantite: Number(quantite),
        emplacement: emplacement.trim() || undefined,
      });
      navigate("/entrees");
    } catch (err) {
      setErreur(err.response?.data?.message || "Une erreur est survenue");
    } finally {
      setChargement(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-3xl px-6 py-8">
        <h1 className="mb-6 text-2xl font-bold text-slate-900">Nouvelle entrée</h1>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border-2 border-slate-600 bg-slate-100 p-6 shadow-lg"
        >
          <div>
            <label className={etiquette}>Code article</label>
            <input
              type="text"
              value={code}
              list="codes-articles"
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="Ex : ART001"
              pattern="[A-Za-z0-9]+"
              title="Lettres et chiffres uniquement"
              required
              className={champ}
            />
            <datalist id="codes-articles">
              {articles.map((a) => (
                <option key={a._id} value={a.code}>
                  {a.designation}
                </option>
              ))}
            </datalist>
          </div>
                      <div>
            <label className={etiquette}>Emplacement</label>
            <input
              type="text"
              list="liste-emplacements"
              value={emplacement}
              onChange={(e) => setEmplacement(e.target.value)}
              placeholder="Dépôt principal (par défaut)"
              className={champ}
            />
            <datalist id="liste-emplacements">
              {emplacements.map((e) => (
                <option key={e._id} value={e.nom} />
              ))}
            </datalist>
            {emplacements.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {emplacements.map((e) => (
                  <button
                    key={e._id}
                    type="button"
                    onClick={() => setEmplacement(e.nom)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                      emplacement === e.nom
                        ? "border-indigo-600 bg-indigo-600 text-white"
                        : "border-slate-400 bg-white text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {e.nom}
                  </button>
                ))}
              </div>
            )}
            <p className="mt-1 text-xs text-slate-500">
              Laisse vide pour le Dépôt principal. Un nouveau nom crée l'emplacement.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={etiquette}>Prix d'achat (HT)</label>
              <input
                type="number"
                min="0"
                step="0.001"
                value={prixAchat}
                onChange={(e) => setPrixAchat(e.target.value)}
                placeholder="0.000"
                required
                className={champ}
              />
            </div>
            <div>
              <label className={etiquette}>Quantité</label>
              <input
                type="number"
                min="1"
                step="1"
                value={quantite}
                onChange={(e) => setQuantite(e.target.value)}
                required
                className={champ}
              />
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
              {chargement ? "Enregistrement..." : "Enregistrer l'entrée"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/entrees")}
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