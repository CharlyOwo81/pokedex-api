// js/ui/render.js

import * as DOM from './domElements.js';

/**
 * Muestra un Pokémon en el contenedor principal de la Pokédex.
 * @param {Object} poke - Datos del Pokémon.
 * @param {function} onAddMember - Callback al hacer clic en Añadir a Equipo.
 */
export function mostrarPokemon(poke, onAddMember) {
    let tipos = poke.types.map(type => `<p class="${type.type.name} tipo">${type.type.name}</p>`).join('');
    let pokeId = poke.id.toString().padStart(3, '0');
    
    const div = document.createElement("div");
    div.classList.add('pokemon');
    div.innerHTML = `
        <p class="pokemon-id-back">#${pokeId}</p>
        <div class="pokemon-imagen">
            <img src="${poke.sprites.other['official-artwork'].front_default}" alt="${poke.name}">
        </div>
        <div class="pokemon-info">
            <div class="nombre-contenedor">
                <p class="pokemon-id">#${pokeId}</p>
                <h2 class="pokemon-nombre">${poke.name}</h2>
            </div>
            <div class="pokemon-tipos">${tipos}</div>
            <div class="pokemon-stats">
                <p class="stat">Alt: ${poke.height / 10}m</p>
                <p class="stat">Peso: ${poke.weight / 10}kg</p>
            </div>
            <button class="btn btn-header dark btn-add-member" 
                    data-name="${poke.name}" 
                    data-id="${pokeId}"
                    style="margin-top: 10px;">
                + Añadir a Equipo
            </button>
        </div>
    `;
    DOM.listaPokemon.append(div);
    
    // Asignar evento al botón de la tarjeta
    div.querySelector('.btn-add-member').addEventListener('click', (e) => {
        onAddMember(e.currentTarget.dataset.name);
    });
}

/**
 * Dibuja la tarjeta de vista previa de un Pokémon buscado en el modal.
 * @param {Object} poke - Datos del Pokémon.
 * @param {boolean} isFull - Si el equipo ya tiene 6 miembros.
 * @param {function} onAdd - Callback al hacer clic en Añadir.
 */
export function displaySearchCard(poke, isFull, onAdd) {
    if (!DOM.searchContainer) return;
    
    // Limpiar tarjeta anterior
    DOM.searchContainer.querySelector('.search-card-container')?.remove();
    DOM.searchContainer.querySelectorAll('p').forEach(msg => msg.remove());
    
    let buttonHtml = '';
    if (!isFull) {
        buttonHtml = `<button id="addSearchedPokemonBtn" data-name="${poke.name}" class="btn search-card-button">+ Añadir</button>`;
    }
    
    let tipos = poke.types.map(type => `<p class="${type.type.name} tipo tipo-chip">${type.type.name}</p>`).join('');
    let pokeId = poke.id.toString().padStart(3, '0');
    
    const cardDiv = document.createElement('div');
    cardDiv.classList.add('search-card-container'); 
    
    cardDiv.innerHTML = `
        <img src="${poke.sprites.front_default || poke.sprites.other['official-artwork'].front_default}" alt="${poke.name}" width="50" class="search-card-image">
        <div>
            <strong>#${pokeId} ${poke.name.toUpperCase()}</strong>
            <div class="search-card-types-container">${tipos}</div>
        </div>
        ${buttonHtml}
    `;

    DOM.searchContainer.appendChild(cardDiv);

    if (!isFull) {
        document.querySelector('#addSearchedPokemonBtn').addEventListener('click', (e) => {
            onAdd(e.currentTarget.dataset.name);
        });
    }
}

/**
 * Muestra un mensaje de error en la búsqueda.
 * @param {string} message - El mensaje a mostrar.
 */
export function displaySearchError(message) {
    DOM.searchContainer.querySelector('.search-card-container')?.remove();
    DOM.searchContainer.querySelectorAll('p').forEach(msg => msg.remove());

    const errorMsg = document.createElement('p');
    errorMsg.classList.add('search-error-message');
    errorMsg.textContent = message;
    DOM.searchContainer.appendChild(errorMsg);
}

/**
 * Limpia la lista principal de Pokémon.
 */
export function limpiarLista() {
    DOM.listaPokemon.innerHTML = '';
}

/**
 * Renderiza la lista de equipos en el modal de gestión.
 * @param {Array} teams - Lista de equipos.
 * @param {Object} handlers - { view: function, edit: function, del: function }
 */
export function renderTeamList(teams, handlers) {
    DOM.teamsManagementList.innerHTML = '';
    
    if (teams.length === 0) {
        DOM.teamsManagementList.innerHTML = '<li>Aún no tienes equipos guardados.</li>';
        return;
    }

    teams.forEach(team => {
        const li = document.createElement('li');
        li.innerHTML = `
            <div class="team-item team-item-list">
                <span style="flex-grow: 1;">
                    <span style="font-weight: bold;">${team.name}</span> (${team.members.length} Pokémon)
                </span>
                <div>
                    <button class="btn btn-header water view-team-btn" data-id="${team.id}">Ver</button>
                    <button class="btn btn-header electric edit-team-btn" data-id="${team.id}">Editar</button>
                    <button class="btn btn-header fire delete-team-btn" data-id="${team.id}">Eliminar</button>
                </div>
            </div>
        `;
        DOM.teamsManagementList.appendChild(li);

        li.querySelector('.view-team-btn').addEventListener('click', () => handlers.view(team.id));
        li.querySelector('.edit-team-btn').addEventListener('click', () => handlers.edit(team));
        li.querySelector('.delete-team-btn').addEventListener('click', () => handlers.del(team.id));
    });
}


/**
 * Muestra los detalles enriquecidos de un equipo en el modal.
 * @param {Object} teamDetails - Los detalles enriquecidos.
 */
export function displayTeamDetails(teamDetails) {
    const detailsTeamName = document.querySelector('#detailsTeamName');
    const enrichedTeamDetails = document.querySelector('#enrichedTeamDetails');

    detailsTeamName.textContent = `Detalles de ${teamDetails.name}`;
    
    const membersHtml = teamDetails.members.map(member => {
        if (member.error) {
             return `<div class="member-card member-card-error">
                        ❌ Pokémon no encontrado: ${member.error}.
                      </div>`;
        }
        
        // Asumiendo que el campo de estadísticas de la API es un array de {name: 'stat', base_stat: value}
        const hpStat = member.stats.find(s => s.name === 'hp')?.base_stat || 'N/A';
        
        return `
            <div class="member-card member-card-detail">
                <img src="${member.sprite}" alt="${member.name}" width="60" class="member-card-sprite">
                <div>
                    <strong>#${member.id} ${member.name.toUpperCase()}</strong> 
                    <p class="member-type-text">Tipos: ${member.types.join(', ')}</p>
                    <small>HP: ${hpStat}</small>
                </div>
            </div>
        `;
    }).join('');

    enrichedTeamDetails.innerHTML = `<p class="last-enriched-time">Actualizado: ${new Date(teamDetails.lastEnriched).toLocaleTimeString()}</p><div class="team-members">${membersHtml}</div>`;
}