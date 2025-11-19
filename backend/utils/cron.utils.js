const cron = require("node-cron");
const Abonnment = require("../models/abonnement.model");
const Notification = require("../models/notification.model");

/**
 * Met à jour automatiquement le statut des abonnements et envoie des notifications
 */

function abonnementCronJob() {
  //  Exécution toutes les heures

  cron.schedule("0 * * * *", async () => {
    console.log("[CRON] Vérification automatique des abonnements");

    const now = new Date();

    try {
      const abonnements = await Abonnment.find();

      for (const ab of abonnements) {
        let updated = false;

        //  Calcul des restants
        const daysLeft = Math.ceil((ab.date_fin - now) / (1000 * 60 * 60 * 24));

        //  vérifier BIENTOT_EXPIRER
        if (
          daysLeft <= 7 &&
          daysLeft > 0 &&
          ab.status_abonnement === "EN_COURS"
        )
          ab.status_abonnement = "BIENTOT_EXPIRER";
        updated = true;

        // Notification
        await Notification.create({
          titre: "Votre abonnement arrive bientôt à expiration",
          contenu: `Il reste ${daysLeft} jours avant la fin de votre abonnement.`,
          destinataire: ab.membre,
          gym: ab.gym,
          type_notification: "ABONNEMENT",
          context: "RAPPEL_FIN",
          date_envoi: new Date(),
        });
      }

      // Vérifier EXPIRER
      if (
        ab.date_fin < now &&
        ab.status_abonnement !== "RESILIE" &&
        ab.status_abonnement !== "EXPIRE"
      ) {
        ab.status_abonnement = "EXPIRE";
        updated = true;

        // Notification
        await Notification.create({
          titre: "Votre abonnement est expiré",
          contenu: `Votre abonnement a expiré le ${ab.date_fin
            .toISOString()
            .slice(0, 10)}.`,
          destinataire: ab.membre,
          gym: ab.gym,
          type_notification: "ABONNEMENT",
          context: "EXPIRE",
          date_envoi: new Date(),
        });
      }

      if (updated) await ab.save();
    } catch (err) {
      console.log("[CRON] Erreur mise à jour automatique : ", err.message);
    }
  });
}

module.exports = abonnementCronJob;
