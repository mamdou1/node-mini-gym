const { Gym, User } = require("../models");
const { moveToTrash } = require("../utils/trash.utils");

/**
 * ✅ Créer un gym (ADMIN uniquement)
 */
exports.createGym = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({
        message: "Accès interdit : seuls les admins peuvent créer un gym.",
      });
    }

    if (!req.body.nom?.trim()) {
      return res.status(400).json({ message: "Le nom de la salle est requis." });
    }
    const gym = await Gym.create({
      nom: req.body.nom.trim(),
      adresse: req.body.adresse || "Non renseignée",
      telephone: req.body.telephone || "Non renseigné",
    });
    const admin = await User.findByPk(req.user._id);
    if (admin) await admin.addGym(gym);
    res.status(201).json({ message: "Salle créée avec succès", gym });
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la création de la salle",
      error: error.message,
    });
  }
};

/**
 * ✅ Récupérer toutes les salles
 */
exports.getGyms = async (req, res) => {
  try {
    const gyms = await Gym.findAll({
      include: [
        {
          model: User,
          as: "users",
          attributes: ["nom", "prenom", "email", "telephone", "role"],
          through: { attributes: [] },
        },
      ],
    });
    res.status(200).json(gyms);
  } catch (error) {
    res.status(500).json({
      message: "Erreur de récupération des salles",
      error: error.message,
    });
  }
};

/**
 * ✅ Récupérer une salle par ID
 */
exports.getGymById = async (req, res) => {
  try {
    const gym = await Gym.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: "users",
          attributes: ["nom", "prenom", "email", "telephone", "role"],
          through: { attributes: [] },
        },
      ],
    });
    if (!gym) return res.status(404).json({ message: "Salle non trouvée" });

    res.status(200).json(gym);
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la récupération de la salle",
      error: error.message,
    });
  }
};

/**
 * ✅ Mettre à jour une salle
 */
exports.updateGym = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res
        .status(403)
        .json({ message: "Seul un admin peut modifier une salle." });
    }

    const gym = await Gym.findByPk(req.params.id);
    if (!gym) return res.status(404).json({ message: "Salle non trouvée" });

    await gym.update(req.body);
    res.status(200).json({ message: "Salle mise à jour avec succès", gym });
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la mise à jour de la salle",
      error: error.message,
    });
  }
};

/**
 * ✅ Supprimer une salle
 */
exports.deleteGym = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res
        .status(403)
        .json({ message: "Seul un admin peut supprimer une salle." });
    }

    const gym = await moveToTrash({
      model: Gym,
      type: "GYM",
      id: req.params.id,
      deletedBy: req.user._id,
      label: (item) => item.nom,
    });
    if (!gym) return res.status(404).json({ message: "Salle non trouvée" });
    res.status(200).json({ message: "Salle déplacée dans la corbeille" });
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la suppression de la salle",
      error: error.message,
    });
  }
};
