/* ============================================================
   controleurs/erreurs.js — Traduction erreur -> réponse HTTP
   ------------------------------------------------------------
   Factorise la logique de gestion d'erreur de tous les contrôleurs.
   Tout y passe :
     - les erreurs Mongoose (ValidationError, CastError) -> 400 ;
     - les erreurs métier des services (ParametreInvalide,
       ChampManquant, ConflitEtat)                       -> 400 ;
     - les conflits d'index unique (code 11000)          -> 409 ;
     - tout le reste                                      -> 500.
   Aucune stack-trace n'est exposée au client.
   ============================================================ */

function repondreErreur(res, erreur, contexte) {
  // 1) Validation Mongoose (POST/PUT avec un corps invalide)
  if (erreur && erreur.name === "ValidationError") {
    const messages = Object.values(erreur.errors || {}).map((e) => e.message);
    return res.status(400).json({
      message: messages.join(" ") || "Données invalides."
    });
  }

  // 2) Cast Mongoose (id mal formé, ObjectId invalide)
  if (erreur && erreur.name === "CastError") {
    return res.status(400).json({ message: "Identifiant invalide." });
  }

  // 3) Erreurs métier levées par les services
  if (erreur && (
        erreur.name === "ParametreInvalide" ||
        erreur.name === "ChampManquant"     ||
        erreur.name === "ConflitEtat"
      )) {
    return res.status(400).json({ message: erreur.message });
  }

  // 4) Conflit d'index unique (rare ici, mais bon réflexe)
  if (erreur && erreur.code === 11000) {
    return res.status(409).json({ message: "Conflit : valeur déjà existante." });
  }

  // 5) Cas non identifié -> 500 + log côté serveur uniquement
  console.error(`Erreur ${contexte || ""} :`, erreur);
  return res.status(500).json({ message: "Erreur serveur." });
}

module.exports = { repondreErreur };
