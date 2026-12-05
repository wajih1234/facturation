const mongoose = require("mongoose");

const stockSchema = new mongoose.Schema(
  {
    article: { type: mongoose.Schema.Types.ObjectId, ref: "Article", required: true },
    emplacement: { type: mongoose.Schema.Types.ObjectId, ref: "Emplacement", required: true },
    quantite: { type: Number, required: true, min: 0, default: 0 },
    stockMin: { type: Number, default: 0, min: 0 },
    stockMax: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

stockSchema.index({ article: 1, emplacement: 1 }, { unique: true });

module.exports = mongoose.model("Stock", stockSchema);