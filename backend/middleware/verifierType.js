// middleware/verifierType.js
const verifierType = (...typesAutorises) => (req, res, next) => {
  if (req.user.role === "admin") {
    return res.status(403).json({ message: "Accès réservé aux utilisateurs" });
  }
  const typesUtilisateur = req.user.typesUtilisateur || [];
  const autorise = typesUtilisateur.some((t) => typesAutorises.includes(t));
  if (!autorise) {
    return res.status(403).json({ message: "Votre type de compte n'a pas accès à cette fonction" });
  }
  next();
};

module.exports = verifierType;