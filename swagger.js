import swaggerJsdoc from 'swagger-jsdoc';

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'API Tienda - Productos',
            version: '1.0.0',
            description: 'API RESTful para gestionar productos de la tienda online',
            contact: {
                name: 'Desarrollo',
                email: 'dev@tienda.com'
            }
        },
        servers: [
            {
                url: 'http://localhost:8000',
                description: 'Servidor de desarrollo'
            }
        ],
        tags: [
            {
                name: 'Productos',
                description: 'Operaciones sobre productos'
            }
        ]
    },
    apis: ['./routes/router_api.js'], // Archivos donde están las rutas documentadas
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
