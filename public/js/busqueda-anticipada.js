// busqueda-anticipada.js
// Script para la búsqueda anticipada de productos

document.addEventListener('DOMContentLoaded', () => {
    const inputBusqueda = document.getElementById('input-busqueda');
    const btnLimpiar = document.getElementById('btn-limpiar');
    const mensajeInicial = document.getElementById('mensaje-inicial');
    const cargando = document.getElementById('cargando');
    const contadorResultados = document.getElementById('contador-resultados');
    const sinResultados = document.getElementById('sin-resultados');
    const numResultados = document.getElementById('num-resultados');
    const textoBusqueda = document.getElementById('texto-busqueda');
    const tarjetas = document.getElementById('tarjetas');
    
    // Variable para controlar el debounce
    let timeoutId = null;
    
    // Función para mostrar/ocultar secciones
    const mostrarSeccion = (seccion, seccion2 = null) => {
        // Ocultar todas las secciones
        mensajeInicial.classList.add('hidden');
        cargando.classList.add('hidden');
        contadorResultados.classList.add('hidden');
        sinResultados.classList.add('hidden');
        tarjetas.classList.add('hidden');
        
        // Mostrar la sección indicada
        if (seccion) {
            seccion.classList.remove('hidden');
        }
        // Mostrar segunda sección si existe
        if (seccion2) {
            seccion2.classList.remove('hidden');
        }
    };
    
    // Función para mostrar un producto como tarjeta
    const muestraProducto = (p) => {
        const template = document.getElementById('plantilla');  // la plantilla
        const clonado = template.content.cloneNode(true);       // se clona
        
        // Substituir en clonado la información del producto
        const img = clonado.querySelector('[data-img]');
        img.src = p.url_img || '/static/img/producto-default.jpg';
        img.alt = p.texto_1 || 'Producto';
        
        const texto1 = clonado.querySelector('[data-texto1]');
        texto1.textContent = p.texto_1 || 'Sin nombre';
        
        const texto2 = clonado.querySelector('[data-texto2]');
        texto2.textContent = p.texto_2 || '';
        
        const precio = clonado.querySelector('[data-precio]');
        precio.textContent = p.precio_euros ? `${p.precio_euros.toFixed(2)}€` : '';
        
        // Añadir al contenedor de tarjetas
        tarjetas.append(clonado);
    };
    
    // Función para mostrar todos los productos
    const mostrarProductos = (productos) => {
        // Limpiar tarjetas anteriores
        tarjetas.innerHTML = '';
        
        // Mostrar cada producto
        productos.forEach(p => muestraProducto(p));
    };
    
    // Función para realizar la búsqueda
    const realizarBusqueda = async (query) => {
        // Mostrar cargando
        mostrarSeccion(cargando);
        
        try {
            const response = await fetch(`/api/busqueda-anticipada/${encodeURIComponent(query)}`);
            const data = await response.json();
            
            console.log('Respuesta de búsqueda:', data);
            
            if (data.success) {
                if (data.count > 0) {
                    // Mostrar contador de resultados
                    numResultados.textContent = data.count;
                    textoBusqueda.textContent = query;
                    
                    // Mostrar las tarjetas de productos
                    mostrarProductos(data.data);
                    
                    // Mostrar contador Y tarjetas
                    mostrarSeccion(contadorResultados, tarjetas);
                    
                    // Guardar los productos
                    window.productosEncontrados = data.data;
                } else {
                    // No hay resultados
                    mostrarSeccion(sinResultados);
                }
            } else {
                console.error('Error en búsqueda:', data.error);
                mostrarSeccion(sinResultados);
            }
        } catch (error) {
            console.error('Error al realizar búsqueda:', error);
            mostrarSeccion(sinResultados);
        }
    };
    
    // Evento de input con debounce
    inputBusqueda.addEventListener('input', (e) => {
        const query = e.target.value.trim();
        
        // Mostrar/ocultar botón limpiar
        if (query.length > 0) {
            btnLimpiar.classList.remove('hidden');
        } else {
            btnLimpiar.classList.add('hidden');
        }
        
        // Cancelar búsqueda anterior
        if (timeoutId) {
            clearTimeout(timeoutId);
        }
        
        // Si hay menos de 3 caracteres, mostrar mensaje inicial
        if (query.length < 3) {
            mostrarSeccion(mensajeInicial);
            return;
        }
        
        // Esperar 300ms antes de buscar (debounce)
        timeoutId = setTimeout(() => {
            realizarBusqueda(query);
        }, 300);
    });
    
    // Evento para limpiar búsqueda
    btnLimpiar.addEventListener('click', () => {
        inputBusqueda.value = '';
        btnLimpiar.classList.add('hidden');
        mostrarSeccion(mensajeInicial);
        inputBusqueda.focus();
    });
    
    // Permitir búsqueda con Enter (opcional)
    inputBusqueda.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const query = inputBusqueda.value.trim();
            if (query.length >= 3) {
                // Cancelar debounce y buscar inmediatamente
                if (timeoutId) {
                    clearTimeout(timeoutId);
                }
                realizarBusqueda(query);
            }
        }
    });
});
