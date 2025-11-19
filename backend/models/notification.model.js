const mongoose = require("mongoose");

const NotificationSchema = new mongoose.Schema(
  {
    titre: { type: String, required: true },
    contenu: { type: String, required: true },
    date_envoi: { type: Date, default: Date.now },
    estLu: { type: Boolean, default: false },
    context: { type: String },

    type_notification: {
      type: String,
      enum: ["ABONNEMENT", "INSCRIPTION", "COTISATION", "DEPENSE", "REVENU"],
      required: true,
    },

    destinataire: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    gym: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gym",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Notification", NotificationSchema);
