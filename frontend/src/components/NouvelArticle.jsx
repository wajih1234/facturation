import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

const TAUX_TVA = [0, 7, 13, 19];
import { UNITES } from "../utils/unites";
const champ =
  "w-full rounded-lg border-2 border-slate-500 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-300";
const etiquette = "mb-1 block text-sm font-medium text-slate-700";

export default function NouvelArticle() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    code: "",
    designation: "",
    prixAchat: 0,
    prixVente: 0,
    tauxTVA: 19,
    unite: "piece",
    stockMin: 0,
    stockMax: 0,
  });
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);

  const modifier = (nom, valeur) =>
    setForm((prev) => ({ ...prev, [nom]: valeur }));

  // Le code n'accepte que des lettres et des chiffres, en majuscules
  const modifierCode = (valeur) =>
    modifier("code", valeur.replace(/[^A-Za-z0-9]/g, "").toUpperCase());

  // Aperçu indicatif
  const marge = Number(form.prixVente) - Number(form.prixAchat);
  const prixTTC = Number(form.prixVente) * (1 + Number(form.tauxTVA) / 100);
  // changer en francais 
  const messageFrancais = (message) => ({
  onInvalid: (e) => e.target.setCustomValidity(message),
  onInput: (e) => e.target.setCustomValidity(""),
});
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur("");
    setChargement(true);
    try {
      await api.post("/articles", {
        ...form,
        prixAchat: Number(form.prixAchat),
        prixVente: Number(form.prixVente),
        tauxTVA: Number(form.tauxTVA),
       
      });
      navigate("/articles");
    } catch (err) {
      setErreur(err.response?.data?.message || "Une erreur est survenue");
    } finally {
      setChargement(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-3xl px-6 py-8">
        <h1 className="mb-6 text-2xl font-bold text-slate-900">
          Nouvel article
        </h1>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border-2 border-slate-600 bg-slate-100 p-6 shadow-lg"
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className={etiquette}>Code article</label>
              <input
                type="text"
                value={form.code}
                onChange={(e) => modifierCode(e.target.value)}
                placeholder="Ex : MAN01"
                required
                className={champ}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={etiquette}>Désignation</label>
              <input
                type="text"
                value={form.designation}
                onChange={(e) => modifier("designation", e.target.value)}
                placeholder="Ex : Manette"
                required
                className={champ}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className={etiquette}>Prix d'achat HT</label>
              <input
                type="number"
                min="0"
                step="0.001"
                value={form.prixAchat}
                onChange={(e) => modifier("prixAchat", e.target.value)}
                required
                {...messageFrancais("Veuillez saisir un prix valide (0 ou plus)")}
                className={champ}
              />
            </div>
            <div>
              <label className={etiquette}>Prix de vente HT</label>
              <input
                type="number"
                min="0"
                step="0.001"
                value={form.prixVente}
                onChange={(e) => modifier("prixVente", e.target.value)}
                required
                {...messageFrancais("Veuillez saisir un prix valide (0 ou plus)")}
                className={champ}
              />
            </div>
            <div className="max-w-xs">
  <label className={etiquette}>Unité de mesure</label>
  <select
    value={form.unite}
    onChange={(e) => modifier("unite", e.target.value)}
    className={champ}
  >
    {UNITES.map((u) => (
      <option key={u.valeur} value={u.valeur}>
        {u.libelle}
      </option>
    ))}
  </select>
</div>
            <div>
              <label className={etiquette}>TVA %</label>
              <select
                value={form.tauxTVA}
                onChange={(e) => modifier("tauxTVA", e.target.value)}
                className={champ}
              >
                {TAUX_TVA.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>
      {/* some modif */}
            <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={etiquette}>Stock minimum</label>
              <input
                type="number"
                min="0"
                step="1"
                value={form.stockMin}
                onChange={(e) => modifier("stockMin", e.target.value)}
                className={champ}
              />
              <p className="mt-1 text-xs text-slate-500">
                Consommation par jour × délai de livraison
              </p>
            </div>
            <div>
              <label className={etiquette}>Stock maximum</label>
              <input
                type="number"
                min="0"
                step="1"
                value={form.stockMax}
                onChange={(e) => modifier("stockMax", e.target.value)}
                className={champ}
              />
              <p className="mt-1 text-xs text-slate-500">
                Capacité maximale de stockage
              </p>
            </div>
          </div>
          

          <div className="ml-auto max-w-xs space-y-1 text-right text-sm">
            <p className="text-slate-600">Marge HT {marge.toFixed(3)} DT</p>
            <p className="text-base font-bold text-slate-900">
              Prix de vente TTC {prixTTC.toFixed(3)} DT
            </p>
          </div>

          {erreur && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              {erreur}
            </p>
          )}

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={chargement}
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {chargement ? "Enregistrement..." : "Enregistrer l'article"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/articles")}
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