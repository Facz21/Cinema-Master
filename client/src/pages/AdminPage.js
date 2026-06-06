import { apiService } from '../apiService';
import { showNotification, showConfirm } from '../components/UI';

export async function renderAdmin(container) {
  container.innerHTML = `<div class="flex justify-center p-20"><div class="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div></div>`;

  try {
    // json-server v0.17 lacks deep nested _expand support, fetch all dependencies manually
    const [screenings, movies, rooms, reservationsRaw, users] = await Promise.all([
      apiService.getScreenings(),
      apiService.getMovies(),
      apiService.getRooms(),
      apiService.getReservations(),
      apiService.getUsers()
    ]);

    // Manually enrich raw reservations with their related entities
    const reservations = reservationsRaw.map(r => {
      const screening = screenings.find(s => String(s.id) === String(r.screeningId));
      const user = users.find(u => String(u.id) === String(r.userId));
      const movie = screening ? movies.find(m => String(m.id) === String(screening.movieId)) : null;
      const room = screening ? rooms.find(rm => String(rm.id) === String(screening.roomId)) : null;
      return {
        ...r,
        user: user || { fullName: 'Usuario eliminado' },
        screening: screening ? { ...screening, movie: movie || { title: '—' }, room: room || { name: '—' } } : null
      };
    });

    renderView(container, screenings, movies, rooms, reservations);
  } catch (err) {
    console.error(err);
    container.innerHTML = `<div class="p-8 text-center text-red-400">Error al cargar. ¿Está activo el servidor API en localhost:3000?</div>`;
  }
}

function renderView(container, screenings, movies, rooms, reservations) {
  container.innerHTML = `
    <div class="p-8 max-w-7xl mx-auto space-y-12">
      <header class="flex justify-between items-center bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800">
        <div>
          <h2 class="text-3xl font-bold text-gray-900 dark:text-white mb-1">Panel de Control</h2>
          <p class="text-gray-500 dark:text-gray-400 text-sm">Gestiona las funciones de cine y las reservas del sistema</p>
        </div>
        <button id="show-add-modal" class="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-6 rounded-lg transition-colors">
          + Nueva Función
        </button>
      </header>

      <!-- Screenings (Functions) Table -->
      <section>
        <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-4">Funciones de Películas</h3>
        <div class="bg-white dark:bg-gray-900 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 overflow-x-auto shadow-2xl">
          <table class="w-full text-left">
            <thead class="bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 text-xs uppercase tracking-widest">
              <tr>
                <th class="p-4">Película</th>
                <th class="p-4">Sala</th>
                <th class="p-4">Fecha y Hora</th>
                <th class="p-4">Asientos</th>
                <th class="p-4">Estado</th>
                <th class="p-4">Acciones</th>
              </tr>
            </thead>
            <tbody class="text-gray-600 dark:text-gray-300">
              ${screenings.map(s => `
                <tr class="border-t border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:bg-gray-800/50 transition-colors">
                  <td class="p-4 font-bold text-gray-900 dark:text-white">${s.movie.title}</td>
                  <td class="p-4">${s.room.name} <span class="bg-gray-700 px-1.5 py-0.5 rounded text-[10px] ml-1">${s.room.type}</span></td>
                  <td class="p-4 text-sm">${s.date} - ${s.time}</td>
                  <td class="p-4 text-sm font-mono">${s.availableSeats}/${s.totalCapacity}</td>
                  <td class="p-4">
                    <span class="px-2 py-1 rounded text-[10px] font-bold ${s.status === 'Active' ? 'bg-green-900 text-green-400' : 'bg-red-900 text-red-400'}">
                      ${s.status === 'Active' ? 'ACTIVA' : 'CANCELADA'}
                    </span>
                  </td>
                  <td class="p-4 flex gap-3">
                    <button class="cancel-show-btn ${s.status === 'Active' ? 'text-orange-500' : 'text-green-500'} hover:underline text-xs font-medium" data-id="${s.id}" data-status="${s.status}">
                      ${s.status === 'Active' ? 'Cancelar' : 'Activar'}
                    </button>
                    ${s.status === 'Canceled' ? `
                    <button class="delete-show-btn text-gray-500 hover:text-red-500 transition-colors hover:underline text-xs font-bold" data-id="${s.id}">
                      Eliminar
                    </button>
                    ` : ''}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>

      <!-- Global Reservations Table -->
      <section>
        <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-4">Todas las Reservas</h3>
        <div class="bg-white dark:bg-gray-900 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 overflow-x-auto shadow-2xl">
          <table class="w-full text-left">
            <thead class="bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 text-xs uppercase tracking-widest">
              <tr>
                <th class="p-4">Usuario</th>
                <th class="p-4">Película</th>
                <th class="p-4">Fecha</th>
                <th class="p-4">Entradas</th>
                <th class="p-4">Estado</th>
              </tr>
            </thead>
            <tbody class="text-gray-600 dark:text-gray-300">
              ${reservations.reverse().map(r => `
                <tr class="border-t border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:bg-gray-800/50">
                  <td class="p-4 text-gray-900 dark:text-white">${r.user.fullName}</td>
                  <td class="p-4">${r.screening.movie.title}</td>
                  <td class="p-4 text-sm font-mono">${r.date}</td>
                  <td class="p-4 font-bold">${r.tickets}</td>
                  <td class="p-4">
                    <span class="px-2 py-1 rounded text-[10px] font-bold ${r.status === 'Confirmada' ? 'bg-blue-900 text-blue-400' : 'bg-gray-700 text-gray-500 dark:text-gray-400'}">
                      ${r.status}
                    </span>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>

      <!-- Add New Screening Modal -->
      <div id="add-modal" class="fixed inset-0 bg-gray-900/40 dark:bg-black/80 flex items-center justify-center p-4 hidden z-50">
        <div class="bg-white dark:bg-gray-900 p-8 rounded-xl border border-gray-200 dark:border-gray-800 w-full max-w-md shadow-2xl">
          <h3 class="text-2xl font-bold text-gray-900 dark:text-white mb-6">Nueva Función</h3>
          <form id="add-screening-form" class="space-y-4">
            <div>
              <label class="block text-gray-500 dark:text-gray-400 mb-1 text-sm">Película</label>
              <select id="m-id" class="w-full bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white p-3 rounded border border-gray-200 dark:border-gray-700 outline-none focus:border-red-600 transition-all" required>
                ${movies.map(m => `<option value="${m.id}">${m.title}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-gray-500 dark:text-gray-400 mb-1 text-sm">Sala</label>
              <select id="r-id" class="w-full bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white p-3 rounded border border-gray-200 dark:border-gray-700 outline-none focus:border-red-600 transition-all" required>
                ${rooms.map(r => `<option value="${r.id}">${r.name} (${r.type})</option>`).join('')}
              </select>
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-gray-500 dark:text-gray-400 mb-1 text-sm">Fecha</label>
                <input type="date" id="s-date" class="w-full bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white p-3 rounded border border-gray-200 dark:border-gray-700 outline-none focus:border-red-600 transition-all" required>
              </div>
              <div>
                <label class="block text-gray-500 dark:text-gray-400 mb-1 text-sm">Hora</label>
                <input type="time" id="s-time" class="w-full bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white p-3 rounded border border-gray-200 dark:border-gray-700 outline-none focus:border-red-600 transition-all" required>
              </div>
            </div>
            <div class="flex gap-4 mt-8">
              <button type="button" id="close-modal" class="flex-1 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white py-3 rounded-lg font-bold">Cancelar</button>
              <button type="submit" class="flex-1 bg-red-600 text-white font-bold py-3 rounded-lg hover:bg-red-700 transition-all shadow-lg shadow-red-600/20">Guardar</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;

  // UI modal toggle handlers
  const modal = document.getElementById('add-modal');
  document.getElementById('show-add-modal').onclick = () => modal.classList.remove('hidden');
  document.getElementById('close-modal').onclick = () => modal.classList.add('hidden');

  // Click handler to cancel/activate an existing screening
  container.querySelectorAll('.cancel-show-btn').forEach(btn => {
    btn.onclick = async () => {
      const id = btn.dataset.id;
      const currentStatus = btn.dataset.status;
      const newStatus = currentStatus === 'Active' ? 'Canceled' : 'Active';

      try {
        await apiService.updateScreening(id, { status: newStatus });
        showNotification(`Función ${newStatus === 'Active' ? 'activada' : 'cancelada'}`, 'success');
        renderAdmin(container);
      } catch (err) {
        showNotification('Error al actualizar la función', 'error');
      }
    };
  });

  // Click handler to permanently delete a screening
  container.querySelectorAll('.delete-show-btn').forEach(btn => {
    btn.onclick = async () => {
      if (!await showConfirm('¿Eliminar función?', '¿Estás seguro de que deseas eliminar esta función permanentemente?', 'Sí, eliminar')) return;
      const id = btn.dataset.id;
      try {
        await apiService.deleteScreening(id);
        showNotification('Función eliminada permanentemente', 'success');
        renderAdmin(container);
      } catch (err) {
        showNotification('Error al eliminar la función', 'error');
      }
    };
  });

  // Form submission handler to create a new screening
  document.getElementById('add-screening-form').onsubmit = async (e) => {
    e.preventDefault();
    const roomId = document.getElementById('r-id').value;
    const room = rooms.find(r => r.id == roomId);

    const data = {
      movieId: parseInt(document.getElementById('m-id').value),
      roomId: parseInt(roomId),
      date: document.getElementById('s-date').value,
      time: document.getElementById('s-time').value,
      totalCapacity: room.capacity,
      availableSeats: room.capacity,
      status: 'Active'
    };

    try {
      await apiService.createScreening(data);
      showNotification('¡Función añadida con éxito!', 'success');
      modal.classList.add('hidden');
      renderAdmin(container);
    } catch (err) {
      showNotification('Error al añadir la función', 'error');
    }
  };
}
