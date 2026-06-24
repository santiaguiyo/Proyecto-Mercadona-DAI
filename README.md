# 🛒 Proyecto Mercadona — Catálogo web con API REST

Aplicación web **full-stack** desarrollada para la asignatura **Desarrollo de Aplicaciones para Internet (DAI)** del Grado en Ingeniería Informática + ADE de la **Universidad de Granada**.

La aplicación construye un catálogo de productos a partir de datos extraídos de páginas de Mercadona, los almacena en una base de datos **MongoDB** y los expone mediante una **API REST documentada con Swagger**, con autenticación de usuarios e interfaz web, incluyendo un buscador desarrollado en **React**.


## ✨ Características

- **Extracción de datos (parsing/scraping)** de páginas HTML de productos con `node-html-parser`, generando un dataset estructurado (`datos_mercadona.json`).
- **Carga en base de datos** MongoDB mediante un script de *seed*.
- **API REST** para consultar y gestionar los productos, **documentada con Swagger** (interfaz interactiva).
- **Autenticación de usuarios** con contraseñas cifradas (bcrypt) y tokens **JWT**, además de gestión de sesiones y cookies.
- **Buscador en React** integrado en la interfaz.
- **Interfaz web** renderizada con plantillas **Nunjucks** y estilos **Tailwind CSS**.
- **Logging** estructurado con Winston.
- **Entorno containerizado** con Docker Compose.

---

## 🧰 Stack tecnológico

| Capa | Tecnología |
| --- | --- |
| Backend | Node.js · Express 5 (ES Modules) |
| Base de datos | MongoDB |
| Autenticación | JWT (jsonwebtoken) · bcrypt · express-session · cookie-parser |
| API / Docs | swagger-jsdoc · swagger-ui-express |
| Extracción de datos | node-html-parser |
| Vistas | Nunjucks · Tailwind CSS · HTML |
| Buscador | React |
| Logging | Winston |
| Utilidades | chokidar · CORS |
| Contenedores | Docker · Docker Compose |

---

## 📋 Requisitos previos

- [Node.js](https://nodejs.org/) (versión 18 o superior recomendada)
- [Docker](https://www.docker.com/) y Docker Compose *(opcional, para levantar el entorno completo)*
- Una instancia de MongoDB *(local, en Docker o en la nube)*

---

## 🚀 Instalación y ejecución

### Opción A — Con Docker (recomendada)

```bash
docker compose up --build
```

### Opción B — En local

1. Instala las dependencias:
   ```bash
   npm install
   ```
2. Crea un archivo `.env` en la raíz con tus variables de entorno (conexión a MongoDB, secreto JWT, puerto, etc.). Por ejemplo:
   ```env
   PORT=3000
   MONGO_URI=mongodb://localhost:27017/mercadona
   JWT_SECRET=tu_secreto
   ```
3. (Opcional) Carga los datos iniciales en la base de datos:
   ```bash
   node seed.js
   ```
4. Arranca la aplicación en modo desarrollo:
   ```bash
   npm run dev
   ```

La aplicación quedará disponible en `http://localhost:3000` *(ajústalo a tu configuración)*.

---

## 📚 Documentación de la API (Swagger)

Una vez arrancada la aplicación, la documentación interactiva de la API está disponible en:

```
http://localhost:3000/api-docs
```
*(Ajusta la ruta a la que tengas configurada en `swagger.js`.)*

También puedes probar los endpoints con el archivo `test-api.http`.

---

## 📁 Estructura del repositorio

```
Proyecto-Mercadona-DAI/
├── data/                  # Datos del catálogo
├── model/                 # Modelos de datos (MongoDB)
├── public/                # Recursos estáticos
├── react-busqueda/        # Componente de búsqueda en React
├── routes/                # Rutas de la API y la web
├── views/                 # Plantillas Nunjucks
├── parser_aceites.js      # Parsing/scraping de productos
├── datos_mercadona.json   # Dataset generado
├── seed.js                # Carga de datos en la BD
├── swagger.js             # Configuración de Swagger
├── logger.js              # Configuración de Winston
├── tienda.js              # Punto de entrada del servidor
├── docker-compose.yml
└── package.json
```

---

## 👤 Autor

**Santiago Díaz Sabio**
Doble Grado en Ingeniería Informática y Administración y Dirección de Empresas — Universidad de Granada
[LinkedIn](https://www.linkedin.com/in/) · santiagodiazsabio@gmail.com

---

*Proyecto desarrollado con fines académicos para la asignatura DAI · Universidad de Granada.*
