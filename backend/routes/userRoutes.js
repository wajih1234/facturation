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
const clientC = require("../controllers/clientController");
// Every route below requires a valid token AND the admin role
router.use(protect, adminOnly);

router.get("/", getUsers);
router.post("/", createUser);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);
//emplacements
router.post("/emplacements", c.createEmplacement);
router.get("/emplacements", c.getEmplacements);
router.delete("/emplacements/:id", c.deleteEmplacement);
// clients routes 
router.post("/clients", clientC.ajouterClient);
router.put("/clients/:id", clientC.modifierClient);
router.delete("/clients/:id", clientC.supprimerClient);
router.get("/clients", clientC.listerClients);
module.exports = router;