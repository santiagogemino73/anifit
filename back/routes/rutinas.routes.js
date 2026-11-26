import express from "express"
import { listado, crear, editar, borrar } from "../controllers/rutinas.controller.js"

const router = express.Router()

router.get("/", listado)
router.post("/", crear)
router.put("/:id", editar)
router.delete("/:id", borrar)

export default router

