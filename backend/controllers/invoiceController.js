const mongoose = require("mongoose");
const Invoice = require("../models/Invoice");
const Article = require("../models/Article");
const Stock = require("../models/Stock");
const generateInvoicePdf = require("../utils/generateInvoicePdf");

const PREFIXES = { facture: "FAC", devis: "DEV" };
const UNITES = ["piece", "kg", "litre", "paquet", "boite", "carton", "sachet"];
const GARANTIES = ["cheque", "traite", "virement", "especes", "autre"];
const TIMBRE_FISCAL = 1; // dinar, ajouté aux factures (jamais aux devis)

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

// Remet en stock les quantités déjà retirées (utilisé quand une étape échoue)
const annulerRetraits = async (retraits) => {
  for (const r of retraits) {
    await Stock.updateOne(
      { article: r.article, emplacement: r.emplacement },
      { $inc: { quantite: r.qte } }
    );
    await Article.updateOne({ _id: r.article }, { $inc: { quantite: r.qte } });
  }
};

// GET /api/invoices/articles - articles proposés lors de la saisie d'un document
exports.getArticlesPourDocument = async (req, res) => {
  try {
    const articles = await Article.find()
      .select("code designation prixVente tauxTVA unite")
      .sort({ designation: 1 })
      .lean();
    res.json(articles);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// GET /api/invoices/stocks - lignes de stock (article + emplacement) avec quantité > 0
exports.getStocksPourDocument = async (req, res) => {
  try {
    const lignes = await Stock.find({ quantite: { $gt: 0 } })
      .populate("article", "code designation unite")
      .populate("emplacement", "nom")
      .lean();
    res.json(lignes.filter((s) => s.article && s.emplacement));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// POST /api/invoices - créer une facture ou un devis
exports.createInvoice = async (req, res) => {
  try {
    const { type, date, client, lignes, statutPaiement, garantie, datePaiementPrevue } =
      req.body;

    if (!PREFIXES[type]) {
      return res.status(400).json({ message: "Type de document invalide" });
    }
    if (!Array.isArray(lignes) || lignes.length === 0) {
      return res.status(400).json({ message: "Ajoutez au moins une ligne" });
    }
    if (!client || typeof client.nom !== "string" || !client.nom.trim()) {
      return res.status(400).json({ message: "Le nom du client est requis" });
    }

    // Paiement (factures uniquement) : si non payée, garantie et date sont obligatoires
    const nonPaye = type === "facture" && statutPaiement === "non_paye";
    if (nonPaye) {
      if (!GARANTIES.includes(garantie)) {
        return res.status(400).json({ message: "Choisissez la méthode de garantie" });
      }
      if (!datePaiementPrevue || isNaN(new Date(datePaiementPrevue))) {
        return res.status(400).json({ message: "La date de paiement est requise" });
      }
    }

    const dateDocument = date ? new Date(date) : new Date();
    if (isNaN(dateDocument.getTime())) {
      return res.status(400).json({ message: "Date du document invalide" });
    }
    const debutJournee = new Date();
    debutJournee.setHours(0, 0, 0, 0);
    if (dateDocument < debutJournee) {
      return res.status(400).json({ message: "La date ne peut pas être antérieure à aujourd'hui" });
    }
    if (nonPaye && new Date(datePaiementPrevue) < dateDocument) {
      return res.status(400).json({
        message: "La date de paiement ne peut pas être antérieure à la date du document",
      });
    }
    // Facture uniquement : retirer les quantités vendues du stock
    const retraits = [];
    if (type === "facture") {
      // regrouper par (article, emplacement) si la même paire apparaît sur plusieurs lignes
      const besoins = new Map();
      for (const l of lignes) {
        if (!mongoose.isValidObjectId(l.article) || !mongoose.isValidObjectId(l.emplacement)) {
          return res.status(400).json({
            message: "Chaque ligne d'une facture doit avoir un article et un emplacement",
          });
        }
        const qte = Number(l.quantite);
        if (!Number.isInteger(qte) || qte < 1) {
          return res.status(400).json({ message: "La quantité doit être un entier positif" });
        }
        const cle = `${l.article}|${l.emplacement}`;
        besoins.set(cle, (besoins.get(cle) || 0) + qte);
      }

      for (const [cle, qte] of besoins) {
        const [article, emplacement] = cle.split("|");

        const stock = await Stock.findOneAndUpdate(
          { article, emplacement, quantite: { $gte: qte } },
          { $inc: { quantite: -qte } }
        );
        if (!stock) {
          await annulerRetraits(retraits);
          return res.status(400).json({ message: "Stock insuffisant à l'emplacement choisi" });
        }

        const art = await Article.findOneAndUpdate(
          { _id: article, quantite: { $gte: qte } },
          { $inc: { quantite: -qte } }
        );
        if (!art) {
          await Stock.updateOne({ _id: stock._id }, { $inc: { quantite: qte } });
          await annulerRetraits(retraits);
          return res.status(400).json({ message: "Quantité insuffisante pour cet article" });
        }

        retraits.push({ article, emplacement, qte });
      }
    }

    // Lignes du document : un même article (même unité, prix, remise et TVA)
    // n'apparaît qu'une fois, avec la somme des quantités. Le stock a déjà été
    // retiré emplacement par emplacement plus haut.
    const lignesPropres = [];
    const dejaVues = new Map();

    for (const l of lignes) {
      const ligne = {
        designation: l.designation,
        quantite: Number(l.quantite),
        unite: UNITES.includes(l.unite) ? l.unite : "piece",
        prixUnitaireHT: Number(l.prixUnitaireHT),
        remise: Number(l.remise) || 0,
        tauxTVA: l.tauxTVA === undefined ? 19 : Number(l.tauxTVA),
        article: mongoose.isValidObjectId(l.article) ? l.article : undefined,
      };

      const cle = [
        ligne.article || String(ligne.designation).trim().toLowerCase(),
        ligne.unite,
        ligne.prixUnitaireHT,
        ligne.remise,
        ligne.tauxTVA,
      ].join("|");

      if (dejaVues.has(cle)) {
        dejaVues.get(cle).quantite += ligne.quantite;
      } else {
        dejaVues.set(cle, ligne);
        lignesPropres.push(ligne);
      }
    }

    let invoice;
    try {
      invoice = await Invoice.create({
        user: req.user._id,
        type,
        client: {
          nom: client.nom.trim(),
          matriculeFiscale: (client.matriculeFiscale || "").trim(),
          telephone: (client.telephone || "").trim(),
        },
        numero: await genererNumero(type, dateDocument),
        date: dateDocument,
        lignes: lignesPropres,
        timbreFiscal: type === "facture" ? TIMBRE_FISCAL : 0,
        statutPaiement: nonPaye ? "non_paye" : "paye",
        garantie: nonPaye ? garantie : "",
        datePaiementPrevue: nonPaye ? new Date(datePaiementPrevue) : undefined,
        datePaiement: type === "facture" && !nonPaye ? dateDocument : undefined,
      });
    } catch (err) {
      await annulerRetraits(retraits); // facture non enregistrée : on remet le stock
      throw err;
    }

    // Alertes de stock : articles vendus tombés à 0 ou sous leur stock minimum
    const alertesStock = [];
    if (type === "facture") {
      const idsArticles = [...new Set(retraits.map((r) => String(r.article)))];
      for (const id of idsArticles) {
        const art = await Article.findById(id)
          .select("code designation stockMin")
          .lean();
        if (!art) continue;

        const lignesStock = await Stock.find({ article: id }).lean();
        const total = lignesStock.reduce((somme, l) => somme + l.quantite, 0);
        const min = art.stockMin || 0;

        if (total <= 0) {
          alertesStock.push({ code: art.code, designation: art.designation, quantite: total, niveau: "rupture" });
        } else if (min > 0 && total <= min) {
          alertesStock.push({ code: art.code, designation: art.designation, quantite: total, niveau: "critique", stockMin: min });
        }
      }
    }

    res.status(201).json({ ...invoice.toObject(), alertesStock });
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

// PATCH /api/invoices/:id/paye - marquer une facture non payée comme payée
exports.marquerPayee = async (req, res) => {
  try {
    const invoice = await Invoice.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user._id,
        type: "facture",
        statutPaiement: "non_paye",
      },
      { statutPaiement: "paye", datePaiement: new Date() },
      { new: true }
    );
    if (!invoice) {
      return res.status(400).json({ message: "Facture introuvable ou déjà payée" });
    }
    res.json(invoice);
  } catch (error) {
    console.error(error);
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