import { apiService } from '../apiService';
import { showNotification, showConfirm } from '../components/UI';

const ROOM_TYPES = ['2D', '3D', 'IMAX', '4DX', 'VIP'];

export async function renderRooms(container) {
  await loadAndRender(container);
}

async function loadAndRender(container) {
  container.innerHTML = `<div class="flex justify-center p-20"><div class="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div></div>`;

  let rooms = [];
  try {
    rooms = await apiService.getRooms();
  } catch (e) {
    container.innerHTML = `<div class="p-8 text-center text-red-400">Error al cargar las salas. ¿Está activo el servidor API?</div>`;
    return;
  }

  container.innerHTML = `
    <div class="p-8 max-w-5xl mx-auto space-y-8">
      <header class="flex justify-between items-center bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800">
        <div>
          <h2 class="text-3xl font-bold text-gray-900 dark:text-white mb-1">Gestión de Salas</h2>
          <p class="text-gray-500 dark:text-gray-400 text-sm">Administra las salas del cine: tipo, capacidad y estado</p>
        </div>
        <button id="add-room-btn" class="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-lg shadow-red-600/20 active:scale-95">
          + Nueva Sala
        </button>
      </header>

      ${rooms.length === 0 ? `
        <div class="text-center py-20 bg-white dark:bg-gray-900 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-800">
          <p class="text-gray-500 text-lg mb-2">No hay salas registradas.</p>
          <p class="text-gray-600 text-sm">Haz clic en "Nueva Sala" para comenzar.</p>
        </div>
      ` : `
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        ${rooms.map(room => `
          <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-xl relative overflow-hidden group hover:border-gray-200 dark:border-gray-700 transition-all duration-300">
            <!-- Room status badge -->
            <div class="absolute top-4 right-4">
              <span class="text-[9px] font-bold px-2 py-1 rounded-lg ${room.status === 'Active' ? 'bg-green-900/50 text-green-400 border border-green-800' : 'bg-red-900/50 text-red-400 border border-red-800'}">
                ${room.status === 'Active' ? 'ACTIVA' : 'INACTIVA'}
              </span>
            </div>
            
            <!-- Room type respective icon -->
            <div class="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 ${room.type === 'IMAX' ? 'bg-blue-900/30 text-blue-400' :
      room.type === '3D' ? 'bg-purple-900/30 text-purple-400' :
        room.type === '4DX' ? 'bg-orange-900/30 text-orange-400' :
          room.type === 'VIP' ? 'bg-yellow-900/30 text-yellow-400' :
            'bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
    }">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="15" rx="2" ry="2"></rect><polyline points="17 2 12 7 7 2"></polyline></svg>
            </div>
            
            <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-3 pr-16">${room.name}</h3>
            <div class="space-y-1 text-sm text-gray-500 dark:text-gray-400 mb-6">
              <p>Tipo: <span class="font-bold text-gray-900 dark:text-white">${room.type}</span></p>
              <p>Capacidad: <span class="font-bold text-gray-900 dark:text-white">${room.capacity} asientos</span></p>
            </div>
            
            <!-- Action buttons for the room -->
            <div class="flex gap-2 border-t border-gray-200 dark:border-gray-800 pt-4">
              <button class="edit-room-btn flex-1 text-xs bg-gray-50 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-white px-3 py-2 rounded-lg transition-all font-bold" data-id="${room.id}">
                ✏️ Editar
              </button>
              <button class="toggle-room-btn flex-1 text-xs ${room.status === 'Active' ? 'bg-orange-900/30 hover:bg-orange-900/60 text-orange-400' : 'bg-green-900/30 hover:bg-green-900/60 text-green-400'} px-3 py-2 rounded-lg transition-all font-bold" data-id="${room.id}" data-status="${room.status}">
                ${room.status === 'Active' ? '⏸ Desactivar' : '▶ Activar'}
              </button>
              <button class="delete-room-btn text-xs bg-red-950/50 hover:bg-red-900/70 text-red-400 px-3 py-2 rounded-lg transition-all" data-id="${room.id}" title="Eliminar sala">
                🗑️
              </button>
            </div>
          </div>
        `).join('')}
      </div>
      `}

      <!-- Room Form Modal -->
      <div id="room-modal" class="fixed inset-0 bg-gray-900/40 dark:bg-black/80 flex items-center justify-center p-4 hidden z-50">
        <div class="bg-white dark:bg-gray-900 p-8 rounded-2xl border border-gray-200 dark:border-gray-800 w-full max-w-md shadow-2xl">
          <h3 id="room-modal-title" class="text-2xl font-bold text-gray-900 dark:text-white mb-6">Nueva Sala</h3>
          <form id="room-form" class="space-y-4">
            <input type="hidden" id="room-id">
            <div>
              <label class="block text-gray-500 dark:text-gray-400 mb-1 text-sm font-medium">Nombre de la Sala *</label>
              <input type="text" id="r-name" placeholder="Ej. Sala VIP 2" class="w-full bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white p-3 rounded-xl border border-gray-200 dark:border-gray-700 outline-none focus:border-red-600 transition-all" required>
            </div>
            <div>
              <label class="block text-gray-500 dark:text-gray-400 mb-1 text-sm font-medium">Tipo de Sala *</label>
              <select id="r-type" class="w-full bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white p-3 rounded-xl border border-gray-200 dark:border-gray-700 outline-none focus:border-red-600 transition-all" required>
                ${ROOM_TYPES.map(t => `<option value="${t}">${t}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-gray-500 dark:text-gray-400 mb-1 text-sm font-medium">Capacidad (asientos) *</label>
              <input type="number" id="r-capacity" min="1" max="500" placeholder="Ej. 40" class="w-full bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white p-3 rounded-xl border border-gray-200 dark:border-gray-700 outline-none focus:border-red-600 transition-all" required>
            </div>
            <div>
              <label class="block text-gray-500 dark:text-gray-400 mb-1 text-sm font-medium">Estado</label>
              <select id="r-status" class="w-full bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white p-3 rounded-xl border border-gray-200 dark:border-gray-700 outline-none focus:border-red-600 transition-all">
                <option value="Active">Activa</option>
                <option value="Inactive">Inactiva</option>
              </select>
            </div>
            <div class="flex gap-4 pt-4">
              <button type="button" id="close-room-modal" class="flex-1 bg-gray-50 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-white py-3 rounded-xl font-bold transition-all">Cancelar</button>
              <button type="submit" class="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-red-600/20 active:scale-95">Guardar</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;

  setupEventListeners(container, rooms);
}

function setupEventListeners(container, rooms) {
  const modal = document.getElementById('room-modal');
  const form = document.getElementById('room-form');
  const modalTitle = document.getElementById('room-modal-title');

  // Open the modal to add a completely new room
  document.getElementById('add-room-btn').onclick = () => {
    form.reset();
    document.getElementById('room-id').value = '';
    modalTitle.textContent = 'Nueva Sala';
    modal.classList.remove('hidden');
  };

  // Close the room modal using the cancel button or background click
  document.getElementById('close-room-modal').onclick = () => modal.classList.add('hidden');
  modal.onclick = (e) => { if (e.target === modal) modal.classList.add('hidden'); };

  // Setup click handlers to edit an existing room
  container.querySelectorAll('.edit-room-btn').forEach(btn => {
    btn.onclick = () => {
      const room = rooms.find(r => String(r.id) === String(btn.dataset.id));
      if (!room) return;
      document.getElementById('room-id').value = room.id;
      document.getElementById('r-name').value = room.name;
      document.getElementById('r-type').value = room.type;
      document.getElementById('r-capacity').value = room.capacity;
      document.getElementById('r-status').value = room.status;
      modalTitle.textContent = 'Editar Sala';
      modal.classList.remove('hidden');
    };
  });

  // Toggle room status between completely Active and Inactive
  container.querySelectorAll('.toggle-room-btn').forEach(btn => {
    btn.onclick = async () => {
      const id = btn.dataset.id;
      const currentStatus = btn.dataset.status;
      const newStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
      try {
        await apiService.updateRoom(id, { status: newStatus });
        showNotification(`Sala ${newStatus === 'Active' ? 'activada' : 'desactivada'}`, 'success');
        await loadAndRender(container);
      } catch (err) {
        showNotification('Error al actualizar el estado', 'error');
      }
    };
  });

  // Delete an existing room permanently
  container.querySelectorAll('.delete-room-btn').forEach(btn => {
    btn.onclick = async () => {
      if (!await showConfirm('¿Eliminar sala?', 'Nota: las funciones asignadas a esta sala quedarán sin sala.', 'Sí, eliminar')) return;
      try {
        await apiService.deleteRoom(btn.dataset.id);
        showNotification('Sala eliminada', 'success');
        await loadAndRender(container);
      } catch (err) {
        showNotification('Error al eliminar la sala', 'error');
      }
    };
  });

  // Handle the underlying form submission to Create or Update a room
  form.onsubmit = async (e) => {
    e.preventDefault();
    const id = document.getElementById('room-id').value;
    const data = {
      name: document.getElementById('r-name').value.trim(),
      type: document.getElementById('r-type').value,
      capacity: parseInt(document.getElementById('r-capacity').value),
      status: document.getElementById('r-status').value
    };

    if (!data.name || !data.capacity || data.capacity < 1) {
      showNotification('Completa todos los campos correctamente', 'error');
      return;
    }

    try {
      if (id) {
        await apiService.updateRoom(id, data);
        showNotification('¡Sala actualizada!', 'success');
      } else {
        await apiService.createRoom(data);
        showNotification('¡Sala creada con éxito!', 'success');
      }
      modal.classList.add('hidden');
      await loadAndRender(container);
    } catch (err) {
      console.error(err);
      showNotification('Error al guardar. ¿Está activo el servidor API?', 'error');
    }
  };
}
