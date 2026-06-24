import cookieParser from "cookie-parser"
import cors from "cors"
import express from "express"
import session from "express-session"
import jwt from "jsonwebtoken"
import nunjucks from "nunjucks"
import swaggerUi from "swagger-ui-express"
import logger, { requestLogger } from "./logger.js"
import swaggerSpec from "./swagger.js"
      
import connectDB from "./model/db.js"
await connectDB()
logger.info('Conectado a MongoDB')

const app = express()
const IN = process.env.IN || 'development'
const SECRET_KEY = process.env.SECRET_KEY || 'mi-clave-secreta-jwt-2024'

// Habilitar CORS para desarrollo (permite peticiones desde React en otro puerto)
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:3000'], // Vite y React dev servers
    credentials: true
}))

// Middleware de logging con Winston (reemplaza los console.log)
app.use(requestLogger);

// Configuración de sesiones
app.use(session({
    secret: 'my-secret',      // string secreto para firmar la cookie de sesión
    resave: false,            // no guardar sesión si no hay modificaciones
    saveUninitialized: false, // no crear sesión hasta que se almacene algo
    cookie: {
        secure: IN === 'production', // true en producción (requiere HTTPS)
        maxAge: 1000 * 60 * 60 * 24 // 24 horas
    }
}))

// Middleware para inicializar el carrito
app.use((req, res, next) => {
    if (!req.session.carrito) {
        req.session.carrito = [];
    }
    next();
});

// Middleware para calcular totales del carrito
app.use((req, res, next) => {
    try {
        console.log('🔄 Middleware del carrito - Sesión actual:', req.session);
        
        // Asegurarse de que el carrito existe
        if (!req.session.carrito) {
            console.log('📦 Inicializando carrito en middleware');
            req.session.carrito = [];
        }

        // Verificar que el carrito es un array
        if (!Array.isArray(req.session.carrito)) {
            console.error('❌ El carrito no es un array:', req.session.carrito);
            req.session.carrito = [];
        }

        // Calcular número de productos y precio total
        const numProductos = req.session.carrito.length;
        let precioTotal = 0;

        req.session.carrito.forEach((producto, index) => {
            console.log(`📝 Producto ${index + 1}:`, producto);
            if (producto.tiene_rebaja && producto.precio_rebajado) {
                precioTotal += Number(producto.precio_rebajado);
            } else {
                precioTotal += Number(producto.precio);
            }
        });

        console.log('📊 Totales calculados:', {
            numProductos,
            precioTotal,
        });

        // Hacer disponibles las variables en todas las vistas
        res.locals.carrito = {
            numProductos: numProductos,
            precioTotal: precioTotal.toFixed(2),
            tieneProductos: numProductos > 0,
            productos: req.session.carrito
        };
    } catch (error) {
        console.error('Error en el middleware del carrito:', error);
        // En caso de error, establecer valores por defecto
        res.locals.carrito = {
            numProductos: 0,
            precioTotal: "0.00",
            tieneProductos: false,
            productos: []
        };
    }
    next();
});

nunjucks.configure('views', {         // directorio 'views' para las plantillas html
	autoescape: true,
	noCache:    IN === 'development',   // true para desarrollo, sin cache
	watch:      IN === 'development',   // reinicio con Ctrl-S
	express: app
})
app.set('view engine', 'html')

// Middleware para parsear el body de las peticiones POST
app.use(express.urlencoded({ extended: true }));  // Para formularios HTML
app.use(express.json());  // Para JSON

// Middleware para parsear cookies
app.use(cookieParser());

// Middleware de autentificación
const autentificacion = (req, res, next) => {
    const token = req.cookies.access_token;
    if (token) {
        try {
            const data = jwt.verify(token, SECRET_KEY);
            req.username = data.usuario;              // username en el request
            req.admin = data.admin || false;          // admin en el request
            app.locals.usuario = data.usuario;        // accesible en las plantillas {{ usuario }}
            app.locals.admin = data.admin || false;   // accesible en las plantillas {{ admin }}
        } catch (error) {
            // Token inválido o expirado
            app.locals.usuario = undefined;
            app.locals.admin = false;
            req.username = undefined;
            req.admin = false;
        }
    } else {
        app.locals.usuario = undefined;
        app.locals.admin = false;
    }
    next();
}
app.use(autentificacion);

app.use('/static', express.static('public'))     // directorio public para archivos css, js, imágenes, etc.

import UsuariosRouter from "./routes/router_usuarios.js"
app.use("/usuarios", UsuariosRouter);  // para urls que comiencen por /usuarios

import ApiRouter from "./routes/router_api.js"
app.use("/api", ApiRouter);  // API RESTful para productos

// Swagger UI - Documentación de la API
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

import TiendaRouter from "./routes/router_tienda.js"
app.use("/", TiendaRouter);

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  logger.info(`Servidor ejecutandose en http://localhost:${PORT}`);
})
