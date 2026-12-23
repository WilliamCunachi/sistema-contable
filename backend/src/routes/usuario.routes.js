
import express from "express";

import {
  getUsuarios,
  createUsuario,
  updateUsuario,
  changeEstadoUsuario,
  changePasswordUsuario
} from "../controllers/usuario.controller.js";

import {
  verifyToken,
  authorizeRoles
} from "../middlewares/auth.middleware.js";

const router = express.Router();

// Todas las operaciones requieren ser administrador
router.use(verifyToken, authorizeRoles("admin"));

// Listar usuarios
router.get("/", getUsuarios);

// Crear usuario
router.post("/", createUsuario);

// Editar usuario
router.put("/:id", updateUsuario);

// Activar o desactivar usuario
router.patch("/:id/estado", changeEstadoUsuario);

// Restablecer contraseña
router.patch("/:id/password", changePasswordUsuario);

export default router;
