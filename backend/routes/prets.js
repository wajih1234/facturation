const router = require("express").Router();
const { protect } = require("../middleware/authMiddleware");
const verifierType = require("../middleware/verifierType");
const t = require("../controllers/transfertController");
const p = require("../controllers/pretController");

router.use(protect, verifierType("D"));
router.get("/stocks", t.getStocks);
router.get("/", p.getPrets);
router.post("/", p.createPret);
router.patch("/:id/retour", p.retourPret);

module.exports = router;