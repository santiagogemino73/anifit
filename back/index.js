import express from "express"
import cors from "cors"
import usuariosRouter from "./routes/usuarios.routes.js"
import rutinasRouter from  "./routes/rutinas.routes.js"
import { pedirToken } from "./middlewares/autorizacion.middleware.js"

import dotenv from "dotenv"
dotenv.config()

import { conectarBase } from "./config/db.js"

await conectarBase()

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())

app.use((req, res, next) => {
  console.log(req.method + " " + req.url)
  next()  
})

app.get("/", (req, res) => {
  res.send("Bienvenido al gestionador de rutinas de entrenamiento");
});

app.use("/usuarios", usuariosRouter)

app.use("/rutinas", pedirToken, rutinasRouter)

app.use((req, res) => {
    res.status(404).json({ mensaje: "No existe esa ruta" })
})

app.use((err, req, res, next) => {
    console.error(err) 

const codigo = err.status || 500
    res.status(codigo).json({
        mensaje: "Algo salió mal en el servidor (error " + codigo + ")"
    })
})


app.listen(PORT, () => {
    
    console.log("Servidor abierto en http://localhost:" + PORT)
})




