import express from 'express';
import jwt from 'jsonwebtoken';
import Usuario from '../model/usuario.js';

const router = express.Router();
const SECRET_KEY = process.env.SECRET_KEY || 'mi-clave-secreta-jwt-2024';

// Para mostrar formulario de login --> GET
router.get('/login', (req, res) => {
    // Si ya está logueado (tiene token válido), redirigir a inicio
    if (req.cookies.access_token) {
        try {
            jwt.verify(req.cookies.access_token, SECRET_KEY);
            return res.redirect('/');
        } catch (error) {
            // Token inválido, continuar mostrando login
        }
    }
    res.render("login.html", { error: null });
});

// Para recoger datos del formulario de login --> POST
router.post('/login', async (req, res) => {
    console.log('📨 POST /login recibido');
    console.log('📦 Body:', req.body);
    try {
        const { username, password } = req.body;

        // Validar que se enviaron los campos
        if (!username || !password) {
            return res.render("login.html", { 
                error: "Por favor, introduce usuario y contraseña" 
            });
        }

        // Buscar el usuario en la base de datos
        const usuario = await Usuario.findOne({ username });

        if (!usuario) {
            return res.render("login.html", { 
                error: "Usuario no encontrado" 
            });
        }

        // Verificar la contraseña
        const passwordValido = await usuario.comparePassword(password);

        if (!passwordValido) {
            return res.render("login.html", { 
                error: "Contraseña incorrecta" 
            });
        }

        // Generar token JWT (incluye admin para autorización)
        const token = jwt.sign(
            { usuario: usuario.username, admin: usuario.admin },
            SECRET_KEY,
            { expiresIn: '24h' }  // Token expira en 24 horas
        );

        console.log('✅ Usuario logueado:', username);
        console.log('🔑 Admin:', usuario.admin);
        
        // Enviar token en cookie y redirigir
        res.cookie("access_token", token, {
            httpOnly: true,                              // No accesible desde JavaScript
            secure: process.env.IN === 'production',    // Solo HTTPS en producción
            maxAge: 1000 * 60 * 60 * 24                  // 24 horas
        }).redirect('/');

    } catch (error) {
        console.error('Error en login:', error);
        res.render("login.html", { 
            error: "Error al iniciar sesión. Inténtalo de nuevo." 
        });
    }
});

// Registro - mostrar formulario --> GET
router.get('/registro', (req, res) => {
    // Si ya está logueado (tiene token válido), redirigir a inicio
    if (req.cookies.access_token) {
        try {
            jwt.verify(req.cookies.access_token, SECRET_KEY);
            return res.redirect('/');
        } catch (error) {
            // Token inválido, continuar mostrando registro
        }
    }
    res.render("registro.html", { error: null });
});

// Registro - procesar formulario --> POST
router.post('/registro', async (req, res) => {
    try {
        const { username, password, password2, email } = req.body;

        // Validaciones
        if (!username || !password) {
            return res.render("registro.html", { 
                error: "Usuario y contraseña son obligatorios" 
            });
        }

        if (username.length < 3) {
            return res.render("registro.html", { 
                error: "El usuario debe tener al menos 3 caracteres" 
            });
        }

        if (password.length < 6) {
            return res.render("registro.html", { 
                error: "La contraseña debe tener al menos 6 caracteres" 
            });
        }

        if (password !== password2) {
            return res.render("registro.html", { 
                error: "Las contraseñas no coinciden" 
            });
        }

        // Verificar si el usuario ya existe
        const usuarioExistente = await Usuario.findOne({ username });
        if (usuarioExistente) {
            return res.render("registro.html", { 
                error: "El nombre de usuario ya está en uso" 
            });
        }

        // Crear nuevo usuario
        const nuevoUsuario = new Usuario({
            username,
            password,
            email: email || undefined
        });

        await nuevoUsuario.save();
        console.log('✅ Usuario registrado:', username);

        // Generar token JWT para iniciar sesión automáticamente
        const token = jwt.sign(
            { usuario: nuevoUsuario.username },
            SECRET_KEY,
            { expiresIn: '24h' }
        );

        // Enviar token en cookie y redirigir
        res.cookie("access_token", token, {
            httpOnly: true,
            secure: process.env.IN === 'production',
            maxAge: 1000 * 60 * 60 * 24
        }).redirect('/');

    } catch (error) {
        console.error('Error en registro:', error);
        res.render("registro.html", { 
            error: "Error al registrar usuario. Inténtalo de nuevo." 
        });
    }
});

// Salida / Logout --> GET
router.get('/logout', (req, res) => {
    // Limpiar la cookie del token JWT
    res.clearCookie('access_token');
    console.log('👋 Usuario desconectado');
    res.redirect('/');
});

export default router;
