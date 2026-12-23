import pool from "../config/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// ========================================
// INICIAR SESIÓN
// ========================================
export const login = async (req, res) => {
  try {
    const { correo, contraseña } = req.body;

    // Validar datos obligatorios
    if (!correo || !contraseña) {
      return res.status(400).json({
        message: "El correo y la contraseña son obligatorios"
      });
    }

    if (typeof correo !== "string" || typeof contraseña !== "string") {
      return res.status(400).json({
        message: "Los datos enviados no son válidos"
      });
    }

    const correoLimpio = correo.trim().toLowerCase();

    // Buscar usuario en MySQL
    const [rows] = await pool.execute(
      `SELECT id_usuario, nombre, correo, contraseña, rol, activo
       FROM usuarios
       WHERE correo = ?
       LIMIT 1`,
      [correoLimpio]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        message: "Correo o contraseña incorrectos"
      });
    }

    const usuario = rows[0];

    // Verificar contraseña con bcrypt
    const contraseñaValida = await bcrypt.compare(
      contraseña,
      usuario.contraseña
    );

    if (!contraseñaValida) {
      return res.status(401).json({
        message: "Correo o contraseña incorrectos"
      });
    }
if (Number(usuario.activo) !== 1) {
  return res.status(403).json({
    message: "Tu cuenta está desactivada. Contacta al administrador."
  });
}
    // Verificar configuración JWT
    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET no está configurado");
      return res.status(500).json({
        message: "Error de configuración del servidor"
      });
    }

    // Generar token JWT
    const token = jwt.sign(
      {
        id_usuario: usuario.id_usuario,
        rol: usuario.rol
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "8h"
      }
    );

    // Respuesta al frontend
    return res.status(200).json({
      message: "Inicio de sesión exitoso",
      token,
      usuario: {
        id_usuario: usuario.id_usuario,
        nombre: usuario.nombre,
        correo: usuario.correo,
        rol: usuario.rol
      }
    });

  } catch (error) {
    console.error("Error en login:", error);

    return res.status(500).json({
      message: "Error interno al iniciar sesión"
    });
  }
};


// ========================================
// VERIFICAR TOKEN JWT
// ========================================
export const verifyToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "No se proporcionó un token de autenticación"
      });
    }

    const token = authHeader.split(" ")[1];

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        message: "Error de configuración del servidor"
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.usuario = decoded;

    next();

  } catch (error) {
    return res.status(401).json({
      message: "Token inválido o expirado"
    });
  }
};


// ========================================
// OBTENER PERFIL DEL USUARIO AUTENTICADO
// ========================================
export const getProfile = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT id_usuario, nombre, correo, contraseña, rol, activo
FROM usuarios
WHERE correo = ?
LIMIT 1`,
      [req.usuario.id_usuario]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        message: "El usuario ya no existe"
      });
    }

    return res.status(200).json({
      message: "Perfil obtenido correctamente",
      usuario: rows[0]
    });

  } catch (error) {
    console.error("Error al obtener perfil:", error);

    return res.status(500).json({
      message: "Error al consultar el perfil"
    });
  }
};