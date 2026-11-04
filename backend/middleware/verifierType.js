// middleware/verifierType.js
const verifierType = (...typesAutorises) => (req, res, next) => {
  if (req.user.role === "admin") {
    return res.status(403).json({ message: "Accès réservé aux utilisateurs" });
  }
  if (!typesAutorises.includes(req.user.typeUtilisateur)) {
    return res.status(403).json({ message: "Votre type de compte n'a pas accès à cette fonction" });
  }
  next();
};

module.exports = verifierType;