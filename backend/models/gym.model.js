// models/Gym.js
module.exports = (sequelize, DataTypes) => {
  const Gym = sequelize.define(
    "Gym",
    {
      nom: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      adresse: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      telephone: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    },
    {
      tableName: "gyms",
      timestamps: true,
      underscored: true,
    },
  );

  Gym.associate = (models) => {
    // Relation many-to-many avec User
    Gym.belongsToMany(models.User, {
      through: "user_gyms",
      foreignKey: "gym_id",
      otherKey: "user_id",
      as: "users",
    });

    Gym.hasMany(models.Revenu, {
      foreignKey: "gym_id",
      as: "revenus",
    });

    Gym.hasMany(models.Depense, {
      foreignKey: "gym_id",
      as: "depenses",
    });

    Gym.hasMany(models.Notification, {
      foreignKey: "gym_id",
      as: "notifications",
    });

    Gym.hasMany(models.Cotisation, {
      foreignKey: "gym_id",
      as: "cotisations",
    });

    Gym.hasMany(models.Abonnement, {
      foreignKey: "gym_id",
      as: "abonnements",
    });
  };

  return Gym;
};
