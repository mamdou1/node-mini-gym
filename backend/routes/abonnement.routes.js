const express = require("express");
const router = express.Router();
//const abonnementController = require("../controllers/abonnement.controller");
const { verifyToken } = require("../middlewares/auth.middleware");
const { authorizeRoles } = require("../middlewares/role.middleware");
const {
  createAbonnement,
  renewAbonnement,
  pauseAbonnement,
  reprendreAbonnement,
  resilierAbonnement,
  getAllAbonnement,
  getAbonnementById,
  deleteAbonnement,
  NombreTotalAbonner,
} = require("../controllers/abonnement.controller");

router.post("/ajouter", verifyToken, authorizeRoles("ADMIN"), createAbonnement);
router.put(
  "/renouvellement/:id",
  verifyToken,
  authorizeRoles("ADMIN"),
  renewAbonnement
);
router.patch(
  "/pause/:id",
  verifyToken,
  authorizeRoles("ADMIN"),
  pauseAbonnement
);
router.patch(
  "/reprendre/:id",
  verifyToken,
  authorizeRoles("ADMIN"),
  reprendreAbonnement
);
router.patch(
  "/resilier/:id",
  verifyToken,
  authorizeRoles("ADMIN"),
  resilierAbonnement
);

router.get("/abonnement-total", verifyToken, NombreTotalAbonner);
router.get(
  "/",
  verifyToken,
  authorizeRoles("ADMIN", "MEMBRE_AUTHORIZE"),
  getAllAbonnement
);
router.get(
  "/:id",
  verifyToken,
  authorizeRoles("ADMIN", "MEMBRE_AUTHORIZE"),
  getAbonnementById
);
router.delete(
  "/:id",
  verifyToken,
  authorizeRoles("ADMIN", "MEMBRE_AUTHORIZE"),
  deleteAbonnement
);
module.exports = router;
