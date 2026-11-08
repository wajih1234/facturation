const jwt = require("jsonwebtoken");
const User = require("../models/User");

const generateToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "1d",
  });

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email ou mot de passe incorrect" });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "mot de passe est incorrect" });
    }

    res.json({
      token: generateToken(user),
      user: { 
        id: user._id,
         email: user.email, 
        role: user.role,
        typesUtilisateur: user.typesUtilisateur,
       },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};