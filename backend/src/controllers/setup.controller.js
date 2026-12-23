
import pool from "../config/db.js";
import bcrypt from "bcryptjs";

// Consultar si el sistema ya fue inicializado
export const getSetupStatus = async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT COUNT(*) AS total FROM usuarios WHERE rol = 'admin'"
    );

    const inicializado = Number(rows[0].total) > 0;

    res.json({
      inicializado,
      requiereConfiguracion: !inicializado
    });

  } catch (error) {
    console.error("Error al consultar inicialización:", error);

    res.status(500).json({
      message: "Error al consultar el estado del sistema"
    });
  }
};


// Registrar el primer administrador
export const createFirstAdmin = async (req, res) => {
  let connection;
  let lockAdquirido = false;

  try {
    const { nombre, correo, contraseña } = req.body;

    // Validaciones
    if (!nombre || !correo || !contraseña) {
      return res.status(400).json({
        message: "Nombre, correo y contraseña son obligatorios"
      });
    }

    if (typeof nombre !== "string" ||
        typeof correo !== "string" ||
        typeof contraseña !== "string") {
      return res.status(400).json({
        message: "Los datos enviados no son válidos"
      });
    }

    const nombreLimpio = nombre.trim();
    const correoLimpio = correo.trim().toLowerCase();

    if (nombreLimpio.length < 2 || nombreLimpio.length > 100) {
      return res.status(400).json({
        message: "El nombre debe tener entre 2 y 100 caracteres"
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio) ||
        correoLimpio.length > 100) {
      return res.status(400).json({
        message: "El correo electrónico no es válido"
      });
    }

    if (contraseña.length < 8 || contraseña.length > 72) {
      return res.status(400).json({
        message: "La contraseña debe tener entre 8 y 72 caracteres"
      });
    }

    connection = await pool.getConnection();

    // Evitar que dos solicitudes creen el primer administrador
    const [lockRows] = await connection.query(
      "SELECT GET_LOCK('sistema_contable_setup', 10) AS adquirido"
    );

    lockAdquirido = Number(lockRows[0].adquirido) === 1;

    if (!lockAdquirido) {
      return res.status(503).json({
        message: "No se pudo iniciar la configuración. Intenta nuevamente."
      });
    }

    // Comprobar nuevamente después de obtener el bloqueo
    const [admins] = await connection.query(
      "SELECT id_usuario FROM usuarios WHERE rol = 'admin' LIMIT 1"
    );

    if (admins.length > 0) {
      return res.status(403).json({
        message: "El sistema ya fue inicializado"
      });
    }

    // Proteger contraseña
    const passwordHash = await bcrypt.hash(contraseña, 12);

    // Crear administrador principal
    const [result] = await connection.execute(
      `INSERT INTO usuarios
       (nombre, correo, contraseña, rol)
       VALUES (?, ?, ?, 'admin')`,
      [nombreLimpio, correoLimpio, passwordHash]
    );

    return res.status(201).json({
      message: "Administrador creado correctamente",
      usuario: {
        id_usuario: result.insertId,
        nombre: nombreLimpio,
        correo: correoLimpio,
        rol: "admin"
      }
    });

  } catch (error) {
    console.error("Error al crear administrador:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "Este correo electrónico ya está registrado"
      });
    }

    return res.status(500).json({
      message: "Error al crear el administrador"
    });

  } finally {
    if (connection) {
      try {
        if (lockAdquirido) {
          await connection.query(
            "SELECT RELEASE_LOCK('sistema_contable_setup')"
          );
        }
      } catch (error) {
        console.error("Error liberando bloqueo:", error);
      }

      connection.release();
    }
  }
};
