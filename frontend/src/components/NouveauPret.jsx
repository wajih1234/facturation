import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import { libelleUnite } from "../utils/unites";

const champ =
  "w-full rounded-lg border-2 border-slate-500 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-300";
const champLecture =
  "w-full rounded-lg border-2 border-slate-400 bg-slate-200 px-3 py-2 text-sm text-slate-700";
const etiquette = "mb-1 block text-sm font-medium text-slate-700";

// Date du jour au format YYYY-MM-DD (heure locale, pas UTC)
const aujourdhui = () => {
  const d = new Date();
  const mois = String(d.getMonth() + 1).padStart(2, "0");
  const jour = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mois}-${jour}`;
};

// French messages for the browser's built-in validation
const messageFrancais = (message) => ({
  onInvalid: (e) => e.target.setCustomValidity(message),
  onInput: (e) => e.target.setCustomValidity(""),
});

export default function NouveauPret() {
  const navigate = useNavigate();
  const [stocks, setStocks] = useState([]);
  const [clients, setClients] = useState([]);
  const [ligneId, setLigneId] = useState("");
  const [modeClient, setModeClient] = useState("existant"); // "existant" | "libre"
  const [emprunteur, setEmprunteur] = useState("");
  const [quantite, setQuantite] = useState(1);
  const [dateRetourPrevue, setDateRetourPrevue] = useState("");
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);

  useEffect(() => {
    const charger = async () => {
      try {
        const [stocksRes, clientsRes] = await Promise.all([
          api.get("/prets/stocks"),
          api.get("/prets/clients"),
        ]);
        setStocks(stocksRes.data);
        setClients(clientsRes.data);
      } catch (err) {
        setErreur(err.response?.data?.message || "Erreur de chargement");
      }
    };
    charger();
  }, []);

  const ligne = stocks.find((s) => s._id === ligneId);

  // Switching mode clears the borrower so a value from one mode is never reused in the other
  const changerMode = (mode) => {
    setModeClient(mode);
    setEmprunteur("");
  };

  // Search field: the typed text must match an existing client
  const rechercherClient = (e) => {
    const valeur = e.target.value;
    setEmprunteur(valeur);
    const existe = clients.some((c) => c.nom === valeur.trim());
    e.target.setCustomValidity(
      existe ? "" : "Veuillez choisir un client dans la liste"
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur("");
    setChargement(true);
    try {
      await api.post("/prets", {
        article: ligne.article._id,
        emplacement: ligne.emplacement._id,
        quantite: Number(quantite),
        emprunteur: emprunteur.trim(),
        dateRetourPrevue,
      });
      navigate("/prets");
    } catch (err) {
      setErreur(err.response?.data?.message || "Une erreur est survenue");
    } finally {
      setChargement(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-3xl px-6 py-8">
        <h1 className="mb-6 text-2xl font-bold text-slate-900">Nouveau prêt</h1>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border-2 border-slate-600 bg-slate-100 p-6 shadow-lg"
        >
          <div>
            <label className={etiquette}>Article prêté</label>
            <select
              value={ligneId}
              onChange={(e) => setLigneId(e.target.value)}
              required
              {...messageFrancais("Veuillez choisir un article")}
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

          <div>
            <label className={etiquette}>Emprunteur</label>

            <div className="mb-2 flex max-w-xs overflow-hidden rounded-lg border-2 border-slate-500 text-xs font-medium">
              <button
                type="button"
                onClick={() => changerMode("existant")}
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
                onClick={() => changerMode("libre")}
                className={`flex-1 px-2 py-1.5 ${
                  modeClient === "libre"
                    ? "bg-indigo-600 text-white"
                    : "bg-white text-slate-700 hover:bg-slate-100"
                }`}
              >
                Saisie libre
              </button>
            </div>

            {modeClient === "existant" ? (
              <>
                <input
                  key="client-existant"
                  type="text"
                  list="liste-clients"
                  value={emprunteur}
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
                    <option key={c._id} value={c.nom} />
                  ))}
                </datalist>
              </>
            ) : (
              <input
                key="client-libre"
                type="text"
                value={emprunteur}
                onChange={(e) => setEmprunteur(e.target.value)}
                placeholder="Nom de l'emprunteur"
                required
                {...messageFrancais("Veuillez saisir le nom de l'emprunteur")}
                className={champ}
              />
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className={etiquette}>Quantité</label>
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
            <div>
              <label className={etiquette}>Retour prévu</label>
              <input
                type="date"
                min={aujourdhui()}
                value={dateRetourPrevue}
                onChange={(e) => setDateRetourPrevue(e.target.value)}
                onInvalid={(e) => {
                  const t = e.target;
                  if (t.validity.valueMissing) {
                    t.setCustomValidity("Veuillez choisir la date de retour prévue");
                  } else if (t.validity.rangeUnderflow) {
                    t.setCustomValidity(
                      "La date de retour ne peut pas être antérieure à aujourd'hui"
                    );
                  } else {
                    t.setCustomValidity("Veuillez choisir une date valide");
                  }
                }}
                onInput={(e) => e.target.setCustomValidity("")}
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
              {chargement ? "Enregistrement..." : "Enregistrer le prêt"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/prets")}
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