/* ============================================================
   routes/alertes.routes.js — Câblage des routes d'alertes
   ------------------------------------------------------------
   Ce fichier relie les URLs aux contrôleurs.
   Les droits d'accès sont appliqués avec les middlewares.
   ============================================================ */

const express = require("express");
const ctrl = require("../controleurs/alertes.controleur");

const {
  verifierToken,
  autoriserRoles
} = require("../middlewares/auth.middleware");

const router = express.Router();

/* Toutes les routes d'alertes demandent un utilisateur connecté */
router.use(verifierToken);

/* Lecteur, opérateur et administrateur peuvent consulter */
router.get(
  "/",
  autoriserRoles("lecteur", "operateur", "administrateur"),
  ctrl.lister
);

router.get(
  "/:id",
  autoriserRoles("lecteur", "operateur", "administrateur"),
  ctrl.obtenir
);

/* Opérateur et administrateur peuvent créer et résoudre */
router.post(
  "/",
  autoriserRoles("operateur", "administrateur"),
  ctrl.creer
);

router.patch(
  "/:id/resolue",
  autoriserRoles("operateur", "administrateur"),
  ctrl.resoudre
);

/* Administrateur seulement */
router.put(
  "/:id",
  autoriserRoles("administrateur"),
  ctrl.remplacer
);

router.delete(
  "/:id",
  autoriserRoles("administrateur"),
  ctrl.supprimer
);

module.exports = router;