const express = require("express");
const {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
} = require("../controllers/userController");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const c = require("../controllers/transfertController");
const router = express.Router();

// Every route below requires a valid token AND the admin role
router.use(protect, adminOnly);

router.get("/", getUsers);
router.post("/", createUser);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);
router.post("/emplacements", c.createEmplacement);
router.get("/emplacements", c.getEmplacements);
router.delete("/emplacements/:id", c.deleteEmplacement);
module.exports = router;