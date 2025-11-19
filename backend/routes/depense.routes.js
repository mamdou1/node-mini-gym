const express = require("express");
const router = express.Router();
const depenseController = require("../controllers/depense.controller");
const { verifyToken } = require("../middlewares/auth.middleware");
const { authorizeRoles } = require("../middlewares/role.middleware");

// CRUD dépenses
router.post(
  "/",
  verifyToken,
  authorizeRoles("ADMIN"),
  depenseController.createDepense
);
router.get("/depense-total", verifyToken, depenseController.DepenseTotal);
router.get(
  "/",
  verifyToken,
  authorizeRoles("ADMIN", "MEMBRE_AUTHORIZE"),
  depenseController.getAllDepenses
);
router.get("/:id", verifyToken, depenseController.getDepenseById);
router.put(
  "/:id",
  verifyToken,
  authorizeRoles("ADMIN"),
  depenseController.updateDepense
);
router.delete(
  "/:id",
  verifyToken,
  authorizeRoles("ADMIN"),
  depenseController.deleteDepense
);

module.exports = router;
