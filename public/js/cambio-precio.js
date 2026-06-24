// cambio-precio.js
// Script para manejar el cambio de precio de productos (solo admins)

const cambiar_precio = (evt) => {
    evt.preventDefault();
    const boton = evt.target.closest('.btn-cambiar-precio'); // Obtener el botón aunque se haga click en el icono
    
    if (!boton) return;
    
    // Obtener datos del producto desde atributos data-*
    const productoId = boton.dataset.productoId;
    const inputPrecio = document.querySelector(`#input-precio-${productoId}`);
    const precioActual = document.querySelector(`#precio-actual-${productoId}`);
    const mensajeError = document.querySelector(`#mensaje-error-${productoId}`);
    
    // Obtener el nuevo precio del input
    const nuevoPrecio = parseFloat(inputPrecio.value);
    
    // Validar que sea un número válido
    if (isNaN(nuevoPrecio) || nuevoPrecio < 0) {
        mensajeError.textContent = 'Precio no válido';
        mensajeError.classList.remove('d-none');
        return;
    }
    
    // Deshabilitar botón mientras se procesa
    boton.disabled = true;
    boton.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Guardando...';
    
    // Llamar al API PUT
    fetch(`/api/productos/${productoId}`, {
        method: "PUT",
        headers: {
            'Content-Type': 'application/json;charset=utf-8'
        },
        body: JSON.stringify({ precio_euros: nuevoPrecio })
    })
    .then(res => res.json())
    .then(res => {
        console.log('Respuesta del servidor:', res);
        
        if (res.success) {
            // Actualizar el precio mostrado en la página
            precioActual.textContent = `${nuevoPrecio.toFixed(2)}€`;
            
            // Mostrar mensaje de éxito temporal
            mensajeError.textContent = '✓ Precio actualizado';
            mensajeError.classList.remove('d-none', 'text-danger');
            mensajeError.classList.add('text-success');
            
            // Ocultar mensaje después de 2 segundos
            setTimeout(() => {
                mensajeError.classList.add('d-none');
                mensajeError.classList.remove('text-success');
                mensajeError.classList.add('text-danger');
            }, 2000);
        } else {
            // Mostrar error del servidor
            mensajeError.textContent = res.error || 'Error al actualizar';
            mensajeError.classList.remove('d-none');
        }
    })
    .catch(err => {
        console.error('Error:', err);
        mensajeError.textContent = 'Error de conexión';
        mensajeError.classList.remove('d-none');
    })
    .finally(() => {
        // Rehabilitar botón
        boton.disabled = false;
        boton.innerHTML = '<i class="bi bi-check-lg me-1"></i>Guardar';
    });
};

// Esperar a que el DOM esté cargado
document.addEventListener('DOMContentLoaded', () => {
    // Obtener todos los botones de cambiar precio
    const botones_cambiar_precio = document.querySelectorAll('.btn-cambiar-precio');
    
    // Añadir event listener a cada botón
    for (const boton of botones_cambiar_precio) {
        boton.addEventListener('click', cambiar_precio);
    }
    
    console.log(`Inicializados ${botones_cambiar_precio.length} botones de cambiar precio`);
});
