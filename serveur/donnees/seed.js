/* ============================================================
   donnees/seed.js — Repeuple les donnees de depart
   ------------------------------------------------------------
   Script idempotent : on peut le relancer sans doublons.

     npm run seed
   ============================================================ */

require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const { connecterBD } = require("../config/bd");
const Alerte = require("../modeles/Alerte");
const Utilisateur = require("../modeles/Utilisateur");

const maintenant = Date.now();

const MOT_DE_PASSE_DEMO = "Motdepasse1!";

const UTILISATEURS_DEPART = [
  {
    courriel: "lecteur@cours.qc.ca",
    nom: "Lecteur Demo",
    role: "lecteur"
  },
  {
    courriel: "operateur@cours.qc.ca",
    nom: "Operateur Demo",
    role: "operateur"
  },
  {
    courriel: "administrateur@cours.qc.ca",
    nom: "Administrateur Demo",
    role: "administrateur"
  },
  {
    courriel: "agent@cours.qc.ca",
    nom: "Agent Meteo",
    role: "operateur"
  }
];

const ALERTES_DEPART = [
  {
    source: "Serveur web-01",
    type: "cpu",
    niveau: "critique",
    message: "Utilisation CPU à 95 %",
    horodatage: new Date(maintenant - 1000 * 60 * 60 * 2)
  },
  {
    source: "Serveur web-02",
    type: "memoire",
    niveau: "avertissement",
    message: "Mémoire utilisée à 82 %",
    horodatage: new Date(maintenant - 1000 * 60 * 60 * 4)
  },
  {
    source: "Routeur principal",
    type: "reseau",
    niveau: "avertissement",
    message: "Latence WAN élevée (320 ms)",
    horodatage: new Date(maintenant - 1000 * 60 * 60 * 6)
  },
  {
    source: "Pare-feu DMZ",
    type: "securite",
    niveau: "critique",
    message: "Tentative d'accès suspecte depuis 203.0.113.55",
    horodatage: new Date(maintenant - 1000 * 60 * 30)
  },
  {
    source: "Serveur BD",
    type: "disque",
    niveau: "info",
    message: "Sauvegarde quotidienne terminée",
    horodatage: new Date(maintenant - 1000 * 60 * 60 * 12),
    resolue: true,
    resolueAt: new Date(maintenant - 1000 * 60 * 60 * 10)
  },
  {
    source: "Serveur web-01",
    type: "disque",
    niveau: "info",
    message: "Rotation des logs effectuée",
    horodatage: new Date(maintenant - 1000 * 60 * 60 * 24)
  }
];

async function seed() {
  await connecterBD(process.env.MONGO_URI);

  const alertesSupprimees = await Alerte.deleteMany({});
  console.log(`Anciennes alertes supprimées : ${alertesSupprimees.deletedCount}`);

  const utilisateursSupprimes = await Utilisateur.deleteMany({});
  console.log(`Anciens utilisateurs supprimés : ${utilisateursSupprimes.deletedCount}`);

  const motDePasseHache = await bcrypt.hash(MOT_DE_PASSE_DEMO, 10);

  const utilisateursAvecMotDePasse = UTILISATEURS_DEPART.map((utilisateur) => {
    return {
      ...utilisateur,
      motDePasseHache: motDePasseHache
    };
  });

  const utilisateursInseres = await Utilisateur.insertMany(utilisateursAvecMotDePasse);
  console.log(`Utilisateurs insérés : ${utilisateursInseres.length}`);

  const administrateur = utilisateursInseres.find((u) => {
    return u.role === "administrateur";
  });

  const alertesAvecTrace = ALERTES_DEPART.map((alerte) => {
    const nouvelleAlerte = {
      ...alerte,
      creePar: administrateur._id
    };

    if (alerte.resolue) {
      nouvelleAlerte.resoluePar = administrateur._id;
    }

    return nouvelleAlerte;
  });

  const alertesInserees = await Alerte.insertMany(alertesAvecTrace);
  console.log(`Alertes insérées : ${alertesInserees.length}`);

  console.log("Seed terminé.");
  console.log("Mot de passe des comptes demo : Motdepasse1!");

  await mongoose.disconnect();
}

seed().catch((erreur) => {
  console.error("Erreur de seed :", erreur);
  process.exit(1);
});