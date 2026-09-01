// models/Depense.js
module.exports = (sequelize, DataTypes) => {
  const Depense = sequelize.define(
    "Depense",
    {
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      montant: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },

      enregistrer_par: {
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

      type_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      tableName: "depenses",
      timestamps: true,
      underscored: true,
    },
  );

  Depense.associate = (models) => {
    Depense.belongsTo(models.User, {
      foreignKey: "enregistrer_par",
      as: "enregistreur",
    });

    Depense.belongsTo(models.Gym, {
      foreignKey: "gym_id",
      as: "gym",
    });

    Depense.belongsTo(models.ModePaiement, {
      foreignKey: "mode_paiement_id",
      as: "mode_paiement",
    });

    Depense.belongsTo(models.Type, {
      foreignKey: "type_id",
      as: "type",
    });
  };

  return Depense;
};
