const Pret = require("../models/Pret");
const Transfert = require("../models/Transfert");
const Article = require("../models/Article");
const Invoice = require("../models/Invoice");

const SEUIL_STOCK_FAIBLE = 5;
const STATS_PAR_TYPE = {
  D: async () => {
    
    const debut = new Date().setHours(0, 0, 0, 0);
    const fin = new Date().setHours(23, 59, 59, 999);

    return {
      enCours: await Pret.countDocuments({ statut: "en_cours" }),
      enRetard: await Pret.countDocuments({
        statut: "en_cours",
      dateRetour: { $lt: debut },  
        }),
      aRendreAujourdhui: await Pret.countDocuments({
        statut: "en_cours",
        dateRetour: { $gte: debut, $lte: fin },
      }),
    };
  },
    C: async () => {
    const maintenant = new Date();
    const debutJour = new Date(
      maintenant.getFullYear(),
      maintenant.getMonth(),
      maintenant.getDate()
    );
    const il7Jours = new Date(debutJour);
    il7Jours.setDate(il7Jours.getDate() - 6);
    const debutMois = new Date(maintenant.getFullYear(), maintenant.getMonth(), 1);

    return {
      aujourdhui: await Transfert.countDocuments({ createdAt: { $gte: debutJour } }),
      sept_jours: await Transfert.countDocuments({ createdAt: { $gte: il7Jours } }),
      ceMois: await Transfert.countDocuments({ createdAt: { $gte: debutMois } }),
    };
  },
    B: async () => {
    return {
      total: await Article.countDocuments(),
      enRupture: await Article.countDocuments({ quantite: 0 }),
      stockFaible: await Article.countDocuments({
        quantite: { $gt: 0, $lte: SEUIL_STOCK_FAIBLE },
      }),
    };
    
  },
    A: async () => {
    const maintenant = new Date();
    const debutJour = new Date(
      maintenant.getFullYear(),
      maintenant.getMonth(),
      maintenant.getDate()
    );
    const debutMois = new Date(maintenant.getFullYear(), maintenant.getMonth(), 1);

    return {
      facturesAujourdhui: await Invoice.countDocuments({
        type: "facture",
        date: { $gte: debutJour },
      }),
      facturesMois: await Invoice.countDocuments({
        type: "facture",
        date: { $gte: debutMois },
      }),
      devisMois: await Invoice.countDocuments({
        type: "devis",
        date: { $gte: debutMois },
      }),
    };
  },
};

exports.getStats = async (req, res) => {
  try {
    const resultat = {};
    for (const type of req.user.typesUtilisateur || []) {
      if (STATS_PAR_TYPE[type]) {
        resultat[type] = await STATS_PAR_TYPE[type]();
      }
    }
    res.json(resultat);
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur" });
  }
};