const mongoose = require("mongoose");

const utilisateurSchema = new mongoose.Schema(
  {
    courriel: {
      type: String,
      required: [true, "Le courriel est obligatoire."],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Le courriel est invalide."]
    },

    nom: {
      type: String,
      required: [true, "Le nom est obligatoire."],
      trim: true,
      minlength: [2, "Le nom doit contenir au moins 2 caractères."],
      maxlength: [80, "Le nom ne peut pas dépasser 80 caractères."]
    },

    motDePasseHache: {
      type: String,
      required: [true, "Le mot de passe est obligatoire."],
      select: false
    },

    role: {
      type: String,
      enum: ["lecteur", "operateur", "administrateur"],
      default: "lecteur"
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

utilisateurSchema.set("toJSON", {
  transform: function (doc, ret) {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.motDePasseHache;
    return ret;
  }
});

module.exports = mongoose.model("Utilisateur", utilisateurSchema);