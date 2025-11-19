/**
 * controllers/cotisation.controller.js
 *
 * Gestion des cotisations :
 * - createCotisation
 * - getAllCotisations
 * - getCotisationById
 * - payerCotisation
 * - getCotisationsByUser
 */

const Cotisation = require("../models/cotisation.model");
const User = require("../models/user.model");
const Gym = require("../models/gym.model");
const Notification = require("../models/notification.model");

/**
 * Helper : créer notification
 */
async function createNotification({
  titre,
  contenu,
  destinataire,
  gym,
  type,
  context,
}) {
  try {
    await Notification.create({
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
    console.error("Erreur création notification :", err.message);
  }
}

/**
 * Créer une cotisation (ADMIN)
 * body attendu : { membre, gym, titre, date_debut, date_fin, montant }
 */
exports.createCotisation = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({
        message:
          "Accès refusé : seuls les admins peuvent créer une cotisation.",
      });
    }

    const { membre, mode_paiement, titre, date_debut, date_fin, montant } =
      req.body;
    if (
      !membre ||
      !mode_paiement ||
      !titre ||
      !date_debut ||
      !date_fin ||
      !montant
    ) {
      return res.status(400).json({ message: "Champs requis manquants." });
    }

    const memberUser = await User.findById(membre);
    if (!memberUser)
      return res.status(404).json({ message: "Membre introuvable." });

    const adminGym = req.user.gyms?.[0];

    if (!adminGym) {
      return res.status(400).json({ message: "Aucun gym lié à cet admin." });
    }

    const gymDoc = await Gym.findById(adminGym);
    if (!gymDoc) return res.status(404).json({ message: "Gym introuvable." });

    const cotisation = await Cotisation.create({
      membre,
      admin: req.user._id,
      gym: adminGym,
      titre,
      date_debut: new Date(date_debut),
      date_fin: new Date(date_fin),
      montant: Number(montant),
      montant_total: Number(montant),
      status: "NON_PAYER",
      mode_paiement: "CASH",
      date_payer: null,
    });

    // Notification au membre
    await createNotification({
      titre: "Nouvelle cotisation",
      contenu: `Une nouvelle cotisation "${titre}" a été créée. Montant : ${montant}FCFA`,
      destinataire: membre,
      gyms: adminGym,
      type: "COTISATION",
      context: "CREATION",
    });

    res.status(201).json({ message: "Cotisation créée", cotisation });
  } catch (error) {
    console.error("createCotisation:", error);
    res
      .status(500)
      .json({ message: "Erreur création cotisation", error: error.message });
  }
};

/**
 * Enregistrer le paiement d'une cotisation (ADMIN ou MEMBRE)
 * body attendu : { montant }
 */
exports.payerCotisation = async (req, res) => {
  try {
    const cotisation = await Cotisation.findById(req.params.id);
    if (!cotisation)
      return res.status(404).json({ message: "Cotisation introuvable." });

    // Vérification de droit
    if (
      req.user.role === "MEMBRE" &&
      cotisation.membre.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message:
          "Accès refusé pour le role (MEMBRE) : vous ne pouvez payer que vos propres cotisations.",
      });
    }

    const { montant } = req.body;
    if (!montant || montant <= 0)
      return res.status(400).json({ message: "Montant invalide." });

    cotisation.montant_total =
      (cotisation.montant_total || 0) + Number(montant);
    cotisation.status = "PAYER";
    cotisation.date_payer = new Date();
    await cotisation.save();

    // Notification
    await createNotification({
      titre: "Paiement de cotisation",
      contenu: `Vous avez payé ${montant}€ pour la cotisation "${cotisation.titre}".`,
      destinataire: cotisation.membre,
      gym: cotisation.gym,
      type: "COTISATION",
      context: "PAIEMENT",
    });

    res.status(200).json({ message: "Paiement enregistré", cotisation });
  } catch (error) {
    console.error("payerCotisation:", error);
    res
      .status(500)
      .json({ message: "Erreur lors du paiement", error: error.message });
  }
};

/**
 * Récupérer toutes les cotisations (ADMIN, RECEPTIONNISTE)
 */
exports.getAllCotisations = async (req, res) => {
  try {
    if (!["ADMIN", "RECEPTIONNISTE"].includes(req.user.role)) {
      return res.status(403).json({ message: "Accès refusé." });
    }

    const cotisations = await Cotisation.find()
      .populate("membre", "nom prenom email")
      .populate("admin", "nom prenom email")
      .populate("gym", "nom adresse");

    res.status(200).json(cotisations);
  } catch (error) {
    console.error("getAllCotisations:", error);
    res.status(500).json({
      message: "Erreur récupération cotisations",
      error: error.message,
    });
  }
};

/**
 * Récupérer une cotisation par ID
 */
exports.getCotisationById = async (req, res) => {
  try {
    const cotisation = await Cotisation.findById(req.params.id)
      .populate("membre", "nom prenom email")
      .populate("enregistrePar", "nom prenom email")
      .populate("gym", "nom adresse");

    if (!cotisation)
      return res.status(404).json({ message: "Cotisation introuvable." });

    // MEMBRE ne voit que ses propres cotisations
    if (
      req.user.role === "MEMBRE" &&
      cotisation.membre._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Accès refusé." });
    }

    res.status(200).json(cotisation);
  } catch (error) {
    console.error("getCotisationById:", error);
    res.status(500).json({
      message: "Erreur récupération cotisation",
      error: error.message,
    });
  }
};

/**
 * Récupérer toutes les cotisations d’un membre (MEMBRE ou ADMIN)
 */
exports.getCotisationsByUser = async (req, res) => {
  try {
    const userId = req.params.userId;

    if (req.user.role === "MEMBRE" && req.user._id.toString() !== userId) {
      return res.status(403).json({ message: "Accès refusé." });
    }

    const cotisations = await Cotisation.find({ membre: userId })
      .populate("membre", "nom prenom email")
      .populate("enregistrePar", "nom prenom email")
      .populate("gym", "nom adresse");

    res.status(200).json(cotisations);
  } catch (error) {
    console.error("getCotisationsByUser:", error);
    res.status(500).json({
      message: "Erreur récupération cotisations utilisateur",
      error: error.message,
    });
  }
};
