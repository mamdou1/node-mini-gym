const { Op } = require("sequelize");
const { Trash } = require("../models");
const { restoreTrashItem } = require("../utils/trash.utils");

function accessWhere(req) {
  return req.user.role === "ADMIN" ? {} : { deleted_by: req.user._id };
}

exports.getTrash = async (req, res) => {
  const items = await Trash.findAll({
    where: accessWhere(req),
    order: [["deleted_at", "DESC"]],
  });
  res.status(200).json(items);
};

exports.restore = async (req, res) => {
  try {
    const item = await Trash.findOne({
      where: { id: req.params.id, ...accessWhere(req) },
    });
    if (!item) return res.status(404).json({ message: "Élément introuvable." });
    await restoreTrashItem(item);
    res.status(200).json({ message: "Élément restauré avec succès." });
  } catch (error) {
    res.status(409).json({
      message: "Impossible de restaurer cet élément.",
      error: error.message,
    });
  }
};

exports.deleteForever = async (req, res) => {
  const deleted = await Trash.destroy({
    where: { id: req.params.id, ...accessWhere(req) },
  });
  if (!deleted) return res.status(404).json({ message: "Élément introuvable." });
  res.status(200).json({ message: "Élément supprimé définitivement." });
};

exports.emptyTrash = async (req, res) => {
  const where = accessWhere(req);
  const deleted = await Trash.destroy({ where: { ...where, id: { [Op.ne]: 0 } } });
  res.status(200).json({ message: "Corbeille vidée.", deleted });
};
