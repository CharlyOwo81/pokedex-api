// services/pokeapi.js
import axios from 'axios';
import NodeCache from 'node-cache';

// Barril de caché con un TTL (tiempo de vida) de 90 segundos
const pokeCache = new NodeCache({ stdTTL: 90 });
const POKEAPI_URL = 'https://pokeapi.co/api/v2/pokemon/';

/**
 * Trae un Pokémon de la PokeAPI, usando la caché si está disponible.
 * @param {string | number} identifier - Nombre o ID del Pokémon.
 */
export async function fetchPokemonData(identifier) {
    const key = String(identifier).toLowerCase();
    
    // 1. Mirar en el barril (caché)
    const cachedData = pokeCache.get(key);
    if (cachedData) {
        console.log(`[Cache Hit] Devolviendo ${key} desde la caché.`);
        return cachedData;
    }

    try {
        // 2. Si no está, ir a buscar afuera (PokeAPI)
        console.log(`[Cache Miss] Consultando PokeAPI para ${key}.`);
        const response = await axios.get(`${POKEAPI_URL}${key}`);
        const data = response.data;

        // 3. Extraer solo los datos que necesitamos
        const enrichedData = {
            id: data.id,
            name: data.name,
            types: data.types.map(t => t.type.name),
            sprite: data.sprites.front_default,
            stats: data.stats.map(s => ({
                name: s.stat.name,
                base_stat: s.base_stat,
            })),
        };
        
        // 4. Llenar el barril (caché)
        pokeCache.set(key, enrichedData);
        
        return enrichedData;
    } catch (error) {
        // 5. Manejo de errores de PokeAPI
        if (error.response && error.response.status === 404) {
            // El Pokémon no existe
            return { error: 'Pokémon no encontrado en PokeAPI', status: 404 };
        }
        // Si PokeAPI falla (ej. 500, 503), devolvemos un objeto de error para que el jardinero lo gestione
        return { error: 'PokeAPI no disponible o falló', status: 502 }; 
    }
}