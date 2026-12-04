import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { INTERFACES } from "../utils/pageAccueil";
import api from "../api/api";

const TYPES = [
  { valeur: "A", libelle: "Factures et devis" },
  { valeur: "B", libelle: "Articles" },
  { valeur: "C", libelle: "Transferts" },
  { valeur: "D", libelle: "Prêts" },
  { valeur: "E", libelle: "Entrées" },
];

const CARTES_PAR_TYPE = {
  D: [
    { cle: "enCours", label: "Prêts en cours", couleur: "#2f5bea" },
    { cle: "enRetard", label: "En retard", couleur: "#c7392f" },
    { cle: "aRendreAujourdhui", label: "À rendre aujourd'hui", couleur: "#d9822b" },
  ],
  C: [
    { cle: "aujourdhui", label: "Transferts aujourd'hui", couleur: "#2f5bea" },
    { cle: "sept_jours", label: "7 derniers jours", couleur: "#0e9aa7" },
    { cle: "ceMois", label: "Ce mois", couleur: "#7a4fd6" },
  ],
  B: [
    { cle: "total", label: "Articles", couleur: "#2f5bea" },
    { cle: "stockFaible", label: "Stock faible", couleur: "#d9822b" },
    { cle: "enRupture", label: "En rupture", couleur: "#c7392f" },
  ],
  A: [
    { cle: "facturesAujourdhui", label: "Factures aujourd'hui", couleur: "#2f5bea" },
    { cle: "facturesMois", label: "Factures ce mois", couleur: "#1f9d55" },
    { cle: "devisMois", label: "Devis ce mois", couleur: "#d9822b" },
    { cle: "facturesPayees", label: "Factures payées", couleur: "#1f9d55" },
    { cle: "facturesNonPayees", label: "Factures non payées", couleur: "#d9822b" },
    { cle: "paiementsEnRetard", label: "Paiements en retard", couleur: "#c7392f" },
  ],
};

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

  if (!stats) return <p>Chargement...</p>;

  return (
    <div className="min-h-[calc(100vh-88px)] bg-[#f6f7fb] px-6 py-5 text-[#14181f]">
  <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
    <h1 className="text-2xl font-bold">Accueil</h1>
        <span className="flex items-center gap-2 rounded-full bg-[#e6f6ec] px-4 py-2 text-sm font-semibold text-[#14663a]">
          <span className="h-2 w-2 rounded-full bg-[#1f9d55]" />
          En direct
        </span>
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
{Object.keys(stats).map((type) => (
    <section key={type} className="rounded-2xl bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-bold">
          {TYPES.find((t) => t.valeur === type)?.libelle}
        </h2>
        <Link
          to={INTERFACES.find((i) => i.type === type)?.chemin || "/accueil"}
          className="rounded-full bg-[#2f5bea] px-3 py-1 text-xs font-semibold text-white hover:opacity-90"
        >
          Ouvrir →
        </Link>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {CARTES_PAR_TYPE[type]?.map((c) => (
          <div
            key={c.cle}
            style={{ borderTopColor: c.couleur }}
            className="flex flex-col gap-1.5 rounded-xl border-t-4 bg-[#f6f7fb] p-3"
          >
            <span className="text-xs font-semibold text-[#5b6475]">
              {c.label}
            </span>
            <strong className="text-3xl font-bold leading-none">
              {stats[type][c.cle] ?? 0}
            </strong>
          </div>
        ))}
      </div>
    </section>
  ))}
     </div>
         
    </div>
  );
}