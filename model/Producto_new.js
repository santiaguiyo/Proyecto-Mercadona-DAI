import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

class Producto {
    static async find(query) {
        try {
            // Leer el archivo JSON
            const __dirname = path.dirname(fileURLToPath(import.meta.url));
            const jsonPath = path.join(__dirname, '..', 'datos_mercadona.json');
            const jsonData = JSON.parse(await fs.readFile(jsonPath, 'utf8'));

            // Transformar los datos al formato que espera nuestra aplicación
            const productos = jsonData.map(item => {
                // Calcular si el producto está rebajado (simulación para algunos productos)
                const esRebajado = Math.random() < 0.2; // 20% de probabilidad de rebaja
                const precioOriginal = item.precio_euros;
                const precioRebajado = esRebajado ? Number((precioOriginal * 0.8).toFixed(2)) : 0; // 20% de descuento

                return {
                    _id: item.texto_1.toLowerCase().replace(/[^a-z0-9]/g, '-'),
                    nombre: item.texto_1,
                    precio: precioOriginal,
                    precio_rebajado: precioRebajado,
                    tiene_rebaja: esRebajado,
                    descripcion: item.texto_2,
                    imagen: item.url_img,
                    categoria: item.categoria,
                    subcategoria: item.subcategoria
                };
            });

            console.log(`Se encontraron ${productos.length} productos`);
            return productos;
        } catch (error) {
            console.error('Error al cargar los productos:', error);
            return [];
        }
    }

    static async findById(id) {
        try {
            const productos = await this.find({});
            return productos.find(producto => producto._id === id);
        } catch (error) {
            console.error('Error al buscar producto por ID:', error);
            return null;
        }
    }
}

export default Producto;