import mongoose from 'mongoose';

const productoSchema = new mongoose.Schema({
	categoria: {
		type: String,
		required: true,
		trim: true,   // Removes whitespace
	},
	url_img: {
		type: String,
		required: true,
		trim: true,
	},

	// Campos que vienen en datos_mercadona.json
	texto_1: {
		type: String,
		required: true,
		trim: true,
	},
	texto_2: {
		type: String,
		trim: true,
	},
	texto_precio: {
		type: String,
		trim: true,
	},
	precio_euros: {
		type: Number,
		min: 0,
	},
	subcategoria: {
		type: String,
		trim: true,
	},

})
const Producto = mongoose.model('Producto', productoSchema);
export default Producto