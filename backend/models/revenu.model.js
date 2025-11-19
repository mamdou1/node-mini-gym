const mongoose = require("mongoose");

const RevenuSchema = new mongoose.Schema(
  {
    titre: { type: String, required: true },
    description: { type: String },
    montant: { type: Number, required: true },

    enregistrerPar: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    gym: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gym",
      required: true,
    },

    mode_paiement: {
      type: String,
      enum: ["CASH", "ORANGE_MONEY", "MOOV_MONEY", "WAVE", "SAMA_MONEY"],
      default: "CASH",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Revenu", RevenuSchema);


