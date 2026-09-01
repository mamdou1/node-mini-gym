// models/Notification.js
module.exports = (sequelize, DataTypes) => {
  const Notification = sequelize.define(
    "Notification",
    {
      titre: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      contenu: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      date_envoi: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      est_lu: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      context: {
        type: DataTypes.STRING,
        allowNull: true,
      },

      type_notification: {
        type: DataTypes.ENUM(
          "ABONNEMENT",
          "INSCRIPTION",
          "COTISATION",
          "DEPENSE",
          "REVENU",
        ),
        allowNull: false,
      },

      destinataire_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      gym_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
    },
    {
      tableName: "notifications",
      timestamps: true,
      underscored: true,
    },
  );

  Notification.associate = (models) => {
    Notification.belongsTo(models.User, {
      foreignKey: "destinataire_id",
      as: "destinataire",
    });

    Notification.belongsTo(models.Gym, {
      foreignKey: "gym_id",
      as: "gym",
    });
  };

  return Notification;
};
