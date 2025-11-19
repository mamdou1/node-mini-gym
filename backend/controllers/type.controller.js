const Type = require("../models/type.model");

// Créer un mode de paiement
exports.createType = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN")
      return res.status(403).json({ message: "Accès réfusé" });

    const { nom } = req.body;
    if (!nom) return res.status(400).json({ message: "Le nom est réquis" });

    const exist = await Type.findOne({ nom: nom.toUpperCase() });
    if (exist)
      return res
        .status(400)
        .json({ message: "Ce type de dépense existe déjà" });

    const type = await Type.create({ nom: nom.toUpperCase() });

    res.status(201).json({ message: "Type de dépense crée avec succès", type });
  } catch (err) {
    res.status(500).json({
      message: "Impossibile de crée ce type de dépense",
      error: err.message,
    });
  }
};

// Récupérer tous les modes de paiement
exports.getType = async (req, res) => {
  try {
    const type = await Type.find();
    res.status(200).json({ type });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Impossible de récupérer le(s) type de dépense(s)" });
  }
};
