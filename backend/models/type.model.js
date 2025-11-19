const mongoose = require("mongoose");

const typeSchema = new mongoose.Schema(
  {
    nom: { type: String, required: true, unique: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Type", typeSchema);
