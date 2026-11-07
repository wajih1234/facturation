import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import { useAuth } from "../context/AuthContext";
import { telechargerPdf } from "../api/telechargerPdf";

const TAUX_TVA = [0, 7, 13, 19];
const ligneVide = () => ({
  designation: "",
  quantite: 1,
  prixUnitaireHT: 0,
  remise: 0,
  tauxTVA: 19,
});
const montant = (n) => `${Number(n || 0).toFixed(3)} DT`;

const champ =
  "w-full rounded-lg border-2 border-slate-500 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-300";

export default function NouveauDocument() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [type, setType] = useState("facture");
  const [client, setClient] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [lignes, setLignes] = useState([ligneVide()]);
  const [articles, setArticles] = useState([]);
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);

  // Load the articles used for suggestions
  useEffect(() => {
    const charger = async () => {
      try {
        const { data } = await api.get("/invoices/articles");
        setArticles(data);
      } catch (err) {
        // not blocking: the user can still type the designation by hand
        console.error(err);
      }
    };
    charger();
  }, []);

  const modifierLigne = (index, nom, valeur) => {
    setLignes((prev) =>
      prev.map((l, i) => (i === index ? { ...l, [nom]: valeur } : l))
    );
  };

  // When the designation (or an article code) matches an article,
  // fill in the price and the VAT rate automatically
  const choisirDesignation = (index, valeur) => {
    const texte = valeur.trim();
    const article = articles.find(
      (a) => a.designation === texte || a.code === texte.toUpperCase()
    );
    setLignes((prev) =>
      prev.map((l, i) => {
        if (i !== index) return l;
        if (!article) return { ...l, designation: valeur };
        return {
          ...l,
          designation: article.designation,
          prixUnitaireHT: article.prixVente,
          tauxTVA: article.tauxTVA,
        };
      })
    );
  };

  const ajouterLigne = () => setLignes((prev) => [...prev, ligneVide()]);
  const supprimerLigne = (index) =>
    setLignes((prev) => prev.filter((_, i) => i !== index));

  // Aperçu des totaux (le serveur recalcule tout à l'enregistrement)
  let totalHT = 0;
  let totalTVA = 0;
  lignes.forEach((l) => {
    const ht =
      Number(l.quantite) * Number(l.prixUnitaireHT) * (1 - Number(l.remise) / 100);
    totalHT += ht;
    totalTVA += (ht * Number(l.tauxTVA)) / 100;
  });
  const totalTTC = totalHT + totalTVA;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur("");
    setChargement(true);
    try {
      const { data } = await api.post("/invoices", { type, client, date, lignes });
      await telechargerPdf(data);
      navigate("/invoices");
    } catch (err) {
      setErreur(err.response?.data?.message || "Une erreur est survenue");
    } finally {
      setChargement(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-5xl px-6 py-8">
        <h1 className="mb-6 text-2xl font-bold text-slate-900">Nouveau document</h1>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border-2 border-slate-600 bg-slate-100 p-6 shadow-lg"
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className={champ}
              >
                <option value="facture">Facture</option>
                <option value="devis">Devis</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Client</label>
              <input
                type="text"
                value={client}
                onChange={(e) => setClient(e.target.value)}
                placeholder="Nom du client"
                required
                className={champ}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className={champ}
              />
            </div>
          </div>

          <div>
            <h2 className="mb-2 text-sm font-bold text-slate-900">Lignes</h2>

            <div className="mb-1 hidden grid-cols-12 gap-2 text-xs text-slate-500 sm:grid">
              <span className="col-span-3">Désignation</span>
              <span className="col-span-2">Qté</span>
              <span className="col-span-2">PU HT</span>
              <span className="col-span-2">Remise %</span>
              <span className="col-span-2">TVA %</span>
              <span className="col-span-1"></span>
            </div>

            <div className="space-y-2">
              {lignes.map((l, i) => (
                <div key={i} className="grid grid-cols-12 gap-2">
                  <input
                    type="text"
                    list="liste-articles"
                    placeholder="Désignation ou code"
                    value={l.designation}
                    onChange={(e) => choisirDesignation(i, e.target.value)}
                    required
                    className={`${champ} col-span-12 sm:col-span-3`}
                  />
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={l.quantite}
                    onChange={(e) => modifierLigne(i, "quantite", e.target.value)}
                    required
                    className={`${champ} col-span-4 sm:col-span-2`}
                  />
                  <input
                    type="number"
                    min="0"
                    step="0.001"
                    value={l.prixUnitaireHT}
                    onChange={(e) => modifierLigne(i, "prixUnitaireHT", e.target.value)}
                    required
                    className={`${champ} col-span-4 sm:col-span-2`}
                  />
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="any"
                    value={l.remise}
                    onChange={(e) => modifierLigne(i, "remise", e.target.value)}
                    className={`${champ} col-span-3 sm:col-span-2`}
                  />
                  <select
                    value={l.tauxTVA}
                    onChange={(e) => modifierLigne(i, "tauxTVA", e.target.value)}
                    className={`${champ} col-span-9 sm:col-span-2`}
                  >
                    {TAUX_TVA.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => supprimerLigne(i)}
                    disabled={lignes.length === 1}
                    className="col-span-4 rounded-lg border-2 border-red-400 text-sm font-bold text-red-600 hover:bg-red-50 disabled:opacity-30 sm:col-span-1"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={ajouterLigne}
              className="mt-3 rounded-lg border-2 border-slate-500 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              + Ajouter une ligne
            </button>
          </div>

          <div className="ml-auto max-w-xs space-y-1 text-right text-sm">
            <p className="text-slate-600">Total HT {montant(totalHT)}</p>
            <p className="text-slate-600">TVA {montant(totalTVA)}</p>
            <p className="text-base font-bold text-slate-900">
              Total TTC {montant(totalTTC)}
            </p>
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
              {chargement ? "Création..." : "Créer le document"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/invoices")}
              className="rounded-lg border-2 border-slate-500 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Annuler
            </button>
          </div>

          <datalist id="liste-articles">
            {articles.map((a) => (
              <option key={a._id} value={a.designation} label={a.code} />
            ))}
          </datalist>
        </form>
      </div>
    </div>
  );
}