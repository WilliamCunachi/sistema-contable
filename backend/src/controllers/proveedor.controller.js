import { validationResult } from "express-validator";
import pool from "../config/db.js";

//obtener los probedores
export const getProveedores = async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM Proveedores ");
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al tener el Proveedor" });
  }
};
//Crear producto con validacion
export const createProveedor = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { nombre, telefono, correo, direccion } = req.body;
    const [results] = await pool.query(
      "INSERT INTO Proveedores (nombre, telefono, correo, direccion) VALUES (?,?,?,?)",
      [nombre, telefono, correo, direccion]
    );
    res.json({
      message: "Proveedor creoado correctamente",
      id: results.insertId,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al crear Proveedor" });
  }
};

//  Editar un producto con validaciones
export const updateProveedor = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { nombre, telefono, correo, direccion  } = req.body;

    const [result] = await pool.query(
      `UPDATE Proveedores 
       SET nombre = ?, telefono = ?, correo = ?, direccion = ?
       WHERE id_proveedor = ?`,
      [ nombre, telefono, correo, direccion, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Proveedor no encontrado" });
    }

    res.json({ message: "✅ Proveedor actualizado correctamente" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al actualizar proveedor" });
  }
};
 export const deleteProveedor = async (req, res) =>{
    try{
     const { id } = req.params;
     const[result]= await pool.query("DELETE FROM Proveedores WHERE id_proveedor = ?",[id]);
      if (result.affectedRows ===0){
        return res.status(404).json({ message: "Proveedor no encontrado"});

      }
      res.json({ message:"Proveedor eliminaod correctamete"});
    } catch (error){
        console.error(error);
        res.status(500).json({message: "Error al eliminar Proveedor"});
    }
    
 }