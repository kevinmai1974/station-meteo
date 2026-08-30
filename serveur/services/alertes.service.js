/* ============================================================
   services/alertes.service.js — Logique métier
   ------------------------------------------------------------
   Cette couche :
     - ne touche jamais à req / res ;
     - parle uniquement à Mongoose via les modèles ;
     - lève des erreurs avec un name explicite.
   ============================================================ */

const Alerte = require("../modeles/Alerte");
const AlerteAuditSupression = require("../modeles/AlerteAuditSupression");

const { construireOptions, enveloppePaginee } = require("./requete");

const POPULATION_UTILISATEURS = [
  { path: "creePar", select: "courriel nom" },
  { path: "resoluePar", select: "courriel nom" }
];

/* ---------- Aide à la création d'erreurs métier ----------- */

function erreurConflitEtat(message) {
  const e = new Error(message);
  e.name = "ConflitEtat";
  return e;
}

/* ---------- 1. Lister avec filtres + pagination ----------- */

async function lister(query = {}) {
  const { filtre, tri, page, limit, skip } = construireOptions(query);

  const [donnees, total] = await Promise.all([
    Alerte.find(filtre)
      .populate(POPULATION_UTILISATEURS)
      .sort(tri)
      .skip(skip)
      .limit(limit),

    Alerte.countDocuments(filtre)
  ]);

  return enveloppePaginee(donnees, total, page, limit);
}

/* ---------- 2. Obtenir par id ----------------------------- */

async function obtenirParId(id) {
  return Alerte.findById(id).populate(POPULATION_UTILISATEURS);
}

/* ---------- 3. Créer -------------------------------------- */

async function creer(donnees, utilisateurId) {
  const alerte = await Alerte.create({
    source: donnees.source,
    type: donnees.type,
    niveau: donnees.niveau,
    message: donnees.message,
    creePar: utilisateurId
  });

  await alerte.populate(POPULATION_UTILISATEURS);

  return alerte;
}

/* ---------- 4. Remplacer ---------------------------------- */

async function remplacer(id, donnees) {
  const alerte = await Alerte.findById(id);

  if (!alerte) {
    return null;
  }

  alerte.source = donnees.source;
  alerte.type = donnees.type;
  alerte.niveau = donnees.niveau;
  alerte.message = donnees.message;

  // Le client ne contrôle pas ces champs serveur.
  alerte.horodatage = new Date();
  alerte.resolue = false;
  alerte.resolueAt = null;
  alerte.resoluePar = null;

  await alerte.save();

  await alerte.populate(POPULATION_UTILISATEURS);

  return alerte;
}

/* ---------- 5. Résoudre ----------------------------------- */

async function resoudre(id, utilisateurId) {
  const alerte = await Alerte.findById(id);

  if (!alerte) {
    return null;
  }

  if (alerte.resolue) {
    throw erreurConflitEtat("Cette alerte est déjà résolue.");
  }

  alerte.resolue = true;
  alerte.resolueAt = new Date();
  alerte.resoluePar = utilisateurId;

  await alerte.save();

  await alerte.populate(POPULATION_UTILISATEURS);

  return alerte;
}

/* ---------- 6. Supprimer ---------------------------------- */

async function supprimer(id, utilisateurId) {
  const alerte = await Alerte.findById(id);

  if (!alerte) {
    return null;
  }

  await AlerteAuditSupression.create({
    alerteId: alerte._id,
    supprimeePar: utilisateurId,
    apercuSource: alerte.source,
    apercuNiveau: alerte.niveau
  });

  await Alerte.findByIdAndDelete(id);

  return alerte;
}

module.exports = {
  lister,
  obtenirParId,
  creer,
  remplacer,
  resoudre,
  supprimer
};