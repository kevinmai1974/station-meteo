const authService = require("../services/auth.service");

async function verifierToken(req, res, next) {
  try {
    const entete = req.headers.authorization;

    if (!entete || !entete.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Jeton manquant."
      });
    }

    const token = entete.split(" ")[1];

    const utilisateur = await authService.verifierToken(token);

    req.utilisateur = {
      id: utilisateur.id,
      courriel: utilisateur.courriel,
      nom: utilisateur.nom,
      role: utilisateur.role
    };

    next();
  } catch (erreur) {
    return res.status(401).json({
      message: "Jeton invalide ou expire."
    });
  }
}

function autoriserRoles(...roles) {
  return function (req, res, next) {
    if (!req.utilisateur) {
      return res.status(401).json({
        message: "Utilisateur non authentifie."
      });
    }

    if (!roles.includes(req.utilisateur.role)) {
      return res.status(403).json({
        message: "Acces refuse."
      });
    }

    next();
  };
}

module.exports = {
  verifierToken,
  autoriserRoles
};