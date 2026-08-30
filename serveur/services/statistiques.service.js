const Alerte = require("../modeles/Alerte");

async function obtenirStatistiques() {
  const depuis24h = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const alertesParNiveau = await Alerte.aggregate([
    { $match: { horodatage: { $gte: depuis24h } } },
    { $group: { _id: "$niveau", total: { $sum: 1 } } }
  ]);

  const alertesResoluesVsOuvertes = await Alerte.aggregate([
    { $match: { horodatage: { $gte: depuis24h } } },
    { $group: { _id: "$resolue", total: { $sum: 1 } } }
  ]);

  const topSources = await Alerte.aggregate([
    { $match: { horodatage: { $gte: depuis24h } } },
    { $group: { _id: "$source", compte: { $sum: 1 } } },
    { $sort: { compte: -1 } },
    { $limit: 5 }
  ]);

  const totalAlertes24h = await Alerte.countDocuments({
    horodatage: { $gte: depuis24h }
  });

  return {
    alertesParNiveau: formatterNiveaux(alertesParNiveau),
    alertesResoluesVsOuvertes: formatterEtat(alertesResoluesVsOuvertes),
    topSources: topSources.map((source) => {
      return {
        source: source._id,
        compte: source.compte
      };
    }),
    totalAlertes24h
  };
}

function formatterNiveaux(resultats) {
  const stats = {
    info: 0,
    avertissement: 0,
    critique: 0
  };

  resultats.forEach((item) => {
    stats[item._id] = item.total;
  });

  return stats;
}

function formatterEtat(resultats) {
  const stats = {
    resolues: 0,
    ouvertes: 0
  };

  resultats.forEach((item) => {
    if (item._id === true) {
      stats.resolues = item.total;
    } else {
      stats.ouvertes = item.total;
    }
  });

  return stats;
}

module.exports = {
  obtenirStatistiques
};