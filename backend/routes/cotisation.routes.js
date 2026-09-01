const express = require("express");
const router = express.Router();
const cotisationController = require("../controllers/cotisation.controller");
const { verifyToken } = require("../middlewares/auth.middleware");
const { authorizeRoles } = require("../middlewares/role.middleware");

router.post(
  "/",
  verifyToken,
  authorizeRoles("ADMIN"),
  cotisationController.createCotisation
);
router.patch("/payer/:id", verifyToken, cotisationController.payerCotisation);
router.get(
  "/",
  verifyToken,
  authorizeRoles("ADMIN", "MEMBRE_AUTHORIZE"),
  cotisationController.getAllCotisations
);
router.get("/:id", verifyToken, cotisationController.getCotisationById);
router.get(
  "/user/:userId",
  verifyToken,
  cotisationController.getCotisationsByUser
);

module.exports = router;

