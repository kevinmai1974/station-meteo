const authService = require("../services/auth.service");

async function inscription(req, res, next) {
  try {
    const { courriel, nom, motDePasse } = req.body;

    if (!courriel || !nom || !motDePasse) {
      return res.status(400).json({
        message: "Le courriel, le nom et le mot de passe sont obligatoires."
      });
    }

    if (motDePasse.length < 8) {
      return res.status(400).json({
        message: "Le mot de passe doit contenir au moins 8 caractères."
      });
    }

    const utilisateur = await authService.inscrire({
      courriel,
      nom,
      motDePasse
    });

    res.status(201).json({
      message: "Inscription réussie.",
      utilisateur
    });
  } catch (erreur) {
    next(erreur);
  }
}

async function connexion(req, res, next) {
  try {
    const { courriel, motDePasse } = req.body;

    if (!courriel || !motDePasse) {
      return res.status(400).json({
        message: "Le courriel et le mot de passe sont obligatoires."
      });
    }

    const resultat = await authService.connecter(courriel, motDePasse);

    res.status(200).json({
      message: "Connexion réussie.",
      token: resultat.token,
      utilisateur: resultat.utilisateur
    });
  } catch (erreur) {
    next(erreur);
  }
}

async function moi(req, res) {
  res.status(200).json({
    utilisateur: req.utilisateur
  });
}

module.exports = {
  inscription,
  connexion,
  moi
};