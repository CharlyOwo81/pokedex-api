// js/handlers/draftManager.js

import * as DOM from '../ui/domElements.js';
import * as API from '../utils/api.js';
import * as Render from '../ui/renderPokemon.js';


let searchTimeout;

/**
 * Configura los listeners para el borrador de miembros y la búsqueda.
 * @param {function} onAddSearched - Callback al añadir un miembro desde la búsqueda.
 */
export function setupDraftInteractions(onAddSearched) {
    // 1. Listener para el input de BÚSQUEDA en el modal
    DOM.searchPokemonInput.addEventListener('input', () => {
        checkInputForSearch(onAddSearched); 
    });
    
    // 2. Listener para asegurar que el borrador visual esté siempre sincronizado con el input oculto
    // (Por si se pega una lista de nombres, aunque no es ideal para esta UI)
    // DOM.memberInput.addEventListener('change', syncInputToDraft);
}


// --- LÓGICA DE SINCRONIZACIÓN Y DRAFT (BORRADOR) ---

/**
 * Añade un miembro al borrador visual (chip).
 * @param {string} memberIdOrName - Nombre o ID del Pokémon.
 */
export function addMemberToDraft(memberIdOrName) {
    const name = memberIdOrName.trim();
    if (name === '') return; 

    // Prevenir más de 6 miembros
    if (DOM.memberDraftList.children.length >= 6) {
        DOM.teamMessage.textContent = '❌ Un equipo Pokémon no puede tener más de 6 miembros.';
        DOM.teamMessage.style.color = 'orange';
        return;
    }
    DOM.teamMessage.textContent = ''; 

    const li = document.createElement('li');
    li.textContent = name;
    li.dataset.memberName = name;
    li.classList.add('member-chip-draft');

    // Botón de eliminar (X)
    const removeBtn = document.createElement('span');
    removeBtn.textContent = ' ❌';
    removeBtn.classList.add('member-chip-remove');

    removeBtn.onclick = () => {
        li.remove(); // Elimina el elemento visual
        syncDraftToInput(); // Sincroniza el input para reflejar el cambio
    };

    li.appendChild(removeBtn);
    DOM.memberDraftList.appendChild(li);
    syncDraftToInput(); // Sincroniza el input oculto tras la adición
}

/**
 * Sincroniza los chips del borrador visual al input HIDDEN.
 */
export function syncDraftToInput() {
    const currentDraftMembers = Array.from(DOM.memberDraftList.children)
        .map(li => li.dataset.memberName)
        .filter(name => name && name.length > 0); 

    DOM.memberInput.value = currentDraftMembers.join(', ');
}

/**
 * Sincroniza el input HIDDEN a los chips del borrador visual.
 */
export function syncInputToDraft() {
    const currentInput = DOM.memberInput.value.trim();
    
    const names = currentInput.split(',')
        .map(name => name.trim())
        .filter(name => name.length > 0);
    
    // 1. Limpia el borrador visual actual
    DOM.memberDraftList.innerHTML = ''; 

    // 2. Crea los nuevos elementos en el borrador (limitado a 6 en addMemberToDraft)
    names.forEach(name => addMemberToDraft(name));
}


// --- LÓGICA DE BÚSQUEDA/VISTA PREVIA EN MODAL ---

/**
 * Verifica y maneja la búsqueda de Pokémon en el input.
 * @param {function} onAddSearched - Callback al añadir un miembro desde la búsqueda.
 */
function checkInputForSearch(onAddSearched) {
    if (!DOM.searchContainer || !DOM.searchPokemonInput) return;

    clearTimeout(searchTimeout);

    const query = DOM.searchPokemonInput.value.trim().toLowerCase();

    if (query.length < 2) {
        // Solo limpia la vista previa
        DOM.searchContainer.querySelector('.search-card-container')?.remove();
        DOM.searchContainer.querySelectorAll('p').forEach(msg => msg.remove());
        return;
    }

    // Esperar 300ms después de que el usuario deje de escribir
    searchTimeout = setTimeout(() => {
        // Muestra mensaje de carga si no hay tarjeta
        if (!DOM.searchContainer.querySelector('.search-card-container')) {
            const loading = document.createElement('p');
            loading.textContent = 'Buscando...';
            DOM.searchContainer.appendChild(loading);
        }
        
        fetchPokemonForCard(query, onAddSearched);
    }, 300);
}

/**
 * Llama a la API y renderiza la tarjeta de vista previa.
 * @param {string} query - Nombre o ID del Pokémon.
 * @param {function} onAddSearched - Callback al añadir un miembro desde la búsqueda.
 */
async function fetchPokemonForCard(query, onAddSearched) {
    if (!query) return;

    try {
        const poke = await API.fetchPokemonDetails(query);

        if (poke === 404) {
            Render.displaySearchError(`❌ Pokémon "${query}" no encontrado.`);
            return;
        }
        if (!poke) {
            Render.displaySearchError(`Error de conexión con PokeAPI.`);
            return;
        }

        // Mostrar la tarjeta de vista previa
        const isFull = DOM.memberDraftList.children.length >= 6;
        Render.displaySearchCard(poke, isFull, onAddSearched);

    } catch (error) {
        Render.displaySearchError(`Error de conexión con PokeAPI.`);
    }
}