const mongoose = require("mongoose");

const alerteAuditSupressionSchema = new mongoose.Schema(
  {
    alerteId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },

    supprimeePar: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Utilisateur",
      required: true
    },

    supprimeeLe: {
      type: Date,
      default: Date.now
    },

    apercuSource: {
      type: String,
      required: true
    },

    apercuNiveau: {
      type: String,
      required: true
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

module.exports = mongoose.model(
  "AlerteAuditSupression",
  alerteAuditSupressionSchema
);