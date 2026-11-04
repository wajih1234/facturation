const mongoose = require("mongoose");

const transfertSchema = new mongoose.Schema(
  {
    article: { type: mongoose.Schema.Types.ObjectId, ref: "Article", required: true },
    source: { type: mongoose.Schema.Types.ObjectId, ref: "Emplacement", required: true },
    destination: { type: mongoose.Schema.Types.ObjectId, ref: "Emplacement", required: true },
    quantite: { type: Number, required: true, min: 1 },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Transfert", transfertSchema);