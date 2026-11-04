// routes/transferts.js
const router = require("express").Router();
const { protect } = require("../middleware/authMiddleware");
const verifierType = require("../middleware/verifierType");

const c = require("../controllers/transfertController");

router.use(protect, verifierType("C"));
router.get("/stocks", c.getStocks);
router.get("/emplacements", c.getEmplacements);
router.post("/emplacements", c.createEmplacement);
router.get("/", c.getTransferts);
router.post("/", c.createTransfert);

module.exports = router;