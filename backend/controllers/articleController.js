const Article = require("../models/Article");
const Stock = require("../models/Stock");
const Emplacement = require("../models/Emplacement");

// POST /api/articles - ajouter un article avec sa quantité en stock
exports.createArticle = async (req, res) => {
  try {
    const { code, designation, prixAchat, prixVente, tauxTVA, quantite } =
      req.body;

    if (!code || !designation) {
      return res
        .status(400)
        .json({ message: "Le code et la désignation sont requis" });
    }
    if (quantite === undefined || quantite === "" || Number(quantite) < 0) {
      return res
        .status(400)
        .json({ message: "La quantité en stock est requise" });
    }

    const article = await Article.create({
      code,
      designation,
      prixAchat: Number(prixAchat),
      prixVente: Number(prixVente),
      tauxTVA: tauxTVA === undefined ? 19 : Number(tauxTVA),
    });

    try {
      const principal = await Emplacement.findOneAndUpdate(
  { nom: "Dépôt principal" },
  { nom: "Dépôt principal" },
  { upsert: true, new: true }
);
const stock = await Stock.create({
  article: article._id,
  emplacement: principal._id,
  quantite: Number(quantite),
});
      res.status(201).json({ ...article.toObject(), quantite: stock.quantite });
    } catch (err) {
      // Si le stock échoue, on annule l'article pour ne pas en laisser un sans stock
      await Article.findByIdAndDelete(article._id);
      throw err;
    }
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "Ce code article existe déjà" });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// GET /api/articles - liste des articles avec leur quantité en stock
exports.getArticles = async (req, res) => {
  try {
    const articles = await Article.find().sort({ createdAt: -1 }).lean();
    const stocks = await Stock.find().lean();
    const quantites = new Map(stocks.map((s) => [String(s.article), s.quantite]));

    res.json(
      articles.map((a) => ({ ...a, quantite: quantites.get(String(a._id)) ?? 0 }))
    );
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
};