// js/handlers/teamManager.js

import * as DOM from '../ui/domElements.js';
import * as API from '../utils/api.js';
import * as Render from '../ui/renderPokemon.js';
import { 
    syncInputToDraft, 
    syncDraftToInput, 
    setupDraftInteractions,
    addMemberToDraft
} from './draftManager.js'; // Importamos el nuevo módulo de lógica de borrador


/**
 * Inicializa todos los event listeners y la carga de equipos.
 */
export function setupTeamManagement() {
    // 1. Configurar listeners de la API y de guardar
    DOM.saveTeamBtn.addEventListener('click', handleSaveTeam);
    
    // 2. Configurar interacciones del borrador (chips y búsqueda)
    setupDraftInteractions(onAddSearchedMember);
    
    // 3. Configurar botones de modales
    DOM.openCreateModalBtn.addEventListener('click', () => openCreateModal());
    DOM.openManageModalBtn.addEventListener('click', () => openManageModal());
    setupModalClosing();

    // 4. Cargar equipos iniciales (para el modal de gestión)
    loadTeams();
}


// --- GESTIÓN DE MODALES ---

function setupModalClosing() {
    // Lógica para cerrar modales al hacer clic en (X)
    document.querySelectorAll('.close-btn').forEach(btn => {
        btn.onclick = () => {
            const modalId = btn.getAttribute('data-modal');
            document.getElementById(modalId).style.display = 'none';
        };
    });

    // Lógica para cerrar modales al hacer clic fuera
    window.onclick = (event) => {
        if (DOM.modalCreate && event.target === DOM.modalCreate) DOM.modalCreate.style.display = 'none'; // <-- Verificación con &&
        if (DOM.modalDetails && event.target === DOM.modalDetails) DOM.modalDetails.style.display = 'none'; // <-- Verificación con &&
        if (DOM.modalManage && event.target === DOM.modalManage) DOM.modalManage.style.display = 'none'; // <-- Verificación con &&
    };
}


/**
 * Abre el modal de creación/edición.
 * @param {Object} [team=null] - El objeto equipo si es edición.
 */
export function openCreateModal(team = null) {
    // 1. Limpiar/Resetear
    DOM.teamMessage.textContent = '';
    DOM.teamNameInput.value = '';
    DOM.memberInput.value = '';
    DOM.editingTeamId.value = '';
    DOM.memberDraftList.innerHTML = '';
    DOM.searchContainer.innerHTML = '';
    DOM.searchPokemonInput.value = '';
    
    // Añadir el input de búsqueda dinámicamente
    DOM.searchContainer.prepend(DOM.searchPokemonInput);

    // 2. Configurar modo (Creación o Edición)
    if (team) {
        document.querySelector('#modalTitle').textContent = 'Editar Equipo';
        DOM.teamNameInput.value = team.name;
        DOM.editingTeamId.value = team.id;
        DOM.memberInput.value = team.members.join(', ');
        syncInputToDraft(); // Sincroniza el input a los chips visuales
    } else {
        document.querySelector('#modalTitle').textContent = 'Crear Nuevo Equipo';
    }

    DOM.modalCreate.style.display = 'block';
    if (DOM.modalManage) DOM.modalManage.style.display = 'none';
    if (DOM.modalDetails) DOM.modalDetails.style.display = 'none';
}

/**
 * Abre el modal de gestión de equipos.
 */
function openManageModal() {
    loadTeams(); // Recarga la lista para asegurar que esté actualizada
    DOM.modalManage.style.display = 'block';
    if (DOM.modalCreate) DOM.modalCreate.style.display = 'none'; // <-- AÑADIDO
    if (DOM.modalDetails) DOM.modalDetails.style.display = 'none'; // <-- AÑADIDO
}


// --- LÓGICA DE GESTIÓN DE EQUIPOS (CRUD) ---

/**
 * Carga y renderiza la lista de equipos en el modal de gestión.
 */
export async function loadTeams() {
    DOM.teamsManagementList.innerHTML = '<li>Cargando equipos...</li>';
    DOM.teamMessage.textContent = ''; // Limpiar mensaje

    try {
        const teams = await API.fetchTeams();
        
        // Handlers para la función de renderizado
        const handlers = {
            view: showTeamDetails,
            edit: openCreateModal,
            del: handleDeleteTeam
        };
        
        Render.renderTeamList(teams, handlers);
        
    } catch (error) {
        DOM.teamsManagementList.innerHTML = `<li>Error al cargar equipos: ${error.message}</li>`;
    }
}

/**
 * Maneja la creación/actualización de un equipo.
 */
async function handleSaveTeam() {
    const name = DOM.teamNameInput.value.trim();
    syncDraftToInput(); // 👈 Primero, sincroniza los chips al input HIDDEN
    
    const members = DOM.memberInput.value.split(',').map(m => m.trim()).filter(m => m.length > 0);
    const id = DOM.editingTeamId.value;

    if (!name || members.length === 0) {
        DOM.teamMessage.textContent = '❌ Por favor, ingresa un nombre y al menos un Pokémon.';
        DOM.teamMessage.style.color = 'red';
        return;
    }

    try {
        const data = await API.saveTeam({ name, members }, id);

        DOM.teamMessage.textContent = `✅ Equipo '${data.name}' ${id ? 'actualizado' : 'creado'} con éxito!`;
        DOM.teamMessage.style.color = 'green';
        
        setTimeout(() => {
            DOM.modalCreate.style.display = 'none';
            loadTeams(); 
        }, 1000);

    } catch (error) {
        const errorDetails = error.details ? error.details.join(' | ') : error.message;
        DOM.teamMessage.textContent = `❌ Error ${error.status || ''}: ${errorDetails}`;
        DOM.teamMessage.style.color = 'red';
    }
}

/**
 * Muestra los detalles enriquecidos de un equipo.
 * @param {string} id - ID del equipo.
 */
async function showTeamDetails(id) {
    const detailsTeamName = document.querySelector('#detailsTeamName');
    const enrichedTeamDetails = document.querySelector('#enrichedTeamDetails');
    
    detailsTeamName.textContent = 'Cargando Detalles...';
    enrichedTeamDetails.innerHTML = '<p>Consultando la base de datos y enriqueciendo con PokeAPI...</p>';
    
    DOM.modalDetails.style.display = 'block';

    if (DOM.modalManage) DOM.modalManage.style.display = 'none';

    try {
        const teamDetails = await API.fetchTeamDetails(id);
        Render.displayTeamDetails(teamDetails);
        
    } catch (error) {
        detailsTeamName.textContent = 'Error al cargar';
        enrichedTeamDetails.innerHTML = `<p style="color: red;">Error: ${error.message}</p>`;
    }
}

/**
 * Maneja la eliminación de un equipo.
 * @param {string} id - ID del equipo.
 */
async function handleDeleteTeam(id) {
    if (!confirm(`¿Estás seguro de que quieres eliminar este equipo?`)) return;

    try {
        await API.deleteTeam(id);
        
        document.querySelector('#manageMessage').textContent = '✅ Equipo eliminado con éxito.';
        document.querySelector('#manageMessage').style.color = 'green';
        loadTeams();
        
    } catch (error) {
        document.querySelector('#manageMessage').textContent = `❌ ${error.message}`;
        document.querySelector('#manageMessage').style.color = 'red';
    }
}


// --- HANDLERS DE INTERACCIÓN (Callbacks) ---

/**
 * Callback para añadir un miembro desde la Pokédex o el modal de búsqueda.
 * @param {string} pokeName - Nombre del Pokémon.
 */
export function onAddMemberFromAnywhere(pokeName) {
    if (DOM.modalCreate.style.display !== 'block') {
        openCreateModal();
    }
    
    // 1. Agrega el nombre al input OCULTO (Corregido para permitir múltiples)
    const currentMembers = DOM.memberInput.value.trim();
    DOM.memberInput.value = currentMembers ? `${currentMembers}, ${pokeName}` : pokeName;

    // 2. SINCRONIZA el borrador visual
    syncInputToDraft(); 
}

/**
 * Callback específico para el botón de 'Añadir' en la tarjeta de búsqueda del modal.
 * @param {string} pokeName - Nombre del Pokémon.
 */
function onAddSearchedMember(pokeName) {
    // 1. Agrega el miembro directamente al borrador visual
    addMemberToDraft(pokeName);

    // 2. Limpiar el input de búsqueda y la vista previa
    DOM.searchPokemonInput.value = '';
    DOM.searchContainer.querySelector('.search-card-container')?.remove();

    // 3. SINCRONIZA el input oculto (ya se hace dentro de addMemberToDraft -> removeBtn.onclick)
    syncDraftToInput();
}