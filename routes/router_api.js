import express from 'express';
import logger from '../logger.js';
import Producto from '../model/producto.js';

const router = express.Router();

// ============================================
// API RESTful para Productos
// ============================================

/**
 * @swagger
 * components:
 *   schemas:
 *     Producto:
 *       type: object
 *       required:
 *         - categoria
 *         - url_img
 *         - texto_1
 *       properties:
 *         _id:
 *           type: string
 *           description: ID autogenerado del producto
 *         categoria:
 *           type: string
 *           description: Categoría del producto
 *         subcategoria:
 *           type: string
 *           description: Subcategoría del producto
 *         url_img:
 *           type: string
 *           description: URL de la imagen del producto
 *         texto_1:
 *           type: string
 *           description: Nombre/título del producto
 *         texto_2:
 *           type: string
 *           description: Descripción del producto
 *         texto_precio:
 *           type: string
 *           description: Precio formateado como texto
 *         precio_euros:
 *           type: number
 *           description: Precio en euros
 *       example:
 *         _id: "6719f538fdfbd218f753f044"
 *         categoria: "Bebidas"
 *         subcategoria: "Refrescos"
 *         url_img: "https://ejemplo.com/imagen.jpg"
 *         texto_1: "Coca Cola"
 *         texto_2: "Lata 330ml"
 *         texto_precio: "0,80 €"
 *         precio_euros: 0.80
 */

/**
 * @swagger
 * /api/productos:
 *   get:
 *     summary: Obtener todos los productos
 *     tags: [Productos]
 *     responses:
 *       200:
 *         description: Lista de todos los productos
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 count:
 *                   type: integer
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Producto'
 *       500:
 *         description: Error del servidor
 */
// GET /api/productos - Obtener todos los productos
router.get('/productos', async (req, res) => {
    try {
        logger.info('GET /api/productos - Obteniendo todos los productos');
        const productos = await Producto.find({});
        
        res.json({
            success: true,
            count: productos.length,
            data: productos
        });
    } catch (error) {
        logger.error('Error al obtener productos: ' + error.message);
        res.status(500).json({
            success: false,
            error: 'Error al obtener los productos'
        });
    }
});

/**
 * @swagger
 * /api/productos/{id}:
 *   get:
 *     summary: Obtener un producto por ID
 *     tags: [Productos]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: ID del producto
 *     responses:
 *       200:
 *         description: Producto encontrado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Producto'
 *       404:
 *         description: Producto no encontrado
 *       500:
 *         description: Error del servidor
 */
// GET /api/productos/:id - Obtener un producto por ID
router.get('/productos/:id', async (req, res) => {
    try {
        const { id } = req.params;
        logger.info(`GET /api/productos/${id} - Obteniendo producto`);
        
        const producto = await Producto.findById(id);
        
        if (!producto) {
            logger.warn(`Producto no encontrado: ${id}`);
            return res.status(404).json({
                success: false,
                error: 'Producto no encontrado'
            });
        }
        
        res.json({
            success: true,
            data: producto
        });
    } catch (error) {
        logger.error('Error al obtener producto: ' + error.message);
        res.status(500).json({
            success: false,
            error: 'Error al obtener el producto'
        });
    }
});

/**
 * @swagger
 * /api/productos:
 *   post:
 *     summary: Añadir un nuevo producto
 *     tags: [Productos]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Producto'
 *     responses:
 *       201:
 *         description: Producto creado correctamente
 *       400:
 *         description: Error en los datos enviados
 */
// POST /api/productos - Añadir un nuevo producto
router.post('/productos', async (req, res) => {
    try {
        logger.info('POST /api/productos - Añadiendo nuevo producto');
        logger.debug('Body recibido: ' + JSON.stringify(req.body));
        
        const nuevoProducto = new Producto(req.body);
        const productoGuardado = await nuevoProducto.save();
        
        logger.info(`Producto creado: ${productoGuardado._id}`);
        
        res.status(201).json({
            success: true,
            message: 'Producto creado correctamente',
            data: productoGuardado
        });
    } catch (error) {
        logger.error('Error al crear producto: ' + error.message);
        res.status(400).json({
            success: false,
            error: 'Error al crear el producto',
            details: error.message
        });
    }
});

/**
 * @swagger
 * /api/productos/{id}:
 *   delete:
 *     summary: Eliminar un producto
 *     tags: [Productos]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: ID del producto a eliminar
 *     responses:
 *       200:
 *         description: Producto eliminado correctamente
 *       404:
 *         description: Producto no encontrado
 *       500:
 *         description: Error del servidor
 */
// DELETE /api/productos/:id - Eliminar un producto
router.delete('/productos/:id', async (req, res) => {
    try {
        const { id } = req.params;
        logger.info(`DELETE /api/productos/${id} - Eliminando producto`);
        
        const productoEliminado = await Producto.findByIdAndDelete(id);
        
        if (!productoEliminado) {
            logger.warn(`Producto no encontrado para eliminar: ${id}`);
            return res.status(404).json({
                success: false,
                error: 'Producto no encontrado'
            });
        }
        
        logger.info(`Producto eliminado: ${id}`);
        
        res.json({
            success: true,
            message: 'Producto eliminado correctamente',
            data: productoEliminado
        });
    } catch (error) {
        logger.error('Error al eliminar producto: ' + error.message);
        res.status(500).json({
            success: false,
            error: 'Error al eliminar el producto'
        });
    }
});

/**
 * @swagger
 * /api/productos/{id}:
 *   put:
 *     summary: Actualizar un producto (cambiar precio)
 *     tags: [Productos]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: ID del producto a actualizar
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               precio_euros:
 *                 type: number
 *               texto_precio:
 *                 type: string
 *           example:
 *             precio_euros: 1.50
 *             texto_precio: "1,50 €"
 *     responses:
 *       200:
 *         description: Producto actualizado correctamente
 *       404:
 *         description: Producto no encontrado
 *       400:
 *         description: Error en los datos enviados
 */
// PUT /api/productos/:id - Actualizar un producto (cambiar precio)
router.put('/productos/:id', async (req, res) => {
    try {
        const { id } = req.params;
        logger.info(`PUT /api/productos/${id} - Actualizando producto`);
        logger.debug('Body recibido: ' + JSON.stringify(req.body));
        
        const productoActualizado = await Producto.findByIdAndUpdate(
            id,
            req.body,
            { new: true, runValidators: true }  // new: devuelve el documento actualizado
        );
        
        if (!productoActualizado) {
            logger.warn(`Producto no encontrado para actualizar: ${id}`);
            return res.status(404).json({
                success: false,
                error: 'Producto no encontrado'
            });
        }
        
        logger.info(`Producto actualizado: ${id}`);
        
        res.json({
            success: true,
            message: 'Producto actualizado correctamente',
            data: productoActualizado
        });
    } catch (error) {
        logger.error('Error al actualizar producto: ' + error.message);
        res.status(400).json({
            success: false,
            error: 'Error al actualizar el producto',
            details: error.message
        });
    }
});

// ============================================
// Búsqueda Anticipada
// ============================================

/**
 * @swagger
 * /api/busqueda-anticipada/{query}:
 *   get:
 *     summary: Buscar productos por texto (búsqueda anticipada)
 *     tags: [Productos]
 *     parameters:
 *       - in: path
 *         name: query
 *         schema:
 *           type: string
 *         required: true
 *         description: Texto a buscar en los productos (mínimo 3 caracteres)
 *     responses:
 *       200:
 *         description: Lista de productos que coinciden con la búsqueda
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 count:
 *                   type: integer
 *                 query:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Producto'
 *       400:
 *         description: Query demasiado corta (menos de 3 caracteres)
 *       500:
 *         description: Error del servidor
 */
// GET /api/busqueda-anticipada/:query - Búsqueda anticipada de productos
router.get('/busqueda-anticipada/:query', async (req, res) => {
    try {
        const { query } = req.params;
        logger.info(`GET /api/busqueda-anticipada/${query} - Buscando productos`);
        
        // Validar que la query tenga al menos 3 caracteres
        if (!query || query.length < 3) {
            return res.status(400).json({
                success: false,
                error: 'La búsqueda debe tener al menos 3 caracteres'
            });
        }
        
        // Buscar productos que contengan el texto en texto_1, texto_2 o categoria
        const productos = await Producto.find({
            $or: [
                { texto_1: { $regex: query, $options: 'i' } },
                { texto_2: { $regex: query, $options: 'i' } },
                { categoria: { $regex: query, $options: 'i' } },
                { subcategoria: { $regex: query, $options: 'i' } }
            ]
        });
        
        logger.info(`Búsqueda "${query}": ${productos.length} productos encontrados`);
        
        res.json({
            success: true,
            count: productos.length,
            query: query,
            data: productos
        });
    } catch (error) {
        logger.error('Error en búsqueda anticipada: ' + error.message);
        res.status(500).json({
            success: false,
            error: 'Error al buscar productos'
        });
    }
});

export default router;
