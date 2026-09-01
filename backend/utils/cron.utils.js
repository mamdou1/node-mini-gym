const cron = require("node-cron");
const { Abonnement, Notification } = require("../models");

const DAY_IN_MS = 24 * 60 * 60 * 1000;

async function processAbonnements(now = new Date()) {
  const abonnements = await Abonnement.findAll({
    where: { status_abonnement: ["EN_COURS", "BIENTOT_EXPIRER"] },
  });
  const result = { bientotExpires: 0, expires: 0 };

  for (const abonnement of abonnements) {
    const endDate = new Date(abonnement.date_fin);
    const daysLeft = Math.ceil((endDate.getTime() - now.getTime()) / DAY_IN_MS);

    if (endDate <= now) {
      abonnement.status_abonnement = "EXPIRE";
      await abonnement.save();
      await Notification.create({
        titre: "Votre abonnement est expiré",
        contenu: `Votre abonnement a expiré le ${endDate.toISOString().slice(0, 10)}.`,
        destinataire_id: abonnement.membre_id,
        gym_id: abonnement.gym_id,
        type_notification: "ABONNEMENT",
        context: "EXPIRE",
        date_envoi: now,
      });
      result.expires += 1;
      continue;
    }

    if (daysLeft <= 7 && abonnement.status_abonnement === "EN_COURS") {
      abonnement.status_abonnement = "BIENTOT_EXPIRER";
      await abonnement.save();
      await Notification.create({
        titre: "Votre abonnement arrive bientôt à expiration",
        contenu: `Il reste ${daysLeft} jour${daysLeft > 1 ? "s" : ""} avant la fin de votre abonnement.`,
        destinataire_id: abonnement.membre_id,
        gym_id: abonnement.gym_id,
        type_notification: "ABONNEMENT",
        context: "RAPPEL_FIN",
        date_envoi: now,
      });
      result.bientotExpires += 1;
    }
  }

  return result;
}

function abonnementCronJob() {
  return cron.schedule("0 * * * *", async () => {
    console.log("[CRON] Vérification automatique des abonnements");
    try {
      const result = await processAbonnements();
      console.log(
        `[CRON] ${result.bientotExpires} rappel(s), ${result.expires} expiration(s)`,
      );
    } catch (err) {
      console.error("[CRON] Erreur mise à jour automatique :", err.message);
    }
  });
}

module.exports = abonnementCronJob;
module.exports.processAbonnements = processAbonnements;
