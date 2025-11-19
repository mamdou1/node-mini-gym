const mongoose = require("mongoose");

const AbonnementSchema = new mongoose.Schema(
  {
    date_debut: { type: Date, required: true },
    date_fin: { type: Date, required: true },
    date_rappel_fin: { type: Date },
    nombre_mois: { type: Number, required: true, min: 1 },
    date_pause: { type: Date },
    prix_abonnement: { type: Number, required: true, min: 0 },
    date_resiliation: { type: Date },

    status_abonnement: {
      type: String,
      enum: ["EN_COURS", "EXPIRE", "BIENTOT_EXPIRER", "PAUSE", "RESILIE"],
      default: "EN_COURS",
    },

    mode_paiement: {
      type: String,
      enum: ["CASH", "ORANGE_MONEY", "MOOV_MONEY", "WAVE", "SAMA_MONEY"],
      default: "CASH",
    },

    membre: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    gym: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gym",
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Abonnement", AbonnementSchema);
