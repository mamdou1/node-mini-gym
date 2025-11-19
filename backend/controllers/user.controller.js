const User = require("../models/user.model");
const Gym = require("../models/gym.model");
const bcrypt = require("bcryptjs");
const { populate } = require("../models/notification.model");
const { sendEmail } = require("../utils/email.utils");
const jwt = require("jsonwebtoken");

/**
 * ✅ Créer un utilisateur (par ADMIN)
 */

exports.createUser = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({
        message: "Accès refusé : seul un admin peut créer un utilisateur.",
      });
    }

    const {
      nom,
      prenom,
      adresse,
      email,
      telephone,
      genre,
      mode_paiement,
      role,
      frais_inscription,
      gyms,
    } = req.body;

    const existingUser = await User.findOne({
      $or: [{ email }, { telephone }],
    });
    if (existingUser) {
      return res.status(400).json({
        message: "Cet email ou ce numéro de téléphone est déjà utilisé.",
      });
    }

    // Générer mot de passe par défaut
    const passwordGenerated =
      nom.slice(0, 2).toLowerCase() +
      prenom.slice(0, 2).toLowerCase() +
      telephone.replace(/\D/g, "").slice(0, 4);

    const hashedPassword = await bcrypt.hash(passwordGenerated, 10);
    const adminGym = req.user.gyms?.[0];

    // ✅ Gestion de la photo de profil
    let photoProfil = "";
    if (req.file) {
      photoProfil = req.file.filename;
    }

    const newUser = await User.create({
      nom,
      prenom,
      adresse,
      email,
      password: hashedPassword,
      telephone,
      genre,
      role,
      mode_paiement: mode_paiement || "CASH",
      frais_inscription,
      frais_inscription_payer: true,
      gyms: adminGym,
      enregistrerPar: req.user._id,
      photoProfil,
    });

    // 📧 Email de bienvenue
    const message =
      `Bonjour ${prenom} ${nom},\n\n` +
      `Votre compte a été créé sur notre plateforme.\n\n` +
      `Identifiant : ${telephone}\n` +
      `Mot de passe : ${passwordGenerated}\n\n` +
      `Bienvenue dans l'équipe !`;

    await sendEmail(email, "Bienvenue sur la plateforme", message);

    // Lier le user aux gyms
    if (gyms && gyms.length > 0) {
      await Gym.updateMany(
        { _id: { $in: gyms } },
        { $push: { users: newUser._id } }
      );
    }

    res
      .status(200)
      .json({ message: "Utilisateur créé avec succès", user: newUser });
  } catch (err) {
    console.error("❌ Erreur création user:", err);
    res.status(500).json({
      message: "Erreur lors de la création du user",
      error: err.message,
    });
  }
};
/**
 * ✅ Récupérer tous les utilisateurs (ADMIN)
 */

exports.getUsers = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(400).json({ message: "Accès refusé" });
    }

    const user = await User.find().populate("gyms", "nom adresse telephone");
    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({
      message: "Erreur de récupération des utilisateurs",
      erreur: err.message,
    });
  }
};

/**
 * ✅ Récupérer un utilisateur par ID
 */

exports.getUsersById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate("gyms", "nom adresse")
      .populate("enregistrerPar", "nom prenom email");

    if (!user)
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({
      message: "Erreur lors de la récupération de l'utilisateur",
      error: err.message,
    });
  }
};

/**
 * ✅ Mettre à jour son propre profil
 */

exports.updateUserProfil = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    const { telephone, nom, prenom, adresse, email, password } = req.body;

    if (
      !telephone &&
      !nom &&
      !email &&
      !prenom &&
      !adresse &&
      !password &&
      !req.file
    ) {
      return res
        .status(400)
        .json({ message: "Aucune donnée à mettre à jour." });
    }

    if (telephone) user.telephone = telephone;
    if (nom) user.nom = nom;
    if (email) user.email = email;
    if (prenom) user.prenom = prenom;
    if (adresse) user.adresse = adresse;
    if (password) user.password = await bcrypt.hash(password, 10);

    // ✅ Mise à jour de la photo
    if (req.file) {
      user.photoProfil = req.file.filename;
    }

    await user.save();

    const { password: _, ...safeUser } = user.toObject();
    res
      .status(200)
      .json({ message: "Profil mis à jour avec succès", user: safeUser });
  } catch (err) {
    console.error("Erreur updateUserProfil:", err);
    res
      .status(500)
      .json({ message: "Erreur mise à jour du profil", error: err.message });
  }
};
/**
 * ✅ Mettre à jour un utilisateur (ADMIN)
 */

exports.updatUserByAdmin = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({ message: "Accès refusé." });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    const { telephone, nom, prenom, adresse, email, password, role } = req.body;

    // Vérifier si au moins un champ est fourni
    if (
      !telephone &&
      !nom &&
      !email &&
      !prenom &&
      !adresse &&
      !password &&
      !role &&
      !req.file
    ) {
      return res
        .status(400)
        .json({ message: "Aucune donnée à mettre à jour." });
    }

    // Vérifier l'unicité de l'email et téléphone
    if (email && email !== user.email) {
      const existingEmail = await User.findOne({ email });
      if (existingEmail) {
        return res.status(400).json({ message: "Cet email est déjà utilisé." });
      }
    }

    if (telephone && telephone !== user.telephone) {
      const existingPhone = await User.findOne({ telephone });
      if (existingPhone) {
        return res
          .status(400)
          .json({ message: "Ce numéro de téléphone est déjà utilisé." });
      }
    }

    // Mettre à jour les champs
    if (telephone) user.telephone = telephone;
    if (nom) user.nom = nom;
    if (email) user.email = email;
    if (prenom) user.prenom = prenom;
    if (adresse) user.adresse = adresse;
    if (role) user.role = role;

    // Hash du mot de passe si fourni
    if (password) {
      user.password = await bcrypt.hash(password, 10);
    }

    // Mise à jour de la photo
    if (req.file) {
      user.photoProfil = req.file.filename;
    }

    await user.save();

    // Retourner l'utilisateur sans le mot de passe
    const userWithoutPassword = user.toObject();
    delete userWithoutPassword.password;

    res.status(200).json({
      message: "Utilisateur mis à jour avec succès",
      user: userWithoutPassword,
    });
  } catch (err) {
    console.error("❌ Erreur updatUserByAdmin:", err);

    if (err.name === "ValidationError") {
      return res.status(400).json({
        message: "Données de validation invalides",
        error: err.message,
      });
    }

    if (err.name === "CastError") {
      return res.status(400).json({
        message: "ID d'utilisateur invalide",
      });
    }

    res.status(500).json({
      message: "Erreur lors de la mise à jour",
      error: err.message,
    });
  }
};
/**
 * ✅ Compter le nombre total de membres
 */

exports.countMembres = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Utilisateur non authentifié." });
    }

    const currentUser = await User.findById(req.user._id).populate("gyms");

    if (!currentUser || !currentUser.gyms || currentUser.gyms.length === 0) {
      return res.status(400).json({
        message: "Aucun gym associé à cet utilisateur.",
      });
    }

    // Compter les membres qui appartiennent aux mêmes gyms que l'utilisateur connecté
    const count = await User.countDocuments({
      gyms: { $in: currentUser.gyms },
      role: { $in: ["MEMBRE", "MEMBRE_AUTHORIZE"] }, // tu peux ajuster les rôles
    });

    res.status(200).json({ totalMembres: count });
  } catch (err) {
    res.status(500).json({
      message: "Erreur lors du comptage des membres",
      error: err.message,
    });
  }
};

exports.getMe = async (req, res) => {
  try {
    // Récupérer le token depuis l'en-tête Authorization
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Token manquant ou invalide" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password"); // exclure le mot de passe

    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    res.status(200).json(user);
  } catch (err) {
    console.error("Erreur /auth/me :", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

exports.deleteMembre = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN")
      return res.status(403).json({ message: "Accès reservé à l'admin" });
    const deleteUser = await User.findByIdAndDelete(req.params.id);
    if (!deleteUser)
      return res.status(500).json({ message: "Membre introuvable" });
    res.status(200).json({ message: "Membre supprimé" });
  } catch (err) {
    console.error("DeleteMembre:", err);

    res
      .status(500)
      .json({ message: "Erreur suppression membre", Erreur: err.message });
  }
};
