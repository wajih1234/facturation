const mongoose = require("mongoose");

const round3 = (n) => Math.round(n * 1000) / 1000;

const invoiceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    invoiceNumber: {
      type: String,
      required: true,
      unique: true,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    designation: {
      type: String,
      default: "Hébergement annuel",
    },
    amountHT: {
      type: Number,
      required: true,
      min: 0,
    },
    tvaRate: {
      type: Number,
      default: 19,
    },
    tvaAmount: Number,
    totalTTC: Number,
    isPaid: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Calculate VAT and total automatically before saving
invoiceSchema.pre("validate", async function () {
  this.tvaAmount = round3((this.amountHT * this.tvaRate) / 100);
  this.totalTTC = round3(this.amountHT + this.tvaAmount);
});

module.exports = mongoose.model("Invoice", invoiceSchema);