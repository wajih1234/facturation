import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import { UNITES, libelleUnite } from "../utils/unites";

const montant = (n) => `${Number(n || 0).toFixed(3)} DT`;

const champ =
  "w-full rounded-lg border-2 border-slate-500 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-300";
const champBloque =
  "w-full cursor-not-allowed rounded-lg border-2 border-slate-300 bg-slate-200 px-3 py-2 text-sm text-slate-500 outline-none";
const etiquette = "mb-1 block text-sm font-medium text-slate-700";

// French messages for the browser's built-in validation
const messageFrancais = (message) => ({
  onInvalid: (e) => e.target.setCustomValidity(message),
  onInput: (e) => e.target.setCustomValidity(""),
});

export default function Articles() {
  const navigate = useNavigate();
  const [articles, setArticles] = useState([]);
  const [recherche, setRecherche] = useState("");
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  // Edit popup: null when closed, otherwise the form values
  const [edition, setEdition] = useState(null);
  const [erreurEdition, setErreurEdition] = useState("");
  const [enregistrement, setEnregistrement] = useState(false);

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

  const ouvrirEdition = (a) => {
    setErreurEdition("");
    setEdition({
      _id: a._id,
      code: a.code,
      designation: a.designation,
      prixAchat: a.prixAchat,
      prixVente: a.prixVente,
      tauxTVA: a.tauxTVA,
      unite: a.unite || "piece",
      stockMin: a.stockMin || 0,
      stockMax: a.stockMax || 0,
    });
  };

  const fermerEdition = () => {
    setEdition(null);
    setErreurEdition("");
  };

  const modifierChamp = (nom, valeur) =>
    setEdition((prev) => ({ ...prev, [nom]: valeur }));

  const handleModifier = async (e) => {
    e.preventDefault();
    setErreurEdition("");
    setEnregistrement(true);
    try {
      const { data } = await api.put(`/articles/${edition._id}`, {
        code: edition.code.trim().toUpperCase(),
        designation: edition.designation.trim(),
        prixAchat: Number(edition.prixAchat),
        prixVente: Number(edition.prixVente),
        tauxTVA: Number(edition.tauxTVA),
        unite: edition.unite,
        stockMin: Number(edition.stockMin),
        stockMax: Number(edition.stockMax),
      });
      setArticles((prev) => prev.map((x) => (x._id === data._id ? data : x)));
      fermerEdition();
    } catch (err) {
      setErreurEdition(err.response?.data?.message || "Une erreur est survenue");
    } finally {
      setEnregistrement(false);
    }
  };

  const terme = recherche.trim().toLowerCase();
  const articlesFiltres = articles.filter(
    (a) =>
      a.code.toLowerCase().includes(terme) ||
      a.designation.toLowerCase().includes(terme)
  );

  return (
    <div className="flex h-full flex-col overflow-hidden bg-slate-50">
      <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col px-6 py-8">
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

        <div className="min-h-0 overflow-auto rounded-2xl bg-white shadow">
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
              <thead className="sticky top-0 z-10 bg-slate-100 text-slate-600">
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
                    <td className="px-6 py-4 font-medium text-slate-900">{a.code}</td>
                    <td className="px-6 py-4 text-slate-700">{a.designation}</td>
                    <td className="px-6 py-4 text-right text-slate-700">
                      {montant(a.prixAchat)}
                    </td>
                    <td className="px-6 py-4 text-right text-slate-700">
                      {montant(a.prixVente)}
                    </td>
                    <td className="px-6 py-4 text-right text-slate-500">{a.tauxTVA} %</td>
                    <td className="px-6 py-4 text-right">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          a.quantite === 0
                            ? "bg-red-100 text-red-700"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {a.quantite} {libelleUnite(a.unite)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => ouvrirEdition(a)}
                          className="rounded-lg border border-indigo-200 px-3 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
                        >
                          Modifier
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Edit popup */}
      {edition && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          onClick={fermerEdition}
        >
          <form
            onSubmit={handleModifier}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg space-y-4 rounded-2xl border-2 border-slate-600 bg-slate-100 p-6 shadow-lg"
          >
            <h2 className="text-lg font-bold text-slate-900">Modifier l'article</h2>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className={etiquette}>Code</label>
                <input
                  type="text"
                  value={edition.code}
                  readOnly
                  className={champBloque}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={etiquette}>Désignation</label>
                <input
                  type="text"
                  value={edition.designation}
                  readOnly
                  className={champBloque}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={etiquette}>Prix achat HT</label>
                <input
                  type="number"
                  min="0"
                  step="0.001"
                  value={edition.prixAchat}
                  onChange={(e) => modifierChamp("prixAchat", e.target.value)}
                  required
                  {...messageFrancais("Veuillez saisir un prix valide (0 ou plus)")}
                  className={champ}
                />
              </div>
              <div>
                <label className={etiquette}>Prix vente HT</label>
                <input
                  type="number"
                  min="0"
                  step="0.001"
                  value={edition.prixVente}
                  onChange={(e) => modifierChamp("prixVente", e.target.value)}
                  required
                  {...messageFrancais("Veuillez saisir un prix valide (0 ou plus)")}
                  className={champ}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={etiquette}>TVA (%)</label>
                <select
                  value={edition.tauxTVA}
                  onChange={(e) => modifierChamp("tauxTVA", e.target.value)}
                  className={champ}
                >
                  {[0, 7, 13, 19].map((t) => (
                    <option key={t} value={t}>
                      {t} %
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={etiquette}>Unité de mesure</label>
                <select
                  value={edition.unite}
                  onChange={(e) => modifierChamp("unite", e.target.value)}
                  className={champ}
                >
                  {UNITES.map((u) => (
                    <option key={u.valeur} value={u.valeur}>
                      {u.libelle}
                    </option>
                  ))}
                </select>
              </div>
            </div>
                          <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={etiquette}>Stock minimum</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={edition.stockMin}
                  onChange={(e) => modifierChamp("stockMin", e.target.value)}
                  className={champ}
                />
              </div>
              <div>
                <label className={etiquette}>Stock maximum</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={edition.stockMax}
                  onChange={(e) => modifierChamp("stockMax", e.target.value)}
                  className={champ}
                />
              </div>
            </div>  
            <p className="text-xs text-slate-500">
              Le stock ne se modifie pas ici : il change avec les entrées, les ventes et
              les transferts.
            </p>

            {erreurEdition && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                {erreurEdition}
              </p>
            )}

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={enregistrement}
                className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {enregistrement ? "Enregistrement..." : "Enregistrer"}
              </button>
              <button
                type="button"
                onClick={fermerEdition}
                className="rounded-lg border-2 border-slate-500 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Annuler
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}