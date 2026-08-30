const config = {
  port: process.env.PORT || 3000,
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiration: process.env.JWT_EXPIRATION || "2h",
  corsOrigines: process.env.CORS_ORIGINES
    ? process.env.CORS_ORIGINES.split(",")
    : ["http://localhost:3000"]
};

if (!config.mongoUri) {
  throw new Error("MONGO_URI est manquant.");
}

if (!config.jwtSecret) {
  throw new Error("JWT_SECRET est manquant.");
}

module.exports = config;