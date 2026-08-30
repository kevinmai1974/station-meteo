const express = require("express");

const ctrl = require("../controleurs/statistiques.controleur");

const {
  verifierToken,
  autoriserRoles
} = require("../middlewares/auth.middleware");

const router = express.Router();

router.get(
  "/",
  verifierToken,
  autoriserRoles("administrateur"),
  ctrl.obtenir
);

module.exports = router;