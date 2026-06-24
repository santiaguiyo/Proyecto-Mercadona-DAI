import express from "express";
import Producto from "../model/producto.js";
const router = express.Router();

// Middleware para depuración
router.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// Página de búsqueda anticipada (Práctica 5.2)
router.get('/busqueda-anticipada', (req, res) => {
    res.render('busqueda.html');
});
      
// Portada en /
router.get('/', async (req, res)=>{
  try {
    // Si ya hay productos destacados en la sesión, usarlos
    if (req.session.productosDestacados) {
      console.log('Usando productos destacados guardados');
      return res.render('portada.html', { 
        productos: req.session.productosDestacados 
      });
    }

    console.log('Intentando obtener productos...');
    const todosProductos = await Producto.find({})   // todos los productos
    console.log('Productos encontrados:', todosProductos);
    
    // Elegir 3 productos al azar
    const productosAleatorios = [];
    const total = todosProductos.length;
    
    // Si hay menos de 3 productos, mostrarlos todos
    if (total <= 3) {
      productosAleatorios.push(...todosProductos);
    } else {
      // Crear un conjunto para evitar duplicados
      const indices = new Set();
      
      // Seguir añadiendo índices aleatorios hasta tener 3 diferentes
      while (indices.size < 3) {
        const indiceAleatorio = Math.floor(Math.random() * total);
        indices.add(indiceAleatorio);
      }
      
      // Obtener los productos correspondientes a los índices seleccionados
      for (const indice of indices) {
        productosAleatorios.push(todosProductos[indice]);
      }
    }

    console.log('Productos aleatorios seleccionados:', productosAleatorios);

    // Procesar los productos y guardarlos en la sesión
    const productosParaGuardar = productosAleatorios.map(producto => ({
      _id: producto._id,
      texto_1: producto.texto_1,
      texto_2: producto.texto_2,
      precio_euros: producto.precio_euros,
      texto_precio: producto.texto_precio,
      url_img: producto.url_img,
      categoria: producto.categoria,
      subcategoria: producto.subcategoria
    }));

    // Guardar en la sesión
    req.session.productosDestacados = productosParaGuardar;
    // Convertir los IDs a string antes de pasarlos a la plantilla
    // Procesar los productos para asegurarnos que los IDs son strings
    const productosParaVista = productosAleatorios.map(producto => {
      const productoPlano = producto._doc || producto;
      return {
        ...productoPlano,
        _id: productoPlano._id.toString()
      };
    });
    console.log('Productos procesados para la vista:', productosParaVista);
    res.render('portada.html', { productos: productosParaVista });
  } catch (err) {
    console.error(err)
    res.status(500).send(err.message)
  }
})

// Ruta para búsqueda
router.get('/buscar', async (req, res) => {
  try {
    const query = req.query.q?.toLowerCase() || '';
    console.log('Búsqueda:', query);

    const todosProductos = await Producto.find({});
    
    // Filtrar productos que coincidan con la búsqueda
    const productosFiltrados = todosProductos.filter(producto => {
      const textosBusqueda = [
        (producto.texto_1 || '').toLowerCase(),
        (producto.texto_2 || '').toLowerCase(),
        (producto.categoria || '').toLowerCase(),
        (producto.subcategoria || '').toLowerCase()
      ];
      return textosBusqueda.some(texto => texto.includes(query));
    });

    // Procesar los productos para asegurarnos que los IDs son strings
    const productosParaVista = productosFiltrados.map(producto => {
      const productoPlano = producto._doc || producto;
      return {
        ...productoPlano,
        _id: productoPlano._id.toString()
      };
    });
    
    res.render('portada.html', { 
      productos: productosParaVista,
      busqueda: query
    });
  } catch (err) {
    console.error(err);
    res.status(500).send(err.message);
  }
});

// Ruta para añadir al carrito
router.get('/al_carrito/:id', async (req, res) => {
  try {
    const productoId = req.params.id;
    console.log('⭐ Iniciando añadir al carrito. ID:', productoId);
    
    // Buscar el producto por ID en MongoDB
    const producto = await Producto.findById(productoId);
    
    if (!producto) {
      console.error('❌ Producto no encontrado:', productoId);
      return res.status(404).send('No se encontró el producto solicitado');
    }

    console.log('✅ Producto encontrado:', producto.texto_1);

    // Asegurarnos de que el carrito existe
    if (!req.session.carrito) {
      console.log('📦 Inicializando nuevo carrito');
      req.session.carrito = [];
    }

    // Convertir el documento de Mongoose a un objeto plano
    const productoParaCarrito = {
      _id: producto._id.toString(),
      nombre: producto.texto_1,
      precio: Number(producto.precio_euros),
      imagen: producto.url_img
    };

    // Buscar si el producto ya existe en el carrito
    const productoExistente = req.session.carrito.find(p => p._id === productoId);
    
    if (productoExistente) {
        // Si el producto ya existe, incrementar la cantidad
        productoExistente.cantidad = (productoExistente.cantidad || 1) + 1;
        console.log('✅ Incrementada cantidad del producto:', productoExistente.nombre);
    } else {
        // Si es un producto nuevo, añadirlo con cantidad 1
        productoParaCarrito.cantidad = 1;
        req.session.carrito.push(productoParaCarrito);
        console.log('✅ Nuevo producto añadido al carrito:', productoParaCarrito.nombre);
    }
    
    // Forzar el guardado de la sesión
    req.session.save((err) => {
      if (err) {
        console.error('❌ Error al guardar la sesión:', err);
        return res.status(500).send('Error al guardar en el carrito');
      }
      
      console.log('💾 Sesión guardada correctamente');
      console.log('🛒 Carrito actual:', req.session.carrito);
      console.log('📊 Número de productos:', req.session.carrito.length);
      
      // Redireccionar a la página principal
      res.redirect('/');
    });
  } catch (err) {
    console.error('❌ Error general:', err);
    res.status(500).send('Error al añadir el producto al carrito: ' + err.message);
  }
});

// Ruta para ver el carrito
router.get('/carrito', (req, res) => {
  try {
    const productosCarrito = req.session.carrito || [];
    
    // Calcular el total
    const total = productosCarrito.reduce((sum, producto) => {
      return sum + (producto.tiene_rebaja ? producto.precio_rebajado : producto.precio);
    }, 0);

    res.render('carrito.html', {
      productos: productosCarrito,
      total: total.toFixed(2)
    });
  } catch (err) {
    console.error('Error al mostrar el carrito:', err);
    res.status(500).send('Error al cargar el carrito');
  }
});

// Ruta para eliminar un producto del carrito
router.get('/carrito/eliminar/:id', (req, res) => {
  try {
    const productoId = req.params.id;
    
    if (!req.session.carrito) {
      return res.redirect('/carrito');
    }

    // Encontrar el índice del producto a eliminar
    const indice = req.session.carrito.findIndex(p => p._id === productoId);
    
    if (indice !== -1) {
      // Eliminar el producto del array
      req.session.carrito.splice(indice, 1);
      
      // Guardar la sesión
      req.session.save((err) => {
        if (err) {
          console.error('Error al guardar la sesión:', err);
        }
        res.redirect('/carrito');
      });
    } else {
      res.redirect('/carrito');
    }
  } catch (err) {
    console.error('Error al eliminar producto del carrito:', err);
    res.redirect('/carrito');
  }
});

export default router
