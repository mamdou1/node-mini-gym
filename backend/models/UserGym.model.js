module.exports = (sequelize, DataTypes) => {
  const UserGym = sequelize.define(
    "UserGym",
    {
      user_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
      },
      gym_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
      },
    },
    {
      tableName: "user_gyms",
      timestamps: true,
      underscored: true,
    },
  );
  return UserGym;
};
