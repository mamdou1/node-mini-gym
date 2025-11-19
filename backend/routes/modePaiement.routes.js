const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middlewares/auth.middleware");
const { authorizeRoles } = require("../middlewares/role.middleware");
const {
  createModePaiement,
  getModePaiement,
  getByIdModePaiement,
} = require("../controllers/modePaiement.controller");

router.post("/", verifyToken, authorizeRoles("ADMIN"), createModePaiement);
router.get(
  "/",
  verifyToken,
  authorizeRoles("ADMIN", "MEMBRE_AUTHORIZE"),
  getModePaiement
);

router.get(
  "/:id",
  verifyToken,
  authorizeRoles("ADMIN", "MEMBRE_AUTHORIZE"),
  getByIdModePaiement
);
module.exports = router;
