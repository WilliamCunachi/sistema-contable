import pool from "../config/db.js";
import { validationResult } from "express-validator";

// ✅ Obtener todos los productos
export const getProductos = async (req, res) => {
  try {
    const [rows] = await pool.query( " SELECT  p.id_producto, p.nombre,p.descripcion,p.id_categoria,c.nombre AS categoria_nombre,  p.precio_compra,p.precio_venta,p.stock FROM productos p LEFT JOIN categorias c ON p.id_categoria = c.id_categoria ORDER BY p.id_producto DESC");
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al obtener productos" });
  }
};

// ✅ Crear un producto con validaciones
export const createProducto = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { nombre, descripcion, id_categoria, precio_compra, precio_venta, stock } = req.body;

    const [results] = await pool.query(
      "INSERT INTO Productos (nombre, descripcion, id_categoria, precio_compra, precio_venta, stock) VALUES (?, ?, ?, ?, ?, ?)",
      [nombre, descripcion, id_categoria, precio_compra, precio_venta, stock]
    );

    res.json({ message: "✅ Producto creado correctamente", id: results.insertId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al crear producto" });
  }
};

// ✅ Editar un producto con validaciones
export const updateProducto = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { nombre, descripcion, id_categoria, precio_compra, precio_venta, stock } = req.body;

    const [result] = await pool.query(
      `UPDATE Productos 
       SET nombre = ?, descripcion = ?, id_categoria = ?, precio_compra = ?, precio_venta = ?, stock = ?
       WHERE id_producto = ?`,
      [nombre, descripcion, id_categoria, precio_compra, precio_venta, stock, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }

    res.json({ message: "✅ Producto actualizado correctamente" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al actualizar producto" });
  }
};

// ✅ Eliminar un producto
export const deleteProducto = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query("DELETE FROM Productos WHERE id_producto = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }

    res.json({ message: "🗑️ Producto eliminado correctamente" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al eliminar producto" });
  }
};
export const getProductoById = async (req, res) => {
  try {
    const { id } = req.params;

    const [producto] = await pool.query(
      "SELECT id_producto, nombre, precio_venta, stock FROM Productos WHERE id_producto = ?",
      [id]
    );

    if (producto.length === 0) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }

    res.json(producto[0]);

  } catch (error) {
    console.error("❌ Error al obtener producto:", error);
    res.status(500).json({ message: "Error al obtener producto" });
  }
};

