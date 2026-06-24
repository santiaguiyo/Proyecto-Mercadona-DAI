// Script de consultas sobre datos_mercadona.json
// Muestra:
// - Productos de menos de 1 €
// - Productos de menos de 1 € que no sean agua
// - Aceites ordenados por precio
// - Productos en garrafa

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataPath = path.resolve(__dirname, 'datos_mercadona.json');

function loadData() {
	const raw = fs.readFileSync(dataPath, 'utf8');
	return JSON.parse(raw);
}

function main() {
	const productos = loadData();

	// 1) Productos de menos de 1 €
	const menosDe1 = productos.filter(p => typeof p.precio_euros === 'number' && p.precio_euros < 1);

	// 2) Productos de menos de 1 € que no sean agua (categoria !== 'Agua')
	const menosDe1NoAgua = menosDe1.filter(p => p.categoria && p.categoria.toLowerCase() !== 'agua');

	// 3) Aceites ordenados por precio (categoria incluye 'Aceite' o subcategoria incluye 'Aceite')
	const aceites = productos.filter(p => {
		const cat = (p.categoria || '').toLowerCase();
		const sub = (p.subcategoria || '').toLowerCase();
		return cat.includes('aceite') || sub.includes('aceite');
	}).slice().sort((a,b) => (a.precio_euros || Infinity) - (b.precio_euros || Infinity));

	// 4) Productos en garrafa (texto_2 contiene 'Garrafa' o texto_2 contiene 'garrafa')
	const enGarrafa = productos.filter(p => (p.texto_2 || '').toLowerCase().includes('garrafa'));

	// Mostrar resúmenes
	console.log(`Productos totales: ${productos.length}`);
	console.log(`Productos < 1€: ${menosDe1.length}`);
	console.log(`Productos < 1€ (no Agua): ${menosDe1NoAgua.length}`);
	console.log(`Aceites encontrados: ${aceites.length}`);
	console.log(`Productos en garrafa: ${enGarrafa.length}`);

	// Mostrar ejemplos (hasta 20) de cada consulta
	function printList(title, list, limit = 20) {
		console.log('\n=== ' + title + ' (mostrando hasta ' + limit + ') ===');
		list.slice(0, limit).forEach((p, i) => {
			console.log(`${i+1}. ${p.texto_1 || p.texto_2 || 'SIN_NOMBRE'} | ${p.texto_precio || ''} | ${p.categoria || ''} | ${p.subcategoria || ''} | ${p.url_img || ''}`);
		});
	}

	printList('Productos < 1€', menosDe1, 30);
	printList('Productos < 1€ (no Agua)', menosDe1NoAgua, 30);
	printList('Aceites ordenados por precio', aceites, 50);
	printList('Productos en garrafa', enGarrafa, 50);
}

// Si el script se ejecuta directamente con `node consultas.js`, ejecutar main()
if (process.argv[1] === __filename) {
  main();
}

// Exportar a nivel superior (ESM) para poder importar en tests u otros módulos
export { loadData, main };

