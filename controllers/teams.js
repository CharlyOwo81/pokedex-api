// controllers/teams.js (Adaptación a Sequelize)
import Team from '../models/Team.js'; // Importamos el modelo Sequelize
import { fetchPokemonData } from '../services/pokeapi.js';

// --- JARDINERO 1: POST /teams (Crear) ---
export async function createTeam(req, res, next) {
    try {
        // Sequelize maneja la generación del ID y la conversión JSON del array 'members'
        const newTeam = await Team.create({
            name: req.body.name,
            members: req.body.members, // Array de strings
        });
        // 201 Created
        res.status(201).json(newTeam);
    } catch (error) {
        next(error); // Pasa errores a tu errorHandler central
    }
}

// --- JARDINERO 2: GET /teams (Listar) ---
export async function getTeams(req, res, next) {
    try {
        // Consulta todos los equipos
        const teams = await Team.findAll();
        res.status(200).json(teams);
    } catch (error) {
        next(error);
    }
}

// --- JARDINERO 3: GET /teams/:id (Detalle Enriquecido) ---
export async function getTeamDetails(req, res, next) {
    const { id } = req.params;
    
    try {
        // 1. Buscar el equipo por ID (findByPk = Find by Primary Key)
        const team = await Team.findByPk(id);

        if (!team) {
            return res.status(404).json({ message: `Equipo con ID ${id} no encontrado.` });
        }

        // 2. Enriquecer los miembros (Lógica igual a la versión LowDB)
        const membersPromises = team.members.map(memberIdOrName => 
            fetchPokemonData(memberIdOrName)
        );

        const enrichedMembers = await Promise.all(membersPromises);

        // 3. Revisar fallos de PokeAPI (Lógica de 502/503 igual a la versión LowDB)
        for (const member of enrichedMembers) {
            if (member.error && member.status >= 500) {
                return res.status(502).json({ 
                    message: 'Fallo al contactar con la PokeAPI. Intenta más tarde.', 
                    details: member.error 
                });
            }
        }

        // 4. Construir y devolver la respuesta
        const enrichedTeam = {
            ...team.toJSON(), // Convierte el objeto Sequelize a JSON simple
            members: enrichedMembers, 
            lastEnriched: new Date().toISOString(),
        };

        res.status(200).json(enrichedTeam);
    } catch (error) {
        next(error);
    }
}

// --- JARDINERO 4: PUT/PATCH /teams/:id (Actualizar) ---
export async function updateTeam(req, res, next) {
    const { id } = req.params;
    const { name, members } = req.body;

    try {
        const team = await Team.findByPk(id);

        if (!team) {
            return res.status(404).json({ message: `Equipo con ID ${id} no encontrado.` });
        }
        
        // Actualiza y guarda. Sequelize aplica el setter 'members' automáticamente
        const [updatedRows] = await Team.update(
            { name, members },
            { where: { id } }
        );

        if (updatedRows === 0) {
             // Esto es raro si ya encontramos el equipo, pero es buena práctica
            return res.status(404).json({ message: `Equipo con ID ${id} no encontrado para actualizar.` });
        }
        
        // Recuperar el equipo actualizado para devolverlo
        const updatedTeam = await Team.findByPk(id);
        
        // 200 OK con el recurso actualizado
        res.status(200).json(updatedTeam);
    } catch (error) {
        next(error);
    }
}

// --- JARDINERO 5: DELETE /teams/:id (Borrar) ---
export async function deleteTeam(req, res, next) {
    const { id } = req.params;

    try {
        // Borra el registro y devuelve el número de filas borradas (1 o 0)
        const deletedCount = await Team.destroy({
            where: { id }
        });
        
        if (deletedCount === 0) {
            // 404 Not Found si no se borró nada
            return res.status(404).json({ message: `Equipo con ID ${id} no encontrado.` });
        }

        // 204 No Content
        res.status(204).send(); 
    } catch (error) {
        next(error);
    }
}