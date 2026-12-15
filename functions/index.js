import { onRequest } from "firebase-functions/v2/https";
import { setGlobalOptions } from "firebase-functions/v2";

import express from "express";
import cors from "cors";
import * as RequirementController from "./src/controllers/RequirementController.js";

// Configuración global para todas las funciones
setGlobalOptions({
  maxInstances: 5,
  region: "us-central1", // Cambia la región si lo deseas
});

const app = express();

// Middleware
app.use(cors({ origin: true }));
app.use(express.json());

// Endpoint
// TODO: Validate JWToken
app.put("/create", RequirementController.createRequirement);
app.post("/pending", RequirementController.getPendingRequirement);
app.get("/:id", RequirementController.getRequirementByID);

app.patch("/:id/status", RequirementController.changeRequirementStatus);
app.delete("/:id/status", RequirementController.changeRequirementStatus);

// Exportar la función
export const requirements = onRequest(app);
