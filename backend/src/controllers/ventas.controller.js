import pool from "../config/db.js";

// ✅ Obtener todas las ventas 
export const getVentas = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT v.id_venta, v.fecha_venta, v.total,
             c.nombre AS cliente_nombre
      FROM Ventas v
      LEFT JOIN Clientes c ON v.id_cliente = c.id_cliente
      ORDER BY v.id_venta DESC
    `);
    res.json(rows);
  } catch (error) {
    console.error("❌ Error al obtener venta:", error);
    res.status(500).json({ message: "Error al obtener ventas" });
  }
};

// ✅ Crear una venta simple
export const createVenta = async (req, res) => {
  try {
    const { id_cliente, total } = req.body;

    if (!id_cliente || !total) {
      return res.status(400).json({ message: "Faltan datos obligatorios" });
    }

    const [result] = await pool.query(
      "INSERT INTO Ventas (id_cliente, total) VALUES (?, ?)",
      [id_cliente, total]
    );

    res.json({ message: "✅ Venta registrada correctamente", id: result.insertId });
  } catch (error) {
    console.error("❌ Error al crear venta:", error);
    res.status(500).json({ message: "Error al crear venta" });
  }
};

// ✅ Crear una compra con sus detalles (transacción completa)

export const createVentaCompleta = async (req, res) => {
  let connection;
  let transaccionIniciada = false;

  try {
    const { id_cliente, total, detalles } = req.body;

    // 1. Validar datos generales
    if (
      !Number.isInteger(Number(id_cliente)) ||
      Number(id_cliente) <= 0 ||
      !Number.isFinite(Number(total)) ||
      Number(total) < 0 ||
      !Array.isArray(detalles) ||
      detalles.length === 0
    ) {
      return res.status(400).json({
        message: "Los datos de la venta son inválidos"
      });
    }

    // 2. Validar cada producto
    for (const item of detalles) {
      if (
        !Number.isInteger(Number(item.id_producto)) ||
        Number(item.id_producto) <= 0 ||
        !Number.isInteger(Number(item.cantidad)) ||
        Number(item.cantidad) <= 0 ||
        !Number.isFinite(Number(item.precio_unitario)) ||
        Number(item.precio_unitario) < 0
      ) {
        return res.status(400).json({
          message: "Los detalles contienen datos inválidos"
        });
      }
    }

    connection = await pool.getConnection();

    // 3. Iniciar transacción
    await connection.beginTransaction();
    transaccionIniciada = true;

    // 4. Registrar la venta
    const [ventaResult] = await connection.query(
      `INSERT INTO Ventas (id_cliente, total)
       VALUES (?, ?)`,
      [id_cliente, total]
    );

    const id_venta = ventaResult.insertId;

    // 5. Procesar cada producto
    for (const item of detalles) {
      const {
        id_producto,
        cantidad,
        precio_unitario
      } = item;

      // Descontar únicamente si existe stock suficiente
      const [resultadoStock] = await connection.query(
        `UPDATE Productos
         SET stock = stock - ?
         WHERE id_producto = ?
         AND stock >= ?`,
        [cantidad, id_producto, cantidad]
      );

      // Si no se pudo actualizar, cancelar toda la venta
      if (resultadoStock.affectedRows === 0) {
        const error = new Error(
          `El producto ${id_producto} no existe o no tiene stock suficiente`
        );

        error.statusCode = 409;
        throw error;
      }

      // Registrar detalle de venta
      await connection.query(
        `INSERT INTO DetalleVentas
         (id_venta, id_producto, cantidad, precio_unitario)
         VALUES (?, ?, ?, ?)`,
        [id_venta, id_producto, cantidad, precio_unitario]
      );
    }

    // 6. Confirmar operación
    await connection.commit();
    transaccionIniciada = false;

    res.status(201).json({
      message: "Venta registrada correctamente",
      id_venta,
      detalles_registrados: detalles.length
    });

  } catch (error) {

    if (connection && transaccionIniciada) {
      await connection.rollback();
    }

    console.error("Error al registrar venta:", error);

    res.status(error.statusCode || 500).json({
      message: error.statusCode
        ? error.message
        : "Error al registrar la venta"
    });

  } finally {
    if (connection) {
      connection.release();
    }
  }
};

// ✅ Eliminar una compra junto con sus detalles

export const deleteVenta = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const { id } = req.params;

    await connection.beginTransaction();

    // 1. Comprobar que la venta existe y bloquearla
    const [venta] = await connection.query(
      `SELECT id_venta
       FROM Ventas
       WHERE id_venta = ?
       FOR UPDATE`,
      [id]
    );

    if (venta.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        message: "Venta no encontrada"
      });
    }

    // 2. Obtener los productos vendidos
    const [detalles] = await connection.query(
      `SELECT id_producto, cantidad
       FROM DetalleVentas
       WHERE id_venta = ?`,
      [id]
    );

    // 3. DEVOLVER las existencias al inventario
    for (const detalle of detalles) {
      await connection.query(
        `UPDATE Productos
         SET stock = stock + ?
         WHERE id_producto = ?`,
        [detalle.cantidad, detalle.id_producto]
      );
    }

    // 4. Eliminar los detalles
    await connection.query(
      `DELETE FROM DetalleVentas
       WHERE id_venta = ?`,
      [id]
    );

    // 5. Eliminar la venta
    await connection.query(
      `DELETE FROM Ventas
       WHERE id_venta = ?`,
      [id]
    );

    // 6. Confirmar operación
    await connection.commit();

    res.json({
      message: "Venta eliminada y existencias devueltas correctamente"
    });

  } catch (error) {
    await connection.rollback();

    console.error("Error al eliminar venta:", error);

    res.status(500).json({
      message: "Error al eliminar venta"
    });

  } finally {
    connection.release();
  }
};

export const getVentaById = async (req, res) => {
  try {
    const { id } = req.params;

    // Datos de venta con nombre del cliente
    const [venta] = await pool.query(
      `
      SELECT v.*, c.nombre AS cliente_nombre
      FROM Ventas v
      LEFT JOIN Clientes c ON v.id_cliente = c.id_cliente
      WHERE v.id_venta = ?
      `,
      [id]
    );

    if (venta.length === 0) {
      return res.status(404).json({ message: "Venta no encontrada" });
    }

    // Detalles
    const [detalles] = await pool.query(
      `SELECT d.*, p.nombre AS producto_nombre
       FROM DetalleVentas d
       JOIN Productos p ON d.id_producto = p.id_producto
       WHERE d.id_venta = ?`,
      [id]
    );

    res.json({
      venta: venta[0],
      detalles
    });

  } catch (error) {
    console.error("❌ Error al obtener venta:", error);
    res.status(500).json({ message: "Error al obtener venta" });
  }
};


export const updateVentaCompleta = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const { id } = req.params;
    const { id_cliente, total, detalles } = req.body;

    // Validar información recibida
    if (
      !id_cliente ||
      !Number.isFinite(Number(total)) ||
      Number(total) < 0 ||
      !Array.isArray(detalles) ||
      detalles.length === 0
    ) {
      return res.status(400).json({
        message: "Datos de venta inválidos"
      });
    }

    for (const item of detalles) {
      if (
        !Number.isInteger(Number(item.id_producto)) ||
        Number(item.id_producto) <= 0 ||
        !Number.isInteger(Number(item.cantidad)) ||
        Number(item.cantidad) <= 0 ||
        !Number.isFinite(Number(item.precio_unitario)) ||
        Number(item.precio_unitario) < 0
      ) {
        return res.status(400).json({
          message: "Los detalles de la venta contienen datos inválidos"
        });
      }
    }

    await connection.beginTransaction();

    // 1. Comprobar que la venta existe y bloquearla
    const [venta] = await connection.query(
      `SELECT id_venta FROM Ventas
       WHERE id_venta = ?
       FOR UPDATE`,
      [id]
    );

    if (venta.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        message: "Venta no encontrada"
      });
    }

    // 2. Obtener los detalles anteriores
    const [detallesActuales] = await connection.query(
      `SELECT id_producto, cantidad
       FROM DetalleVentas
       WHERE id_venta = ?`,
      [id]
    );

    // 3. DEVOLVER al inventario los productos anteriores
    for (const det of detallesActuales) {
      await connection.query(
        `UPDATE Productos
         SET stock = stock + ?
         WHERE id_producto = ?`,
        [det.cantidad, det.id_producto]
      );
    }

    // 4. Eliminar los detalles anteriores
    await connection.query(
      `DELETE FROM DetalleVentas
       WHERE id_venta = ?`,
      [id]
    );

    // 5. Registrar los nuevos detalles y descontar stock
    for (const item of detalles) {
      const { id_producto, cantidad, precio_unitario } = item;

      // Descontar solamente si existe stock suficiente
      const [resultado] = await connection.query(
        `UPDATE Productos
         SET stock = stock - ?
         WHERE id_producto = ?
         AND stock >= ?`,
        [cantidad, id_producto, cantidad]
      );

      if (resultado.affectedRows === 0) {
        throw new Error(
          `Producto ${id_producto} inexistente o sin stock suficiente`
        );
      }

      await connection.query(
        `INSERT INTO DetalleVentas
         (id_venta, id_producto, cantidad, precio_unitario)
         VALUES (?, ?, ?, ?)`,
        [id, id_producto, cantidad, precio_unitario]
      );
    }

    // 6. Actualizar los datos generales de la venta
    await connection.query(
      `UPDATE Ventas
       SET id_cliente = ?, total = ?
       WHERE id_venta = ?`,
      [id_cliente, total, id]
    );

    // 7. Confirmar todos los cambios
    await connection.commit();

    res.json({
      message: "Venta y existencias actualizadas correctamente"
    });

  } catch (error) {
    await connection.rollback();

    console.error("Error al actualizar venta:", error);

    res.status(500).json({
      message: error.message
    });

  } finally {
    connection.release();
  }
};

// 📊 Obtener ventas agrupadas por mes
export const getVentasMensuales = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        MONTH(fecha_venta) AS mes,
        SUM(total) AS total
      FROM Ventas
      GROUP BY MONTH(fecha_venta)
      ORDER BY mes ASC
    `);

    res.json(rows);
  } catch (error) {
    console.error("❌ Error al obtener ventas mensuales:", error);
    res.status(500).json({ message: "Error al obtener ventas mensuales" });
  }
};
export const getTotalVentas = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT SUM(total) AS total_ventas
      FROM Ventas
    `);

    res.json({ total: rows[0].total_ventas || 0 });
  } catch (error) {
    console.error("❌ Error obteniendo total de ventas:", error);
    res.status(500).json({ message: "Error obteniendo total de ventas" });
  }
};
// Obtener las últimas ventas (limit 5)
export const getUltimasVentas = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT v.id_venta, v.total, c.nombre AS cliente, v.fecha_venta
      FROM ventas v
      INNER JOIN clientes c ON v.id_cliente = c.id_cliente
      ORDER BY v.fecha_venta DESC
      LIMIT 5
    `);

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error obteniendo últimas ventas" });
  }
};
