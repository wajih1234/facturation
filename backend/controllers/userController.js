const User = require("../models/User");
const TYPES_UTILISATEUR = ["A", "B", "C", "D"];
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
    const { email, password, typeUtilisateur } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }
    if (typeUtilisateur && !TYPES_UTILISATEUR.includes(typeUtilisateur)) {
      return res.status(400).json({ message: "Type d'utilisateur invalide" });
    }

    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) {
      return res.status(400).json({ message: "This email is already used" });
    }

    const user = await User.create({ 
       email,
      password,
      role: "user",
      typeUtilisateur,
    
    });
    res.status(201).json({ 
      id: user._id,
      email: user.email,
      role: user.role,
      typeUtilisateur: user.typeUtilisateur,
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
      return res.status(404).json({ message: "User not found" });
    }

    const { email, password , typeUtilisateur} = req.body;
    if (typeUtilisateur && !TYPES_UTILISATEUR.includes(typeUtilisateur)) {
      return res.status(400).json({ message: "Type d'utilisateur invalide" });
    }
    if (email) user.email = email;
    if (password) user.password = password;
    if (typeUtilisateur) user.typeUtilisateur = typeUtilisateur;


    await user.save();
    res.json({
      id: user._id,
      email: user.email,
      role: user.role,
      typeUtilisateur: user.typeUtilisateur,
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
      return res.status(404).json({ message: "User not found" });
    }
    res.json({ message: "User deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};