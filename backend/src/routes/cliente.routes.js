import express from "express";
import { body } from "express-validator";
import { createCliente,
     deleteCliente,
      getClientes, 
      updateCliente 
    } from "../controllers/cliente.controller.js";


const router = express.Router();
// Regas de validacion reutilizables
 const clienteValitations = [
    body ( "nombre")
    .notEmpty().withMessage("El nombre del cliente no es obligatorio ")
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
 router.get("/",getClientes);
 router.post("/",clienteValitations, createCliente);
 router.put("/:id",clienteValitations, updateCliente);
 router.delete("/:id", deleteCliente);
 export default router;

