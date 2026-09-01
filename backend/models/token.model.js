// models/Token.js
module.exports = (sequelize, DataTypes) => {
  const Token = sequelize.define(
    "Token",
    {
      token: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      tableName: "tokens",
      timestamps: true,
      underscored: true,
    },
  );

  Token.associate = (models) => {
    Token.belongsTo(models.User, {
      foreignKey: "user_id",
      as: "user",
    });
  };

  return Token;
};
