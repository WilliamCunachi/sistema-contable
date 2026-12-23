import express from "express";
import {
  getProductos,
  createProducto,
  updateProducto,
  deleteProducto,
  getProductoById,
} from "../controllers/producto.controller.js"; 
import { body } from "express-validator";

const router = express.Router();

// ✅ Reglas de validación reutilizables
const productoValidations = [
  body("nombre")
    .notEmpty().withMessage("El nombre del producto es obligatorio")
    .isLength({ min: 3 }).withMessage("El nombre debe tener al menos 3 caracteres"),

  body("descripcion")
    .optional()
    .isLength({ max: 255 }).withMessage("La descripción no puede superar los 255 caracteres"),

  body("id_categoria")
    .isInt({ min: 1 }).withMessage("La categoría debe ser un número válido"),

  body("precio_compra")
    .isFloat({ min: 0 }).withMessage("El precio de compra debe ser un número positivo"),

  body("precio_venta")
    .isFloat({ min: 0 }).withMessage("El precio de venta debe ser un número positivo"),

  body("stock")
    .isInt({ min: 0 }).withMessage("El stock debe ser un número entero positivo"),
];

// ✅ Rutas
router.get("/", getProductos);
router.get("/:id", getProductoById);

router.post("/", productoValidations, createProducto);
router.put("/:id", productoValidations, updateProducto);
router.delete("/:id", deleteProducto);

export default router;
