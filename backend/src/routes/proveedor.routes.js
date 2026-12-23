import express from "express";
import { body } from "express-validator";
import { 
    getProveedores,
    createProveedor,
    updateProveedor,
    deleteProveedor,

 } from "../controllers/proveedor.controller.js";

const router = express.Router();
// Regas de validacion reutilizables
 const proveedorValitations = [
    body ( "nombre")
    .notEmpty().withMessage("El nombre del proveedor no es obligatorio ")
    .isLength({ min:3}).withMessage("El nombre debe tener al menos 3 caracteres"),
     
     body("telefono")
    .optional()
    .isLength({ max: 10 }).withMessage("El número telefónico no puede superar los 10 dígitos"),

  body("correo")
    .notEmpty().withMessage("El correo electrónico es obligatorio")
    .isEmail().withMessage("Debe ingresar un correo electrónico válido"),

  body("direccion")
    .optional()
    .isLength({ max: 50 }).withMessage("La dirección no puede tener más de 50 caracteres")
];
 //Rutas
 router.get("/",getProveedores);
 router.post("/",proveedorValitations, createProveedor);
 router.put("/:id",proveedorValitations, updateProveedor);
 router.delete("/:id", deleteProveedor);
 export default router;

