export const pageAccueil = (user) => {
  if (user.role === "admin") return "/admin";
  if (user.typeUtilisateur === "A") return "/invoices";
  if (user.typeUtilisateur === "B") return "/articles";
  if (user.typeUtilisateur === "C") return "/transferts";
  if (user.typeUtilisateur === "D") return "/prets";
  return "/bientot";
};