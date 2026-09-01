const { Cotisation, User, Gym, ModePaiement } = require("../models");
const { createNotification } = require("./notification.controller");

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

    const memberUser = await User.findByPk(membre);
    if (!memberUser)
      return res.status(404).json({ message: "Membre introuvable." });

    const modePaiementExiste = await ModePaiement.findByPk(mode_paiement);
    if (!modePaiementExiste)
      return res.status(400).json({ message: "Mode de paiement invalide." });

    const adminGym = req.user.gyms?.[0];
    if (!adminGym) {
      return res.status(400).json({ message: "Aucun gym lié à cet admin." });
    }

    const gymDoc = await Gym.findByPk(adminGym);
    if (!gymDoc) return res.status(404).json({ message: "Gym introuvable." });

    const cotisation = await Cotisation.create({
      membre_id: membre,
      admin_id: req.user._id,
      gym_id: adminGym,
      titre,
      date_debut: new Date(date_debut),
      date_fin: new Date(date_fin),
      montant: Number(montant),
      montant_total: Number(montant),
      status: "NON_PAYER",
      mode_paiement_id: mode_paiement,
      date_payer: null,
    });

    await createNotification({
      titre: "Nouvelle cotisation",
      contenu: `Une nouvelle cotisation "${titre}" a été créée. Montant : ${montant}FCFA`,
      destinataire: membre,
      gym: adminGym,
      type: "COTISATION",
      context: "CREATION",
    });

    const populated = await Cotisation.findByPk(cotisation.id, {
      include: [
        { model: User, as: "membre", attributes: ["nom", "prenom", "email"] },
        { model: User, as: "admin", attributes: ["nom", "prenom", "email"] },
        { model: Gym, as: "gym", attributes: ["nom", "adresse"] },
        { model: ModePaiement, as: "mode_paiement", attributes: ["nom"] },
      ],
    });

    res
      .status(201)
      .json({ message: "Cotisation créée", cotisation: populated });
  } catch (error) {
    console.error("createCotisation:", error);
    res
      .status(500)
      .json({ message: "Erreur création cotisation", error: error.message });
  }
};

exports.payerCotisation = async (req, res) => {
  try {
    const cotisation = await Cotisation.findByPk(req.params.id);
    if (!cotisation)
      return res.status(404).json({ message: "Cotisation introuvable." });

    if (req.user.role === "MEMBRE" && cotisation.membre_id !== req.user._id) {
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

    await createNotification({
      titre: "Paiement de cotisation",
      contenu: `Vous avez payé ${montant}€ pour la cotisation "${cotisation.titre}".`,
      destinataire: cotisation.membre_id,
      gym: cotisation.gym_id,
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

exports.getAllCotisations = async (req, res) => {
  try {
    if (!["ADMIN", "MEMBRE_AUTHORIZE"].includes(req.user.role)) {
      return res.status(403).json({ message: "Accès refusé." });
    }

    const cotisations = await Cotisation.findAll({
      include: [
        { model: User, as: "membre", attributes: ["nom", "prenom", "email"] },
        { model: User, as: "admin", attributes: ["nom", "prenom", "email"] },
        { model: Gym, as: "gym", attributes: ["nom", "adresse"] },
        { model: ModePaiement, as: "mode_paiement", attributes: ["nom"] },
      ],
    });

    res.status(200).json(cotisations);
  } catch (error) {
    console.error("getAllCotisations:", error);
    res.status(500).json({
      message: "Erreur récupération cotisations",
      error: error.message,
    });
  }
};

exports.getCotisationById = async (req, res) => {
  try {
    const cotisation = await Cotisation.findByPk(req.params.id, {
      include: [
        { model: User, as: "membre", attributes: ["nom", "prenom", "email"] },
        { model: User, as: "admin", attributes: ["nom", "prenom", "email"] },
        { model: Gym, as: "gym", attributes: ["nom", "adresse"] },
        { model: ModePaiement, as: "mode_paiement", attributes: ["nom"] },
      ],
    });

    if (!cotisation)
      return res.status(404).json({ message: "Cotisation introuvable." });

    if (req.user.role === "MEMBRE" && cotisation.membre_id !== req.user._id) {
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

exports.getCotisationsByUser = async (req, res) => {
  try {
    const userId = req.params.userId;

    if (req.user.role === "MEMBRE" && req.user._id !== userId) {
      return res.status(403).json({ message: "Accès refusé." });
    }

    const cotisations = await Cotisation.findAll({
      where: { membre_id: userId },
      include: [
        { model: User, as: "membre", attributes: ["nom", "prenom", "email"] },
        { model: User, as: "admin", attributes: ["nom", "prenom", "email"] },
        { model: Gym, as: "gym", attributes: ["nom", "adresse"] },
        { model: ModePaiement, as: "mode_paiement", attributes: ["nom"] },
      ],
    });

    res.status(200).json(cotisations);
  } catch (error) {
    console.error("getCotisationsByUser:", error);
    res.status(500).json({
      message: "Erreur récupération cotisations utilisateur",
      error: error.message,
    });
  }
};
