const mongoose = require("mongoose");
const Stock = require("../models/Stock");
const Emplacement = require("../models/Emplacement");
const Transfert = require("../models/Transfert");

// GET /stocks : lignes de stock disponibles (quantité > 0)
exports.getStocks = async (req, res) => {
  try {
    const lignes = await Stock.find({ quantite: { $gt: 0 } })
      .populate("article", "code designation unite")
      .populate("emplacement", "nom")
      .lean();
    // on ignore les lignes dont l'article ou l'emplacement a été supprimé
    res.json(lignes.filter((s) => s.article && s.emplacement));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// GET /emplacements
exports.getEmplacements = async (req, res) => {
  try {
    res.json(await Emplacement.find().sort({ nom: 1 }).lean());
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// POST /emplacements
exports.createEmplacement = async (req, res) => {
  try {
    const nom = (req.body.nom || "").trim();
    if (!nom) return res.status(400).json({ message: "Le nom est requis" });
    res.status(201).json(await Emplacement.create({ nom }));
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "Cet emplacement existe déjà" });
    }
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// POST /transferts
exports.createTransfert = async (req, res) => {
  try {
    const { article, source, destination, quantite } = req.body;
    const qte = Number(quantite);

    if (![article, source, destination].every((id) => mongoose.isValidObjectId(id))) {
      return res.status(400).json({ message: "Article ou emplacement invalide" });
    }
    if (String(source) === String(destination)) {
      return res.status(400).json({ message: "Les deux emplacements doivent être différents" });
    }
    if (!Number.isInteger(qte) || qte < 1) {
      return res.status(400).json({ message: "La quantité doit être un entier positif" });
    }

    // 1) retirer de la source, seulement si le stock est suffisant
    const retrait = await Stock.findOneAndUpdate(
      { article, emplacement: source, quantite: { $gte: qte } },
      { $inc: { quantite: -qte } }
    );
    if (!retrait) {
      // on lit la quantité réellement disponible pour l'afficher dans le message
      const ligne = await Stock.findOne({ article, emplacement: source }).lean();
      const dispo = ligne ? ligne.quantite : 0;
      return res.status(400).json({
        message: `Stock insuffisant à la source : ${dispo} disponible(s), ${qte} demandé(s)`,
      });
    }

    try {
      // 2) ajouter à la destination (ligne créée si elle n'existe pas)
      await Stock.findOneAndUpdate(
        { article, emplacement: destination },
        { $inc: { quantite: qte } },
        { upsert: true }
      );
      const transfert = await Transfert.create({
        article, source, destination, quantite: qte, user: req.user._id,
      });
      res.status(201).json(transfert);
    } catch (err) {
      // annulation du retrait si la suite échoue
      await Stock.updateOne({ _id: retrait._id }, { $inc: { quantite: qte } });
      throw err;
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// GET /transferts
exports.getTransferts = async (req, res) => {
  try {
    const transferts = await Transfert.find()
      .sort({ createdAt: -1 })
      .populate("article", "code designation unite")
      .populate("source destination", "nom")
      .populate("user", "nom email")
      .lean();
    res.json(transferts);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// DELETE /emplacements/:id
exports.deleteEmplacement = async (req, res) => {
  try {
    const emplacement = await Emplacement.findByIdAndDelete(req.params.id);
    if (!emplacement) {
      return res.status(404).json({ message: "Emplacement introuvable" });
    }
    res.json({ message: "Emplacement supprimé" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};