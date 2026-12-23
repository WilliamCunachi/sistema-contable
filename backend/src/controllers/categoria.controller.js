import pool from "../config/db.js";
import { validationResult } from "express-validator";

// 🔹 Obtener todas las categorías
export const getCategorias = async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id_categoria, nombre FROM categorias ORDER BY nombre ASC"
    );
    res.json(rows);
  } catch (error) {
    console.error("❌ Error al obtener categorías:", error);
    res.status(500).json({ message: "Error al obtener categorías" });
  }
};

// 🔹 Crear una nueva categoría
export const createCategoria = async (req, res) => {
  try {
    const { nombre } = req.body;

    if (!nombre || nombre.trim() === "") {
      return res
        .status(400)
        .json({ message: "⚠️ El nombre de la categoría es obligatorio" });
    }

    // Verificar si ya existe la categoría
    const [existe] = await pool.query(
      "SELECT * FROM categorias WHERE nombre = ?",
      [nombre.trim()]
    );
    if (existe.length > 0) {
      return res
        .status(409)
        .json({ message: "⚠️ La categoría ya existe en el sistema" });
    }

    const [result] = await pool.query(
      "INSERT INTO categorias (nombre) VALUES (?)",
      [nombre.trim()]
    );

    res.json({
      message: "✅ Categoría creada correctamente",
      id_categoria: result.insertId,
      nombre,
    });
  } catch (error) {
    console.error("❌ Error al crear categoría:", error);
    res.status(500).json({ message: "Error al crear categoría" });
  }
};

// 🔹 Actualizar una categoría existente
export const updateCategoria = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre } = req.body;

    if (!nombre || nombre.trim() === "") {
      return res
        .status(400)
        .json({ message: "⚠️ El nombre de la categoría es obligatorio" });
    }

    const [result] = await pool.query(
      "UPDATE categorias SET nombre = ? WHERE id_categoria = ?",
      [nombre.trim(), id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Categoría no encontrada" });
    }

    res.json({ message: "✅ Categoría actualizada correctamente" });
  } catch (error) {
    console.error("❌ Error al actualizar categoría:", error);
    res.status(500).json({ message: "Error al actualizar categoría" });
  }
};

// 🔹 Eliminar una categoría
export const deleteCategoria = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query(
      "DELETE FROM categorias WHERE id_categoria = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Categoría no encontrada" });
    }

    res.json({ message: "🗑️ Categoría eliminada correctamente" });
  } catch (error) {
    console.error("❌ Error al eliminar categoría:", error);
    res.status(500).json({ message: "Error al eliminar categoría" });
  }
};
