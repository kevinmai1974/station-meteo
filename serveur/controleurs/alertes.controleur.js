/* ============================================================
   controleurs/alertes.controleur.js — Couche HTTP
   ------------------------------------------------------------
   Lit req, appelle le service, choisit le code de statut,
   écrit la réponse JSON. Toute erreur est déléguée à
   repondreErreur.
   ============================================================ */

const service = require("../services/alertes.service");
const { repondreErreur } = require("./erreurs");

/* ---------- 1. GET /api/alertes --------------------------- */

async function lister(req, res) {
  try {
    const enveloppe = await service.lister(req.query);
    res.status(200).json(enveloppe);
  } catch (erreur) {
    repondreErreur(res, erreur, "GET /api/alertes");
  }
}

/* ---------- 2. GET /api/alertes/:id ----------------------- */

async function obtenir(req, res) {
  try {
    const alerte = await service.obtenirParId(req.params.id);

    if (!alerte) {
      return res.status(404).json({ message: "Alerte introuvable." });
    }

    res.status(200).json(alerte);
  } catch (erreur) {
    repondreErreur(res, erreur, "GET /api/alertes/:id");
  }
}

/* ---------- 3. POST /api/alertes -------------------------- */

async function creer(req, res) {
  try {
    const { source, type, niveau, message } = req.body || {};
    const utilisateurId = req.utilisateur.id;

    const alerte = await service.creer(
      { source, type, niveau, message },
      utilisateurId
    );

    const io = req.app.get("io");
    io.emit("alerte:nouvelle", alerte);

    res.status(201).json({
      message: "Alerte ajoutée.",
      alerte
    });
  } catch (erreur) {
    repondreErreur(res, erreur, "POST /api/alertes");
  }
}

/* ---------- 4. PUT /api/alertes/:id ----------------------- */

async function remplacer(req, res) {
  try {
    const { source, type, niveau, message } = req.body || {};

    const alerte = await service.remplacer(req.params.id, {
      source,
      type,
      niveau,
      message
    });

    if (!alerte) {
      return res.status(404).json({ message: "Alerte introuvable." });
    }

    res.status(200).json({
      message: "Alerte remplacée.",
      alerte
    });
  } catch (erreur) {
    repondreErreur(res, erreur, "PUT /api/alertes/:id");
  }
}

/* ---------- 5. PATCH /api/alertes/:id/resolue ------------- */

async function resoudre(req, res) {
  try {
    const utilisateurId = req.utilisateur.id;

    const alerte = await service.resoudre(req.params.id, utilisateurId);

    if (alerte === null) {
      return res.status(404).json({ message: "Alerte introuvable." });
    }

    const io = req.app.get("io");
    io.emit("alerte:resolue", alerte);

    res.status(200).json({
      message: "Alerte résolue.",
      alerte
    });
  } catch (erreur) {
    repondreErreur(res, erreur, "PATCH /api/alertes/:id/resolue");
  }
}

/* ---------- 6. DELETE /api/alertes/:id -------------------- */

async function supprimer(req, res) {
  try {
    const utilisateurId = req.utilisateur.id;

    const supprime = await service.supprimer(req.params.id, utilisateurId);

    if (!supprime) {
      return res.status(404).json({ message: "Alerte introuvable." });
    }

    const io = req.app.get("io");

    io.emit("alerte:supprimee", {
      id: req.params.id,
      supprimePar: {
        id: req.utilisateur.id,
        courriel: req.utilisateur.courriel
      }
    });

    res.status(200).json({
      message: "Alerte supprimée.",
      id: req.params.id
    });
  } catch (erreur) {
    repondreErreur(res, erreur, "DELETE /api/alertes/:id");
  }
}

module.exports = {
  lister,
  obtenir,
  creer,
  remplacer,
  resoudre,
  supprimer
};