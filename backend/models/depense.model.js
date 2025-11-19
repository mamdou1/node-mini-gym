const mongoose = require("mongoose");

const DepenseSchema = new mongoose.Schema(
  {
    //titre: { type: String, required: true },
    description: { type: String },
    montant: { type: Number, required: true },

    enregistrerPar: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // ADMIN qui enregistre la dépense
      required: true,
    },

    gym: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gym",
      required: true,
    },

    mode_paiement: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ModePaiement",
      require: true,
    },
    type: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Type",
      require: true,
    },

    // mode_paiement: {
    //   type: String,
    //   enum: ["CASH", "ORANGE_MONEY", "MOOV_MONEY", "WAVE", "SAMA_MONEY"],
    //   default: "CASH",
    // },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Depense", DepenseSchema);
