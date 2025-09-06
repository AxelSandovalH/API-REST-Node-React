const express = require("express");
const app = express();
const dotenv = require("dotenv");
dotenv.config();
const bcrypt = require("bcrypt");
app.use(express.json());
const { connection } = require("../config.db");
const getUsers = (request, response) => {
    connection.query("SELECT eCodUser, FullName, Matriculation, Age, Gender, InstitutionalEmail, Phone, Address FROM Users",
        (error, results) => {
            if (error) throw error;
            if (results.length === 0) {
                return response.status(404).json({ mensaje: "No hay información registrada" });
            }
            response.status(200).json(results[0]);
        });
};
app.route("/users")
    .get(getUsers);

const getUserById = (request, response) => {
    const id = request.params.id;
    connection.query(
        `SELECT eCodUser, FullName, Matriculation, Age, Gender, InstitutionalEmail, Phone, Address
    From Users WHERE eCodUser = ?`, [id],
        (error, results) => {
            if (error) throw error;
            if (results.length === 0) {
                return response.status(400).json({ mensaje: "Usuario no encontrado" });
            }
            response.status(200).json(results[0])
        }
    );
};

app.route("/users/:id").get(getUserById);

const postUser = async (request, response) => {
    try {
        const {
            eCodUser, FullName, Matriculation, Password, Age, Gender, InstitutionalEmail, Phone, Address
        } = request.body;

        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(Password, saltRounds);

        connection.query(
            `INSERT INTO Users
        (eCodUser, FullName, Matriculation, Password, Age, Gender, InstitutionalEmail, Phone, Address) VALUES (?,?,?,?,?,?,?,?,?)`,
            [eCodUser,FullName, Matriculation, hashedPassword, Age, Gender, InstitutionalEmail, Phone, Address],
            (error, results) => {
                if (error) throw error;
                response.status(201).json({ "Usuario agregado correctamente": results.affectedRows });
            }
        )
    } catch (error) {
        console.error("Error al insertar usuario", error);

    }
}

app.route("/users").post(postUser);


const updateUser = async (request, response) => {
    try {
        const id = request.params.id;
        const {
            eCodUser, FullName, Matriculation, Password, Age, Gender, InstitutionalEmail, Phone, Address
        } = request.body;

        let hashedPassword = null;
        if (Password) {
            const saltRounds = 10;
            hashedPassword = await bcrypt.hash(Password, saltRounds);
        }

        const fields = [];
        const values = [];
        if (FullName) {
            fields.push("FullName = ?");
            values.push(FullName);
        }
        if (Matriculation) {
            fields.push("Matriculation = ?");
            values.push(Matriculation);
        }
        if (hashedPassword) {
            fields.push("Password = ?");
            values.push(hashedPassword);
        }
        if (Age) {
            fields.push("Age = ?");
            values.push(Age);
        }
        if (Gender) {
            fields.push("Gender = ?");
            values.push(Gender);
        }
        if (InstitutionalEmail) {
            fields.push("InstitutionalEmail = ?");
            values.push(InstitutionalEmail);
        }
        if (Phone) {
            fields.push("Phone = ?");
            values.push(Phone);
        }
        if (Address) {
            fields.push("Address = ?");
            values.push(Address);
        }

        if (fields.length === 0) {
            return response.status(400).json({ mensaje: "No hay campos para actualizar" });
        }
        if (fields.length === 0) {
            return response.status(400).json({ mensaje: "No hay campos para actualizar" });
        }

        values.push(id);

        const sql = `UPDATE Users SET ${fields.join(", ")} WHERE eCodUser = ?`;

        connection.query(sql, values, (error, results) => {
            if (error) {
                console.error("Error en la consulta SQL:", error);
                return response.status(500).json({ mensaje: "Error interno del servidor" });
            }
            if (results.affectedRows === 0) {
                return response.status(404).json({ mensaje: "Usuario no encontrado" });
            }
            response.status(200).json({ mensaje: "Usuario actualizado correctamente" });
        });
    } catch (error) {
        console.error("Error al actualizar usuario", error);
        response.status(500).json({ mensaje: "Error interno del servidor" });
    }
};
const deleteUser = (request, response) => {
    const id = request.params.id;
    connection.query(
        "UPDATE Users SET deleted = 1 WHERE eCodUser = ?",
        [id],
        (error, results) => {
            if (error) throw error;
            if (results.affectedRows === 0) {
                return response.status(404).json({ mensaje: "Usuario no encontrado" });
            }
            response.status(200).json({ mensaje: "Usuario eliminado correctamente" });
        }
    );
};

app.route("/users/:id").delete(deleteUser);

module.exports = app;