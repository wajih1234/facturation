const Article = require("../models/Article");
const Stock = require("../models/Stock");
const Emplacement = require("../models/Emplacement");
const mongoose = require("mongoose");
// GET /entrees : articles with their stock, most recently updated first
exports.getEntrees = async (req, res) => {
  try {
    const articles = await Article.find().sort({ updatedAt: -1 }).lean();
    res.json(articles);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// POST /entrees : updates prixAchat (weighted average) and quantite
exports.createEntree = async (req, res) => {
  try {
    const code = (req.body.code || "").trim().toUpperCase();
    const prixAchat = Number(req.body.prixAchat);
    const quantite = Number(req.body.quantite);

    if (!/^[A-Z0-9]+$/.test(code)) {
      return res
        .status(400)
        .json({ message: "Le code article ne peut contenir que des lettres et des chiffres" });
    }
    if (!Number.isFinite(prixAchat) || prixAchat < 0) {
      return res.status(400).json({ message: "Le prix d'achat doit être un nombre positif" });
    }
    if (!Number.isInteger(quantite) || quantite < 1) {
      return res.status(400).json({ message: "La quantité doit être un entier positif" });
    }
    const nomEmplacement = (req.body.emplacement || "").trim() || "Dépôt principal";
    const article = await Article.findOne({ code });
    if (!article) {
      return res
        .status(404)
        .json({ message: "Article introuvable : créez-le d'abord dans la page Articles" });
    }

        // Quantité actuelle de l'article (somme de ses lignes de stock)
    const lignes = await Stock.find({ article: article._id }).lean();
    const ancienneQte = lignes.reduce((somme, l) => somme + l.quantite, 0);

    // La quantité va dans le stock seulement
   let lieu = await Emplacement.findOne({ nom: nomEmplacement }).collation({
      locale: "fr",
      strength: 1,
    });
    if (!lieu) {
      lieu = await Emplacement.create({ nom: nomEmplacement });
    }
    await Stock.findOneAndUpdate(
      { article: article._id, emplacement: lieu._id },
      { $inc: { quantite } },
      { upsert: true, returnDocument: "after" }
    );
    // Prix d'achat : même calcul qu'avant (moyenne pondérée)
    const nouveauPrix =
      (article.prixAchat * ancienneQte + prixAchat * quantite) /
      (ancienneQte + quantite);
    article.prixAchat = Math.round(nouveauPrix * 1000) / 1000;
    article.quantite = ancienneQte + quantite; 
    await article.save();

    res.json({ ...article.toObject(), quantite: ancienneQte + quantite });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};