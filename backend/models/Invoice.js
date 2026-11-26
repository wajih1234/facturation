const mongoose = require("mongoose");

const arrondir3 = (n) => Math.round(n * 1000) / 1000;

const ligneSchema = new mongoose.Schema(
  {
    article: { type: mongoose.Schema.Types.ObjectId, ref: "Article" },
    emplacement: { type: mongoose.Schema.Types.ObjectId, ref: "Emplacement" },
    designation: { type: String, required: true, trim: true },
    quantite: { type: Number, required: true, min: 0, default: 1 },
    unite: {
      type: String,
      enum: ["piece", "kg", "litre", "paquet", "boite", "carton", "sachet"],
      default: "piece",
    },
    prixUnitaireHT: { type: Number, required: true, min: 0 },
    remise: { type: Number, min: 0, max: 100, default: 0 }, // en %
    tauxTVA: { type: Number, default: 19 }, // en %
    totalHT: Number, // après remise, calculé par le serveur
  },
  { _id: false }
);

const invoiceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: ["facture", "devis"],
      default: "facture",
    },
    client: {
      nom: { type: String, required: true, trim: true },
      matriculeFiscale: { type: String, trim: true, default: "" },
      telephone: { type: String, trim: true, default: "" },
    },
    numero: {
      type: String,
      required: true,
      unique: true,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    lignes: {
      type: [ligneSchema],
      validate: [(v) => v.length > 0, "Au moins une ligne est requise"],
    },
    totalHT: Number,
    totalTVA: Number,
    totalTTC: Number,
    timbreFiscal: { type: Number, default: 0 }, // 1 DT sur les factures
    netAPayer: Number, // totalTTC + timbreFiscal

    // Paiement (factures uniquement, jamais imprimé sur le PDF)
    statutPaiement: {
      type: String,
      enum: ["paye", "non_paye"],
      default: "paye",
    },
    garantie: {
      type: String,
      enum: ["", "cheque", "traite", "virement", "especes", "autre"],
      default: "",
    },
    datePaiementPrevue: { type: Date }, // date de paiement promise (facture non payée)
    datePaiement: { type: Date }, // date réelle du paiement
  },
  { timestamps: true }
);

// Le serveur calcule tous les montants avant l'enregistrement
invoiceSchema.pre("validate", async function () {
  let totalHT = 0;
  let totalTVA = 0;

  this.lignes.forEach((ligne) => {
    const ligneHT =
      ligne.quantite * ligne.prixUnitaireHT * (1 - ligne.remise / 100);
    ligne.totalHT = arrondir3(ligneHT);
    totalHT += ligne.totalHT;
    totalTVA += (ligne.totalHT * ligne.tauxTVA) / 100;
  });

  this.totalHT = arrondir3(totalHT);
  this.totalTVA = arrondir3(totalTVA);
  this.totalTTC = arrondir3(totalHT + totalTVA);
  this.netAPayer = arrondir3(this.totalTTC + (this.timbreFiscal || 0));
});

module.exports = mongoose.model("Invoice", invoiceSchema);