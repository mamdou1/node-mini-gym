// scripts/createAdmin.js
const bcrypt = require("bcryptjs");
const db = require("../models");

async function getDefaultModePaiementId(transaction) {
  let mode = await db.ModePaiement.findOne({
    where: { nom: "CASH" },
    transaction,
  });

  if (!mode) {
    mode = await db.ModePaiement.create({ nom: "CASH" }, { transaction });
  }

  return mode.id;
}

async function getOrCreateDefaultGym(transaction) {
  let gym = await db.Gym.findOne({
    where: { nom: "Gym Principal" },
    transaction,
  });

  if (!gym) {
    gym = await db.Gym.create(
      {
        nom: "Gym Principal",
        adresse: "Bamako",
        telephone: "0000000000",
      },
      { transaction },
    );

    console.log("✅ Gym créé avec succès !");
  } else {
    console.log("ℹ️ Gym existant trouvé");
  }

  return gym;
}

async function linkUserToGym(user, gym, transaction) {
  // Vérifie si la relation existe déjà
  const relation = await db.UserGym.findOne({
    where: {
      user_id: user.id,
      gym_id: gym.id,
    },
    transaction,
  });

  if (!relation) {
    await db.UserGym.create(
      {
        user_id: user.id,
        gym_id: gym.id,
      },
      { transaction },
    );

    console.log(`✅ Utilisateur lié au gym "${gym.nom}"`);
  } else {
    console.log(`ℹ️ L'utilisateur est déjà lié au gym "${gym.nom}"`);
  }
}

async function createAdminUser() {
  const transaction = await db.sequelize.transaction();

  try {
    console.log("🚀 Début de la création de l'utilisateur administrateur...");

    // 1. Créer ou récupérer le mode de paiement par défaut
    const defaultModePaiementId = await getDefaultModePaiementId(transaction);

    // 2. Créer ou récupérer le gym par défaut
    const gym = await getOrCreateDefaultGym(transaction);

    // 3. Rechercher l'admin existant
    let admin = await db.User.findOne({
      where: {
        [db.Sequelize.Op.or]: [
          { email: "admin@systeme.local" },
          { telephone: "0000000001" },
        ],
      },
      transaction,
    });

    if (admin) {
      console.log("⚠️ Un administrateur existe déjà");

      const updatePayload = {
        role: "ADMIN",
        username: "admin1234",
      };

      if (!admin.mode_paiement_id) {
        updatePayload.mode_paiement_id = defaultModePaiementId;
      }

      await admin.update(updatePayload, { transaction });

      console.log("✅ L'utilisateur existant a été mis à jour en ADMIN");
    } else {
      // 4. Créer le nouvel admin
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash("admin1234", salt);

      admin = await db.User.create(
        {
          nom: "Administrateur",
          prenom: "Système",
          adresse: "Bamako",
          telephone: "0000000001",
          username: "admin1234",
          email: "admin@systeme.local",
          password: hashedPassword,
          role: "ADMIN",
          mode_paiement_id: defaultModePaiementId,
          frais_inscription: 0,
          frais_inscription_payer: true,
          photo_profil: "",
          enregistrer_par: null,
        },
        { transaction },
      );

      console.log("✅ Utilisateur administrateur créé avec succès !");
    }

    // 5. Lier l'utilisateur au gym
    await linkUserToGym(admin, gym, transaction);

    // 6. Commit
    await transaction.commit();

    // 7. Affichage final
    console.log("\n📝 Informations de connexion :");
    console.log(`   Email: ${admin.email}`);
    console.log(`   Téléphone: ${admin.telephone}`);
    console.log(`   Username: ${admin.username}`);
    console.log(`   Mot de passe: admin1234`);
    console.log(`   Nom complet: ${admin.prenom} ${admin.nom}`);

    console.log("\n🏋️ Gym associé :");
    console.log(`   Nom: ${gym.nom}`);
    console.log(`   Adresse: ${gym.adresse}`);
    console.log(`   Téléphone: ${gym.telephone}`);

    console.log("\n✨ Script exécuté avec succès !");
  } catch (error) {
    await transaction.rollback();
    console.error("❌ Erreur lors de l'exécution du script :", error);
    throw error;
  }
}

createAdminUser()
  .then(() => {
    console.log("🏁 Fin du script");
    process.exit(0);
  })
  .catch((error) => {
    console.error("💥 Le script a échoué :", error);
    process.exit(1);
  });
