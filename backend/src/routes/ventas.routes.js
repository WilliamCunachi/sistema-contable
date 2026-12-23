
import { Router } from "express";

import {
  createVentaCompleta,
  deleteVenta,
  getTotalVentas,
  getUltimasVentas,
  getVentaById,
  getVentas,
  getVentasMensuales,
  updateVentaCompleta,
} from "../controllers/ventas.controller.js";

const router = Router();

// Consultas
router.get("/ultimas", getUltimasVentas);
router.get("/total/ventas", getTotalVentas);
router.get("/ventas-mensuales", getVentasMensuales);
router.get("/", getVentas);
router.get("/:id", getVentaById);

// Registro de ventas
router.post("/completa", createVentaCompleta);

// Actualización y eliminación
router.put("/:id", updateVentaCompleta);
router.delete("/:id", deleteVenta);

export default router;
