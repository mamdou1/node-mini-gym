const router = require("express").Router();
const { verifyToken } = require("../middlewares/auth.middleware");
const controller = require("../controllers/trash.controller");

router.get("/", verifyToken, controller.getTrash);
router.patch("/:id/restore", verifyToken, controller.restore);
router.delete("/:id", verifyToken, controller.deleteForever);
router.delete("/", verifyToken, controller.emptyTrash);

module.exports = router;
