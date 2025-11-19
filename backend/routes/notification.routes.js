const express = require("express");
const router = express.Router();
const notificationController = require("../controllers/notification.controller");
const { verifyToken } = require("../middlewares/auth.middleware");

// Récupérer toutes les notifications (MEMBRE ou ADMIN)
router.get("/", verifyToken, notificationController.getAllNotifications);
router.get("/:id", verifyToken, notificationController.getNotificationById);

// Marquer une notification comme lue
router.patch("/read/:id", verifyToken, notificationController.markAsRead);

router.delete("/:id", verifyToken, notificationController.deleteNotification);

module.exports = router;
