export const INTERFACES = [
  { type: "A", chemin: "/invoices", libelle: "Factures" },
  { type: "B", chemin: "/articles", libelle: "Articles" },
  { type: "C", chemin: "/transferts", libelle: "Transferts" },
  { type: "D", chemin: "/prets", libelle: "Prêts" },
  { type: "E", chemin: "/entrees", libelle: "Entrées" },
];

// Les interfaces auxquelles l'utilisateur a accès, dans l'ordre A, B, C, D
export const interfacesAutorisees = (user) =>
  INTERFACES.filter((i) => (user.typesUtilisateur || []).includes(i.type));

// La première interface autorisée est la page d'accueil
export const pageAccueil = (user) => {
  if (user.role === "admin") return "/admin";
  const liste = interfacesAutorisees(user);
  return liste.length > 0 ? "/accueil" : "/bientot";
};