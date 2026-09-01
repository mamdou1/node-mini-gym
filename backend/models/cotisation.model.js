// models/Cotisation.js
module.exports = (sequelize, DataTypes) => {
  const Cotisation = sequelize.define(
    "Cotisation",
    {
      titre: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      date_debut: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      date_fin: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      montant: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      montant_total: {
        type: DataTypes.FLOAT,
        allowNull: true,
      },
      date_payer: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      status: {
        type: DataTypes.ENUM("PAYER", "NON_PAYER"),
        defaultValue: "NON_PAYER",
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
      mode_paiement_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      tableName: "cotisations",
      timestamps: true,
      underscored: true,
    },
  );

  Cotisation.associate = (models) => {
    Cotisation.belongsTo(models.User, {
      foreignKey: "membre_id",
      as: "membre",
    });

    Cotisation.belongsTo(models.User, {
      foreignKey: "admin_id",
      as: "admin",
    });

    Cotisation.belongsTo(models.Gym, {
      foreignKey: "gym_id",
      as: "gym",
    });

    Cotisation.belongsTo(models.ModePaiement, {
      foreignKey: "mode_paiement_id",
      as: "mode_paiement",
    });
  };

  return Cotisation;
};
