const { Revenu, ModePaiement, User, Gym } = require("../models");
const { createNotification } = require("./notification.controller");
const { moveToTrash } = require("../utils/trash.utils");

exports.createRevenu = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN")
      return res.status(403).json({ message: "Accès refusé." });

    const { titre, mode_paiement, description, montant } = req.body;
    if (!titre || !mode_paiement || !montant)
      return res.status(400).json({ message: "Champs requis manquants." });

    const modePaiementExiste = await ModePaiement.findByPk(mode_paiement);
    if (!modePaiementExiste)
      return res.status(400).json({ message: "Mode de paiement invalide." });

    const adminGym = req.user.gyms?.[0];
    if (!adminGym)
      return res.status(400).json({ message: "Aucun gym lié à cet admin." });

    const revenu = await Revenu.create({
      titre,
      description,
      montant,
      mode_paiement_id: mode_paiement,
      enregistrer_par: req.user._id,
      gym_id: adminGym,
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
    if (!["ADMIN", "MEMBRE_AUTHORIZE"].includes(req.user.role))
      return res.status(403).json({ message: "Accès refusé." });

    const revenus = await Revenu.findAll({
      include: [
        {
          model: User,
          as: "enregistreur",
          attributes: ["nom", "prenom", "email"],
        },
        {
          model: Gym,
          as: "gym",
          attributes: ["nom", "adresse"],
        },
        {
          model: ModePaiement,
          as: "mode_paiement",
          attributes: ["nom"],
        },
      ],
    });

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
    const revenu = await Revenu.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: "enregistreur",
          attributes: ["nom", "prenom", "email"],
        },
        {
          model: Gym,
          as: "gym",
          attributes: ["nom", "adresse"],
        },
        {
          model: ModePaiement,
          as: "mode_paiement",
          attributes: ["nom"],
        },
      ],
    });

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

    const { mode_paiement, titre, description, montant } = req.body;
    const revenu = await Revenu.findByPk(req.params.id);
    if (!revenu)
      return res.status(404).json({ message: "Revenu introuvable." });

    if (mode_paiement) {
      const modePaiementExiste = await ModePaiement.findByPk(mode_paiement);
      if (!modePaiementExiste)
        return res.status(400).json({ message: "Mode de paiement invalide." });
      revenu.mode_paiement_id = mode_paiement;
    }
    if (titre) revenu.titre = titre;
    if (description) revenu.description = description;
    if (montant) revenu.montant = montant;

    await revenu.save();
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

    const deleted = await moveToTrash({
      model: Revenu,
      type: "REVENU",
      id: req.params.id,
      deletedBy: req.user._id,
      label: (item) => item.titre || `Revenu de ${item.montant} FCFA`,
    });
    if (!deleted)
      return res.status(404).json({ message: "Revenu introuvable." });

    res.status(200).json({ message: "Revenu déplacé dans la corbeille." });
  } catch (error) {
    console.error("deleteRevenu:", error);
    res
      .status(500)
      .json({ message: "Erreur suppression revenu", error: error.message });
  }
};

exports.RevenuTotal = async (req, res) => {
  try {
    const totalRevenu = await Revenu.sum("montant");
    res.status(200).json({ totalRevenu: totalRevenu || 0 });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Erreur calcul revenu", error: err.message });
  }
};
