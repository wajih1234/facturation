const express = require("express");
const {
  createInvoice,
  getMyInvoices,
  getInvoice,
downloadInvoicePdf,
} = require("../controllers/invoiceController");
const { protect } = require("../middleware/authMiddleware");
const verifierType = require("../middleware/verifierType");
const router = express.Router();

// Every route below requires a valid token
router.use(protect,verifierType("A"));

router.get("/", getMyInvoices);
router.post("/", createInvoice);
router.get("/:id", getInvoice);
router.get("/:id/pdf", downloadInvoicePdf);

module.exports = router;