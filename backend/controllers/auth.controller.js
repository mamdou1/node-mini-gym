const bcrypt = require("bcrypt");
const { Op } = require("sequelize");
const { User, Gym, Token, ModePaiement } = require("../models");
const { sendEmail } = require("../utils/email.utils");
const {
  generateAccessToken,
  generateRefreshToken,
  verifyToken,
} = require("../utils/token.utils");

async function getDefaultModePaiementId() {
  let mode = await ModePaiement.findOne({ where: { nom: "CASH" } });
  if (!mode) {
    mode = await ModePaiement.create({ nom: "CASH" });
  }
  return mode.id;
}

exports.inscription = async (req, res) => {
  try {
    const { telephone, adresse, email, password, nom, prenom, mode_paiement } =
      req.body;
    const hash = await bcrypt.hash(password, 10);
    const modePaiementId = mode_paiement || (await getDefaultModePaiementId());

    const user = await User.create({
      telephone,
      username: telephone,
      password: hash,
      role: "MEMBRE",
      nom,
      adresse,
      prenom,
      email,
      mode_paiement_id: modePaiementId,
    });
    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createGymWithAdmin = async (req, res) => {
  try {
    const {
      nomGym,
      adresseGym,
      telephoneGym,
      nomAdmin,
      prenomAdmin,
      emailAdmin,
      passwordAdmin,
      telephoneAdmin,
      adresseAdmin,
    } = req.body;

    if (
      !nomGym ||
      !adresseGym ||
      !telephoneGym ||
      !nomAdmin ||
      !prenomAdmin ||
      !emailAdmin ||
      !passwordAdmin ||
      !telephoneAdmin ||
      !adresseAdmin
    ) {
      return res.status(400).json({ message: "Tous les champs sont requis." });
    }

    const existingUser = await User.findOne({
      where: { email: emailAdmin },
    });
    if (existingUser) {
      return res.status(400).json({ message: "Cet email est déjà utilisé." });
    }

    const gym = await Gym.create({
      nom: nomGym,
      adresse: adresseGym,
      telephone: telephoneGym,
    });

    const hashedPassword = await bcrypt.hash(passwordAdmin, 10);
    const modePaiementId = await getDefaultModePaiementId();

    const admin = await User.create({
      nom: nomAdmin,
      prenom: prenomAdmin,
      email: emailAdmin,
      password: hashedPassword,
      telephone: telephoneAdmin,
      username: telephoneAdmin,
      adresse: adresseAdmin,
      role: "ADMIN",
      mode_paiement_id: modePaiementId,
      enregistrer_par: null,
    });

    await admin.addGym(gym);

    res.status(201).json({
      message: "Salle et admin créés avec succès",
      gym,
      admin,
    });
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la création",
      error: error.message,
    });
  }
};

exports.connexion = async (req, res) => {
  try {
    const { telephone, password } = req.body;

    const user = await User.findOne({
      where: { telephone },
      include: [
        {
          model: Gym,
          as: "gyms",
          attributes: ["id"],
          through: { attributes: [] },
        },
      ],
    });

    if (!user) {
      return res.status(404).json({
        message: "Utilisateur non trouvé.",
      });
    }

    const valid = await bcrypt.compare(password, user.password);

    if (!valid) {
      return res.status(401).json({
        message: "Mot de passe incorrect",
      });
    }

    // Liste des gyms de l'utilisateur
    const gyms = user.gyms?.map((gym) => gym.id) || [];

    // Génération des tokens
    const accessToken = generateAccessToken({
      ...user.toJSON(),
      gyms,
    });

    const refreshToken = generateRefreshToken({
      ...user.toJSON(),
      gyms,
    });

    // Sauvegarde du refresh token en base
    await Token.create({
      token: refreshToken,
      user_id: user.id,
    });

    res.json({
      accessToken,
      refreshToken,
    });
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};

exports.refresh = async (req, res) => {
  const { token } = req.body;
  if (!token) return res.status(403).json({ message: "Token manquant" });

  const stored = await Token.findOne({ where: { token } });
  if (!stored)
    return res.status(403).json({ message: "Refresh token invalide" });

  try {
    const decoded = verifyToken(token, process.env.REFRESH_SECRET);
    const freshAccess = generateAccessToken({
      id: decoded.id,
      role: decoded.role,
      gyms: decoded.gyms,
    });
    res.json({ accessToken: freshAccess });
  } catch {
    res.status(403).json({ message: "Token expiré" });
  }
};

exports.deconnexion = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(400).json({ message: "Token requis" });
    await Token.destroy({ where: { token } });
    res.json({ message: "Déconnexion réussie" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user)
      return res
        .status(404)
        .json({ message: "Aucun utilisateur trouvé avec cet email." });

    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    user.code_verification = code;
    user.reset_code_expiry = Date.now() + 24 * 60 * 60 * 1000;
    user.is_verified_for_reset = false;
    await user.save();

    const message = `Votre code de vérification est : ${code}`;
    await sendEmail(email, "Réinitialisation de mot de passe", message);

    const token = generateAccessToken({
      id: user.id,
      purpose: "reset-password",
    });
    res.status(200).json({ token, message: "Code envoyé par email" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.verifyAndReset = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    const { code } = req.body;
    if (!token) return res.status(401).json({ message: "Token manquant" });

    const decoded = verifyToken(token, process.env.JWT_SECRET);
    if (decoded.purpose !== "reset-password")
      return res.status(401).json({ message: "Token invalide" });

    const user = await User.findByPk(decoded.id);
    if (!user)
      return res.status(404).json({ message: "Utilisateur introuvable" });

    if (!user.code_verification || user.code_verification !== code)
      return res.status(400).json({ message: "Code de vérification invalide" });

    if (Date.now() > user.reset_code_expiry)
      return res.status(400).json({ message: "Code expiré" });

    user.password = await bcrypt.hash("Temp1234", 10);
    user.code_verification = null;
    user.reset_code_expiry = null;
    user.is_verified_for_reset = true;
    await user.save();

    res
      .status(200)
      .json({ message: "Mot de passe réinitialisé à 'Temp1234'." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updatePassword = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    const { newPassword } = req.body;
    if (!token) return res.status(401).json({ message: "Token manquant" });

    const decoded = verifyToken(token, process.env.JWT_SECRET);
    if (decoded.purpose !== "reset-password")
      return res.status(401).json({ message: "Token invalide" });

    const user = await User.findByPk(decoded.id);
    if (!user || !user.is_verified_for_reset)
      return res.status(403).json({ message: "Accès refusé" });

    user.password = await bcrypt.hash(newPassword, 10);
    user.is_verified_for_reset = false;
    await user.save();

    res.status(200).json({ message: "Mot de passe mis à jour avec succès." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.changerPassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const user = await User.findByPk(req.user._id);
    if (!user)
      return res.status(404).json({ message: "Utilisateur non trouvé" });

    const valid = await bcrypt.compare(oldPassword, user.password);
    if (!valid)
      return res.status(400).json({ message: "Ancien mot de passe incorrect" });

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({ message: "Mot de passe modifié avec succès." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
