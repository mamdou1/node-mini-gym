const jwt = require("jsonwebtoken");

// Génère un access token (valable 15 minutes)
exports.generateAccessToken = (user) => {
  return jwt.sign(
    { id: user.id || user._id, role: user.role, gyms: user.gyms },
    process.env.JWT_SECRET,
    {
      expiresIn: "60m",
    },
  );
};

// Génère un refresh token (valable 7 jours)
exports.generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user.id || user._id, role: user.role, gyms: user.gyms },
    process.env.REFRESH_SECRET,
    {
      expiresIn: "7d",
    },
  );
};

// Vérifie un token avec une clé spécifique
exports.verifyToken = (token, secret) => {
  return jwt.verify(token, secret);
};
