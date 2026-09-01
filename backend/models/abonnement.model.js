// models/Abonnement.js
module.exports = (sequelize, DataTypes) => {
  const Abonnement = sequelize.define(
    "Abonnement",
    {
      date_debut: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      date_fin: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      date_rappel_fin: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      nombre_mois: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          min: 1,
        },
      },
      date_pause: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      prix_abonnement: {
        type: DataTypes.FLOAT,
        allowNull: false,
        validate: {
          min: 0,
        },
      },
      date_resiliation: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      status_abonnement: {
        type: DataTypes.ENUM(
          "EN_COURS",
          "EXPIRE",
          "BIENTOT_EXPIRER",
          "PAUSE",
          "RESILIE",
        ),
        defaultValue: "EN_COURS",
      },

      mode_paiement_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      membre_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      admin_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      gym_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      tableName: "abonnements",
      timestamps: true,
      underscored: true,
    },
  );

  Abonnement.associate = (models) => {
    Abonnement.belongsTo(models.User, {
      foreignKey: "membre_id",
      as: "membre",
    });

    Abonnement.belongsTo(models.User, {
      foreignKey: "admin_id",
      as: "admin",
    });

    Abonnement.belongsTo(models.Gym, {
      foreignKey: "gym_id",
      as: "gym",
    });

    Abonnement.belongsTo(models.ModePaiement, {
      foreignKey: "mode_paiement_id",
      as: "mode_paiement",
    });
  };

  return Abonnement;
};
