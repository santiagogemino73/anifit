import mongoose from "mongoose";
import { Usuario } from "./usuario.js";

export const dias = ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"]



const rutinSchema = new mongoose.Schema({
    nombre: { type: String, required: true },
    dia: { type: String, enum: dias, required: true },
    ejercicios: [
        {
            nombre: { type: String, required: true },
            series: { type: Number, required: true },
            repeticiones: { type: Number, required: true },
            peso: { type: Number, default: 0 },
        }
    ],
    usuario: { 
        type: mongoose.Schema.Types.ObjectId,
        ref: "Usuario",
        required: true
    }
})

export const rutina = mongoose.model("rutina", rutinSchema)