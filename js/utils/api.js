// js/utils/api.js

const TEAM_API_URL = 'http://localhost:3000/teams'; 
const POKEAPI_URL = 'https://pokeapi.co/api/v2/pokemon/'; 

/**
 * Obtiene los datos detallados de un Pokémon por ID o nombre.
 * @param {string | number} query - Nombre o ID del Pokémon.
 * @returns {Promise<Object>} Datos del Pokémon.
 */
export async function fetchPokemonDetails(query) {
    if (!query) return null;
    try {
        // SOLUCIÓN: Convierte 'query' a string antes de usar métodos de string
        const identifier = String(query).toLowerCase();
        const response = await fetch(POKEAPI_URL + identifier);
        if (!response.ok) {
            if (response.status === 404) return 404; // Código especial para no encontrado
            throw new Error(`Error al obtener Pokémon: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error("Error en fetchPokemonDetails:", error);
        return null;
    }
}

/**
 * Carga una lista de hasta 151 Pokémon.
 * @returns {Promise<Array>} Array de objetos Pokémon.
 */
export async function fetchInitialPokedex() {
    const pokemons = [];
    for (let i = 1; i <= 151; i++) {
        const data = await fetchPokemonDetails(i);
        if (data && data !== 404) {
            pokemons.push(data);
        }
    }
    return pokemons;
}


// --- LÓGICA DE EQUIPOS ---

/**
 * Carga todos los equipos guardados.
 * @returns {Promise<Array>} Lista de equipos.
 */
export async function fetchTeams() {
    try {
        const response = await fetch(TEAM_API_URL);
        if (!response.ok) throw new Error('Error al cargar equipos');
        return await response.json();
    } catch (error) {
        console.error("Error en fetchTeams:", error);
        throw error;
    }
}

/**
 * Crea o actualiza un equipo.
 * @param {Object} team - { name: string, members: Array<string> }
 * @param {string} id - ID del equipo si es edición (PUT).
 * @returns {Promise<Object>} El equipo creado/actualizado.
 */
export async function saveTeam(team, id = null) {
    const method = id ? 'PUT' : 'POST';
    const url = id ? `${TEAM_API_URL}/${id}` : TEAM_API_URL;

    const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(team),
    });

    const data = await response.json();
    if (!response.ok) {
        // Incluye el status y el mensaje de error de la API en el error
        const error = new Error(data.message || 'Error desconocido al guardar.');
        error.status = response.status;
        error.details = data.details;
        throw error;
    }
    return data;
}

/**
 * Obtiene los detalles enriquecidos de un equipo.
 * @param {string} id - ID del equipo.
 * @returns {Promise<Object>} Detalles del equipo con datos de PokeAPI.
 */
export async function fetchTeamDetails(id) {
    const response = await fetch(`${TEAM_API_URL}/${id}`); 
    const data = await response.json();
    if (!response.ok) {
        const error = new Error(data.message || 'Error desconocido al obtener detalles.');
        error.status = response.status;
        throw error;
    }
    return data;
}

/**
 * Elimina un equipo.
 * @param {string} id - ID del equipo.
 */
export async function deleteTeam(id) {
    const response = await fetch(`${TEAM_API_URL}/${id}`, { method: 'DELETE' });

    if (response.status === 404) {
        throw new Error('404: Equipo no encontrado.');
    }
    if (response.status !== 204) {
        const data = await response.json();
        throw new Error(`Error al eliminar: ${data.message}`);
    }
}