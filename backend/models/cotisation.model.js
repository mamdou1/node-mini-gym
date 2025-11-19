const mongoose = require("mongoose");

const CotisationSchema = new mongoose.Schema(
  {
    titre: { type: String, required: true },
    date_debut: { type: Date, required: true },
    date_fin: { type: Date, required: true },
    montant: { type: Number, required: true },
    montant_total: { type: Number },
    date_payer: { type: Date },

    status: {
      type: String,
      enum: ["PAYER", "NON_PAYER"],
      default: "NON_PAYER",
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

    mode_paiement: {
      type: String,
      enum: ["CASH", "ORANGE_MONEY", "MOOV_MONEY", "WAVE", "SAMA_MONEY"],
      default: "CASH",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Cotisation", CotisationSchema);
