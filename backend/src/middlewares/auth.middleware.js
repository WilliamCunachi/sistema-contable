
import jwt from "jsonwebtoken";
import pool from "../config/db.js";

// Verify JWT and identify the user from MySQL
export const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Unauthorized. Please log in."
    });
  }

  const token = authHeader.split(" ")[1];

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      message: "Server configuration error."
    });
  }

  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token."
    });
  }

  try {
    const [rows] = await pool.execute(
      `SELECT id_usuario, nombre, correo, rol, activo
       FROM usuarios
       WHERE id_usuario = ?
       LIMIT 1`,
      [decoded.id_usuario]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        message: "User does not exist."
      });
    }

    if (Number(rows[0].activo) !== 1) {
      return res.status(401).json({
        message: "User account is disabled."
      });
    }

    req.usuario = rows[0];

    return next();

  } catch (error) {
    console.error("Error verifying user:", error);

    return res.status(500).json({
      message: "Error verifying user permissions."
    });
  }
};

// Authorize access according to the user role
export const authorizeRoles = (...rolesPermitidos) => {
  return (req, res, next) => {

    if (!req.usuario) {
      return res.status(401).json({
        message: "User not authenticated."
      });
    }

    if (!rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({
        message: "You do not have permission to perform this operation."
      });
    }

    return next();
  };
};
