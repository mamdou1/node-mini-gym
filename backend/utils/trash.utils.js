const db = require("../models");

const restorableModels = {
  USER: db.User,
  GYM: db.Gym,
  ABONNEMENT: db.Abonnement,
  DEPENSE: db.Depense,
  REVENU: db.Revenu,
  NOTIFICATION: db.Notification,
};

async function moveToTrash({ model, type, id, deletedBy, label }) {
  return db.sequelize.transaction(async (transaction) => {
    const instance = await model.findByPk(id, { transaction });
    if (!instance) return null;

    const metadata = {};
    if (type === "USER" && instance.getGyms) {
      const gyms = await instance.getGyms({ transaction, attributes: ["id"] });
      metadata.gymIds = gyms.map((gym) => gym.id);
    }
    if (type === "GYM" && instance.getUsers) {
      const users = await instance.getUsers({ transaction, attributes: ["id"] });
      metadata.userIds = users.map((user) => user.id);
    }

    const trashItem = await db.Trash.create(
      {
        entity_type: type,
        entity_id: instance.id,
        label: label(instance),
        data: instance.toJSON(),
        metadata,
        deleted_by: deletedBy,
        deleted_at: new Date(),
      },
      { transaction },
    );
    await instance.destroy({ transaction });
    return trashItem;
  });
}

async function restoreTrashItem(item) {
  const model = restorableModels[item.entity_type];
  if (!model) throw new Error("Type d'élément non restaurable.");

  return db.sequelize.transaction(async (transaction) => {
    const existing = await model.findByPk(item.entity_id, { transaction });
    if (existing) throw new Error("Un élément avec cet identifiant existe déjà.");

    const restored = await model.create(item.data, { transaction });
    const metadata = item.metadata || {};
    if (item.entity_type === "USER" && metadata.gymIds?.length) {
      await restored.setGyms(metadata.gymIds, { transaction });
    }
    if (item.entity_type === "GYM" && metadata.userIds?.length) {
      await restored.setUsers(metadata.userIds, { transaction });
    }
    await item.destroy({ transaction });
    return restored;
  });
}

module.exports = { moveToTrash, restoreTrashItem, restorableModels };
