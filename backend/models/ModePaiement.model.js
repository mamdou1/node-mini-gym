// models/ModePaiement.js
module.exports = (sequelize, DataTypes) => {
  const ModePaiement = sequelize.define(
    "ModePaiement",
    {
      nom: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
    },
    {
      tableName: "mode_paiements",
      timestamps: true,
      underscored: true,
    },
  );

  ModePaiement.associate = (models) => {
    ModePaiement.hasMany(models.Depense, {
      foreignKey: "mode_paiement_id",
      as: "depenses",
    });
    ModePaiement.hasMany(models.Cotisation, {
      foreignKey: "mode_paiement_id",
      as: "cotisations",
    });
    ModePaiement.hasMany(models.Abonnement, {
      foreignKey: "mode_paiement_id",
      as: "abonnements",
    });

    ModePaiement.hasMany(models.Revenu, {
      foreignKey: "mode_paiement_id",
      as: "revenus",
    });
  };

  return ModePaiement;
};
