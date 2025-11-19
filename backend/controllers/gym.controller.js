const Gym = require("../models/gym.model");
const User = require("../models/user.model");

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

    const gym = await Gym.create(req.body);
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
    const gyms = await Gym.find().populate(
      "users",
      "nom prenom email telephone role"
    );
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
    const gym = await Gym.findById(req.params.id).populate(
      "users",
      "nom prenom email telephone role"
    );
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

    const gym = await Gym.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!gym) return res.status(404).json({ message: "Salle non trouvée" });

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

    const gym = await Gym.findByIdAndDelete(req.params.id);
    if (!gym) return res.status(404).json({ message: "Salle non trouvée" });

    res.status(200).json({ message: "Salle supprimée avec succès" });
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la suppression de la salle",
      error: error.message,
    });
  }
};
