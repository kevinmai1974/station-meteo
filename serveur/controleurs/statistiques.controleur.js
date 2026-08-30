const service = require("../services/statistiques.service");

async function obtenir(req, res, next) {
  try {
    const statistiques = await service.obtenirStatistiques();

    res.status(200).json(statistiques);
  } catch (erreur) {
    next(erreur);
  }
}

module.exports = {
  obtenir
};