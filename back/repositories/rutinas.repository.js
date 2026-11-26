import mongoose from "mongoose";
import { rutina } from "../models/rutinas.js";

function idValido(id) {
    return mongoose.isValidObjectId(id)
}

export async function buscarPorUsuario(usuarioId) {
    return await rutina.find({ usuario: usuarioId })
}

export async function buscarPorId(id) {
    if (!idValido(id)) {
        return null
    }
    return await rutina.findById(id)
}

export async function guardar(datos) {
    const nueva = new rutina(datos)
    return await nueva.save()
}

export async function actualizar(id, datos) {
    if (!idValido(id)) {
        return null
    }
    return await rutina.findByIdAndUpdate(id, datos, { returnDocument: "after", runValidators: true })
}

export async function eliminar(id) {
    if (!idValido(id)) {
        return null
    }
    return await rutina.findByIdAndDelete(id)
}