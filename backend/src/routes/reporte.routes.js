import express from 'express';

import { generarReporte } from "../controllers/reporte.controller.js";
import { generarPDF } from "../controllers/reporte.controller.js";

const router = express.Router();

// Ruta del reporte de ventas
router.post('/generar', generarReporte);
router.post('/pdf', generarPDF);
export default router;