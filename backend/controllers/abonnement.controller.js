const { User, Abonnement, Gym, ModePaiement } = require("../models");
const { createNotification } = require("./notification.controller");
const { moveToTrash } = require("../utils/trash.utils");

function addMonths(originalDate, months) {
  const date = new Date(originalDate);
  const d = date.getDate();
  date.setMonth(date.getMonth() + months);
  if (date.getDate() < d) {
    date.setDate(0);
  }
  return date;
}

exports.createAbonnement = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN" && req.user.role !== "MEMBRE_AUTHORIZE") {
      return res.status(403).json({
        message:
          "Accès refusé : seuls les admins ou membre authorisé peuvent créer un abonnement.",
      });
    }

    const { membre, mode_paiement, nombre_mois, prix_abonnement } = req.body;
    if (!membre || !mode_paiement || !nombre_mois || !prix_abonnement) {
      return res.status(400).json({
        message:
          "Champs requis manquants (membre, mode_paiement, nombre_mois, prix_abonnement)",
      });
    }

    const memberUsers = await User.findByPk(membre);
    if (!memberUsers)
      return res.status(404).json({ message: "Membre introuvable." });

    const modePaiementExiste = await ModePaiement.findByPk(mode_paiement);
    if (!modePaiementExiste)
      return res.status(400).json({ message: "Mode de paiement invalide." });

    const adminGym = req.user.gyms?.[0];
    if (!adminGym) {
      return res
        .status(400)
        .json({ message: "Aucun gym associé à l'utilisateur" });
    }

    const gymDoc = await Gym.findByPk(adminGym);
    if (!gymDoc) return res.status(404).json({ message: "Gym introuvable." });

    const start = new Date();
    const end = addMonths(start, Number(nombre_mois));
    const reminder = new Date(end);
    reminder.setDate(reminder.getDate() - 5);

    const abonnement = await Abonnement.create({
      date_debut: start,
      date_fin: end,
      date_rappel_fin: reminder,
      nombre_mois: Number(nombre_mois),
      prix_abonnement: Number(prix_abonnement),
      status_abonnement: "EN_COURS",
      mode_paiement_id: mode_paiement,
      membre_id: membre,
      gym_id: adminGym,
      admin_id: req.user._id,
    });

    await createNotification({
      titre: "Abonnement activé",
      contenu: `Votre abonnement pour la salle ${gymDoc.nom} est actif jusqu'au ${end
        .toISOString()
        .slice(0, 10)}.`,
      destinataire: membre,
      gym: adminGym,
      type: "ABONNEMENT",
      context: "CREATION",
    });

    const populatedAbonnement = await Abonnement.findByPk(abonnement.id, {
      include: [
        {
          model: User,
          as: "membre",
          attributes: ["nom", "prenom", "email", "telephone"],
        },
        { model: User, as: "admin", attributes: ["nom", "prenom"] },
        { model: Gym, as: "gym", attributes: ["nom", "adresse"] },
        { model: ModePaiement, as: "mode_paiement", attributes: ["nom"] },
      ],
    });

    res.status(201).json({
      message: "Abonnement créé avec succès",
      abonnement: populatedAbonnement,
    });
  } catch (err) {
    console.error("❌ Erreur détaillée création abonnement:", err);
    res.status(500).json({
      message: "Erreur lors de la création de l'abonnement",
      error: err.message,
      stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
    });
  }
};

exports.getAllAbonnement = async (req, res) => {
  try {
    if (!["ADMIN", "MEMBRE_AUTHORIZE"].includes(req.user.role)) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    const abonnements = await Abonnement.findAll({
      include: [
        {
          model: User,
          as: "membre",
          attributes: ["nom", "prenom", "email", "telephone"],
        },
        { model: User, as: "admin", attributes: ["nom", "prenom"] },
        { model: Gym, as: "gym", attributes: ["nom", "adresse", "telephone"] },
        { model: ModePaiement, as: "mode_paiement", attributes: ["nom"] },
      ],
    });

    res.status(200).json(abonnements);
  } catch (err) {
    res.status(500).json({
      message: "Erreur récupération abonnements",
      erreur: err.message,
    });
  }
};

exports.getAbonnementById = async (req, res) => {
  try {
    const abonnement = await Abonnement.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: "membre",
          attributes: ["nom", "prenom", "email", "adresse"],
        },
        { model: User, as: "admin", attributes: ["nom", "prenom", "email"] },
        { model: Gym, as: "gym", attributes: ["nom", "adresse", "telephone"] },
        { model: ModePaiement, as: "mode_paiement", attributes: ["nom"] },
      ],
    });

    if (!abonnement)
      return res.status(404).json({ message: "Abonnement non trouvé" });

    if (req.user.role === "MEMBRE" && abonnement.membre_id !== req.user._id) {
      return res
        .status(403)
        .json({ message: "Accès refusé : cet abonnement n'est pas le vôtre." });
    }

    res.status(200).json(abonnement);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Erreur récupération abonnement", erreur: err.message });
  }
};

exports.renewAbonnement = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({
        message:
          "Accès refusé : seuls les admins peuvent renouveler un abonnement.",
      });
    }

    const { monthsToAdd, mode_paiement } = req.body;
    if (!monthsToAdd || !mode_paiement)
      return res
        .status(400)
        .json({ message: "Tous les champs sont obligatoires" });

    const toAdd = Number(monthsToAdd);
    if (!toAdd || toAdd <= 0)
      return res.status(400).json({
        message: "monthsToAdd doit être un entier positif.",
      });

    const abonnement = await Abonnement.findByPk(req.params.id);
    if (!abonnement)
      return res.status(404).json({
        message: "Abonnement non trouvé",
      });

    if (["PAUSE", "RESILE"].includes(abonnement.status_abonnement))
      return res.status(400).json({
        message: `Impossible de renouveler un abonnement en statut ${abonnement.status_abonnement}.`,
      });

    const modePaiementExiste = await ModePaiement.findByPk(mode_paiement);
    if (!modePaiementExiste)
      return res.status(400).json({ message: "Mode de paiement invalide." });

    let baseDate;
    const now = new Date();
    if (abonnement.status_abonnement === "RESILIER") {
      baseDate = now;
    } else {
      baseDate = abonnement.date_fin ? new Date(abonnement.date_fin) : now;
    }

    const newDateFin = addMonths(baseDate, toAdd);
    abonnement.date_fin = newDateFin;
    abonnement.nombre_mois = (abonnement.nombre_mois || 0) + toAdd;
    abonnement.status_abonnement = "EN_COURS";
    abonnement.mode_paiement_id = mode_paiement;

    const newReminder = new Date(newDateFin);
    newReminder.setDate(newReminder.getDate() - 7);
    abonnement.date_rappel_fin = newReminder;

    await abonnement.save();

    await createNotification({
      titre: "Abonnement renouvelé",
      contenu: `Votre abonnement a été prolongé de ${toAdd} mois. Nouvelle date de fin : ${newDateFin
        .toISOString()
        .slice(0, 10)}.`,
      destinataire: abonnement.membre_id,
      gym: abonnement.gym_id,
      type: "ABONNEMENT",
      context: "RENOUVELLEMENT",
    });

    const populated = await Abonnement.findByPk(abonnement.id, {
      include: [
        { model: User, as: "membre", attributes: ["nom", "prenom", "email"] },
        { model: User, as: "admin", attributes: ["nom", "prenom", "email"] },
        { model: Gym, as: "gym", attributes: ["nom"] },
        { model: ModePaiement, as: "mode_paiement", attributes: ["nom"] },
      ],
    });

    res.status(200).json({
      message: "Abonnement renouvelé",
      abonnement: populated,
    });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Erreur lors du renouvellement", error: err.message });
  }
};

exports.pauseAbonnement = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({
        message: "Accès refusé : seuls les admins peuvent mettre en pause.",
      });
    }

    const abonnement = await Abonnement.findByPk(req.params.id);
    if (!abonnement)
      return res.status(404).json({ message: "Abonnement non trouvé" });

    if (abonnement.status_abonnement === "RESILIER") {
      return res.status(400).json({
        message: "Un abonnement résilié ne peut pas être mis en pause",
      });
    }

    if (abonnement.status_abonnement === "PAUSE") {
      return res.status(400).json({
        message:
          "Un abonnement déjà mis en pause ne peut pas être mis en pause une seconde fois",
      });
    }

    abonnement.date_pause = new Date();
    abonnement.status_abonnement = "PAUSE";
    await abonnement.save();

    await createNotification({
      titre: "Abonnement en pause",
      contenu: `Votre abonnement a été mis en pause le ${abonnement.date_pause
        .toISOString()
        .slice(0, 10)}`,
      destinataire: abonnement.membre_id,
      gym: abonnement.gym_id,
      type: "ABONNEMENT",
      context: "PAUSE",
    });

    res.status(200).json({
      message: "Abonnement mis en pause",
      abonnement,
    });
  } catch (err) {
    res.status(500).json({
      message: "Erreur mise en pause",
      erreur: err.message,
    });
  }
};

exports.reprendreAbonnement = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({
        message:
          "Accès refusé : seuls les admins peuvent reprendre un abonnement.",
      });
    }

    const abonnement = await Abonnement.findByPk(req.params.id);
    if (!abonnement)
      return res.status(404).json({ message: "Abonnement non trouvé" });

    if (abonnement.status_abonnement !== "PAUSE")
      return res.status(400).json({
        message: "L'abonnement n'est pas en pause.",
      });

    if (!abonnement.date_pause)
      return res.status(400).json({
        message: "Date de pause manquante.",
      });

    const now = new Date();
    const pausedFrom = new Date(abonnement.date_pause);
    const pausedMs = now.getTime() - pausedFrom.getTime();
    abonnement.date_fin = new Date(
      new Date(abonnement.date_fin).getTime() + pausedMs,
    );
    abonnement.date_pause = null;
    abonnement.status_abonnement = "EN_COURS";

    const newReminder = new Date(abonnement.date_fin);
    newReminder.setDate(newReminder.getDate() - 5);
    abonnement.date_rappel_fin = newReminder;

    await abonnement.save();

    await createNotification({
      titre: "Abonnement repris",
      contenu: `Votre abonnement a été repris. Nouvelle date de fin : ${abonnement.date_fin
        .toISOString()
        .slice(0, 10)}.`,
      destinataire: abonnement.membre_id,
      gym: abonnement.gym_id,
      type: "ABONNEMENT",
      context: "REPRISE",
    });

    res.status(200).json({ message: "Abonnement repris", abonnement });
  } catch (err) {
    res.status(500).json({
      message: "Erreur reprise abonnement",
      erreur: err.message,
    });
  }
};

exports.resilierAbonnement = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({
        message:
          "Accès refusé : seuls les admins peuvent résilier un abonnement.",
      });
    }

    const abonnement = await Abonnement.findByPk(req.params.id);
    if (!abonnement)
      return res.status(404).json({ message: "Abonnement non trouvé." });

    abonnement.status_abonnement = "RESILIE";
    abonnement.date_fin = new Date();
    abonnement.date_pause = null;

    await abonnement.save();
    await createNotification({
      titre: "Abonnement résilié",
      contenu: `Votre abonnement a été résilié le ${new Date()
        .toISOString()
        .slice(0, 10)}.`,
      destinataire: abonnement.membre_id,
      gym: abonnement.gym_id,
      type: "ABONNEMENT",
      context: "RESILIATION",
    });

    res.status(200).json({ message: "Abonnement résilié", abonnement });
  } catch (err) {
    res.status(500).json({
      message: "Erreur résiliation",
      error: err.message,
    });
  }
};

exports.deleteAbonnement = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({
        message:
          "Accès refusé : seuls les admins peuvent supprimer un abonnement.",
      });
    }

    const deleted = await moveToTrash({
      model: Abonnement,
      type: "ABONNEMENT",
      id: req.params.id,
      deletedBy: req.user._id,
      label: (item) => `Abonnement #${item.id}`,
    });
    if (!deleted)
      return res.status(404).json({ message: "Abonnement non trouvé." });

    res.status(200).json({ message: "Abonnement déplacé dans la corbeille." });
  } catch (error) {
    console.error("deleteAbonnement:", error);
    res
      .status(500)
      .json({ message: "Erreur suppression abonnement", error: error.message });
  }
};

exports.NombreTotalAbonner = async (req, res) => {
  try {
    const totalAbonnements = await Abonnement.count({
      where: { status_abonnement: "EN_COURS" },
    });
    res.status(200).json({ totalAbonnements });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Erreur comptage abonnements", error: err.message });
  }
};
