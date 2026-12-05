const Article = require("../models/Article");
const Stock = require("../models/Stock");

// POST /api/articles - ajouter un article
exports.createArticle = async (req, res) => {
  try {
    const { code, designation, prixAchat, prixVente, tauxTVA, unite, stockMin, stockMax } = req.body;

    if (!code || !designation) {
      return res
        .status(400)
        .json({ message: "Le code et la désignation sont requis" });
    }
    const min = Number(stockMin) || 0;
const max = Number(stockMax) || 0;

if (min < 0 || max < 0) {
  return res
    .status(400)
    .json({ message: "Le stock minimum et le stock maximum doivent être positifs" });
}
if (max > 0 && max < min) {
  return res
    .status(400)
    .json({ message: "Le stock maximum doit être supérieur ou égal au stock minimum" });
}
    const article = await Article.create({
      code,
      designation,
      prixAchat: Number(prixAchat),
      prixVente: Number(prixVente),
      unite: unite || "piece",
      tauxTVA: tauxTVA === undefined ? 19 : Number(tauxTVA),
       stockMin: min,
      stockMax: max,
    });

    res.status(201).json(article);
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
    // Total par article : on additionne toutes ses lignes de stock (tous emplacements)
    const quantites = new Map();
    stocks.forEach((s) => {
      const id = String(s.article);
      quantites.set(id, (quantites.get(id) || 0) + s.quantite);
    });

    res.json(
      articles.map((a) => ({ ...a, quantite: quantites.get(String(a._id)) ?? 0 }))
    );
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// PUT /api/articles/:id - modifier un article (prix, TVA, unité)
// Le code et la désignation ne sont pas modifiables.
exports.updateArticle = async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);
    if (!article) {
      return res.status(404).json({ message: "Article introuvable" });
    }

   const { prixAchat, prixVente, tauxTVA, unite, stockMin, stockMax } = req.body;
   
   if (stockMin !== undefined) article.stockMin = Number(stockMin) || 0;
   if (stockMax !== undefined) article.stockMax = Number(stockMax) || 0;

   if (article.stockMax > 0 && article.stockMax < article.stockMin) {
    return res
    .status(400)
    .json({ message: "Le stock maximum doit être supérieur ou égal au stock minimum" });
}
    if (prixAchat !== undefined) article.prixAchat = Number(prixAchat);
    if (prixVente !== undefined) article.prixVente = Number(prixVente);
    if (tauxTVA !== undefined) article.tauxTVA = Number(tauxTVA);
    if (unite !== undefined) article.unite = unite;
    // La quantité n'est PAS modifiable ici : elle vient des entrées, ventes et transferts

    await article.save(); // applique les validations du modèle (min, enum)

    // On renvoie la quantité totale en stock, comme getArticles
    const stocks = await Stock.find({ article: article._id }).lean();
    const quantite = stocks.reduce((somme, s) => somme + s.quantite, 0);

    res.json({ ...article.toObject(), quantite });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Article introuvable" });
    }
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};