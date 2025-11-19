const mongoose = require("mongoose");
const { type } = require("os");
const { boolean } = require("webidl-conversions");
const UserSchema = new mongoose.Schema(
  {
    nom: { type: String, required: true },
    prenom: { type: String, required: true },
    adresse: { type: String },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    telephone: { type: String, required: true, unique: true },

    codeVerification: { type: String },
    resetCodeExpiry: { type: Date },
    isVerifiedForReset: { type: Boolean, default: false },
    genre: {
      type: String,
      enum: ["HOMME", "FEMME"],
    },

    role: {
      type: String,
      enum: ["ADMIN", "MEMBRE_AUTHORIZE", "COACH", "MEMBRE"],
      default: "MEMBRE",
    },

    mode_paiement: {
      type: String,
      enum: ["CASH", "ORANGE_MONEY", "MOOV_MONEY", "WAVE", "SAMA_MONEY"],
      default: "CASH",
    },

    frais_inscription: { type: Number, default: 0 },
    frais_inscription_payer: Boolean,

    enregistrerPar: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // ADMIN ou autre user ayant crée ce compte
    },
    gyms: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Gym",
      },
    ],
    photoProfil: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", UserSchema);
