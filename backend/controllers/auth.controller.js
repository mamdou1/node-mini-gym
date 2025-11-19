const bcrypt = require("bcrypt");
const User = require("../models/user.model");
const Token = require("../models/token.model");
const { sendEmail } = require("../utils/email.utils");
const Gym = require("../models/gym.model");

const {
  generateAccessToken,
  generateRefreshToken,
  verifyToken,
} = require("../utils/token.utils");

// 🔹 Inscription
exports.inscription = async (req, res) => {
  try {
    const { telephone, adresse, email, password, nom, prenom } = req.body;
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({
      telephone,
      password: hash,
      role: "MEMBRE",
      nom,
      adresse,
      prenom,
      email,
    });
    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// const bcrypt = require("bcryptjs");
// const Gym = require("../models/gym.model");
// const User = require("../models/user.model");

// 🔹 Inscription avec gym

exports.createGymWithAdmin = async (req, res) => {
  try {
    const {
      nomGym,
      adresseGym,
      telephoneGym,
      //descriptionGym,
      nomAdmin,
      prenomAdmin,
      emailAdmin,
      passwordAdmin,
      telephoneAdmin,
      adresseAdmin,
    } = req.body;

    // ✅ Vérification des champs obligatoires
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

    // ✅ Vérifie si l'email admin existe déjà
    const existingUser = await User.findOne({ email: emailAdmin });
    if (existingUser) {
      return res.status(400).json({ message: "Cet email est déjà utilisé." });
    }

    // ✅ Crée le gym
    const gym = await Gym.create({
      nom: nomGym,
      adresse: adresseGym,
      telephone: telephoneGym,
      //description: descriptionGym,
    });

    // ✅ Crée l'admin lié à ce gym
    const hashedPassword = await bcrypt.hash(passwordAdmin, 10);
    const admin = await User.create({
      nom: nomAdmin,
      prenom: prenomAdmin,
      email: emailAdmin,
      password: hashedPassword,
      telephone: telephoneAdmin,
      adresse: adresseAdmin,
      role: "ADMIN",
      gyms: [gym._id],
    });

    // ✅ Lie l'admin au gym
    await Gym.findByIdAndUpdate(gym._id, {
      $push: { users: admin._id },
    });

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

// 🔹 Connexion
exports.connexion = async (req, res) => {
  try {
    const { telephone, password } = req.body;
    const user = await User.findOne({ telephone });
    if (!user)
      return res.status(404).json({ message: "Utilisateur non trouvé." });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid)
      return res.status(401).json({ message: "Mot de passe incorrect" });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    await Token.create({ token: refreshToken });

    res.json({ accessToken, refreshToken });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 🔹 Rafraîchir le token
exports.refresh = async (req, res) => {
  const { token } = req.body;
  if (!token) return res.status(403).json({ message: "Token manquant" });

  const stored = await Token.findOne({ token });
  if (!stored)
    return res.status(403).json({ message: "Refresh token invalide" });

  try {
    const decoded = verifyToken(token, process.env.REFRESH_SECRET);
    const freshAccess = generateAccessToken({
      _id: decoded.id,
      role: decoded.role,
    });
    res.json({ accessToken: freshAccess });
  } catch {
    res.status(403).json({ message: "Token expiré" });
  }
};

// 🔹 Déconnexion
exports.deconnexion = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(400).json({ message: "Token requis" });
    await Token.findOneAndDelete({ token });
    res.json({ message: "Déconnexion réussie" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 🔹 Envoi du code de vérification
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user)
      return res
        .status(404)
        .json({ message: "Aucun utilisateur trouvé avec cet email." });

    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    user.codeVerification = code;
    user.resetCodeExpiry = Date.now() + 24 * 60 * 60 * 1000;
    user.isVerifiedForReset = false;
    await user.save();

    const message = `Votre code de vérification est : ${code}`;
    await sendEmail(email, "Réinitialisation de mot de passe", message);

    const token = generateAccessToken({
      id: user._id,
      purpose: "reset-password",
    });
    res.status(200).json({ token, message: "Code envoyé par email" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 🔹 Vérification du code et réinitialisation
exports.verifyAndReset = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    const { code } = req.body;
    if (!token) return res.status(401).json({ message: "Token manquant" });

    const decoded = verifyToken(token, process.env.JWT_SECRET);
    if (decoded.purpose !== "reset-password")
      return res.status(401).json({ message: "Token invalide" });

    const user = await User.findById(decoded.id);
    if (!user)
      return res.status(404).json({ message: "Utilisateur introuvable" });

    if (!user.codeVerification || user.codeVerification !== code)
      return res.status(400).json({ message: "Code de vérification invalide" });

    if (Date.now() > user.resetCodeExpiry)
      return res.status(400).json({ message: "Code expiré" });

    user.password = await bcrypt.hash("Temp1234", 10);
    user.codeVerification = null;
    user.resetCodeExpiry = null;
    user.isVerifiedForReset = true;
    await user.save();

    res
      .status(200)
      .json({ message: "Mot de passe réinitialisé à 'Temp1234'." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 🔹 Mise à jour du mot de passe temporaire
exports.updatePassword = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    const { newPassword } = req.body;
    if (!token) return res.status(401).json({ message: "Token manquant" });

    const decoded = verifyToken(token, process.env.JWT_SECRET);
    if (decoded.purpose !== "reset-password")
      return res.status(401).json({ message: "Token invalide" });

    const user = await User.findById(decoded.id);
    if (!user || !user.isVerifiedForReset)
      return res.status(403).json({ message: "Accès refusé" });

    user.password = await bcrypt.hash(newPassword, 10);
    user.isVerifiedForReset = false;
    await user.save();

    res.status(200).json({ message: "Mot de passe mis à jour avec succès." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 🔹 Changer le mot de passe après connexion
exports.changerPassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id);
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
