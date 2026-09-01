const express = require("express");
const router = express.Router();
const revenuController = require("../controllers/revenu.controller");
const { verifyToken } = require("../middlewares/auth.middleware");
const { authorizeRoles } = require("../middlewares/role.middleware");

// CRUD revenus
router.post(
  "/",
  verifyToken,
  authorizeRoles("ADMIN"),
  revenuController.createRevenu
);

router.get("/revenu-total", verifyToken, revenuController.RevenuTotal);
router.get(
  "/",
  verifyToken,
  authorizeRoles("ADMIN", "MEMBRE_AUTHORIZE"),
  revenuController.getAllRevenus
);
router.get("/:id", verifyToken, revenuController.getRevenuById);
router.put(
  "/:id",
  verifyToken,
  authorizeRoles("ADMIN"),
  revenuController.updateRevenu
);
router.delete(
  "/:id",
  verifyToken,
  authorizeRoles("ADMIN"),
  revenuController.deleteRevenu
);

module.exports = router;
