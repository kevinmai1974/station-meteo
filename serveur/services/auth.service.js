const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const Utilisateur = require("../modeles/Utilisateur");
const config = require("../config/config");

async function inscrire(donnees) {
  const motDePasseHache = await bcrypt.hash(donnees.motDePasse, 10);

  const utilisateur = await Utilisateur.create({
    courriel: donnees.courriel,
    nom: donnees.nom,
    motDePasseHache: motDePasseHache
  });

  return utilisateur;
}

async function connecter(courriel, motDePasse) {
  const utilisateur = await Utilisateur.findOne({
    courriel: courriel.toLowerCase()
  }).select("+motDePasseHache");

  if (!utilisateur) {
    const erreur = new Error("Courriel ou mot de passe invalide.");
    erreur.name = "AuthError";
    throw erreur;
  }

  const motDePasseValide = await bcrypt.compare(
    motDePasse,
    utilisateur.motDePasseHache
  );

  if (!motDePasseValide) {
    const erreur = new Error("Courriel ou mot de passe invalide.");
    erreur.name = "AuthError";
    throw erreur;
  }

  const token = jwt.sign(
    {
      id: utilisateur._id.toString(),
      role: utilisateur.role
    },
    config.jwtSecret,
    {
      expiresIn: config.jwtExpiration
    }
  );

  return {
    token: token,
    utilisateur: utilisateur
  };
}

async function verifierToken(token) {
  const contenu = jwt.verify(token, config.jwtSecret);

  const utilisateur = await Utilisateur.findById(contenu.id);

  if (!utilisateur) {
    const erreur = new Error("Utilisateur introuvable.");
    erreur.name = "AuthError";
    throw erreur;
  }

  return utilisateur;
}

module.exports = {
  inscrire,
  connecter,
  verifierToken
};