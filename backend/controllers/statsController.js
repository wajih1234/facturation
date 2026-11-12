const Pret = require("../models/Pret");
const Transfert = require("../models/Transfert");
const Article = require("../models/Article");
const Invoice = require("../models/Invoice");

const SEUIL_STOCK_FAIBLE = 5;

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