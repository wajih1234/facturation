const Invoice = require("../models/Invoice");
const generateInvoicePdf = require("../utils/generateInvoicePdf");
// Builds numbers like FAC-2026-0001 (restarts each year)
const generateInvoiceNumber = async (date) => {
  const year = new Date(date).getFullYear();
  const count = await Invoice.countDocuments({
    date: {
      $gte: new Date(`${year}-01-01`),
      $lt: new Date(`${year + 1}-01-01`),
    },
  });
  return `FAC-${year}-${String(count + 1).padStart(4, "0")}`;
};

// POST /api/invoices - create an invoice for the logged-in user
exports.createInvoice = async (req, res) => {
  try {
    const { date, amountHT, isPaid, designation } = req.body;

    if (amountHT === undefined || Number(amountHT) <= 0) {
      return res.status(400).json({ message: "A valid amount is required" });
    }

    const invoiceDate = date ? new Date(date) : new Date();

    const invoice = await Invoice.create({
      user: req.user._id,
      invoiceNumber: await generateInvoiceNumber(invoiceDate),
      date: invoiceDate,
      amountHT: Number(amountHT),
      isPaid: Boolean(isPaid),
      designation: designation || "Hébergement annuel",
    });

    res.status(201).json(invoice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/invoices - history of the logged-in user
exports.getMyInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find({ user: req.user._id }).sort({ date: -1 });
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/invoices/:id - one invoice (only if it belongs to the user)
exports.getInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }
    res.json(invoice);
  } catch (error) {
    res.status(404).json({ message: "Invoice not found" });
  }
};
// GET /api/invoices/:id/pdf - download the invoice as PDF
exports.downloadInvoicePdf = async (req, res) => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${invoice.invoiceNumber}.pdf"`
    );

    generateInvoicePdf(invoice, req.user, res);
  } catch (error) {
    res.status(404).json({ message: "Invoice not found" });
  }
};