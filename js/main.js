// js/main.js

import * as DOM from './ui/domElements.js'; // Referencias a elementos
import { setupPokedex } from './handlers/pokedexHandler.js'; // Lógica de Pokédex y Filtros
import { setupTeamManagement, onAddMemberFromAnywhere } from './handlers/teamManager.js'; // Lógica de Equipos y Modales


/**
 * Inicializa la aplicación.
 */
function init() {
    // 1. Configurar lógica de equipos (modales, botones)
    // Pasamos el callback para que la Pokédex pueda agregar miembros
    setupTeamManagement();

    // 2. Configurar Pokédex y filtros
    setupPokedex(onAddMemberFromAnywhere);
}

// Iniciar la aplicación cuando el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', init);