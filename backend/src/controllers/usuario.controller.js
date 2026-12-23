
import pool from "../config/db.js";
import bcrypt from "bcryptjs";

const rolesPermitidos = ["admin", "cajero", "inventario"];

// LISTAR USUARIOS
export const getUsuarios = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        id_usuario,
        nombre,
        correo,
        rol,
        activo,
        fecha_creacion
      FROM usuarios
      ORDER BY id_usuario DESC
    `);

    return res.json(rows);

  } catch (error) {
    console.error("Error al obtener usuarios:", error);
    return res.status(500).json({
      message: "Error al obtener usuarios"
    });
  }
};


// CREAR USUARIO
export const createUsuario = async (req, res) => {
  try {
    const { nombre, correo, contraseña, rol } = req.body;

    if (
      typeof nombre !== "string" ||
      typeof correo !== "string" ||
      typeof contraseña !== "string" ||
      !nombre.trim() ||
      !correo.trim() ||
      !contraseña ||
      !rol
    ) {
      return res.status(400).json({
        message: "Todos los campos son obligatorios"
      });
    }

    if (!rolesPermitidos.includes(rol)) {
      return res.status(400).json({
        message: "Rol no válido"
      });
    }

    if (contraseña.length < 8) {
      return res.status(400).json({
        message: "La contraseña debe tener al menos 8 caracteres"
      });
    }

    const nombreLimpio = nombre.trim();
    const correoLimpio = correo.trim().toLowerCase();

    const passwordHash = await bcrypt.hash(contraseña, 12);

    const [result] = await pool.execute(
      `INSERT INTO usuarios
       (nombre, correo, contraseña, rol, activo)
       VALUES (?, ?, ?, ?, 1)`,
      [nombreLimpio, correoLimpio, passwordHash, rol]
    );

    return res.status(201).json({
      message: "Usuario creado correctamente",
      id_usuario: result.insertId
    });

  } catch (error) {
    console.error("Error al crear usuario:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "El correo ya está registrado"
      });
    }

    return res.status(500).json({
      message: "Error al crear usuario"
    });
  }
};


// EDITAR USUARIO
export const updateUsuario = async (req, res) => {
  const { id } = req.params;
  const { nombre, correo, rol } = req.body;

  if (!/^[1-9]\d*$/.test(id)) {
    return res.status(400).json({
      message: "ID de usuario no válido"
    });
  }

  if (
    typeof nombre !== "string" ||
    typeof correo !== "string" ||
    !nombre.trim() ||
    !correo.trim() ||
    !rol
  ) {
    return res.status(400).json({
      message: "Nombre, correo y rol son obligatorios"
    });
  }

  if (!rolesPermitidos.includes(rol)) {
    return res.status(400).json({
      message: "Rol no válido"
    });
  }

  const nombreLimpio = nombre.trim();
  const correoLimpio = correo.trim().toLowerCase();

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [usuarios] = await connection.execute(
      `SELECT id_usuario, rol, activo
       FROM usuarios
       WHERE id_usuario = ?
       FOR UPDATE`,
      [id]
    );

    if (usuarios.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        message: "Usuario no encontrado"
      });
    }

    const usuarioActual = usuarios[0];

    // No permitir quitar el rol al último administrador activo
    if (
      usuarioActual.rol === "admin" &&
      usuarioActual.activo === 1 &&
      rol !== "admin"
    ) {
      const [admins] = await connection.query(
        `SELECT id_usuario
         FROM usuarios
         WHERE rol = 'admin' AND activo = 1
         FOR UPDATE`
      );

      if (admins.length <= 1) {
        await connection.rollback();
        return res.status(400).json({
          message: "No puedes quitar el rol al último administrador activo"
        });
      }
    }

    await connection.execute(
      `UPDATE usuarios
       SET nombre = ?, correo = ?, rol = ?
       WHERE id_usuario = ?`,
      [nombreLimpio, correoLimpio, rol, id]
    );

    await connection.commit();

    return res.json({
      message: "Usuario actualizado correctamente"
    });

  } catch (error) {
    await connection.rollback();

    console.error("Error al actualizar usuario:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "El correo ya está registrado por otro usuario"
      });
    }

    return res.status(500).json({
      message: "Error al actualizar usuario"
    });

  } finally {
    connection.release();
  }
};


// ACTIVAR O DESACTIVAR USUARIO
export const changeEstadoUsuario = async (req, res) => {
  const { id } = req.params;
  const { activo } = req.body;

  if (!/^[1-9]\d*$/.test(id)) {
    return res.status(400).json({
      message: "ID de usuario no válido"
    });
  }

  if (activo !== 0 && activo !== 1 &&
      activo !== false && activo !== true) {
    return res.status(400).json({
      message: "El estado debe ser 1 (activo) o 0 (inactivo)"
    });
  }

  const nuevoEstado = activo === true || activo === 1 ? 1 : 0;

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [usuarios] = await connection.execute(
      `SELECT id_usuario, rol, activo
       FROM usuarios
       WHERE id_usuario = ?
       FOR UPDATE`,
      [id]
    );

    if (usuarios.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        message: "Usuario no encontrado"
      });
    }

    const usuario = usuarios[0];

    // Proteger al último administrador activo
    if (
      usuario.rol === "admin" &&
      usuario.activo === 1 &&
      nuevoEstado === 0
    ) {
      const [admins] = await connection.query(
        `SELECT id_usuario
         FROM usuarios
         WHERE rol = 'admin' AND activo = 1
         FOR UPDATE`
      );

      if (admins.length <= 1) {
        await connection.rollback();
        return res.status(400).json({
          message: "No puedes desactivar al último administrador activo"
        });
      }
    }

    await connection.execute(
      `UPDATE usuarios
       SET activo = ?
       WHERE id_usuario = ?`,
      [nuevoEstado, id]
    );

    await connection.commit();

    return res.json({
      message: nuevoEstado === 1
        ? "Usuario activado correctamente"
        : "Usuario desactivado correctamente"
    });

  } catch (error) {
    await connection.rollback();

    console.error("Error al cambiar estado:", error);

    return res.status(500).json({
      message: "Error al cambiar el estado del usuario"
    });

  } finally {
    connection.release();
  }
};


// CAMBIAR CONTRASEÑA
export const changePasswordUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const { contraseña } = req.body;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(400).json({
        message: "ID de usuario no válido"
      });
    }

    if (
      typeof contraseña !== "string" ||
      contraseña.length < 8
    ) {
      return res.status(400).json({
        message: "La contraseña debe tener al menos 8 caracteres"
      });
    }

    const [usuarios] = await pool.execute(
      `SELECT id_usuario FROM usuarios WHERE id_usuario = ?`,
      [id]
    );

    if (usuarios.length === 0) {
      return res.status(404).json({
        message: "Usuario no encontrado"
      });
    }

    const passwordHash = await bcrypt.hash(contraseña, 12);

    await pool.execute(
      `UPDATE usuarios
       SET contraseña = ?
       WHERE id_usuario = ?`,
      [passwordHash, id]
    );

    return res.json({
      message: "Contraseña actualizada correctamente"
    });

  } catch (error) {
    console.error("Error al cambiar contraseña:", error);

    return res.status(500).json({
      message: "Error al cambiar la contraseña"
    });
  }
};
