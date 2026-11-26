import { Usuario } from "../models/usuario.js";

export async function buscarPorEmail(email) {
    return await Usuario.findOne({ email: email})
}

export async function buscarPorId(id) {
    return await Usuario.findById(id)
}

export async function guardar(datos) {
    const nuevo = new Usuario(datos)
    return await nuevo.save()
}

