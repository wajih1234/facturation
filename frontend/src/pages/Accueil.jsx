import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { INTERFACES } from "../utils/pageAccueil";
import api from "../api/api";

// Seuils par défaut (le serveur envoie les vrais dans stats.B.seuils)
const SEUILS_PAR_DEFAUT = { critique: 2, faible: 5, surstock: 100 };

// Seules les sections listées ici sont affichées.
// "regle" est une fonction qui reçoit les seuils et renvoie le texte de la règle.
const SECTIONS = {
  A: {
    titre: "Factures et devis",
    sousTitre: "Facturation et paiements",
    icone: "document",
    couleur: "#4f46e5",
    colonnes: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6",
    cartes: [
      { cle: "facturesAujourdhui", label: "Factures aujourd'hui", couleur: "#4f46e5" },
      { cle: "facturesMois", label: "Factures ce mois", couleur: "#16a34a" },
      { cle: "devisMois", label: "Devis ce mois", couleur: "#d97706" },
      { cle: "facturesPayees", label: "Factures payées", couleur: "#16a34a" },
      { cle: "facturesNonPayees", label: "Factures non payées", couleur: "#d97706" },
      { cle: "paiementsEnRetard", label: "Paiements en retard", couleur: "#dc2626", alerte: true },
    ],
  },
  B: {
    titre: "Articles",
    sousTitre: "Catalogue et stock",
    icone: "cube",
    couleur: "#0891b2",
    colonnes: "grid-cols-2 sm:grid-cols-3 xl:grid-cols-5",
    cartes: [
      { cle: "total", label: "Articles", couleur: "#0891b2", regle: () => "Tous les articles" },
      { cle: "enRupture", label: "En rupture", couleur: "#dc2626", alerte: true, regle: () => "Quantité = 0" },
      {
        cle: "stockCritique",
        label: "Stock critique",
        couleur: "#ea580c",
        alerte: true,
        regle: (s) => `1 à ${s.critique} unités`,
      },
      {
        cle: "stockFaible",
        label: "Stock faible",
        couleur: "#d97706",
        alerte: true,
        regle: (s) => `${s.critique + 1} à ${s.faible} unités`,
      },
      {
        cle: "surstock",
        label: "Surstock",
        couleur: "#7c3aed",
        alerte: true,
        regle: (s) => `Plus de ${s.surstock} unités`,
      },
    ],
  },
  D: {
    titre: "Prêts",
    sousTitre: "Articles prêtés",
    icone: "horloge",
    couleur: "#7c3aed",
    colonnes: "grid-cols-3",
    cartes: [
      { cle: "enCours", label: "Prêts en cours", couleur: "#7c3aed" },
      { cle: "enRetard", label: "En retard", couleur: "#dc2626", alerte: true },
      { cle: "aRendreAujourdhui", label: "À rendre aujourd'hui", couleur: "#d97706", alerte: true },
    ],
  },
};

// Ordre d'affichage
const ORDRE = ["A", "B", "D"];

const CHEMINS_ICONES = {
  document:
    "M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z",
  cube: "m21 7.5-9-5.25L3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9",
  horloge: "M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
};

function Icone({ nom }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <path d={CHEMINS_ICONES[nom]} />
    </svg>
  );
}

function Carte({ carte, valeur, seuils }) {
  const enAlerte = carte.alerte && Number(valeur) > 0;

  return (
    <div
      className="rounded-xl p-3 ring-1 ring-black/5 transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
      style={{ backgroundColor: `${carte.couleur}12` }}
    >
      <div className="flex items-start justify-between gap-1">
        <span className="text-xs font-medium leading-tight text-slate-600">{carte.label}</span>
        <span
          className="mt-0.5 h-2 w-2 shrink-0 rounded-full"
          style={{ backgroundColor: carte.couleur }}
        />
      </div>
      <div className="mt-1 flex items-center gap-2">
        <strong className="text-3xl font-bold leading-none tracking-tight text-slate-900">
          {valeur}
        </strong>
        {enAlerte && (
          <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-700">
            À traiter
          </span>
        )}
      </div>
      {carte.regle && (
        <p className="mt-1.5 text-[11px] font-medium leading-tight" style={{ color: carte.couleur }}>
          {carte.regle(seuils)}
        </p>
      )}
    </div>
  );
}

function Chargement() {
  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <div className="h-36 animate-pulse rounded-2xl bg-white shadow-sm lg:col-span-5" />
      <div className="h-36 animate-pulse rounded-2xl bg-white shadow-sm lg:col-span-3" />
      <div className="h-36 animate-pulse rounded-2xl bg-white shadow-sm lg:col-span-2" />
    </div>
  );
}

export default function Accueil() {
  const [stats, setStats] = useState(null);

  const charger = async () => {
    try {
      const res = await api.get("/stats");
      setStats(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    charger();
    const timer = setInterval(charger, 5000);
    return () => clearInterval(timer);
  }, []);

  const dateDuJour = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // On n'affiche que les sections autorisées pour cet utilisateur
  const types = stats ? ORDRE.filter((t) => stats[t]) : [];

  // Seuils envoyés par le serveur (sinon valeurs par défaut)
  const seuils = { ...SEUILS_PAR_DEFAUT, ...(stats?.B?.seuils || {}) };

  // Largeur de chaque section sur 5 colonnes : Articles et Prêts partagent la 2e ligne
  const aB = types.includes("B");
  const aD = types.includes("D");
  const spans = {
    A: "lg:col-span-5",
    B: aD ? "lg:col-span-3" : "lg:col-span-5",
    D: aB ? "lg:col-span-2" : "lg:col-span-5",
  };

  return (
    <div className="bg-gradient-to-b from-slate-50 to-slate-100 px-6 py-5 text-slate-900 sm:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h1 className="text-2xl font-bold tracking-tight">Tableau de bord</h1>
            <p className="text-sm font-medium capitalize text-slate-500">{dateDuJour}</p>
          </div>
          <span className="flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-emerald-700 shadow-sm ring-1 ring-emerald-100">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
            En direct
          </span>
        </div>

        {!stats ? (
          <Chargement />
        ) : types.length === 0 ? (
          <p className="rounded-2xl bg-white p-6 text-sm text-slate-500 shadow-sm">
            Aucune statistique disponible pour votre compte.
          </p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-5">
            {types.map((type) => {
              const s = SECTIONS[type];
              const chemin = INTERFACES.find((i) => i.type === type)?.chemin || "/accueil";

              return (
                <section
                  key={type}
                  className={`rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70 ${spans[type]}`}
                >
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                        style={{ backgroundColor: `${s.couleur}1a`, color: s.couleur }}
                      >
                        <Icone nom={s.icone} />
                      </div>
                      <div>
                        <h2 className="text-base font-bold leading-tight">{s.titre}</h2>
                        <p className="hidden text-xs text-slate-500 sm:block">{s.sousTitre}</p>
                      </div>
                    </div>
                    <Link
                      to={chemin}
                      className="group inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-600 hover:bg-indigo-600 hover:text-white"
                    >
                      Ouvrir
                      <span className="transition group-hover:translate-x-0.5">→</span>
                    </Link>
                  </div>

                  <div className={`grid gap-3 ${s.colonnes}`}>
                    {s.cartes.map((c) => (
                      <Carte
                        key={c.cle}
                        carte={c}
                        valeur={stats[type]?.[c.cle] ?? 0}
                        seuils={seuils}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}