const User = require("../models/user.model");
const Abonnement = require("../models/abonnement.model");
const Gym = require("../models/gym.model");
const Notification = require("../models/notification.model");

/**
 * Helper : ajouter des mois à une date en gérant correctement les changements de mois/année.
 * Retourne une nouvelle Date.
 */

function addMonths(originalDate, months) {
  const date = new Date(originalDate);
  const d = date.getDate();
  date.setMonth(date.getMonth() + months);

  // Gestion cas mois plus court (ex: 31 janvier + 1 mois -> 3 mars); on ramène au dernier jour du mois précédent si nécessaire
  if (date.getDate() < d) {
    date.setDate(0); // dernier jour du mois précédent
  }
  return date;
}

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
    });
  } catch (err) {
    console.error("Erreur création notification :", err.message);
  }
}

/**
 * Créer un abonnement (ADMIN)
 * body attendu : { membre, gym, date_debut, nombre_mois, prix_abonnement }
 */

exports.createAbonnement = async (req, res) => {
  try {
    console.log("🔍 Headers:", req.headers);
    console.log("🔍 User:", req.user);
    console.log("🔍 Body reçu:", req.body);
    if (req.user.role !== "ADMIN" && req.user.role !== "MEMBRE_AUTHORIZE") {
      return res.status(403).json({
        message:
          "Accès refusé : seuls les admins ou membre authorisé peuvent créer un abonnement.",
      });
    }

    const { membre, mode_paiement, nombre_mois, prix_abonnement } = req.body;

    console.log("🔍 Validation des données OK");

    if (!membre || !mode_paiement || !nombre_mois || !prix_abonnement) {
      return res.status(400).json({
        message:
          "Champs requis manquants (membre, gym, nombre_mois, prix_abonnement)",
      });
    }

    const memberUsers = await User.findById(membre);
    if (!memberUsers)
      return res.status(404).json({ message: "Membre introuvable." });

    const adminGym = req.user.gyms?.[0];

    if (!adminGym) {
      return res
        .status(400)
        .json({ message: "Aucun gym associé à l'utilisateur" });
    }

    const gymDoc = await Gym.findById(adminGym);
    if (!gymDoc) return res.status(404).json({ message: "Gym introuvable." });

    const start = new Date();
    const end = addMonths(start, Number(nombre_mois));
    const reminder = new Date(end);
    // rappel 7 jours avant la fin par défaut (tu peux ajuster)
    reminder.setDate(reminder.getDate() - 5);

    const abonnement = await Abonnement.create({
      date_debut: start,
      date_fin: end,
      date_rappel_fin: reminder,
      nombre_mois: Number(nombre_mois),
      prix_abonnement: Number(prix_abonnement),
      status_abonnement: "EN_COURS",
      mode_paiement: mode_paiement || "CASH",
      membre: membre,
      gym: adminGym,
      admin: req.user._id,
    });

    //  Notification au membre
    await createNotification({
      titre: "Abonnement activé",
      contenu: `Votre abonnement pour la salle ${
        gymDoc.nom
      } est actif jusqu'au ${end.toISOString().slice(0, 10)}.`,
      destinataire: membre,
      gym: adminGym,
      type: "ABONNEMENT",
      context: "CREATION",
    });

    // CHANGEMENT: Population des données avant renvoi
    const populatedAbonnement = await Abonnement.findById(abonnement._id)
      .populate("membre", "nom prenom email telephone")
      .populate("admin", "nom prenom")
      .populate("gym", "nom adresse");

    res.status(201).json({
      message: "Abonnement créé avec succès",
      abonnement: populatedAbonnement,
    });
  } catch (err) {
    console.error("❌ Erreur détaillée création abonnement:", err);
    console.error("❌ Stack trace:", err.stack);
    res.status(500).json({
      message: "Erreur lors de la création de l'abonnement",
      error: err.message,
      stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
    });
  }
};

/**
 * Récupérer tous les abonnements (ADMIN, RECEPTIONNISTE, COACH)
 * - ADMIN voit tous
 * - RECEPTIONNISTE/COACH voient tous (ou on peut restreindre aux MEMBRE selon besoin)
 */

exports.getAllAbonnement = async (req, res) => {
  try {
    if (!["ADMIN", "MEMBRE_AUTHORIZE"].includes(req.user.role)) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    const abonnements = await Abonnement.find()
      .populate("membre", "nom prenom email telephone")
      .populate("admin", "nom prenom")
      .populate("gym", "nom adresse telephone");

    res.status(200).json(abonnements);
  } catch (err) {
    res.status(500).json({
      message: "Erreur récupération abonnements",
      erreur: err.message,
    });
  }
};

/**
 * Récupérer un abonnement par ID
 * - MEMBRE ne peut voir que ses abonnements
 */

exports.getAbonnementById = async (req, res) => {
  try {
    const abonnement = await Abonnement.findById(req.params.id)
      .populate("membre", "nom prenom email adresse")
      .populate("admin", "nom prenom email")
      .populate("gym", "nom adresse telphone");

    if (!abonnement)
      return res.status(404).json({ message: "Abonnement non trouvé " });

    if (
      req.user.role === "MEMBRE" &&
      abonnement.membre._id.toISOString() !== req.user._id.toISOString()
    ) {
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

/**
 * Renouveler un abonnement (ADMIN)
 * - monthsToAdd (body) : nombre de mois à ajouter
 * - Gère EN_COURS, BIENTOT_EXPIRER, EXPIRER
 * - Refuse pour PAUSE et RESILIE
 */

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
        .status(404)
        .json({ message: "Tous les hamps son obligatoire" });

    const toAdd = Number(monthsToAdd);
    if (!toAdd || toAdd <= 0)
      return res.status(400).json({
        message: "monthsTOAdd doit être un entier positif.",
      });

    const abonnement = await Abonnement.findById(req.params.id);
    if (!abonnement)
      return res.status(404).json({
        message: "Abonnment non trouvé",
      });

    if (["PAUSE", "RESILE"].includes(abonnement.status_abonnement))
      return res.status(400).json({
        message: `Impossible de renouveler un abonnement en ststut ${abonnement.status_abonnement}.`,
      });

    let baseDate;
    const now = new Date();
    // Si expiré -> on part de maintenant
    if (abonnement.status_abonnement === "RESILIER") {
      baseDate = now;
    } else {
      //  EN_COURS or BIENTOT_EXPRIER -> on ajoute à la date_fin actuelle
      baseDate = abonnement.date_fin ? new Date(abonnement.date_fin) : now;
    }

    const newDateFin = addMonths(baseDate, toAdd);
    abonnement.date_fin = newDateFin;
    abonnement.nombre_mois = (abonnement.nombre_mois || 0) + toAdd;
    abonnement.status_abonnement = "EN_COURS";
    abonnement.mode_paiement = mode_paiement;

    //  date_rappel_fin par défaut 7 jours avant la nouvelle fin
    const newReminder = new Date(newDateFin);
    newReminder.setDate(newReminder.getDate() - 7);
    abonnement.date_rappel_fin = newReminder;

    await abonnement.save();

    //  notification
    await createNotification({
      titre: "Abonnement renouvelé",
      contenu: `Votre abonnement a été prolongé de ${toAdd} mois. Nouvelle date date de fin : ${newDateFin
        .toISOString()
        .slice(0, 10)}.`,
      destinataire: abonnement.membre,
      type: "ABONNEMENT",
      context: "RENOUVELLEMENT",
    });

    const populated = await abonnement
      .findById(abonnement._id)
      .populate("membre", "nom prenom email")
      .populate("admin", "nom prenom email")
      .populate("gym", "nom");

    res.status(200).json({
      message: "Abonnement renouvellé",
      abonnement: populated,
    });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Erreur lors du renouvellement", error: err.message });
  }
};

/**
 * Mettre un abonnement en pause (ADMIN)
 * - on stocke date_pause = now
 * - status -> PAUSE
 */

exports.pauseAbonnement = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({
        message: "Accès refusé : seuls les admins peuvent mettre en pause.",
      });
    }

    const abonnement = await Abonnement.findById(req.params.id);
    if (!abonnement)
      return res.status(404).json({
        message: "Abonnement non trouvé",
      });

    if (abonnement.status_abonnement === "RESILIER") {
      return res.status(400).json({
        message: "Un abonnement résilier ne peut pas être mis en pause",
      });
    }

    if (abonnement.status_abonnement === "PAUSE") {
      return res.status(400).json({
        message:
          "Un abonnement déjà mis en pause ne peux pas l' être une second fois",
      });
    }

    abonnement.date_pause = new Date();
    abonnement.status_abonnement = "EN_COURS";
    await abonnement.save();

    await createNotification({
      titre: "Abonnement en pause",
      contenu: `Votre abonnement a été mis en pause le ${abonnement.date_pause
        .toISOString()
        .slice(0, 10)}`,
      destinataire: abonnement.gym,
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

/**
 * Reprendre un abonnement en pause (ADMIN)
 * - calcule la durée de pause et l'ajoute à date_fin
 * - remet status -> EN_COURS
 */

exports.reprendreAbonnement = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({
        message:
          "Accès refusé : seuls les admins peuvent reprendre un abonnement.",
      });
    }

    const abonnement = await Abonnement.findById(req.params.id);
    if (!abonnement)
      return res.status(404).json({
        message: "Abonnement non trouvé",
      });

    if (abonnement.status_abonnement !== "PAUSE")
      return res.status(400).json({
        message: "L'abonnemet n'est pas en pause.",
      });

    if (!abonnement.date_pause)
      return res.status(400).json({
        message: "Date de pause manquante.",
      });

    const now = new Date();
    const pausedFrom = new Date(abonnement.date_pause);
    const pausedMs = now - pausedFrom;
    // ajouter la durée de pause (en ms) a date_fin
    abonnement.date_fin = new Date(
      new Date(abonnement.date_fin).getTime() + pausedFrom
    );
    abonnement.date_pause = null;
    abonnement.status_abonnement = "EN_COURS";

    //  Ajuster rappel
    const newReminder = new Date(abonnement.date_fin);
    newReminder.setDate(newReminder.getDate() - 5);
    abonnement.date_rappel_fin = newReminder;

    await abonnement.save();

    await createNotification({
      titre: "Abonnement repris",
      contenu: `Votre abonnement a été repris. Nouvelle date de fin : ${abonnement.date_fin
        .toISOString()
        .slice(0, 10)}.`,
      destinataire: abonnement.membre,
      gym: abonnement.gym,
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

/**
 * Résilier l'abonnement (ADMIN)
 * - status -> RESILIE, date_fin -> maintenant
 */

exports.resilierAbonnement = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({
        message:
          "Accès refusé : seuls les admins peuvent résilier un abonnement.",
      });
    }

    const abonnement = await Abonnement.findById(req.params.id);
    if (!abonnement)
      return res.status(404).json({
        message: "Abonnement non trouvé.",
      });

    abonnement.status_abonnement = "RESILIE";
    abonnement.date_fin = new Date();
    abonnement.date_pause = null;

    await abonnement.save();
    await createNotification({
      titre: "Abonnement résilié",
      contenu: `Votre abonnement a été résilié le ${new Date()
        .toISOString()
        .slice(0, 10)}.`,
      destinataire: abonnement.membre,
      gym: abonnement.gym,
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

/**
 * Supprimer un abonnement (ADMIN)
 */

exports.deleteAbonnement = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({
        message:
          "Accès refusé : seuls les admins peuvent supprimer un abonnement.",
      });
    }

    const abonnement = await Abonnement.findByIdAndDelete(req.params.id);
    if (!abonnement)
      return res.status(404).json({ message: "Abonnement non trouvé." });

    res.status(200).json({ message: "Abonnement supprimé." });
  } catch (error) {
    console.error("deleteAbonnement:", error);
    res
      .status(500)
      .json({ message: "Erreur suppression abonnement", error: error.message });
  }
};

exports.NombreTotalAbonner = async (req, res) => {
  try {
    const totalAbonnements = await Abonnement.countDocuments({
      status_abonnement: "EN_COURS",
    });
    res.status(200).json({ totalAbonnements });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Erreur comptage abonnements", error: err.message });
  }
};
