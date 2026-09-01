const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

async function migrate() {
  const queryInterface = sequelize.getQueryInterface();
  const columns = await queryInterface.describeTable("users");

  if (!columns.description) {
    await queryInterface.addColumn("users", "description", {
      type: DataTypes.TEXT,
      allowNull: true,
    });
  }
  for (const column of ["nom", "prenom", "email"]) {
    await queryInterface.changeColumn("users", column, {
      type: DataTypes.STRING,
      allowNull: true,
      unique: column === "email",
    });
  }
  await queryInterface.changeColumn("users", "mode_paiement_id", {
    type: DataTypes.INTEGER,
    allowNull: true,
  });
}

migrate()
  .then(() => console.log("Migration des champs utilisateur terminée."))
  .catch((error) => {
    console.error("Migration impossible:", error);
    process.exitCode = 1;
  })
  .finally(() => sequelize.close());
