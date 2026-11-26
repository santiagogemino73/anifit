const BASE_URL = "https://anifit-7i78.onrender.com"0"

function guardarToken(token) {
    localStorage.setItem("token", token)
}

function leerToken() {
    return localStorage.getItem("token")
}

function borrarToken() {
    localStorage.removeItem("token")
}

async function pedir(url, opciones = {}) {
    const token = leerToken()

    const cabeceras = { "Content-Type": "application/json" }

    if (token) {
        cabeceras["Authorization"] = "Bearer " + token
    }

    const respuesta = await fetch(url, { ...opciones, headers: cabeceras })
    const datos = await respuesta.json()

    if (respuesta.status === 401 && token) {
        cerrarSesion()
        throw new Error("La sesion finalizo, volve a ingresar.")
    }

    if (!respuesta.ok) {
        throw new Error(datos.mensaje)
    }

    return datos
}


/* Pantallas */

const pantallaHero = document.querySelector("#hero")
const pantallaIngreso = document.querySelector("#ingresar")
const pantallaPrincipal = document.querySelector("#app")
const pantallaLogin = document.querySelector("#login")
const pantallaRegistro = document.querySelector("#registrarse")

const btnEntrar = document.querySelector("#btnEntrar")
const btnCerrar = document.querySelector("#btnCerrar")
const nombreUsuario = document.querySelector("#nombreUsuario")
const mensajeAcceso = document.querySelector("#mensajeAceso")

function mostrarPantalla(pantalla) {
    pantallaHero.style.display = "none"
    pantallaIngreso.style.display = "none"
    pantallaPrincipal.style.display = "none"

    pantalla.style.display = "block"

    if (leerToken()) {
        btnEntrar.style.display = "none"
        btnCerrar.style.display = "inline-block"
    } else {
        btnEntrar.style.display = "inline-block"
        btnCerrar.style.display = "none"
    }
}

function mostrarLogin() {
    pantallaLogin.style.display = "block"
    pantallaRegistro.style.display = "none"
    mensajeAcceso.textContent = ""
}

function mostrarRegistro() {
    pantallaLogin.style.display = "none"
    pantallaRegistro.style.display = "block"
    mensajeAcceso.textContent = ""
}

function cerrarSesion() {
    borrarToken()
    nombreUsuario.textContent = ""
    rutinaAbierta = null
    panelRutina.style.display = "none"
    mostrarPantalla(pantallaHero)
}

btnEntrar.addEventListener("click", () => {
    mostrarPantalla(pantallaIngreso)
    mostrarLogin()
})

document.querySelector("#btnHero").addEventListener("click", () => {
    mostrarPantalla(pantallaIngreso)
    mostrarLogin()
})

document.querySelector("#btnRegistro").addEventListener("click", () => {
    mostrarRegistro()
})

document.querySelector("#btnVolverLogin").addEventListener("click", () => {
    mostrarLogin()
})

btnCerrar.addEventListener("click", () => {
    cerrarSesion()
})

document.querySelector("#btnRegistrarse").addEventListener("click", async () => {
    const datos = {
        nombre: document.querySelector("#registrarNombre").value.trim(),
        email: document.querySelector("#registrarEmail").value.trim(),
        password: document.querySelector("#registrarContraseña").value
    }

    try {
        await pedir(`${BASE_URL}/usuarios/registro`, {
            method: "POST",
            body: JSON.stringify(datos)
        })

        mostrarLogin()
        mensajeAcceso.textContent = "Cuenta creada correctamente, ahora ingresa con tu email y contraseña"
        document.querySelector("#loginEmail").value = datos.email
    } catch (error) {
        mensajeAcceso.textContent = error.message
    }
})

document.querySelector("#btnIngresar").addEventListener("click", async () => {
    const datos = {
        email: document.querySelector("#loginEmail").value.trim(),
        password: document.querySelector("#loginContraseña").value
    }

    try {
        const resultado = await pedir(`${BASE_URL}/usuarios/login`, {
            method: "POST",
            body: JSON.stringify(datos)
        })

        guardarToken(resultado.token)
        nombreUsuario.textContent = resultado.usuario.nombre
        mensajeAcceso.textContent = ""
        mostrarPantalla(pantallaPrincipal)
        await traer()

    } catch (error) {
        mensajeAcceso.textContent = error.message
    }

})

/* Rutinas */

const listaDeRutinas = document.querySelector("#listaDeRutinas")
const mensajeApp = document.querySelector("#mensajeApp")
const statsRutinas = document.querySelector("#statsRutinas")
const statsEjercicios = document.querySelector("#statsEjercicios")
const statsDias = document.querySelector("#statsDias")

async function traer() {
    try {
        const rutinas = await pedir(`${BASE_URL}/rutinas`)
        pintarRutinas(rutinas)
        pintarStats(rutinas)
    } catch (error) {
        mensajeApp.textContent = error.message
    }
}

function pintarRutinas(rutinas) {
    listaDeRutinas.innerHTML = ""

    if (rutinas.length === 0) {
        listaDeRutinas.textContent = "Todavia no tenes rutinas guardadas, crea tu primer rutina"
        return
    }

    rutinas.forEach((rutina) => {
        const tarjeta = document.createElement("div")
        tarjeta.classList.add("tarjetaRutina")

        const titulo = document.createElement("h3")
        titulo.textContent = rutina.nombre

        const descripcion = document.createElement("p")
        descripcion.textContent = rutina.dia + " · " + rutina.ejercicios.length + " ejercicios"

        const btnAbrir = document.createElement("button")
        btnAbrir.textContent = "ABRIR"
        btnAbrir.addEventListener("click", () => abrirRutina(rutina))

        const btnBorrar = document.createElement("button")
        btnBorrar.textContent = "BORRAR"
        btnBorrar.addEventListener("click", () => borrarRutina(rutina._id))

        tarjeta.append(titulo, descripcion, btnAbrir, btnBorrar)
        listaDeRutinas.append(tarjeta)
    })

}

function pintarStats(rutinas) {
    let totalEjercicios = 0
    const diasUsados = []

    rutinas.forEach((rutina) => {
        totalEjercicios = totalEjercicios + rutina.ejercicios.length

        if (!diasUsados.includes(rutina.dia)) {
            diasUsados.push(rutina.dia)
        }
    })

    statsRutinas.textContent = rutinas.length
    statsEjercicios.textContent = totalEjercicios
    statsDias.textContent = diasUsados.length
}


/* crear */

document.querySelector("#btnCrearRutina").addEventListener("click", async () => {
    const datos = {
        nombre: document.querySelector("#nombreRutina").value.trim(),
        dia: document.querySelector("#diaRutina").value
    }

    try {
        await pedir(`${BASE_URL}/rutinas`, {
            method: "POST",
            body: JSON.stringify(datos)
        })
        document.querySelector("#nombreRutina").value = ""
        mensajeApp.textContent = ""
        await traer()
    } catch (error) {
        mensajeApp.textContent = error.message
    }
})

/* borrar */

async function borrarRutina(id) {
    try {
        await pedir(`${BASE_URL}/rutinas/${id}`, { method: "DELETE" })
        await traer()
    } catch (error) {
        mensajeApp.textContent = error.message
    }
}

/* ejercicios */

const panelRutina = document.querySelector("#descripcionRutina")
const tituloRutina = document.querySelector("#titulo")
const listaDeEjercicios = document.querySelector("#listaDeEjercicios")

let rutinaAbierta = null

function abrirRutina(rutina) {
    rutinaAbierta = rutina
    tituloRutina.textContent = rutina.nombre + " (" + rutina.dia + ")"
    pintarEjercicios()
    panelRutina.style.display = "block"
}

document.querySelector("#btnCerrarDescripcion").addEventListener("click", () => {
    rutinaAbierta = null
    panelRutina.style.display = "none"
})

function pintarEjercicios() {
    listaDeEjercicios.innerHTML = ""

    if(rutinaAbierta.ejercicios.length === 0) {
        listaDeEjercicios.textContent = "Faltan agregar ejercicios a la rutina"
        return
    }

    rutinaAbierta.ejercicios.forEach((ejercicio) => {
        const fila = document.createElement("div")
        fila.classList.add("filaEjercicio")

        const textoEjercicio = document.createElement("p")
        textoEjercicio.textContent = ejercicio.nombre + " · " + ejercicio.series + " x " + ejercicio.repeticiones + " · " + ejercicio.peso + " kg"  

        const btnSacar = document.createElement("button")
        btnSacar.textContent = "SACAR"
        btnSacar.addEventListener("click", () => sacarEjercicio(ejercicio._id))

        fila.append(textoEjercicio, btnSacar)
        listaDeEjercicios.append(fila)
    })
}

async function guardarEjercicios(nuevaLista) {
    const actualizar = await pedir(`${BASE_URL}/rutinas/${rutinaAbierta._id}`, {
        method: "PUT",
        body: JSON.stringify({
            nombre: rutinaAbierta.nombre,
            dia: rutinaAbierta.dia,
            ejercicios: nuevaLista
        })
    })

    rutinaAbierta = actualizar
    pintarEjercicios()
    await traer()
 }

document.querySelector("#btnAgregarEjercicio").addEventListener("click", async () => {
    const nuevo = {
        nombre: document.querySelector("#nombreEjercicio").value.trim(),
        series: document.querySelector("#seriesEjercicio").value,
        repeticiones: document.querySelector("#repeticionesEjercicio").value,
        peso: document.querySelector("#pesoEjercicio").value
    }

    const nuevaLista = [...rutinaAbierta.ejercicios, nuevo]
    
    try {
        await guardarEjercicios(nuevaLista)

        document.querySelector("#nombreEjercicio").value = ""
        document.querySelector("#seriesEjercicio").value = ""
        document.querySelector("#repeticionesEjercicio").value = ""
        document.querySelector("#pesoEjercicio").value = ""
        mensajeApp.textContent = ""
    } catch (error) {
        mensajeApp.textContent = error.message
    }
})

async function sacarEjercicio(id) {
    const nuevaLista = rutinaAbierta.ejercicios.filter((ejercicio) => ejercicio._id !== id)

    try{
        await guardarEjercicios(nuevaLista)
    } catch (error) {
        mensajeApp.textContent = error.message
    }
}

async function iniciar() {
    if (!leerToken()) {
        mostrarPantalla(pantallaHero)
        return
    }

    try{
        const usuario = await pedir(`${BASE_URL}/usuarios/yo`)
        nombreUsuario.textContent = usuario.nombre
        mostrarPantalla(pantallaPrincipal)
        await traer()
    } catch (error) {
        console.log("Falló el arranque:", error.message)   // ← NUEVO, para ver qué pasa
        cerrarSesion()
    }
}

iniciar()