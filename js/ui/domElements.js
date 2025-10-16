// js/ui/domElements.js

// Pokédex
export const listaPokemon = document.querySelector('#listaPokemon');
export const botonesHeader = document.querySelectorAll('.btn-header');

// Modales y Controles Generales
export const modalCreate = document.querySelector('#modal-create');
export const modalDetails = document.querySelector('#modal-details');

// NUEVOS ELEMENTOS DEL MODAL DE GESTIÓN (Añadidos en tu HTML anterior)
export const modalManage = document.querySelector('#modal-manage');
export const openManageModalBtn = document.querySelector('#openManageModalBtn');
export const teamsManagementList = document.querySelector('#teamsManagementList');


// Control del Panel Fijo
export const openCreateModalBtn = document.querySelector('#openCreateModalBtn');


// Modal de Creación/Edición
export const saveTeamBtn = document.querySelector('#saveTeamBtn');
export const teamNameInput = document.querySelector('#modalTeamName');
export const memberInput = document.querySelector('#memberInput'); // Input HIDDEN de miembros
export const teamMessage = document.querySelector('#teamMessage');
export const editingTeamId = document.querySelector('#editingTeamId');
export const memberDraftList = document.querySelector('#memberDraftList');
export const searchContainer = document.querySelector('#searchContainer');

// Input de búsqueda (Creado dinámicamente, lo exportamos para manejar su lógica)
export const searchPokemonInput = (() => {
    const input = document.createElement('input'); 
    input.type = 'text';
    input.id = 'searchPokemonInput';
    input.placeholder = 'Buscar Pokémon (nombre o ID)';
    input.classList.add('search-input-modal'); 
    return input;
})();