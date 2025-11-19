const mongoose = require("mongoose");

const ModePaiementSchema = new mongoose.Schema(
  {
    nom: { type: String, required: true, unique: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ModePaiement", ModePaiementSchema);
