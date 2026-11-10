const express = require("express");
const {
  createArticle,
  getArticles,
  updateArticle,
  deleteArticle,
} = require("../controllers/articleController");
const { protect } = require("../middleware/authMiddleware");
const verifierType = require("../middleware/verifierType");

const router = express.Router();

// Il faut être connecté (protect), puis avoir un compte de type B
router.use(protect, verifierType("B"));

router.get("/", getArticles);
router.post("/", createArticle);
router.put("/:id", updateArticle);
router.delete("/:id", deleteArticle);

module.exports = router;