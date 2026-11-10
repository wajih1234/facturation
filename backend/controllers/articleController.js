const Article = require("../models/Article");
const Stock = require("../models/Stock");
const Emplacement = require("../models/Emplacement");

// POST /api/articles - ajouter un article avec sa quantité en stock
exports.createArticle = async (req, res) => {
  try {
    const { code, designation, prixAchat, prixVente, tauxTVA, unite } =
      req.body;

    if (!code || !designation) {
      return res
        .status(400)
        .json({ message: "Le code et la désignation sont requis" });
    }

    const article = await Article.create({
      code,
      designation,
      prixAchat: Number(prixAchat),
      prixVente: Number(prixVente),
      unite: unite || "piece",
      tauxTVA: tauxTVA === undefined ? 19 : Number(tauxTVA),
    });

    try {
      res.status(201).json(article);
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
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// PUT /api/articles/:id - modifier un article (code, désignation, prix, TVA, unité)
exports.updateArticle = async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);
    if (!article) {
      return res.status(404).json({ message: "Article introuvable" });
    }

    const { code, designation, prixAchat, prixVente, tauxTVA, unite } = req.body;

    if (code !== undefined) article.code = code;
    if (designation !== undefined) article.designation = designation;
    if (prixAchat !== undefined) article.prixAchat = Number(prixAchat);
    if (prixVente !== undefined) article.prixVente = Number(prixVente);
    if (tauxTVA !== undefined) article.tauxTVA = Number(tauxTVA);
    if (unite !== undefined) article.unite = unite;
    // La quantité n'est PAS modifiable ici : elle vient des entrées, ventes et transferts

    await article.save(); // applique les validations du modèle (majuscules, regex, min, enum)

    // On renvoie la quantité totale en stock, comme getArticles
    const stocks = await Stock.find({ article: article._id }).lean();
    const quantite = stocks.reduce((somme, s) => somme + s.quantite, 0);

    res.json({ ...article.toObject(), quantite });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "Ce code article existe déjà" });
    }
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

// DELETE /api/articles/:id - supprimer un article et ses lignes de stock
exports.deleteArticle = async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);
    if (!article) {
      return res.status(404).json({ message: "Article introuvable" });
    }

    // On supprime d'abord son stock, puis l'article
    await Stock.deleteMany({ article: article._id });
    await article.deleteOne();

    res.json({ message: "Article supprimé" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};