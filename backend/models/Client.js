const mongoose = require("mongoose");

const clientSchema = new mongoose.Schema(
  {
    nom: { type: String, required: true, trim: true },
    matriculeFiscale: { type: String, required: true, unique: true, trim: true },
    telephone: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Client", clientSchema);