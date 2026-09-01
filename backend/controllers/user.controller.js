const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { Op } = require("sequelize");
const { User, Gym, ModePaiement } = require("../models");
const { sendEmail } = require("../utils/email.utils");
const { moveToTrash } = require("../utils/trash.utils");

async function getDefaultModePaiementId() {
  let mode = await ModePaiement.findOne({ where: { nom: "CASH" } });
  if (!mode) {
    mode = await ModePaiement.create({ nom: "CASH" });
  }
  return mode.id;
}

function buildDefaultUsername(nom, telephone) {
  const safeNom = nom
    ? String(nom).trim().toLowerCase().replace(/\s+/g, "")
    : "";
  const cleanPhone = telephone ? String(telephone).replace(/\D/g, "") : "";
  return `${safeNom}${cleanPhone.slice(0, 2)}`;
}

async function generateUniqueUsername(nom, telephone, excludeUserId = null) {
  const baseUsername = buildDefaultUsername(nom, telephone);
  let username = baseUsername;
  let suffix = 1;
  const where = {};
  if (excludeUserId) {
    where.id = { [Op.ne]: excludeUserId };
  }

  while (await User.findOne({ where: { ...where, username } })) {
    username = `${baseUsername}${suffix}`;
    suffix += 1;
  }

  return username;
}

function parseGymIds(gyms) {
  if (!gyms) return [];
  if (Array.isArray(gyms)) return gyms.map(Number).filter(Number.isInteger);
  try {
    const parsed = JSON.parse(gyms);
    return Array.isArray(parsed)
      ? parsed.map(Number).filter(Number.isInteger)
      : [];
  } catch (_) {
    return [];
  }
}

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
      description,
      gyms,
      username,
    } = req.body;

    const pseudonyme = username?.trim();
    const normalizedRole = role || "MEMBRE";
    if (!telephone) {
      return res.status(400).json({ message: "Le téléphone est obligatoire." });
    }
    if (!pseudonyme && (!nom?.trim() || !prenom?.trim())) {
      return res.status(400).json({
        message: "Nom et prénom sont obligatoires sans pseudonyme.",
      });
    }
    if (
      normalizedRole === "MEMBRE" &&
      (!mode_paiement || !description?.trim())
    ) {
      return res.status(400).json({
        message:
          "Le mode de paiement et la description sont obligatoires pour un membre.",
      });
    }

    const existingUserConditions = [{ telephone }];
    if (email) existingUserConditions.push({ email });
    if (pseudonyme) {
      existingUserConditions.push({ username: pseudonyme });
    }

    const existingUser = await User.findOne({
      where: {
        [Op.or]: existingUserConditions,
      },
    });
    if (existingUser) {
      return res.status(400).json({
        message: "Cet email ou ce numéro de téléphone est déjà utilisé.",
      });
    }

    const passwordPrefix = (pseudonyme || `${nom || "gm"}${prenom || "user"}`)
      .replace(/\s/g, "")
      .slice(0, 4)
      .toLowerCase();
    const passwordGenerated =
      passwordPrefix + telephone.replace(/\D/g, "").slice(-4);
    const hashedPassword = await bcrypt.hash(passwordGenerated, 10);
    const adminGym = req.user.gyms?.[0];
    const modePaiementId =
      normalizedRole === "MEMBRE" ? Number(mode_paiement) : null;
    const generatedUsername = await generateUniqueUsername(
      nom,
      telephone,
      null,
    );
    const finalUsername = pseudonyme || generatedUsername;

    let photo_profil = "";
    if (req.file) {
      photo_profil = req.file.filename;
    }

    const newUser = await User.create({
      nom,
      prenom,
      adresse,
      description: normalizedRole === "MEMBRE" ? description.trim() : null,
      email,
      username: finalUsername,
      password: hashedPassword,
      telephone,
      genre,
      role: normalizedRole,
      mode_paiement_id: modePaiementId,
      frais_inscription,
      frais_inscription_payer: true,
      enregistrer_par: req.user._id,
      photo_profil,
    });

    const gymIds = parseGymIds(gyms);
    if (gymIds.length > 0) {
      await newUser.addGyms(gymIds);
    } else if (adminGym) {
      await newUser.addGym(adminGym);
    }

    const message =
      `Bonjour ${pseudonyme || `${prenom || ""} ${nom || ""}`.trim()},\n\n` +
      `Votre compte a été créé sur notre plateforme.\n\n` +
      `Identifiant : ${telephone}\n` +
      `Mot de passe : ${passwordGenerated}\n\n` +
      `Bienvenue dans l'équipe !`;

    if (email) {
      await sendEmail(email, "Bienvenue sur la plateforme", message);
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

exports.getUsers = async (req, res) => {
  try {
    if (!["ADMIN", "MEMBRE_AUTHORIZE"].includes(req.user.role)) {
      return res.status(400).json({ message: "Accès refusé" });
    }

    const users = await User.findAll({
      attributes: { exclude: ["password"] },
      include: [
        {
          model: Gym,
          as: "gyms",
          attributes: ["id", "nom", "adresse", "telephone"],
          through: { attributes: [] },
        },
      ],
    });
    res.status(200).json(users);
  } catch (err) {
    res.status(500).json({
      message: "Erreur de récupération des utilisateurs",
      erreur: err.message,
    });
  }
};

exports.getUsersById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ["password"] },
      include: [
        {
          model: Gym,
          as: "gyms",
          attributes: ["id", "nom", "adresse"],
          through: { attributes: [] },
        },
        {
          model: User,
          as: "createur",
          attributes: ["nom", "prenom", "email"],
        },
      ],
    });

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

exports.updateUserProfil = async (req, res) => {
  try {
    if (Number(req.params.id) !== Number(req.user._id)) {
      return res.status(403).json({
        message: "Vous ne pouvez modifier que votre propre profil.",
      });
    }

    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    const {
      telephone,
      nom,
      prenom,
      adresse,
      email,
      password,
      mode_paiement,
      username,
      genre,
      description,
    } = req.body;

    if (
      !telephone &&
      !nom &&
      !email &&
      !prenom &&
      !adresse &&
      !password &&
      !mode_paiement &&
      !username &&
      !genre &&
      description === undefined &&
      !req.file
    ) {
      return res
        .status(400)
        .json({ message: "Aucune donnée à mettre à jour." });
    }

    if (username && username !== user.username) {
      const existingUsername = await User.findOne({
        where: {
          username,
          id: { [Op.ne]: user.id },
        },
      });
      if (existingUsername) {
        return res
          .status(400)
          .json({ message: "Ce username est déjà utilisé." });
      }
      user.username = username;
    }

    if (telephone) user.telephone = telephone;
    if (nom) user.nom = nom;
    if (email) user.email = email;
    if (prenom) user.prenom = prenom;
    if (adresse) user.adresse = adresse;
    if (genre) user.genre = genre;
    if (description !== undefined) user.description = description || null;
    if (password) user.password = await bcrypt.hash(password, 10);
    if (mode_paiement) {
      const mode = await ModePaiement.findByPk(mode_paiement);
      if (!mode) {
        return res.status(400).json({ message: "Mode de paiement invalide." });
      }
      user.mode_paiement_id = mode_paiement;
    }

    if (!username && (nom || telephone)) {
      const updatedNom = nom || user.nom;
      const updatedTelephone = telephone || user.telephone;
      user.username = await generateUniqueUsername(
        updatedNom,
        updatedTelephone,
        user.id,
      );
    }

    if (req.file) {
      user.photo_profil = req.file.filename;
    }

    await user.save();

    const safeUser = user.toJSON();
    delete safeUser.password;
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

exports.updatUserByAdmin = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({ message: "Accès refusé." });
    }

    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    const {
      telephone,
      nom,
      prenom,
      adresse,
      email,
      password,
      role,
      mode_paiement,
      gyms,
      username,
      genre,
      description,
      frais_inscription,
    } = req.body;

    if (
      !telephone &&
      !nom &&
      !email &&
      !prenom &&
      !adresse &&
      !password &&
      !role &&
      !mode_paiement &&
      !gyms &&
      !username &&
      !genre &&
      description === undefined &&
      frais_inscription === undefined &&
      !req.file
    ) {
      return res
        .status(400)
        .json({ message: "Aucune donnée à mettre à jour." });
    }

    if (email && email !== user.email) {
      const existingEmail = await User.findOne({ where: { email } });
      if (existingEmail) {
        return res.status(400).json({ message: "Cet email est déjà utilisé." });
      }
    }

    if (telephone && telephone !== user.telephone) {
      const existingPhone = await User.findOne({ where: { telephone } });
      if (existingPhone) {
        return res
          .status(400)
          .json({ message: "Ce numéro de téléphone est déjà utilisé." });
      }
    }

    if (username && username !== user.username) {
      const existingUsername = await User.findOne({
        where: {
          username,
          id: { [Op.ne]: user.id },
        },
      });
      if (existingUsername) {
        return res
          .status(400)
          .json({ message: "Ce username est déjà utilisé." });
      }
      user.username = username;
    }

    if (telephone) user.telephone = telephone;
    if (nom) user.nom = nom;
    if (email) user.email = email;
    if (prenom) user.prenom = prenom;
    if (adresse) user.adresse = adresse;
    if (genre) user.genre = genre;
    if (description !== undefined) user.description = description || null;
    if (frais_inscription !== undefined) {
      user.frais_inscription = Number(frais_inscription) || 0;
    }

    if (email && email !== user.email) {
      const existingEmail = await User.findOne({
        where: { email, id: { [Op.ne]: user.id } },
      });
      if (existingEmail) {
        return res.status(400).json({ message: "Cet email est déjà utilisé." });
      }
    }
    if (telephone && telephone !== user.telephone) {
      const existingPhone = await User.findOne({
        where: { telephone, id: { [Op.ne]: user.id } },
      });
      if (existingPhone) {
        return res.status(400).json({
          message: "Ce numéro de téléphone est déjà utilisé.",
        });
      }
    }
    if (role) user.role = role;
    if (password) {
      user.password = await bcrypt.hash(password, 10);
    }
    if (mode_paiement) {
      const mode = await ModePaiement.findByPk(mode_paiement);
      if (!mode) {
        return res.status(400).json({ message: "Mode de paiement invalide." });
      }
      user.mode_paiement_id = mode_paiement;
    }

    if (!username && (nom || telephone)) {
      const updatedNom = nom || user.nom;
      const updatedTelephone = telephone || user.telephone;
      user.username = await generateUniqueUsername(
        updatedNom,
        updatedTelephone,
        user.id,
      );
    }

    if (req.file) {
      user.photo_profil = req.file.filename;
    }

    await user.save();

    if (gyms) {
      await user.setGyms(parseGymIds(gyms));
    }

    const userWithoutPassword = user.toJSON();
    delete userWithoutPassword.password;

    res.status(200).json({
      message: "Utilisateur mis à jour avec succès",
      user: userWithoutPassword,
    });
  } catch (err) {
    console.error("❌ Erreur updatUserByAdmin:", err);

    if (err.name === "SequelizeValidationError") {
      return res.status(400).json({
        message: "Données de validation invalides",
        error: err.message,
      });
    }

    res.status(500).json({
      message: "Erreur lors de la mise à jour",
      error: err.message,
    });
  }
};

exports.countMembres = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Utilisateur non authentifié." });
    }

    const currentUser = await User.findByPk(req.user._id, {
      include: [
        {
          model: Gym,
          as: "gyms",
          attributes: ["id"],
          through: { attributes: [] },
        },
      ],
    });

    if (!currentUser || !currentUser.gyms || currentUser.gyms.length === 0) {
      return res.status(400).json({
        message: "Aucun gym associé à cet utilisateur.",
      });
    }

    const gymIds = currentUser.gyms.map((gym) => gym.id);
    const count = await User.count({
      where: {
        role: { [Op.in]: ["MEMBRE", "MEMBRE_AUTHORIZE"] },
      },
      include: [
        {
          model: Gym,
          as: "gyms",
          where: { id: gymIds },
          attributes: [],
          through: { attributes: [] },
        },
      ],
      distinct: true,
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
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Token manquant ou invalide" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ["password"] },
      include: [
        {
          model: Gym,
          as: "gyms",
          attributes: ["id", "nom", "adresse", "telephone"],
          through: { attributes: [] },
        },
      ],
    });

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

    const deleted = await moveToTrash({
      model: User,
      type: "USER",
      id: req.params.id,
      deletedBy: req.user._id,
      label: (user) =>
        user.username || `${user.prenom || ""} ${user.nom || ""}`.trim(),
    });
    if (!deleted)
      return res.status(404).json({ message: "Membre introuvable" });
    res.status(200).json({ message: "Membre déplacé dans la corbeille" });
  } catch (err) {
    console.error("DeleteMembre:", err);

    res
      .status(500)
      .json({ message: "Erreur suppression membre", Erreur: err.message });
  }
};
