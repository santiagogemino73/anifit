import {
    listaRutinas,
    crearRutina,
    editarRutina,
    borrarRutina
} from "../services/rutinas.service.js"

export async function listado(req, res) {
    try{
        const lista = await listaRutinas(req.usuario.id)
        res.json(lista)
    } catch (error) {
        res.status(error.status || 500).json ({ mensaje: error.message })
    }
}

export async function crear(req, res) {
    try{
        const nueva = await crearRutina(req.body, req.usuario.id)
        res.status(201).json(nueva)
    } catch (error) {
        res.status(error.status || 500).json ({ mensaje: error.message })
    }
}

export async function editar(req, res) {
    try { 
        const cambiar = await editarRutina(req.params.id, req.body, req.usuario.id)
        res.json(cambiar)
    } catch (error) {
        res.status(error.status ||500).json ({ mensaje: error.message })
    }
}

export async function borrar(req, res) {
    try {
        await borrarRutina(req.params.id, req.usuario.id)
        res.json({ mensaje: "rutina borrada"})
    } catch (error) {
        res.status(error.status || 500).json ({ mensaje: error.message })
    }
}