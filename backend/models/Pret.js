const mongoose = require("mongoose");

const pretSchema = new mongoose.Schema(
  {
    article: { type: mongoose.Schema.Types.ObjectId, ref: "Article", required: true },
    emplacement: { type: mongoose.Schema.Types.ObjectId, ref: "Emplacement", required: true },
    quantite: { type: Number, required: true, min: 1 },
    emprunteur: { type: String, required: true, trim: true },
    datePret: { type: Date, default: Date.now },
    dateRetourPrevue: { type: Date, required: true }, // obligatoire pour tout nouveau prêt
    statut: { type: String, enum: ["en_cours", "rendu"], default: "en_cours" },
    dateRetour: { type: Date },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Pret", pretSchema);