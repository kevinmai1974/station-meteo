/* ============================================================
   publier.js — Agent météo simulé
   ------------------------------------------------------------
   Aucun npm install requis.
   Node 18+ fournit fetch automatiquement.
   ============================================================ */

const API_URL = "http://localhost:3000";
const INTERVALLE_MS = 5000;

const COMPTE_AGENT = {
  courriel: "agent@cours.qc.ca",
  motDePasse: "Motdepasse1!"
};

let token = null;

const capteurs = [
  {
    nom: "Température salle serveur",
    source: "Station météo",
    type: "temperature",
    unite: "°C",
    seuilMin: 10,
    seuilMax: 30,
    valeurNormaleMin: 18,
    valeurNormaleMax: 26
  },
  {
    nom: "Humidité salle serveur",
    source: "Capteur humidité",
    type: "humidite",
    unite: "%",
    seuilMin: 30,
    seuilMax: 70,
    valeurNormaleMin: 40,
    valeurNormaleMax: 60
  },
  {
    nom: "Vent extérieur",
    source: "Capteur vent",
    type: "vent",
    unite: "km/h",
    seuilMin: 0,
    seuilMax: 80,
    valeurNormaleMin: 5,
    valeurNormaleMax: 35
  },
  {
    nom: "Pression atmosphérique",
    source: "Capteur pression",
    type: "pression",
    unite: "kPa",
    seuilMin: 98,
    seuilMax: 104,
    valeurNormaleMin: 100,
    valeurNormaleMax: 102
  }
];

function attendre(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function nombreAleatoire(min, max) {
  return Math.round((Math.random() * (max - min) + min) * 10) / 10;
}

function lireValeur(capteur) {
  const sortDesSeuils = Math.random() < 0.3;

  if (!sortDesSeuils) {
    return nombreAleatoire(capteur.valeurNormaleMin, capteur.valeurNormaleMax);
  }

  const tropBas = Math.random() < 0.5;

  if (tropBas) {
    return nombreAleatoire(capteur.seuilMin - 10, capteur.seuilMin - 1);
  }

  return nombreAleatoire(capteur.seuilMax + 1, capteur.seuilMax + 15);
}

function analyserNiveau(capteur, valeur) {
  let ecart = 0;

  if (valeur < capteur.seuilMin) {
    ecart = capteur.seuilMin - valeur;
  }

  if (valeur > capteur.seuilMax) {
    ecart = valeur - capteur.seuilMax;
  }

  if (ecart >= 10) {
    return "critique";
  }

  if (ecart >= 4) {
    return "avertissement";
  }

  return "info";
}

function estHorsSeuil(capteur, valeur) {
  return valeur < capteur.seuilMin || valeur > capteur.seuilMax;
}

async function connecter() {
  const reponse = await fetch(`${API_URL}/api/auth/connexion`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(COMPTE_AGENT)
  });

  if (!reponse.ok) {
    throw new Error(`Connexion impossible (${reponse.status})`);
  }

  const donnees = await reponse.json();
  token = donnees.token;

  console.log("Agent connecté.");
}

async function publierAlerte(capteur, valeur, tentativeConnexion = true) {
  const niveau = analyserNiveau(capteur, valeur);

  const alerte = {
    source: capteur.source,
    type: capteur.type,
    niveau: niveau,
    message: `${capteur.nom} hors seuil : ${valeur} ${capteur.unite}`
  };

  const reponse = await fetch(`${API_URL}/api/alertes`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(alerte)
  });

  if (reponse.status === 401 && tentativeConnexion) {
    console.log("Jeton expiré. Reconnexion...");
    await connecter();
    return publierAlerte(capteur, valeur, false);
  }

  if (!reponse.ok) {
    const texte = await reponse.text();
    throw new Error(`Publication refusée (${reponse.status}) ${texte}`);
  }

  console.log(`Publication : ALERTE ${capteur.type} ${valeur} ${capteur.unite}`);
}

async function publierAvecRetry(capteur, valeur) {
  for (let tentative = 1; tentative <= 3; tentative++) {
    try {
      await publierAlerte(capteur, valeur);
      return;
    } catch (erreur) {
      console.log(`Erreur publication tentative ${tentative} : ${erreur.message}`);

      if (tentative < 3) {
        await attendre(2000);
      }
    }
  }

  console.log("Abandon de la publication après 3 tentatives.");
}

async function cycle() {
  for (const capteur of capteurs) {
    const valeur = lireValeur(capteur);

    if (estHorsSeuil(capteur, valeur)) {
      await publierAvecRetry(capteur, valeur);
    } else {
      console.log(`Lecture : ${capteur.nom} ${valeur} ${capteur.unite} OK`);
    }
  }
}

async function demarrer() {
  try {
    await connecter();

    console.log(`Agent démarré. Lecture toutes les ${INTERVALLE_MS / 1000} secondes.`);

    await cycle();

    setInterval(() => {
      cycle().catch((erreur) => {
        console.log("Erreur dans le cycle :", erreur.message);
      });
    }, INTERVALLE_MS);
  } catch (erreur) {
    console.log("Agent arrêté :", erreur.message);
  }
}

demarrer();