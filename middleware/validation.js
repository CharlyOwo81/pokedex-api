// middleware/validation.js
import Joi from 'joi';

// El esquema es la 'plantilla' que debe seguir el objeto
const teamSchema = Joi.object({
    name: Joi.string().trim().required().messages({
        'any.required': 'El nombre del equipo es obligatorio.',
        'string.empty': 'El nombre del equipo no puede estar vacío.',
    }),
    members: Joi.array().items(
        Joi.string().trim().min(1) // Cada miembro es un string no vacío
    )
    .unique() // No miembros duplicados
    .min(1).max(6) // Mínimo 1, máximo 6 miembros
    .required().messages({
        'array.max': 'Un equipo no puede tener más de 6 Pokémon.',
        'array.min': 'Un equipo debe tener al menos 1 Pokémon.',
        'array.unique': 'No se permiten Pokémon duplicados en el equipo.',
    }),
}).options({ stripUnknown: true }); // Ignora campos extra que no están en el esquema

export function validateTeam(req, res, next) {
    const { error } = teamSchema.validate(req.body);

    if (error) {
        // 400 Bad Request por error de validación
        return res.status(400).json({
            message: 'Error de validación de la solicitud.',
            details: error.details.map(d => d.message),
        });
    }
    next();
}

// Para validar que el ID en la ruta es válido
export function validateId(req, res, next) {
    if (!req.params.id) {
        return res.status(400).json({ message: 'ID de equipo es requerido.' });
    }
    // Podrías añadir validación UUID/numérica si usaras esos tipos de IDs
    next();
}