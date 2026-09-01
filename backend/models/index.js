const { Sequelize, DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const db = {};

// =====================
// 🔹 IMPORT DES MODÈLES
// =====================

db.User = require("./User.model")(sequelize, DataTypes);
db.Token = require("./Token.model")(sequelize, DataTypes);
db.Type = require("./Type.model")(sequelize, DataTypes);
db.ModePaiement = require("./ModePaiement.model")(sequelize, DataTypes);
db.Gym = require("./Gym.model")(sequelize, DataTypes);
db.Revenu = require("./Revenu.model")(sequelize, DataTypes);
db.Notification = require("./Notification.model")(sequelize, DataTypes);
db.Depense = require("./Depense.model")(sequelize, DataTypes);
db.Cotisation = require("./Cotisation.model")(sequelize, DataTypes);
db.Abonnement = require("./Abonnement.model")(sequelize, DataTypes);
db.Trash = require("./Trash.model")(sequelize, DataTypes);

// =====================
// 🔹 TABLE DE JOINTURE USER <-> GYM
// =====================

db.UserGym = require("./UserGym.model")(sequelize, DataTypes);

// =====================
// 🔹 APPEL DES ASSOCIATIONS
// =====================

Object.keys(db).forEach((modelName) => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

// =====================
// 🔹 EXPORTS
// =====================

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;
