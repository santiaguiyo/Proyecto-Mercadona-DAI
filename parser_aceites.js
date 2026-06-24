import fs from 'node:fs';

// https://github.com/taoqf/node-html-parser
// se instala
// npm i node-html-parser
import { parse } from 'node-html-parser';


// Para acumular la informÃ¡cion de los productos
const Info = []

// cambiar el programa para usar una lista de varios archivos html
// con distintas categorÃ­as
// elemento:
//<div class="grid-layout__main-container" style="height: calc(-76px + 100vh)">
// ...
// </div>
// Procesar todos los archivos .html del directorio actual
const htmlFiles = fs.readdirSync(process.cwd()).filter(f => f.toLowerCase().endsWith('.html'))
for (const file of htmlFiles) {
	const html = Lee_archivo(file)
	if (!html) continue

	const root = parse(html)

	// categoría (h1) y posibles subcategorías (h2)
	const categoria = root.querySelector('h1')?.text ?? ''

	// iteramos en orden de documento sobre h2 y los div.product-cell para asignar la
	// subcategoría (última h2 vista) a cada producto
	const nodes = root.querySelectorAll('h2, div.product-cell')
	let currentSub = ''
	for (const node of nodes) {
		if ((node.tagName || '').toUpperCase() === 'H2') {
			currentSub = Arregla_texto(node.text ?? '')
			continue
		}

		// es un producto (div.product-cell)
		const producto = node
		const img = producto.querySelector('img')
		const url_img = img?.attrs?.src ?? ''
		const texto_1 = img?.attrs?.alt ?? ''
		const t2 = producto.querySelector('div.product-format')
		const texto_2 = Arregla_texto(t2?.text ?? '')
		const texto_precio = Arregla_texto(producto.querySelector('div.product-price')?.text ?? '')
		const r1 = texto_precio.match(/(\d+),?(\d+)?(.+)/)
		// protege en caso de que match devuelva null
		let precio_euros = undefined
		if (r1 && r1.length > 1) {
			precio_euros = r1[2] ? Number(r1[1] + '.' + r1[2]) : Number(r1[1])
		}

		const info_prod = {
			categoria,
			subcategoria: currentSub,
			url_img,
			texto_1,
			texto_2,
			texto_precio,
			precio_euros
		}
		Info.push(info_prod)
	}
}

const string_para_guardar_en_fomato_json = JSON.stringify(Info, null, 2)

try {
	fs.writeFileSync('datos_mercadona.json', string_para_guardar_en_fomato_json)
	console.log('Guardado archivo')
} catch (error) {
	console.error('Error guardando archivo: ', error)
}


function Arregla_texto(texto) {
	let arreglado = texto.replace('\n', '')
	arreglado = arreglado.replace(/\s+/g, ' ')
	return arreglado.trim()
}


function Lee_archivo(archivo) {
    try {
        return fs.readFileSync(archivo, 'utf8')
    } catch (error) {
        console.error('Error leyendo archivo: ', error);
    }
}