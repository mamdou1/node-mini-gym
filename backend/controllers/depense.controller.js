const { Depense, ModePaiement, Type, User, Gym } = require("../models");
const { createNotification } = require("./notification.controller");
const { moveToTrash } = require("../utils/trash.utils");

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

    const modePaiementExiste = await ModePaiement.findByPk(mode_paiement);
    if (!modePaiementExiste) {
      return res.status(400).json({ message: "Mode de paiement invalide." });
    }

    const typeDepenseExiste = await Type.findByPk(type);
    if (!typeDepenseExiste) {
      return res.status(400).json({ message: "Type de dépense invalide." });
    }

    const adminGym = req.user.gyms?.[0];
    if (!adminGym) {
      return res.status(400).json({ message: "Aucun gym lié à cet admin." });
    }

    const depense = await Depense.create({
      type_id: type,
      description,
      montant,
      mode_paiement_id: mode_paiement,
      enregistrer_par: req.user._id,
      gym_id: adminGym,
    });

    await createNotification({
      titre: "Nouvelle dépense enregistrée",
      contenu: `Une dépense "${typeDepenseExiste.nom}" de ${montant} FCFA a été enregistrée.`,
      destinataire: req.user._id,
      gym: adminGym,
      type: "DEPENSE",
      context: "CREATION",
    });

    const depensePopulee = await Depense.findByPk(depense.id, {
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
        {
          model: Type,
          as: "type",
          attributes: ["nom"],
        },
      ],
    });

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
    if (!["ADMIN", "MEMBRE_AUTHORIZE"].includes(req.user.role))
      return res.status(403).json({ message: "Accès refusé." });

    const depenses = await Depense.findAll({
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
        {
          model: Type,
          as: "type",
          attributes: ["nom"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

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
    const depenseExistante = await Depense.findByPk(req.params.id);
    if (!depenseExistante) {
      return res.status(404).json({ message: "Dépense introuvable." });
    }

    if (mode_paiement) {
      const modePaiementExiste = await ModePaiement.findByPk(mode_paiement);
      if (!modePaiementExiste) {
        return res.status(400).json({ message: "Mode de paiement invalide." });
      }
      depenseExistante.mode_paiement_id = mode_paiement;
    }

    if (type) {
      const typeExiste = await Type.findByPk(type);
      if (!typeExiste) {
        return res.status(400).json({ message: "Type de dépense invalide." });
      }
      depenseExistante.type_id = type;
    }

    if (description) depenseExistante.description = description;
    if (montant) depenseExistante.montant = montant;

    await depenseExistante.save();

    const depense = await Depense.findByPk(depenseExistante.id, {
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
        {
          model: Type,
          as: "type",
          attributes: ["nom"],
        },
      ],
    });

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
    const depense = await Depense.findByPk(req.params.id, {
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
          model: Type,
          as: "type",
          attributes: ["nom"],
        },
        {
          model: ModePaiement,
          as: "mode_paiement",
          attributes: ["nom"],
        },
      ],
    });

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

    const deleted = await moveToTrash({
      model: Depense,
      type: "DEPENSE",
      id: req.params.id,
      deletedBy: req.user._id,
      label: (item) => `Dépense de ${item.montant} FCFA`,
    });
    if (!deleted)
      return res.status(404).json({ message: "Dépense introuvable." });

    res.status(200).json({ message: "Dépense déplacée dans la corbeille." });
  } catch (error) {
    console.error("deleteDepense:", error);
    res
      .status(500)
      .json({ message: "Erreur suppression dépense", error: error.message });
  }
};

exports.DepenseTotal = async (req, res) => {
  try {
    const totalDepense = await Depense.sum("montant");
    res.status(200).json({ totalDepense: totalDepense || 0 });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Erreur calcul revenu", error: err.message });
  }
};
