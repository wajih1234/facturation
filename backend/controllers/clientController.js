const Client = require("../models/Client");

// Ajouter un client (admin)
exports.ajouterClient = async (req, res) => {
  try {
    const { nom, matriculeFiscale, telephone,adresse } = req.body;

    const existe = await Client.findOne({ matriculeFiscale });
    if (existe) {
      return res.status(400).json({ message: "Ce client existe déjà" });
    }

    const client = await Client.create({ nom, matriculeFiscale, telephone ,adresse});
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
    const clients = await Client.find().select("nom matriculeFiscale telephone adresse").sort({ nom: 1 });
    res.json(clients);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// Modifier un client (admin)
exports.modifierClient = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);
    if (!client) {
      return res.status(404).json({ message: "Client introuvable" });
    }

    const { nom, matriculeFiscale, telephone, adresse } = req.body;

    // Si la matricule change, on vérifie qu'un autre client ne l'utilise pas déjà
    if (matriculeFiscale !== undefined && matriculeFiscale !== client.matriculeFiscale) {
      const existe = await Client.findOne({ matriculeFiscale });
      if (existe) {
        return res.status(400).json({ message: "Cette matricule fiscale existe déjà" });
      }
      client.matriculeFiscale = matriculeFiscale;
    }

    if (nom !== undefined) client.nom = nom;
    if (telephone !== undefined) client.telephone = telephone;
    if (adresse !== undefined) client.adresse = adresse;

    await client.save();
    res.json(client);
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Client introuvable" });
    }
    res.status(500).json({ message: error.message });
  }
};