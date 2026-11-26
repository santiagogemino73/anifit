import { dias } from "../models/rutinas.js";
import {
    buscarPorUsuario,
    buscarPorId,
    guardar,
    actualizar,
    eliminar
} from "../repositories/rutinas.repository.js"

function errorCon(status, mensaje) {
    const error = new Error(mensaje)
    error.status = status
    return error
}

function validandoEjercicio(ejercicio){
    const nombre = ejercicio.nombre
    const series = Number(ejercicio.series)
    const repeticiones = Number(ejercicio.repeticiones)
    const peso = Number(ejercicio.peso || 0 )

    if (!nombre) {
        throw errorCon(400, "el ejercicio debe tener nombre")
    }
    if (isNaN(series) || series < 1) {
        throw errorCon(400, "la serie debe ser 1 o mas")
    }
    if (isNaN(repeticiones) || repeticiones < 1) {
        throw errorCon(400, "las repeticiones debe ser 1 o mas")
    }
    if (isNaN(peso) || peso < 0) {
        throw errorCon(400, "El peso no puede ser menor que 0")
    }
    return { nombre: nombre, series: series, repeticiones: repeticiones, peso: peso }
}

function validar(datos) {
    const nombre = datos.nombre
    const dia = datos.dia
    if (!nombre || !dia) {
        throw errorCon(400, "faltan datos: nombre y dia")
    }

    if (!dias.includes(dia)) {
        throw errorCon(400, "El dia debe ser uno de los siguientes: " + dias.join(", "))
    }
    const limpios = { nombre: nombre, dia: dia }

    if (datos.ejercicios !== undefined ){
        if (!Array.isArray(datos.ejercicios)) {
            throw errorCon(400, "Los ejercicios deben ser una lista")
        }
        limpios.ejercicios = datos.ejercicios.map(validandoEjercicio)
    }
    return limpios
}

function corroborarSiEsTuya(rutina, usuarioId) {
    if (rutina.usuario.toString() !== usuarioId) {
        throw errorCon(403, "Esa rutina no es tuya")
    }
}

export async function listaRutinas(usuarioId) {
    return await buscarPorUsuario(usuarioId)
}

export async function crearRutina(datos, usuarioId) {
    const limpios = validar(datos)
    limpios.usuario = usuarioId
    return await guardar(limpios)
}

export async function editarRutina(id, datos, usuarioId) {
    const limpios = validar(datos)

    const rutina = await buscarPorId(id)
    if (!rutina) {
        throw errorCon(404, "No existe rutina con dicho id " + id)
    }

    corroborarSiEsTuya(rutina, usuarioId)

    return await actualizar(id, limpios)
}

export async function borrarRutina(id, usuarioId) {
    const rutina = await buscarPorId(id)
    if (!rutina) {
        throw errorCon(404, "No existe rutina con dicho id " + id)
    }

    corroborarSiEsTuya(rutina, usuarioId)

    return await eliminar(id)
}