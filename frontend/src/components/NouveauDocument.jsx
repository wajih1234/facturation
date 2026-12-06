import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import { useAuth } from "../context/AuthContext";
import { telechargerPdf } from "../api/telechargerPdf";
import { UNITES, libelleUnite } from "../utils/unites";

const TAUX_TVA = [0, 7, 13, 19];
const TIMBRE_FISCAL = 1; // dinar, ajouté aux factures (le serveur applique la même valeur)
const GARANTIES = [
  { valeur: "cheque", libelle: "Chèque" },
  { valeur: "traite", libelle: "Traite" },
  { valeur: "virement", libelle: "Virement" },
  { valeur: "especes", libelle: "Espèces" },
  { valeur: "autre", libelle: "Autre" },
];
const ligneVide = () => ({
  article: "",
  emplacement: "",
  designation: "",
  quantite: 1,
  unite: "piece",
  prixUnitaireHT: 0,
  remise: 0,
  tauxTVA: 19,
});
const clientVide = { nom: "", matriculeFiscale: "", telephone: "" };
const montant = (n) => `${Number(n || 0).toFixed(3)} DT`;
// Date du jour au format YYYY-MM-DD (heure locale, pas UTC)
const aujourdhui = () => {
  const d = new Date();
  const mois = String(d.getMonth() + 1).padStart(2, "0");
  const jour = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mois}-${jour}`;
};
const champ =
  "w-full rounded-lg border-2 border-slate-500 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-300";

// French messages for the browser's built-in validation
const messageFrancais = (message) => ({
  onInvalid: (e) => e.target.setCustomValidity(message),
  onInput: (e) => e.target.setCustomValidity(""),
});

export default function NouveauDocument() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [type, setType] = useState("facture");
  const [clients, setClients] = useState([]); // clients de la base
  const [modeClient, setModeClient] = useState("existant"); // "existant" | "nouveau"
  const [rechercheClient, setRechercheClient] = useState(""); // texte tapé dans la recherche
  const [client, setClient] = useState(clientVide); // l'objet envoyé au backend
  const [date, setDate] = useState(aujourdhui());
  const [lignes, setLignes] = useState([ligneVide()]);
  const [articles, setArticles] = useState([]);
  const [stocks, setStocks] = useState([]);
  const [statutPaiement, setStatutPaiement] = useState("paye");
  const [garantie, setGarantie] = useState("");
  const [datePaiementPrevue, setDatePaiementPrevue] = useState("");
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);

  const estFacture = type === "facture";
  const nonPaye = estFacture && statutPaiement === "non_paye";

  // Articles (suggestions), stock lines (emplacements) and clients
  useEffect(() => {
    const charger = async () => {
      try {
        const [a, s, c] = await Promise.all([
          api.get("/invoices/articles"),
          api.get("/invoices/stocks"),
          api.get("/invoices/clients"),
        ]);
        setArticles(a.data);
        setStocks(s.data);
        setClients(c.data);
      } catch (err) {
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

  // Matching article: fills in price, VAT, unit and the emplacement if there is only one
  const choisirDesignation = (index, valeur) => {
    const texte = valeur.trim();
    const article = articles.find(
      (a) => a.designation === texte || a.code === texte.toUpperCase()
    );
    setLignes((prev) =>
      prev.map((l, i) => {
        if (i !== index) return l;
        if (!article) return { ...l, designation: valeur, article: "", emplacement: "" };
        const emps = stocks.filter((s) => s.article._id === article._id);
        return {
          ...l,
          designation: article.designation,
          article: article._id,
          unite: article.unite || "piece",
          prixUnitaireHT: article.prixVente,
          tauxTVA: article.tauxTVA,
          emplacement: estFacture && emps.length === 1 ? emps[0].emplacement._id : "",
        };
      })
    );
  };

  // When switching type, clear the emplacements if it becomes a devis
  const changerType = (nouveauType) => {
    setType(nouveauType);
    if (nouveauType === "devis") {
      setLignes((prev) => prev.map((l) => ({ ...l, emplacement: "" })));
    }
  };

  // Switching mode clears the client so nothing from one mode leaks into the other
  const changerModeClient = (mode) => {
    setModeClient(mode);
    setRechercheClient("");
    setClient(clientVide);
  };

  // Switching to "payée" clears the guarantee info
  const changerStatutPaiement = (valeur) => {
    setStatutPaiement(valeur);
    if (valeur === "paye") {
      setGarantie("");
      setDatePaiementPrevue("");
    }
  };

  // Search field: the typed text must match an existing client.
  // When it does, the client's info is copied into the object sent to the backend.
  const rechercherClient = (e) => {
    const valeur = e.target.value;
    setRechercheClient(valeur);
    const trouve = clients.find((c) => c.nom === valeur.trim());
    if (trouve) {
      setClient({
        nom: trouve.nom,
        matriculeFiscale: trouve.matriculeFiscale,
        telephone: trouve.telephone,
      });
      e.target.setCustomValidity("");
    } else {
      setClient(clientVide);
      e.target.setCustomValidity("Veuillez choisir un client dans la liste");
    }
  };

  const ajouterLigne = () => setLignes((prev) => [...prev, ligneVide()]);
  const supprimerLigne = (index) =>
    setLignes((prev) => prev.filter((_, i) => i !== index));

  // Totals preview (the server recalculates everything on save)
  let totalHT = 0;
  let totalTVA = 0;
  lignes.forEach((l) => {
    const ht =
      Number(l.quantite) * Number(l.prixUnitaireHT) * (1 - Number(l.remise) / 100);
    totalHT += ht;
    totalTVA += (ht * Number(l.tauxTVA)) / 100;
  });
  const totalTTC = totalHT + totalTVA;
  const timbre = estFacture ? TIMBRE_FISCAL : 0;
  const netAPayer = totalTTC + timbre;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur("");
    setChargement(true);
    try {
      // a devis never sends an emplacement
      const lignesEnvoyees = estFacture
        ? lignes
        : lignes.map((l) => ({ ...l, emplacement: "" }));
      const { data } = await api.post("/invoices", {
        type,
        client,
        date,
        lignes: lignesEnvoyees,
        statutPaiement: estFacture ? statutPaiement : undefined,
        garantie: nonPaye ? garantie : undefined,
        datePaiementPrevue: nonPaye ? datePaiementPrevue : undefined,
      });
            await telechargerPdf(data);

      // Alertes de stock envoyées par le serveur (factures uniquement)
      if (data.alertesStock && data.alertesStock.length > 0) {
        const messages = data.alertesStock.map((a) =>
          a.niveau === "rupture"
            ? `• ${a.designation} (${a.code}) : rupture de stock`
            : `• ${a.designation} (${a.code}) : stock critique, ${a.quantite} restant(s) pour un minimum de ${a.stockMin}`
        );
        window.alert(`Attention, stock à réapprovisionner :\n\n${messages.join("\n")}`);
      }

      navigate("/invoices");
    } catch (err) {
      setErreur(err.response?.data?.message || "Une erreur est survenue");
    } finally {
      setChargement(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-6 py-8">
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
                onChange={(e) => changerType(e.target.value)}
                className={champ}
              >
                <option value="facture">Facture</option>
                <option value="devis">Devis</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Client</label>

              <div className="mb-2 flex overflow-hidden rounded-lg border-2 border-slate-500 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => changerModeClient("existant")}
                  className={`flex-1 px-2 py-1.5 ${
                    modeClient === "existant"
                      ? "bg-indigo-600 text-white"
                      : "bg-white text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  Client existant
                </button>
                <button
                  type="button"
                  onClick={() => changerModeClient("nouveau")}
                  className={`flex-1 px-2 py-1.5 ${
                    modeClient === "nouveau"
                      ? "bg-indigo-600 text-white"
                      : "bg-white text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  Nouveau client
                </button>
              </div>

              {modeClient === "existant" ? (
                <>
                  <input
                    key="client-existant"
                    type="text"
                    list="liste-clients"
                    value={rechercheClient}
                    onChange={rechercherClient}
                    onInvalid={(e) => {
                      if (e.target.validity.valueMissing) {
                        e.target.setCustomValidity("Veuillez rechercher un client");
                      }
                    }}
                    placeholder="Rechercher un client..."
                    autoComplete="off"
                    required
                    className={champ}
                  />
                  <datalist id="liste-clients">
                    {clients.map((c) => (
                      <option key={c._id} value={c.nom} label={c.matriculeFiscale} />
                    ))}
                  </datalist>
                </>
              ) : (
                <p className="text-xs text-slate-500">
                  Renseignez les informations du client ci-dessous.
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Date</label>
              <input
  type="date"
  min={aujourdhui()}
  value={date}
  onChange={(e) => setDate(e.target.value)}
  required
  onInvalid={(e) => {
    if (e.target.validity.rangeUnderflow) {
      e.target.setCustomValidity("La date ne peut pas être antérieure à aujourd'hui");
    } else {
      e.target.setCustomValidity("Veuillez choisir une date valide");
    }
  }}
  onInput={(e) => e.target.setCustomValidity("")}
  className={champ}
/>
            </div>
          </div>

          {modeClient === "nouveau" && (
            <div className="grid gap-4 sm:grid-cols-3">
              <input
                type="text"
                placeholder="Nom du client"
                value={client.nom}
                onChange={(e) => setClient({ ...client, nom: e.target.value })}
                required
                {...messageFrancais("Veuillez saisir le nom du client")}
                className={champ}
              />
              <input
                type="text"
                placeholder="Matricule fiscale"
                value={client.matriculeFiscale}
                onChange={(e) => setClient({ ...client, matriculeFiscale: e.target.value })}
                className={champ}
              />
              <input
                type="text"
                placeholder="Téléphone"
                value={client.telephone}
                onChange={(e) => setClient({ ...client, telephone: e.target.value })}
                className={champ}
              />
            </div>
          )}

          {estFacture && (
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Paiement
                </label>
                <select
                  value={statutPaiement}
                  onChange={(e) => changerStatutPaiement(e.target.value)}
                  className={champ}
                >
                  <option value="paye">Payée</option>
                  <option value="non_paye">Non payée</option>
                </select>
              </div>

              {nonPaye && (
                <>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Méthode de garantie
                    </label>
                    <select
                      value={garantie}
                      onChange={(e) => setGarantie(e.target.value)}
                      required
                      {...messageFrancais("Veuillez choisir une méthode de garantie")}
                      className={champ}
                    >
                      <option value="">Choisir...</option>
                      {GARANTIES.map((g) => (
                        <option key={g.valeur} value={g.valeur}>
                          {g.libelle}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Date de paiement
                    </label>
                   <input
  type="date"
  min={date}
  value={datePaiementPrevue}
  onChange={(e) => setDatePaiementPrevue(e.target.value)}
  required
  onInvalid={(e) => {
    if (e.target.validity.rangeUnderflow) {
      e.target.setCustomValidity("La date de paiement ne peut pas être antérieure à la date du document");
    } else {
      e.target.setCustomValidity("Veuillez choisir la date de paiement");
    }
  }}
  onInput={(e) => e.target.setCustomValidity("")}
  className={champ}
/>
                  </div>
                </>
              )}
            </div>
          )}

          <div>
            <h2 className="mb-2 text-sm font-bold text-slate-900">Lignes</h2>

            <div className="mb-1 hidden grid-cols-12 gap-2 text-xs text-slate-500 sm:grid">
              <span className={estFacture ? "col-span-3" : "col-span-5"}>Désignation</span>
              {estFacture && <span className="col-span-2">Emplacement</span>}
              <span className="col-span-2">Qté / unité</span>
              <span className="col-span-2">PU HT</span>
              <span className="col-span-1">Remise %</span>
              <span className="col-span-1">TVA %</span>
              <span className="col-span-1"></span>
            </div>

            <div className="space-y-2">
              {lignes.map((l, i) => {
                const empsDispo = stocks.filter((s) => s.article._id === l.article);
                const stockLigne = empsDispo.find((s) => s.emplacement._id === l.emplacement);

                return (
                  <div key={i} className="grid grid-cols-12 gap-2">
                    <input
                      type="text"
                      list="liste-articles"
                      placeholder="Désignation ou code"
                      value={l.designation}
                      onChange={(e) => choisirDesignation(i, e.target.value)}
                      required
                      {...messageFrancais("Veuillez saisir une désignation")}
                      className={`${champ} col-span-12 ${
                        estFacture ? "sm:col-span-3" : "sm:col-span-5"
                      }`}
                    />
                    {estFacture && (
                      <select
                        value={l.emplacement}
                        onChange={(e) => modifierLigne(i, "emplacement", e.target.value)}
                        required
                        disabled={!l.article}
                        {...messageFrancais("Veuillez choisir un emplacement")}
                        className={`${champ} col-span-12 sm:col-span-2`}
                      >
                        <option value="">{l.article ? "Choisir..." : "—"}</option>
                        {empsDispo.map((s) => (
                          <option key={s._id} value={s.emplacement._id}>
                            {s.emplacement.nom} ({s.quantite} {libelleUnite(s.article.unite)})
                          </option>
                        ))}
                      </select>
                    )}
                    <div className="col-span-8 grid grid-cols-2 gap-1 sm:col-span-2">
                      <input
                        type="number"
                        min="1"
                        max={estFacture ? stockLigne?.quantite : undefined}
                        step="1"
                        value={l.quantite}
                        onChange={(e) => modifierLigne(i, "quantite", e.target.value)}
                        onInvalid={(e) => {
                          const t = e.target;
                          if (t.validity.rangeOverflow) {
                            t.setCustomValidity(
                              `Stock insuffisant : maximum ${t.max} à cet emplacement`
                            );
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
                      {l.article ? (
                        <div className={`${champ} flex items-center bg-slate-200 text-slate-700`}>
                          {libelleUnite(l.unite)}
                        </div>
                      ) : (
                        <select
                          value={l.unite}
                          onChange={(e) => modifierLigne(i, "unite", e.target.value)}
                          className={champ}
                        >
                          {UNITES.map((u) => (
                            <option key={u.valeur} value={u.valeur}>
                              {u.libelle}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                    <input
                      type="number"
                      min="0"
                      step="0.001"
                      value={l.prixUnitaireHT}
                      onChange={(e) => modifierLigne(i, "prixUnitaireHT", e.target.value)}
                      required
                      {...messageFrancais("Veuillez saisir un prix valide (0 ou plus)")}
                      className={`${champ} col-span-4 sm:col-span-2`}
                    />
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="any"
                      value={l.remise}
                      onChange={(e) => modifierLigne(i, "remise", e.target.value)}
                      {...messageFrancais("La remise doit être comprise entre 0 et 100")}
                      className={`${champ} col-span-4 sm:col-span-1`}
                    />
                    <select
                      value={l.tauxTVA}
                      onChange={(e) => modifierLigne(i, "tauxTVA", e.target.value)}
                      className={`${champ} col-span-4 sm:col-span-1`}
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
                );
              })}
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
            <p className="text-slate-600">Total TTC {montant(totalTTC)}</p>
            {estFacture && (
              <p className="text-slate-600">Timbre fiscal {montant(timbre)}</p>
            )}
            <p className="text-base font-bold text-slate-900">
              {estFacture ? "Net à payer" : "Total TTC"} {montant(netAPayer)}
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