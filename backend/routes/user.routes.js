const express = require("express");
const router = express.Router();
//const userController = require("../controllers/user.controller");
const { verifyToken } = require("../middlewares/auth.middleware");
const { authorizeRoles } = require("../middlewares/role.middleware");
const {
  createUser,
  getUsers,
  getUsersById,
  updatUserByAdmin,
  updateUserProfil,
  countMembres,
  getMe,
  deleteMembre,
} = require("../controllers/user.controller");
const upload = require("../middlewares/upload.middleware");

router.post(
  "/",
  verifyToken,
  authorizeRoles("ADMIN"),
  upload.single("photoProfil"),
  createUser
);
router.get(
  "/",
  verifyToken,
  authorizeRoles("ADMIN", "MEMBRE_AUTHORIZE"),
  getUsers
);
router.get("/totalMembre", verifyToken, authorizeRoles("ADMIN"), countMembres);
router.get("/me", verifyToken, getMe);
router.get("/:id", verifyToken, getUsersById);
router.put(
  "/update-by-admin/:id",
  verifyToken,
  authorizeRoles("ADMIN"),
  upload.single("photoProfil"),
  updatUserByAdmin
);
router.put(
  "/update-profil/:id",
  verifyToken,
  upload.single("photoProfil"),
  updateUserProfil
);
router.delete("/:id", verifyToken, authorizeRoles("ADMIN"), deleteMembre);

// Déconnexion
//router.post("/logout", verifyToken, userController.logout);

module.exports = router;
