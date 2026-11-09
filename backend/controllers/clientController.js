const Client = require("../models/Client");

// Ajouter un client (admin)
exports.ajouterClient = async (req, res) => {
  try {
    const { nom, matriculeFiscale, telephone } = req.body;

    const existe = await Client.findOne({ matriculeFiscale });
    if (existe) {
      return res.status(400).json({ message: "Ce client existe déjà" });
    }

    const client = await Client.create({ nom, matriculeFiscale, telephone });
    res.status(201).json(client);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// Supprimer un client (admin)
exports.supprimerClient = async (req, res) => {
  try {
    const client = await Client.findByIdAndDelete(req.params.id);

    if (!client) {
      return res.status(404).json({ message: "Client introuvable" });
    }

    res.json({ message: "Client supprimé avec succès" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Lister les clients 
exports.listerClients = async (req, res) => {
  try {
    const clients = await Client.find().select("nom matriculeFiscale telephone").sort({ nom: 1 });
    res.json(clients);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};