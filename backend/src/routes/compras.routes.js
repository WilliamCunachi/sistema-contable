import { Router } from "express";
import {
  getCompras,
  createCompra,
  createCompraCompleta,
  deleteCompra,
  getCompraById,
  updateCompraCompleta,
  getTotalCompras,
} from "../controllers/compras.controller.js";

const router = Router();
router.get("/total/compras", getTotalCompras);
router.get("/", getCompras);
router.post("/", createCompra);
router.get("/:id", getCompraById);
router.put("/:id", updateCompraCompleta);
router.post("/completa", createCompraCompleta); 
router.delete("/:id", deleteCompra);

export default router;
