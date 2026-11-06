const Article = require("../models/Article");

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

// POST /entrees
exports.createEntree = async (req, res) => {
  try {
    const code = (req.body.code || "").trim().toUpperCase();
    const designation = (req.body.designation || "").trim();
    const prixAchat = Number(req.body.prixAchat);
    const prixVente = Number(req.body.prixVente);
    const tauxTVA = req.body.tauxTVA === undefined ? 19 : Number(req.body.tauxTVA);
    const quantite = Number(req.body.quantite);

    if (!/^[A-Z0-9]+$/.test(code)) {
      return res
        .status(400)
        .json({ message: "Le code article ne peut contenir que des lettres et des chiffres" });
    }
    if (!designation) {
      return res.status(400).json({ message: "La désignation est requise" });
    }
    if (!Number.isFinite(prixAchat) || prixAchat < 0) {
      return res.status(400).json({ message: "Le prix d'achat doit être un nombre positif" });
    }
    if (!Number.isFinite(prixVente) || prixVente < 0) {
      return res.status(400).json({ message: "Le prix de vente doit être un nombre positif" });
    }
    if (![0, 7, 13, 19].includes(tauxTVA)) {
      return res.status(400).json({ message: "Taux de TVA invalide (0, 7, 13 ou 19)" });
    }
    if (!Number.isInteger(quantite) || quantite < 1) {
      return res.status(400).json({ message: "La quantité doit être un entier positif" });
    }

    // 1) existing article: weighted average + quantity, in ONE atomic update
    //    new prixAchat = (old prix × old qty + new prix × new qty) / total qty
    let article = await Article.findOneAndUpdate(
      { code },
      [
        {
          $set: {
            prixAchat: {
              $round: [
                {
                  $divide: [
                    {
                      $add: [
                        { $multiply: ["$prixAchat", { $ifNull: ["$quantite", 0] }] },
                        prixAchat * quantite,
                      ],
                    },
                    { $add: [{ $ifNull: ["$quantite", 0] }, quantite] },
                  ],
                },
                3,
              ],
            },
            quantite: { $add: [{ $ifNull: ["$quantite", 0] }, quantite] },
            designation: { $literal: designation },
            prixVente,
            tauxTVA,
          },
        },
      ],
      { new: true }
    );

    // 2) unknown code: create the article with the entered values
    if (!article) {
      article = await Article.create({
        code, designation, prixAchat, prixVente, tauxTVA, quantite,
      });
      return res.status(201).json(article);
    }

    res.json(article);
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};