const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");

const config = require("./config/config");

function initialiserSocket(serveurHttp) {
  const io = new Server(serveurHttp, {
    cors: {
      origin: "*"
    }
  });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error("Jeton manquant."));
      }

      const contenu = jwt.verify(token, config.jwtSecret);

      socket.utilisateur = {
        id: contenu.id,
        role: contenu.role
      };

      next();
    } catch (erreur) {
      next(new Error("Jeton invalide."));
    }
  });

  io.on("connection", (socket) => {
    console.log("Socket connecté :", socket.id);

    socket.on("disconnect", () => {
      console.log("Socket déconnecté :", socket.id);
    });
  });

  return io;
}

module.exports = initialiserSocket;