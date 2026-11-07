const Invoice = require("../models/Invoice");
const Article = require("../models/Article");
const generateInvoicePdf = require("../utils/generateInvoicePdf");

const PREFIXES = { facture: "FAC", devis: "DEV" };

// Numéros du type FAC-2026-0001 ou DEV-2026-0001 (repart à 1 chaque année)
const genererNumero = async (type, date) => {
  const annee = new Date(date).getFullYear();
  const nombre = await Invoice.countDocuments({
    type,
    date: {
      $gte: new Date(`${annee}-01-01`),
      $lt: new Date(`${annee + 1}-01-01`),
    },
  });
  return `${PREFIXES[type]}-${annee}-${String(nombre + 1).padStart(4, "0")}`;
};

// GET /api/invoices/articles - articles proposés lors de la saisie d'un document
exports.getArticlesPourDocument = async (req, res) => {
  try {
    const articles = await Article.find()
      .select("code designation prixVente tauxTVA")
      .sort({ designation: 1 })
      .lean();
    res.json(articles);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// POST /api/invoices - créer une facture ou un devis
exports.createInvoice = async (req, res) => {
  try {
    const { type, date, client, lignes } = req.body;

    if (!PREFIXES[type]) {
      return res.status(400).json({ message: "Type de document invalide" });
    }
    if (!Array.isArray(lignes) || lignes.length === 0) {
      return res.status(400).json({ message: "Ajoutez au moins une ligne" });
    }
    if (!client || !client.trim()) {
      return res.status(400).json({ message: "Le nom du client est requis" });
    }

    const dateDocument = date ? new Date(date) : new Date();

    // On ne garde que les champs autorisés : les totaux sont calculés par le serveur
    const lignesPropres = lignes.map((l) => ({
      designation: l.designation,
      quantite: Number(l.quantite),
      prixUnitaireHT: Number(l.prixUnitaireHT),
      remise: Number(l.remise) || 0,
      tauxTVA: l.tauxTVA === undefined ? 19 : Number(l.tauxTVA),
    }));

    const invoice = await Invoice.create({
      user: req.user._id,
      type,
      client: client,
      numero: await genererNumero(type, dateDocument),
      date: dateDocument,
      lignes: lignesPropres,
    });

    res.status(201).json(invoice);
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// GET /api/invoices - historique de l'utilisateur connecté
exports.getMyInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find({ user: req.user._id }).sort({ date: -1 });
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// GET /api/invoices/:id - un document (seulement s'il appartient à l'utilisateur)
exports.getInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!invoice) {
      return res.status(404).json({ message: "Document introuvable" });
    }
    res.json(invoice);
  } catch (error) {
    res.status(404).json({ message: "Document introuvable" });
  }
};

// GET /api/invoices/:id/pdf - télécharger le document en PDF
exports.downloadInvoicePdf = async (req, res) => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!invoice) {
      return res.status(404).json({ message: "Document introuvable" });
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${invoice.numero}.pdf"`
    );

    generateInvoicePdf(invoice, req.user, res);
  } catch (error) {
    res.status(404).json({ message: "Document introuvable" });
  }
};