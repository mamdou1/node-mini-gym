// models/User.js
module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define(
    "User",
    {
      nom: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      prenom: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      username: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      adresse: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: true,
        unique: true,
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      telephone: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },

      code_verification: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      reset_code_expiry: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      is_verified_for_reset: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },

      genre: {
        type: DataTypes.ENUM("HOMME", "FEMME"),
        allowNull: true,
      },

      role: {
        type: DataTypes.ENUM("ADMIN", "MEMBRE_AUTHORIZE", "COACH", "MEMBRE"),
        defaultValue: "MEMBRE",
      },

      mode_paiement_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },

      frais_inscription: {
        type: DataTypes.FLOAT,
        defaultValue: 0,
      },

      frais_inscription_payer: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },

      photo_profil: {
        type: DataTypes.STRING,
        defaultValue: "",
      },

      // Foreign key vers l'utilisateur qui a créé ce compte
      enregistrer_par: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
    },
    {
      tableName: "users",
      timestamps: true,
      underscored: true,
    },
  );

  User.associate = (models) => {
    // Utilisateur créateur
    User.belongsTo(models.User, {
      as: "createur",
      foreignKey: "enregistrer_par",
    });

    // Utilisateurs créés par cet utilisateur
    User.hasMany(models.User, {
      as: "users_crees",
      foreignKey: "enregistrer_par",
    });

    // Relation many-to-many avec Gym
    User.belongsToMany(models.Gym, {
      through: "user_gyms",
      foreignKey: "user_id",
      otherKey: "gym_id",
      as: "gyms",
    });

    // Tokens
    User.hasMany(models.Token, {
      foreignKey: "user_id",
      as: "tokens",
    });

    // Notifications reçues
    User.hasMany(models.Notification, {
      foreignKey: "destinataire_id",
      as: "notifications",
    });

    // Revenus enregistrés
    User.hasMany(models.Revenu, {
      foreignKey: "enregistrer_par",
      as: "revenus",
    });

    // Dépenses enregistrées
    User.hasMany(models.Depense, {
      foreignKey: "enregistrer_par",
      as: "depenses",
    });

    // Cotisations en tant que membre
    User.hasMany(models.Cotisation, {
      foreignKey: "membre_id",
      as: "cotisations",
    });

    // Cotisations en tant qu'admin
    User.hasMany(models.Cotisation, {
      foreignKey: "admin_id",
      as: "cotisations_admin",
    });

    // Abonnements en tant que membre
    User.hasMany(models.Abonnement, {
      foreignKey: "membre_id",
      as: "abonnements",
    });

    // Abonnements en tant qu'admin
    User.hasMany(models.Abonnement, {
      foreignKey: "admin_id",
      as: "abonnements_admin",
    });

    User.belongsTo(models.ModePaiement, {
      foreignKey: "mode_paiement_id",
      as: "mode_paiements",
    });
  };

  return User;
};
