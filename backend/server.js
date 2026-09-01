const express = require("express");
// const dotenv = require("dotenv").config();
const abonnementCronJob = require("./utils/cron.utils");
const cors = require("cors");
const app = express();
const path = require("path");
const sequelize = require("./config/database");

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// Routes
app.use("/api/user", require("./routes/user.routes"));
app.use("/api/auth", require("./routes/auth.routes.js"));
app.use("/api/gym", require("./routes/gym.routes"));
app.use("/api/abonnement", require("./routes/abonnement.routes.js"));
app.use("/api/cotisation", require("./routes/cotisation.routes.js"));
app.use("/api/depense", require("./routes/depense.routes"));
app.use("/api/revenu", require("./routes/revenu.routes"));
app.use("/api/notification", require("./routes/notification.routes"));
app.use("/api/mode-paiement", require("./routes/modePaiement.routes.js"));
app.use("/api/type", require("./routes/type.routes.js"));
app.use("/api/trash", require("./routes/trash.routes.js"));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Middleware pour gérer les erreurs 404
app.use((req, res) => {
  res.status(404).json({ message: "Route non trouvé" });
});

async function startServer(port = Number(process.env.PORT ?? 5000)) {
  await sequelize.authenticate();
  console.log("✅ Connexion avec la base MySQL mini_gym réussie");
  await sequelize.query("SHOW TABLES");
  await require("./models").Trash.sync();

  const cronTask = abonnementCronJob();
  const server = await new Promise((resolve, reject) => {
    const listener = app.listen(port, "0.0.0.0", () => resolve(listener));
    listener.once("error", reject);
  });

  const address = server.address();
  console.log(`🚀 Serveur lancé sur le port ${address.port}`);
  return { server, cronTask };
}

if (require.main === module) {
  startServer().catch((err) => {
    console.error("❌ Erreur:", err);
    process.exitCode = 1;
  });
}

module.exports = { app, startServer };
