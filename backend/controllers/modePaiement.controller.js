const ModePaiement = require("../models/ModePaiement.model");

// Créer un mode de paiement
exports.createModePaiement = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({
        message:
          "Accès refusé : seuls les admins peuvent ajouter un mode de paiement",
      });
    }

    const { nom } = req.body;
    if (!nom) {
      return res.status(400).json({ message: "Nom requis" });
    }

    const exist = await ModePaiement.findOne({ nom: nom.toUpperCase() });
    if (exist) {
      return res.status(400).json({ message: "Ce mode existe déjà" });
    }

    const mode = await ModePaiement.create({ nom: nom.toUpperCase() });
    res.status(201).json({ message: "Mode ajouté", mode });
  } catch (err) {
    res.status(500).json({
      message: "Impossible de créer ce mode de paiement",
      error: err.message,
    });
  }
};

// Récupérer tous les modes de paiement
exports.getModePaiement = async (req, res) => {
  try {
    const modes = await ModePaiement.find();
    res.status(200).json({ modes }); // ✅ renvoie { modes: [...] }
  } catch (err) {
    res.status(500).json({
      message: "Impossible de récupérer les modes de paiement",
      error: err.message,
    });
  }
};

// Récupérer un mode de paiement par ID
exports.getByIdModePaiement = async (req, res) => {
  try {
    const mode = await ModePaiement.findById(req.params.id);
    if (!mode) {
      return res.status(404).json({ message: "Mode non trouvé" });
    }
    res.status(200).json({ mode }); // ✅ renvoie { mode: {...} }
  } catch (err) {
    res.status(500).json({
      message: "Erreur récupération mode",
      error: err.message,
    });
  }
};
