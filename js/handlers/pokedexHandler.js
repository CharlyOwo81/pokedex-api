// js/handlers/pokedexHandler.js

import * as API from '../utils/api.js';
import * as DOM from '../ui/domElements.js';
import { mostrarPokemon, limpiarLista } from '../ui/renderPokemon.js';

let allPokemonsCache = []; // Caché para evitar recargar 151 veces

/**
 * Inicializa la carga y el filtrado de la Pokédex.
 * @param {function} onAddMember - Callback para añadir un miembro al modal de creación.
 */
export function setupPokedex(onAddMember) {
    // 1. Cargar Pokédex inicial
    loadPokedex(onAddMember);
    
    // 2. Configurar listeners de filtrado
    DOM.botonesHeader.forEach(boton => {
        const botonId = boton.id;

        if (botonId !== 'openCreateModalBtn' && botonId !== 'openManageModalBtn' && botonId.length > 0) { 
             boton.addEventListener('click', (event) => {
                 handleFilter(event.currentTarget.id, onAddMember);
             });
        }
    });
}

/**
 * Carga todos los Pokémon y los almacena en caché.
 * @param {function} onAddMember - Callback para añadir miembro.
 */
async function loadPokedex(onAddMember) {
    DOM.listaPokemon.innerHTML = 'Cargando Pokédex (151 Pokémon)...';
    
    if (allPokemonsCache.length === 0) {
        allPokemonsCache = await API.fetchInitialPokedex();
    }
    
    limpiarLista();
    
    if (allPokemonsCache.length > 0) {
        allPokemonsCache.forEach(poke => mostrarPokemon(poke, onAddMember));
    } else {
        DOM.listaPokemon.innerHTML = 'Error al cargar la Pokédex.';
    }
}

/**
 * Maneja el evento de filtrado por tipo.
 * @param {string} botonId - ID del botón (tipo de Pokémon).
 * @param {function} onAddMember - Callback para añadir miembro.
 */
function handleFilter(botonId, onAddMember) {
    limpiarLista(); 

    if (botonId === 'ver-todos') {
        allPokemonsCache.forEach(poke => mostrarPokemon(poke, onAddMember));
        return;
    }

    const filteredPokemons = allPokemonsCache.filter(poke => {
        const tipos = poke.types.map(type => type.type.name);
        return tipos.some(tipo => tipo.includes(botonId));
    });

    if (filteredPokemons.length > 0) {
        filteredPokemons.forEach(poke => mostrarPokemon(poke, onAddMember));
    } else {
        DOM.listaPokemon.innerHTML = `No se encontraron Pokémon de tipo ${botonId.toUpperCase()}.`;
    }
}