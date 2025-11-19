/**
 * controllers/depense.controller.js
 *
 * Gestion des dépenses de la salle
 * - CRUD complet
 * - Notification lors de la création
 */

const Depense = require("../models/depense.model");
const ModePaiement = require("../models/ModePaiement.model");
const Type = require("../models/type.model");
const Notification = require("./notification.controller").createNotification;

/**
 * Créer une dépense (ADMIN)
 */
exports.createDepense = async (req, res) => {
  try {
    if (!req.user || req.user.role !== "ADMIN") {
      return res.status(403).json({ message: "Accès refusé." });
    }

    const { type, mode_paiement, description, montant } = req.body;

    if (!type || !mode_paiement || !montant) {
      return res.status(400).json({ message: "Champs requis manquants." });
    }

    // Vérifier si le mode de paiement existe par ID
    const modePaiementExiste = await ModePaiement.findById(mode_paiement);
    if (!modePaiementExiste) {
      return res.status(400).json({ message: "Mode de paiement invalide." });
    }

    // Vérifier si le type de dépense existe par ID
    const typeDepenseExiste = await Type.findById(type);
    if (!typeDepenseExiste) {
      return res.status(400).json({ message: "Type de dépense invalide." });
    }

    const adminGym = req.user.gyms;

    const depense = await Depense.create({
      type,
      description,
      montant,
      mode_paiement, // ✅ ID du ModePaiement
      enregistrerPar: req.user._id,
      gym: adminGym,
    });

    // Notification
    if (typeof Notification === "function") {
      await Notification({
        titre: "Nouvelle dépense enregistrée",
        contenu: `Une dépense "${typeDepenseExiste.nom}" de ${montant} FCFA a été enregistrée.`,
        destinataire: req.user._id,
        gym: adminGym,
        type: "DEPENSE",
        context: "CREATION",
      });
    }

    const depensePopulee = await Depense.findById(depense._id)
      .populate("enregistrerPar", "nom prenom email")
      .populate("gym", "nom adresse")
      .populate("mode_paiement", "nom")
      .populate("type", "nom");

    res.status(201).json({ message: "Dépense créée", depense: depensePopulee });
  } catch (error) {
    console.error("createDepense:", error);
    res
      .status(500)
      .json({ message: "Erreur création dépense", error: error.message });
  }
};
/**
 * Lire toutes les dépenses (ADMIN, RECEPTIONNISTE)
 */
exports.getAllDepenses = async (req, res) => {
  try {
    if (!["ADMIN", "RECEPTIONNISTE"].includes(req.user.role))
      return res.status(403).json({ message: "Accès refusé." });

    const depenses = await Depense.find()
      .populate("enregistrerPar", "nom prenom email")
      .populate("gym", "nom adresse")
      .populate("mode_paiement", "nom")
      .populate("type", "nom")
      .sort({ createdAt: -1 }); // Tri par date de création décroissante

    res.status(200).json(depenses);
  } catch (error) {
    console.error("getAllDepenses:", error);
    res
      .status(500)
      .json({ message: "Erreur récupération dépenses", error: error.message });
  }
};

/**
 * Mettre à jour une dépense (ADMIN)
 */
exports.updateDepense = async (req, res) => {
  try {
    if (!req.user || req.user.role !== "ADMIN") {
      return res.status(403).json({ message: "Accès refusé." });
    }

    const { type, mode_paiement, description, montant } = req.body;

    const depenseExistante = await Depense.findById(req.params.id);
    if (!depenseExistante) {
      return res.status(404).json({ message: "Dépense introuvable." });
    }

    // Vérifier si le mode de paiement existe par ID
    if (mode_paiement) {
      const modePaiementExiste = await ModePaiement.findById(mode_paiement);
      if (!modePaiementExiste) {
        return res.status(400).json({ message: "Mode de paiement invalide." });
      }
    }

    // Vérifier si le type de dépense existe par ID
    if (type) {
      const typeExiste = await Type.findById(type);
      if (!typeExiste) {
        return res.status(400).json({ message: "Type de dépense invalid." });
      }
    }

    const updates = {};
    if (type) updates.type = type;
    if (description) updates.description = description;
    if (montant) updates.montant = montant;
    if (mode_paiement) updates.mode_paiement = mode_paiement;

    const depense = await Depense.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    })
      .populate("enregistrerPar", "nom prenom email")
      .populate("gym", "nom adresse")
      .populate("type", "nom") // ✅ pour afficher le nom du mode
      .populate("mode_paiement", "nom"); // ✅ pour afficher le nom du mode

    res.status(200).json({ message: "Dépense mise à jour", depense });
  } catch (error) {
    console.error("updateDepense:", error);
    res
      .status(500)
      .json({ message: "Erreur mise à jour dépense", error: error.message });
  }
};
/**
 * Lire une dépense par ID
 */
exports.getDepenseById = async (req, res) => {
  try {
    const depense = await Depense.findById(req.params.id)
      .populate("enregistrerPar", "nom prenom email")
      .populate("gym", "nom adresse")
      .populate("type", "nom")
      .populate("mode_paiement", "nom");

    if (!depense)
      return res.status(404).json({ message: "Dépense introuvable." });

    res.status(200).json(depense);
  } catch (error) {
    console.error("getDepenseById:", error);
    res
      .status(500)
      .json({ message: "Erreur récupération dépense", error: error.message });
  }
};

/**
 * Supprimer une dépense (ADMIN)
 */
exports.deleteDepense = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN")
      return res.status(403).json({ message: "Accès refusé." });

    const depense = await Depense.findByIdAndDelete(req.params.id);
    if (!depense)
      return res.status(404).json({ message: "Dépense introuvable." });

    res.status(200).json({ message: "Dépense supprimée." });
  } catch (error) {
    console.error("deleteDepense:", error);
    res
      .status(500)
      .json({ message: "Erreur suppression dépense", error: error.message });
  }
};

exports.DepenseTotal = async (req, res) => {
  try {
    const result = await Depense.aggregate([
      { $group: { _id: null, total: { $sum: "$montant" } } },
    ]);
    const totalDepense = result[0]?.total || 0;
    res.status(200).json({ totalDepense });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Erreur calcul revenu", error: err.message });
  }
};
