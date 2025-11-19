const Notification = require("../models/notification.model");

/**
 * Utilitaire pour créer une notification
 */

exports.createNotification = async ({
  titre,
  contenu,
  destinataire,
  gym,
  type,
  context,
}) => {
  try {
    return await Notification.create({
      titre,
      contenu,
      destinataire,
      gym,
      type_notification: type,
      context,
      date_envoi: new Date(),
      estLu: false,
    });
  } catch (err) {
    console.error("Erreur création notification: ", err.messsage);
    throw err;
  }
};

/**
 * Lire toutes les notifications (ADMIN ou destinataire)
 */

exports.getAllNotifications = async (req, res) => {
  try {
    let filter = {};
    if (req.user.role !== "MEMBRE") filter.destinataire = req.user._id;
    const notifications = await Notification.find(filter)
      .populate("destinataire", "nom prenom email")
      .populate("gym", "nom adresse")
      .sort({ date_envoi: -1 }); // Correction: chainez les méthodes correctement

    res.status(200).json(notifications);
  } catch (err) {
    res.status(500).json({
      message: "Erreur récupération notifications",
      error: err.message,
    });
  }
};

exports.getNotificationById = async (req, res) => {
  try {
    const notif = await Notification.findById(req.params.id)
      .populate("destinataire", "nom prenom email")
      .populate("gym", "nom adresse");

    if (!notif) return res.status(404).json({ message: "Revenu introuvable." });

    res.status(200).json(notif);
  } catch (error) {
    console.error("getRevenuById:", error);
    res
      .status(500)
      .json({ message: "Erreur récupération revenu", error: error.message });
  }
};

/**
 * Marquer notification comme lue
 */

exports.markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification)
      return res.status(404).json({ message: "Notification introuvable." });

    // MEMBRE ne peut marquer que ses notifications
    if (
      req.user.role === "MEMBRE" &&
      notification.destinataire.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Accès refusé." });
    }

    notification.estLu = true;
    await notification.save();

    res
      .status(200)
      .json({ message: "Notification marquée comme lue", notification });
  } catch (error) {
    console.error("markAsRead:", error);
    res.status(500).json({
      message: "Erreur mise à jour notification",
      error: error.message,
    });
  }
};

exports.deleteNotification = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN")
      return res.status(403).json({ message: "Accès refusé." });
    const notif = await Notification.findByIdAndDelete(req.params.id);
    if (!notif)
      return res.status(400).json({ message: "Notification introuvable" });
    res.status(200).json({ message: "Notification supprimé" });
  } catch (err) {
    console.error("deleteNotification:", err);
    res.status(500).json({
      message: "Erreur suppression de la notification",
      error: err.message,
    });
  }
};
