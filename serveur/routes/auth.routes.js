const express = require("express");
const router = express.Router();

const authControleur = require("../controleurs/auth.controleur");
const { verifierToken } = require("../middlewares/auth.middleware");

router.post("/inscription", authControleur.inscription);

router.post("/connexion", authControleur.connexion);

router.get("/moi", verifierToken, authControleur.moi);

module.exports = router;