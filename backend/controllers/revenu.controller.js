/**
 * controllers/revenu.controller.js
 *
 * Gestion des autres revenus
 * - CRUD complet
 * - Notification lors de la création
 */

const Revenu = require("../models/revenu.model");
const createNotification =
  require("./notification.controller").createNotification;

exports.createRevenu = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN")
      return res.status(403).json({ message: "Accès refusé." });

    const { titre, mode_paiement, description, montant } = req.body;
    if (!titre || !mode_paiement || !montant)
      return res.status(400).json({ message: "Champs requis manquants." });
    const adminGym = req.user.gyms?.[0];

    const revenu = await Revenu.create({
      titre,
      description,
      montant,
      mode_paiement: "CASH",
      enregistrerPar: req.user._id,
      gym: adminGym,
    });

    await createNotification({
      titre: "Nouveau revenu enregistré",
      contenu: `Un revenu "${titre}" de ${montant}€ a été enregistré.`,
      destinataire: req.user._id,
      gym: adminGym,
      type: "REVENU",
      context: "CREATION",
    });

    res.status(201).json({ message: "Revenu créé", revenu });
  } catch (error) {
    console.error("createRevenu:", error);
    res
      .status(500)
      .json({ message: "Erreur création revenu", error: error.message });
  }
};

exports.getAllRevenus = async (req, res) => {
  try {
    if (!["ADMIN", "RECEPTIONNISTE"].includes(req.user.role))
      return res.status(403).json({ message: "Accès refusé." });

    const revenus = await Revenu.find()
      .populate("enregistrerPar", "nom prenom email")
      .populate("gym", "nom adresse");

    res.status(200).json(revenus);
  } catch (error) {
    console.error("getAllRevenus:", error);
    res
      .status(500)
      .json({ message: "Erreur récupération revenus", error: error.message });
  }
};

exports.getRevenuById = async (req, res) => {
  try {
    const revenu = await Revenu.findById(req.params.id)
      .populate("enregistrerPar", "nom prenom email")
      .populate("gym", "nom adresse");

    if (!revenu)
      return res.status(404).json({ message: "Revenu introuvable." });

    res.status(200).json(revenu);
  } catch (error) {
    console.error("getRevenuById:", error);
    res
      .status(500)
      .json({ message: "Erreur récupération revenu", error: error.message });
  }
};

exports.updateRevenu = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN")
      return res.status(403).json({ message: "Accès refusé." });

    const revenu = await Revenu.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!revenu)
      return res.status(404).json({ message: "Revenu introuvable." });

    res.status(200).json({ message: "Revenu mis à jour", revenu });
  } catch (error) {
    console.error("updateRevenu:", error);
    res
      .status(500)
      .json({ message: "Erreur mise à jour revenu", error: error.message });
  }
};

exports.deleteRevenu = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN")
      return res.status(403).json({ message: "Accès refusé." });

    const revenu = await Revenu.findByIdAndDelete(req.params.id);
    if (!revenu)
      return res.status(404).json({ message: "Revenu introuvable." });

    res.status(200).json({ message: "Revenu supprimé." });
  } catch (error) {
    console.error("deleteRevenu:", error);
    res
      .status(500)
      .json({ message: "Erreur suppression revenu", error: error.message });
  }
};

exports.RevenuTotal = async (req, res) => {
  try {
    const result = await Revenu.aggregate([
      { $group: { _id: null, total: { $sum: "$montant" } } },
    ]);
    const totalRevenu = result[0]?.total || 0;
    res.status(200).json({ totalRevenu });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Erreur calcul revenu", error: err.message });
  }
};
