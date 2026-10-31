const express = require("express");
const {
  createInvoice,
  getMyInvoices,
  getInvoice,
downloadInvoicePdf,
} = require("../controllers/invoiceController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Every route below requires a valid token
router.use(protect);

router.get("/", getMyInvoices);
router.post("/", createInvoice);
router.get("/:id", getInvoice);
router.get("/:id/pdf", downloadInvoicePdf);

module.exports = router;