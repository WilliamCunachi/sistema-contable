import { validationResult } from "express-validator";
import pool from "../config/db.js";

//obtener los probedores
export const getClientes = async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM Clientes ");
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al tener el Cliente" });
  }
};
//Crear producto con validacion
export const createCliente = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { nombre, telefono, correo, direccion } = req.body;
    const [results] = await pool.query(
      "INSERT INTO Clientes (nombre, telefono, correo, direccion) VALUES (?,?,?,?)",
      [nombre, telefono, correo, direccion]
    );
    res.json({
      message: "Clientes creado correctamente",
      id: results.insertId,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al crear Cliente" });
  }
};

//  Editar un producto con validaciones
export const updateCliente = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { nombre, telefono, correo, direccion  } = req.body;

    const [result] = await pool.query(
      `UPDATE Clientes 
       SET nombre = ?, telefono = ?, correo = ?, direccion = ?
       WHERE id_cliente = ?`,
      [ nombre, telefono, correo, direccion, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Cliente no encontrado" });
    }

    res.json({ message: "✅ Cliente actualizado correctamente" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al actualizar cliente" });
  }
};
 export const deleteCliente = async (req, res) =>{
    try{
     const { id } = req.params;
     const[result]= await pool.query("DELETE FROM Clientes WHERE id_cliente = ?",[id]);
      if (result.affectedRows ===0){
        return res.status(404).json({ message: "Cliente no encontrado"});

      }
      res.json({ message:"Cliente eliminado correctamete"});
    } catch (error){
        console.error(error);
        res.status(500).json({message: "Error al eliminar cliente"});
    }
    
 }