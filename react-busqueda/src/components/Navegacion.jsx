// Navegacion.jsx - Barra de búsqueda estilo Mercadona
export default function Navegacion({ onInput, busqueda, setBusqueda }) {
  
  const limpiarBusqueda = () => {
    setBusqueda('')
  }

  return (
    <header className="bg-green-600 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 py-4">
        {/* Logo y título */}
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-white text-2xl font-bold">🛒 Mi Tienda</h1>
        </div>
        
        {/* Barra de búsqueda */}
        <div className="relative max-w-2xl mx-auto">
          <div className="flex items-center bg-white rounded-full shadow-md overflow-hidden">
            {/* Icono de búsqueda */}
            <div className="pl-4 pr-2">
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
              </svg>
            </div>
            
            {/* Input de búsqueda */}
            <input 
              type="text" 
              placeholder="Buscar en Mi Tienda..."
              className="flex-1 py-3 px-2 text-gray-700 focus:outline-none text-lg"
              autoComplete="off"
              value={busqueda}
              onInput={onInput}
            />
            
            {/* Botón limpiar */}
            {busqueda.length > 0 && (
              <button 
                className="pr-4 text-gray-400 hover:text-gray-600"
                onClick={limpiarBusqueda}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
