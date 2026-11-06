// routes/entrees.js
const router = require("express").Router();
const { protect } = require("../middleware/authMiddleware");
const verifierType = require("../middleware/verifierType");

const c = require("../controllers/entreeController");

router.use(protect, verifierType("E"));
router.get("/", c.getEntrees);
router.post("/", c.createEntree);

module.exports = router;