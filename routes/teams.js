// routes/teams.js
import { Router } from 'express';
import { createTeam, getTeams, getTeamDetails, updateTeam, deleteTeam } from '../controllers/teams.js';
import { validateTeam, validateId } from '../middleware/validation.js';

const router = Router();

// /teams
router.route('/')
    .post(validateTeam, createTeam) // 1. Muro (Validación) -> 2. Jardinero (Crear)
    .get(getTeams);

// /teams/:id
router.route('/:id')
    .get(validateId, getTeamDetails) // 1. Muro (Validación ID) -> 2. Jardinero (Detalle)
    .put(validateId, validateTeam, updateTeam) // 1. Muros -> 2. Jardinero (Actualizar)
    .delete(validateId, deleteTeam);

export default router;