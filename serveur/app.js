/* ============================================================
   app.js — Point d'entrée
   ============================================================ */

require("dotenv").config();

const http = require("http");
const express = require("express");
const cors = require("cors");

const { connecterBD } = require("./config/bd");
const initialiserSocket = require("./socket");

const authRoutes = require("./routes/auth.routes");
const alertesRoutes = require("./routes/alertes.routes");
const statistiquesRoutes = require("./routes/statistiques.routes");

const app = express();
const serveurHttp = http.createServer(app);

/* ---------- Middlewares ------------------------------------ */

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  const debut = Date.now();

  res.on("finish", () => {
    console.log(
      `${req.method} ${req.originalUrl} ${res.statusCode} (${Date.now() - debut}ms)`
    );
  });

  next();
});

/* ---------- Socket.IO -------------------------------------- */

const io = initialiserSocket(serveurHttp);
app.set("io", io);

/* ---------- Routes ----------------------------------------- */

app.use("/api/auth", authRoutes);
app.use("/api/alertes", alertesRoutes);
app.use("/api/statistiques", statistiquesRoutes);

/* ---------- 404 -------------------------------------------- */

app.use((req, res) => {
  res.status(404).json({ message: "Ressource introuvable." });
});

/* ---------- Erreurs serveur -------------------------------- */

app.use((err, req, res, next) => {
  console.error("Erreur non gérée :", err.message);
  res.status(500).json({ message: "Erreur serveur." });
});

/* ---------- Démarrage -------------------------------------- */

const PORT = process.env.PORT || 3000;

async function demarrer() {
  try {
    await connecterBD(process.env.MONGO_URI);

    serveurHttp.listen(PORT, () => {
      console.log(`Serveur en écoute sur http://localhost:${PORT}`);
    });
  } catch (erreur) {
    console.error("Démarrage annulé :", erreur.message);
    process.exit(1);
  }
}

demarrer();