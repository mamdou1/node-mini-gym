const express = require("express");
const router = express.Router();
const gymController = require("../controllers/gym.controller");
const { verifyToken } = require("../middlewares/auth.middleware");
const { authorizeRoles } = require("../middlewares/role.middleware");

router.post("/", verifyToken, authorizeRoles("ADMIN"), gymController.createGym);
router.get("/", verifyToken, gymController.getGyms);
router.get("/:id", verifyToken, gymController.getGymById);
router.put(
  "/:id",
  verifyToken,
  authorizeRoles("ADMIN"),
  gymController.updateGym
);
router.delete(
  "/:id",
  verifyToken,
  authorizeRoles("ADMIN"),
  gymController.deleteGym
);

module.exports = router;
