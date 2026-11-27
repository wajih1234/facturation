const User = require("../models/User");
const TYPES_UTILISATEUR = ["A", "B", "C", "D", "E"];
// Une liste valide : non vide, et chaque élément est A, B, C ou D
const typesValides = (liste) =>
  Array.isArray(liste) &&
  liste.length > 0 &&
  liste.every((t) => TYPES_UTILISATEUR.includes(t));
// GET /api/users - list all users
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find({ role: "user" })
      .select("-password")
      .sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// POST /api/users - create a user
exports.createUser = async (req, res) => {
  try {
    const { email, password, typesUtilisateur } = req.body;
        
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }
        if (typesUtilisateur !== undefined && !typesValides(typesUtilisateur)) {
      return res.status(400).json({ message: "Types d'utilisateur invalides" });
    }

    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) {
      return res.status(400).json({ message: "cet email est déja utilisé" });
    }

    const user = await User.create({ 
       email,
      password,
      role: "user",
      typesUtilisateur,
    
    });
    res.status(201).json({ 
      id: user._id,
      email: user.email,
      role: user.role,
      typesUtilisateur: user.typesUtilisateur,
       });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/users/:id - update email and/or password
exports.updateUser = async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.params.id, role: "user" });
    if (!user) {
      return res.status(404).json({ message: "utilisatuer non trouvé" });
    }

    const { email, password, typesUtilisateur } = req.body;
    if (typesUtilisateur !== undefined && !typesValides(typesUtilisateur)) {
      return res.status(400).json({ message: "Types d'utilisateur invalides" });
    }
    if (email) user.email = email;
    if (password) user.password = password;
  if (typesUtilisateur) user.typesUtilisateur = typesUtilisateur;

    await user.save();
    res.json({
      id: user._id,
      email: user.email,
      role: user.role,
      typesUtilisateur: user.typesUtilisateur,
        });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/users/:id - delete a user
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findOneAndDelete({ _id: req.params.id, role: "user" });
    if (!user) {
      return res.status(404).json({ message: "utilisatuer non trouvé" });
    }
    res.json({ message: "Utilisateur supprimé" });
  } catch (error) {
    res.status(500).json({ message: "Server erreur" });
  }
};