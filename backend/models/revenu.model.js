// models/Revenu.js
module.exports = (sequelize, DataTypes) => {
  const Revenu = sequelize.define(
    "Revenu",
    {
      titre: {
        type: DataTypes.STRING,
        allowNull: false,
      },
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
    },
    {
      tableName: "revenus",
      timestamps: true,
      underscored: true,
    },
  );

  Revenu.associate = (models) => {
    Revenu.belongsTo(models.User, {
      foreignKey: "enregistrer_par",
      as: "enregistreur",
    });

    Revenu.belongsTo(models.Gym, {
      foreignKey: "gym_id",
      as: "gym",
    });

    Revenu.belongsTo(models.ModePaiement, {
      foreignKey: "mode_paiement_id",
      as: "mode_paiement",
    });
  };

  return Revenu;
};
