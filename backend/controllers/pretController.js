const mongoose = require("mongoose");
const Stock = require("../models/Stock");
const Pret = require("../models/Pret");

// POST /prets : l'article sort du stock
exports.createPret = async (req, res) => {
  try {
    const { article, emplacement, quantite, emprunteur, dateRetourPrevue } = req.body;
    const qte = Number(quantite);

    if (![article, emplacement].every((id) => mongoose.isValidObjectId(id))) {
      return res.status(400).json({ message: "Article ou emplacement invalide" });
    }
    if (!emprunteur || !emprunteur.trim()) {
      return res.status(400).json({ message: "L'emprunteur est requis" });
    }
    if (!Number.isInteger(qte) || qte < 1) {
      return res.status(400).json({ message: "La quantité doit être un entier positif" });
    }

    // La date de retour prévue est obligatoire et ne peut pas être dans le passé
    if (!dateRetourPrevue) {
      return res.status(400).json({ message: "La date de retour prévue est requise" });
    }
    const dateRetour = new Date(dateRetourPrevue);
    if (isNaN(dateRetour.getTime())) {
      return res.status(400).json({ message: "Date de retour invalide" });
    }
    const debutJournee = new Date();
    debutJournee.setHours(0, 0, 0, 0);
    if (dateRetour < debutJournee) {
      return res
        .status(400)
        .json({ message: "La date de retour ne peut pas être antérieure à aujourd'hui" });
    }

    const retrait = await Stock.findOneAndUpdate(
      { article, emplacement, quantite: { $gte: qte } },
      { $inc: { quantite: -qte } }
    );
    if (!retrait) return res.status(400).json({ message: "Stock insuffisant" });

    try {
      const pret = await Pret.create({
        article, emplacement, quantite: qte,
        emprunteur: emprunteur.trim(),
        dateRetourPrevue: dateRetour,
        user: req.user._id,
      });
      res.status(201).json(pret);
    } catch (err) {
      await Stock.updateOne({ _id: retrait._id }, { $inc: { quantite: qte } });
      throw err;
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// GET /prets
exports.getPrets = async (req, res) => {
  try {
    const prets = await Pret.find()
      .sort({ createdAt: -1 })
      .populate("article", "code designation unite")
      .populate("emplacement", "nom")
      .lean();
    res.json(prets);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// PATCH /prets/:id/retour : l'article revient en stock
exports.retourPret = async (req, res) => {
  try {
    // ne passe à "rendu" que si le prêt est encore en cours (évite le double retour)
    const pret = await Pret.findOneAndUpdate(
      { _id: req.params.id, statut: "en_cours" },
      { statut: "rendu", dateRetour: new Date() },
      { new: true }
    );
    if (!pret) {
      return res.status(400).json({ message: "Prêt introuvable ou déjà rendu" });
    }

    try {
      await Stock.findOneAndUpdate(
        { article: pret.article, emplacement: pret.emplacement },
        { $inc: { quantite: pret.quantite } },
        { upsert: true }
      );
    } catch (err) {
      // annulation : le prêt redevient « en cours » si le stock n'a pas pu être mis à jour
      await Pret.updateOne(
        { _id: pret._id },
        { statut: "en_cours", $unset: { dateRetour: 1 } }
      );
      throw err;
    }
    res.json(pret);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};