const Pret = require("../models/Pret");
const Article = require("../models/Article");
const Stock = require("../models/Stock");
const Invoice = require("../models/Invoice");

// Seuils de stock (quantité totale d'un article, tous emplacements confondus)
// En rupture : 0 | Critique : 1 à critique | Faible : critique+1 à faible | Surstock : plus de surstock
const SEUILS = { critique: 2, faible: 5, surstock: 100 };

const STATS_PAR_TYPE = {
  D: async () => {
    const debut = new Date();
    debut.setHours(0, 0, 0, 0);
    const fin = new Date();
    fin.setHours(23, 59, 59, 999);

    return {
      enCours: await Pret.countDocuments({ statut: "en_cours" }),
      // en retard : la date de retour PRÉVUE est dépassée
      enRetard: await Pret.countDocuments({
        statut: "en_cours",
        dateRetourPrevue: { $lt: debut },
      }),
      aRendreAujourdhui: await Pret.countDocuments({
        statut: "en_cours",
        dateRetourPrevue: { $gte: debut, $lte: fin },
      }),
    };
  },

  B: async () => {
    // Quantité totale par article = somme de ses lignes de stock (tous emplacements)
    const totaux = await Stock.aggregate([
      { $group: { _id: "$article", total: { $sum: "$quantite" } } },
    ]);
    const quantites = new Map(totaux.map((t) => [String(t._id), t.total]));

    const articles = await Article.find().select("_id stockMin stockMax").lean();

    const compteurs = {
      total: articles.length,
      enRupture: 0,
      stockCritique: 0,
      stockFaible: 0,
      surstock: 0,
    };

    // Chaque article est dans une seule catégorie
        for (const a of articles) {
      const q = quantites.get(String(a._id)) || 0;

      // Si stockMin / stockMax ne sont pas renseignés (anciens articles), on garde les seuils globaux
      const seuilCritique = a.stockMin > 0 ? a.stockMin : SEUILS.critique;
      const seuilFaible = a.stockMin > 0 ? a.stockMin * 1.5 : SEUILS.faible;
      const seuilSurstock = a.stockMax > 0 ? a.stockMax : SEUILS.surstock;

      if (q <= 0) compteurs.enRupture++;
      else if (q <= seuilCritique) compteurs.stockCritique++;
      else if (q <= seuilFaible) compteurs.stockFaible++;
      else if (q > seuilSurstock) compteurs.surstock++;
    }
    // Les seuils sont envoyés pour que la page affiche les vraies règles
    return { ...compteurs, seuils: SEUILS };
  },

  A: async (user) => {
    const maintenant = new Date();
    const debutJour = new Date(
      maintenant.getFullYear(),
      maintenant.getMonth(),
      maintenant.getDate()
    );
    const debutMois = new Date(maintenant.getFullYear(), maintenant.getMonth(), 1);

    // Même périmètre que la page "Mes documents" : les documents de l'utilisateur connecté
    const moi = { user: user._id };

    return {
      facturesAujourdhui: await Invoice.countDocuments({
        ...moi,
        type: "facture",
        date: { $gte: debutJour },
      }),
      facturesMois: await Invoice.countDocuments({
        ...moi,
        type: "facture",
        date: { $gte: debutMois },
      }),
      devisMois: await Invoice.countDocuments({
        ...moi,
        type: "devis",
        date: { $gte: debutMois },
      }),
      // Les anciennes factures sans statut comptent comme payées
      facturesPayees: await Invoice.countDocuments({
        ...moi,
        type: "facture",
        statutPaiement: { $ne: "non_paye" },
      }),
      facturesNonPayees: await Invoice.countDocuments({
        ...moi,
        type: "facture",
        statutPaiement: "non_paye",
      }),
      paiementsEnRetard: await Invoice.countDocuments({
        ...moi,
        type: "facture",
        statutPaiement: "non_paye",
        datePaiementPrevue: { $lt: debutJour },
      }),
    };
  },
};

exports.getStats = async (req, res) => {
  try {
    const resultat = {};
    for (const type of req.user.typesUtilisateur || []) {
      if (STATS_PAR_TYPE[type]) {
        resultat[type] = await STATS_PAR_TYPE[type](req.user);
      }
    }
    res.json(resultat);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};