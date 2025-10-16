// middleware/errorHandler.js

// Express lo reconocerá como middleware de error por tener 4 argumentos
export default function errorHandler(err, req, res, next) {
    console.error('--- ERROR CENTRALIZADO ---');
    console.error(err);

    // Por defecto, si el error no tiene un status, es un 500 (Internal Server Error)
    const status = err.status || 500; 
    const message = err.message || 'Error interno del servidor. Algo salió muy mal.';

    // Devolvemos la respuesta al cliente
    res.status(status).json({
        message: message,

    });
}