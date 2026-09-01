const { Notification, User, Gym } = require("../models");
const { moveToTrash } = require("../utils/trash.utils");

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
      destinataire_id: destinataire,
      gym_id: gym,
      type_notification: type,
      context,
      date_envoi: new Date(),
      est_lu: false,
    });
  } catch (err) {
    console.error("Erreur création notification: ", err.message);
    throw err;
  }
};

/**
 * Lire toutes les notifications (MEMBRE ou ADMIN)
 */
exports.getAllNotifications = async (req, res) => {
  try {
    const filter = {};
    if (req.user.role === "MEMBRE") {
      filter.destinataire_id = req.user._id;
    } else if (req.user.gyms?.[0]) {
      filter.gym_id = req.user.gyms[0];
    }

    const notifications = await Notification.findAll({
      where: filter,
      include: [
        {
          model: User,
          as: "destinataire",
          attributes: ["nom", "prenom", "email"],
        },
        {
          model: Gym,
          as: "gym",
          attributes: ["nom", "adresse"],
        },
      ],
      order: [["date_envoi", "DESC"]],
    });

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
    const notif = await Notification.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: "destinataire",
          attributes: ["nom", "prenom", "email"],
        },
        {
          model: Gym,
          as: "gym",
          attributes: ["nom", "adresse"],
        },
      ],
    });

    if (!notif)
      return res.status(404).json({ message: "Notification introuvable." });

    res.status(200).json(notif);
  } catch (error) {
    console.error("getNotificationById:", error);
    res.status(500).json({
      message: "Erreur récupération notification",
      error: error.message,
    });
  }
};

/**
 * Marquer notification comme lue
 */
exports.markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findByPk(req.params.id);
    if (!notification)
      return res.status(404).json({ message: "Notification introuvable." });

    if (
      req.user.role === "MEMBRE" &&
      notification.destinataire_id !== req.user._id
    ) {
      return res.status(403).json({ message: "Accès refusé." });
    }

    notification.est_lu = true;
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

    const deleted = await moveToTrash({
      model: Notification,
      type: "NOTIFICATION",
      id: req.params.id,
      deletedBy: req.user._id,
      label: (item) => item.titre || `Notification #${item.id}`,
    });
    if (!deleted)
      return res.status(400).json({ message: "Notification introuvable" });

    res.status(200).json({
      message: "Notification déplacée dans la corbeille",
    });
  } catch (err) {
    console.error("deleteNotification:", err);
    res.status(500).json({
      message: "Erreur suppression de la notification",
      error: err.message,
    });
  }
};
