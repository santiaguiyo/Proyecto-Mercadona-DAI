// Resultados.jsx - Muestra los resultados de la búsqueda
import useSWR from 'swr'

// Función fetcher para SWR
const fetcher = (url) => fetch(url).then(res => res.json())

// Componente Tarjeta de Producto
function TarjetaProducto({ producto }) {
  return (
    <div className="max-w-sm rounded overflow-hidden bg-white w-64 hover:shadow-lg transition-shadow">
      <img 
        className="w-10/12 h-48 object-contain bg-gray-100 mx-auto mt-4" 
        src={producto.url_img || '/producto-default.jpg'} 
        alt={producto.texto_1 || 'Producto'}
      />
      <div className="px-6 py-4">
        <div className="mb-2 text-sm font-medium text-gray-800">
          {producto.texto_1 || 'Sin nombre'}
        </div>
        <div className="text-xs text-gray-500 mb-2">
          {producto.texto_2 || ''}
        </div>
        <div className="text-lg font-bold text-green-600">
          {producto.precio_euros ? `${producto.precio_euros.toFixed(2)}€` : ''}
        </div>
      </div>
      <div className="px-6 pb-4 text-center">
        <span className="w-full inline-block rounded-full px-3 py-2 text-sm text-yellow-800 
                        border border-yellow-600 hover:bg-yellow-200 cursor-pointer transition-colors">
          Añadir al carro
        </span>
      </div>
    </div>
  )
}

// Componente Spinner de carga
function Spinner() {
  return (
    <div className="text-center py-12">
      <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-green-600 border-t-transparent"></div>
      <p className="text-gray-500 mt-4">Buscando productos...</p>
    </div>
  )
}

export default function Resultados({ de }) {
  // Si hay menos de 3 caracteres, mostrar mensaje inicial
  if (de.length < 3) {
    return (
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🔍</div>
          <h2 className="text-2xl font-semibold text-gray-700 mb-2">Busca productos</h2>
          <p className="text-gray-500">Escribe al menos 3 caracteres para comenzar la búsqueda</p>
        </div>
      </main>
    )
  }

  // Función para renderizar los productos
  const ponProductos = (data) => {
    if (!data.success || data.count === 0) {
      return (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">😕</div>
          <h2 className="text-2xl font-semibold text-gray-700 mb-2">No se encontraron productos</h2>
          <p className="text-gray-500">Intenta con otros términos de búsqueda</p>
        </div>
      )
    }

    return (
      <>
        {/* Contador de resultados */}
        <div className="bg-white rounded-lg shadow-md p-6 text-center mb-8">
          <p className="text-gray-600 text-lg">
            Se encontraron <span className="font-bold text-green-600 text-2xl">{data.count}</span> productos
            para "<span className="font-semibold">{de}</span>"
          </p>
        </div>
        
        {/* Grid de tarjetas */}
        <div className="flex flex-wrap justify-center gap-6">
          {data.data.map((producto) => (
            <TarjetaProducto key={producto._id} producto={producto} />
          ))}
        </div>
      </>
    )
  }

  // Hook de SWR - re-renderiza cuando cambian las variables
  const { data, error, isLoading } = useSWR(
    `http://localhost:8000/api/busqueda-anticipada/${de}`,
    fetcher
  )

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      {isLoading ? (
        <Spinner />
      ) : data ? (
        ponProductos(data)
      ) : error ? (
        <div className="text-center py-12 text-red-500">
          Error al cargar los productos: {error.message}
        </div>
      ) : (
        <div className="text-center py-12">...</div>
      )}
    </main>
  )
}
