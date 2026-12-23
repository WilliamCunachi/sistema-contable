import pool from "../config/db.js";

// ✅ Obtener todas las compras
export const getCompras = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT c.id_compra, c.fecha_compra, c.total,
             p.nombre AS proveedor_nombre
      FROM Compras c
      LEFT JOIN Proveedores p ON c.id_proveedor = p.id_proveedor
      ORDER BY c.id_compra DESC
    `);
    res.json(rows);
  } catch (error) {
    console.error("❌ Error al obtener compras:", error);
    res.status(500).json({ message: "Error al obtener compras" });
  }
};

// ✅ Crear una compra simple
export const createCompra = async (req, res) => {
  try {
    const { id_proveedor, total } = req.body;

    if (!id_proveedor || !total) {
      return res.status(400).json({ message: "Faltan datos obligatorios" });
    }

    const [result] = await pool.query(
      "INSERT INTO Compras (id_proveedor, total) VALUES (?, ?)",
      [id_proveedor, total]
    );

    res.json({
      message: "✅ Compra registrada correctamente",
      id: result.insertId,
    });
  } catch (error) {
    console.error("❌ Error al crear compra:", error);
    res.status(500).json({ message: "Error al crear compra" });
  }
};

// ✅ Crear una compra con sus detalles (transacción completa)
export const createCompraCompleta = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { id_proveedor, total, detalles } = req.body;

    if (
      !id_proveedor ||
      !total ||
      !Array.isArray(detalles) ||
      detalles.length === 0
    ) {
      return res
        .status(400)
        .json({ message: "Faltan datos o detalles de compra" });
    }

    await connection.beginTransaction();

    // 1️⃣ Insertar la compra
    const [compraResult] = await connection.query(
      "INSERT INTO Compras (id_proveedor, total) VALUES (?, ?)",
      [id_proveedor, total]
    );
    const id_compra = compraResult.insertId;

    // 2️⃣ Insertar cada detalle
    for (const item of detalles) {
      const { id_producto, cantidad, precio_unitario } = item;
      await connection.query(
        "INSERT INTO DetalleCompras (id_compra, id_producto, cantidad, precio_unitario) VALUES (?, ?, ?, ?)",
        [id_compra, id_producto, cantidad, precio_unitario]
      );

      // 3️⃣ Actualizar stock del producto
      await connection.query(
        "UPDATE Productos SET stock = stock + ? WHERE id_producto = ?",
        [cantidad, id_producto]
      );
    }

    // 4️⃣ Confirmar transacción
    await connection.commit();

    res.json({
      message: "✅ Compra completa registrada correctamente",
      id_compra,
      detalles_registrados: detalles.length,
    });
  } catch (error) {
    await connection.rollback();
    console.error("❌ Error en transacción de compra:", error);
    res.status(500).json({ message: "Error al registrar compra completa" });
  } finally {
    connection.release();
  }
};

// ✅ Eliminar una compra junto con sus detalles
export const deleteCompra = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const { id } = req.params;
    await connection.beginTransaction();

    // 1️⃣ Eliminar detalles primero
    await connection.query("DELETE FROM DetalleCompras WHERE id_compra = ?", [
      id,
    ]);

    // 2️⃣ Eliminar la compra
    const [result] = await connection.query(
      "DELETE FROM Compras WHERE id_compra = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      await connection.rollback();
      return res.status(404).json({ message: "Compra no encontrada" });
    }

    await connection.commit();

    res.json({ message: "🗑️ Compra eliminada correctamente" });
  } catch (error) {
    await connection.rollback();
    console.error("❌ Error al eliminar compra:", error);
    res.status(500).json({ message: "Error al eliminar compra" });
  } finally {
    connection.release();
  }
};
export const getCompraById = async (req, res) => {
  try {
    const { id } = req.params;

    // Datos de compra
    const [compra] = await pool.query(
      `SELECT * FROM Compras WHERE id_compra = ?`,
      [id]
    );

    if (compra.length === 0) {
      return res.status(404).json({ message: "Compra no encontrada" });
    }

    // Detalles
    const [detalles] = await pool.query(
      `SELECT d.*, p.nombre AS producto_nombre
       FROM DetalleCompras d
       JOIN Productos p ON d.id_producto = p.id_producto
       WHERE d.id_compra = ?`,
      [id]
    );

    res.json({
      compra: compra[0],
      detalles,
    });
  } catch (error) {
    console.error("❌ Error al obtener compra:", error);
    res.status(500).json({ message: "Error al obtener compra" });
  }
};
export const updateCompraCompleta = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const { id } = req.params;
    const { id_proveedor, total, detalles } = req.body;

    await connection.beginTransaction();

    // 1️⃣ Actualizar datos de compra
    await connection.query(
      `UPDATE Compras SET id_proveedor = ?, total = ? WHERE id_compra = ?`,
      [id_proveedor, total, id]
    );

    // 2️⃣ Obtener detalles actuales
    const [detallesActuales] = await connection.query(
      `SELECT * FROM DetalleCompras WHERE id_compra = ?`,
      [id]
    );

    // 3️⃣ Revertir stock de los detalles antiguos antes de eliminarlos
    for (const det of detallesActuales) {
      await connection.query(
        `UPDATE Productos SET stock = stock - ? WHERE id_producto = ?`,
        [det.cantidad, det.id_producto]
      );
    }

    // 4️⃣ Eliminar detalles antiguos
    await connection.query(`DELETE FROM DetalleCompras WHERE id_compra = ?`, [
      id,
    ]);

    // 5️⃣ Insertar nuevos detalles
    for (const item of detalles) {
      const { id_producto, cantidad, precio_unitario } = item;

      await connection.query(
        `INSERT INTO DetalleCompras (id_compra, id_producto, cantidad, precio_unitario)
         VALUES (?, ?, ?, ?)`,
        [id, id_producto, cantidad, precio_unitario]
      );

      // 6️⃣ Actualizar stock con los nuevos valores
      await connection.query(
        `UPDATE Productos SET stock = stock + ? WHERE id_producto = ?`,
        [cantidad, id_producto]
      );
    }

    await connection.commit();

    res.json({ message: "Compra y detalles actualizados correctamente" });
  } catch (error) {
    await connection.rollback();
    console.error("❌ Error al actualizar compra completa:", error);
    res.status(500).json({ message: "Error al actualizar compra" });
  } finally {
    connection.release();
  } 
};
export const getTotalCompras = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT IFNULL(SUM(total), 0) AS total_compras
      FROM Compras
    `);

    res.json(rows[0]);
  } catch (error) {
    console.error("Error obteniendo total de compras:", error);
    res.status(500).json({ message: "Error obteniendo total de compras" });
  }
};
