// models/Type.js
module.exports = (sequelize, DataTypes) => {
  const Type = sequelize.define(
    "Type",
    {
      nom: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
    },
    {
      tableName: "types",
      timestamps: true,
      underscored: true,
    },
  );

  Type.associate = (models) => {
    Type.hasMany(models.Depense, {
      foreignKey: "type_id",
      as: "depenses",
    });
  };

  return Type;
};
