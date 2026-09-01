module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    "Trash",
    {
      entity_type: { type: DataTypes.STRING, allowNull: false },
      entity_id: { type: DataTypes.INTEGER, allowNull: false },
      label: { type: DataTypes.STRING, allowNull: false },
      data: { type: DataTypes.JSON, allowNull: false },
      metadata: { type: DataTypes.JSON, allowNull: true },
      deleted_by: { type: DataTypes.INTEGER, allowNull: false },
      deleted_at: { type: DataTypes.DATE, allowNull: false },
    },
    {
      tableName: "trash_items",
      timestamps: true,
      underscored: true,
    },
  );
