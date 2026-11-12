const express = require("express");
const {
  createInvoice,
  getMyInvoices,
  getInvoice,
  downloadInvoicePdf,
  getArticlesPourDocument,
  getStocksPourDocument,
  marquerPayee,
} = require("../controllers/invoiceController");
const { protect } = require("../middleware/authMiddleware");
const verifierType = require("../middleware/verifierType");
const clientz = require("../controllers/clientController");

const router = express.Router();

// Every route below requires a valid token and a type A user
router.use(protect, verifierType("A"));

router.get("/articles", getArticlesPourDocument); // must stay before "/:id"
router.get("/stocks", getStocksPourDocument);     // must stay before "/:id"
router.get("/clients", clientz.listerClients);    // must stay before "/:id"
router.get("/", getMyInvoices);
router.post("/", createInvoice);
router.patch("/:id/paye", marquerPayee);
router.get("/:id", getInvoice);
router.get("/:id/pdf", downloadInvoicePdf);

module.exports = router;