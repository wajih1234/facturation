export const UNITES = [
  { valeur: "piece", libelle: "pièce" },
  { valeur: "kg", libelle: "kg" },
  { valeur: "litre", libelle: "litre" },
  { valeur: "paquet", libelle: "paquet" },
  { valeur: "boite", libelle: "boite" },
  { valeur: "carton", libelle: "carton" },
  { valeur: "sachet", libelle: "sachet" },
];

export const libelleUnite = (valeur) =>
  UNITES.find((u) => u.valeur === valeur)?.libelle || "pièce";