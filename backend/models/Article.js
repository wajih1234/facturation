const mongoose = require("mongoose");

const articleSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
      match: [
        /^[A-Za-z0-9]+$/,
        "Le code article ne peut contenir que des lettres et des chiffres",
      ],
    },
    designation: {
      type: String,
      required: true,
      trim: true,
    },
    prixAchat: { type: Number, required: true, min: 0 }, // HT
    prixVente: { type: Number, required: true, min: 0 }, // HT
    quantite: { type: Number, default: 0, min: 0 }, 
    unite: {
  type: String,
  enum: ["piece", "kg", "litre", "paquet", "boite", "carton", "sachet"],
  default: "piece",
},
    tauxTVA: {
      type: Number,
      enum: [0, 7, 13, 19],
      default: 19,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Article", articleSchema);