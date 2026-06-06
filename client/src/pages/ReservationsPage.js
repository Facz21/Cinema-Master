import { apiService } from '../apiService';
import { authService } from '../authService';
import { showNotification, showConfirm } from '../components/UI';

export async function renderReservations(container) {
  container.innerHTML = `<div class="flex justify-center p-20"><div class="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div></div>`;

  const user = authService.getCurrentUser();

  try {
    // json-server v0.17 does not support deep nested expansions,
    // so we fetch all required entities separately and join them manually
    const [reservations, screenings, movies, rooms] = await Promise.all([
      apiService.getUserReservations(user.id),
      apiService.getScreenings(),
      apiService.getMovies(),
      apiService.getRooms()
    ]);

    // Enrich each reservation with its respective screening, movie, and room data
    const enrichedReservations = reservations.map(r => {
      const screening = screenings.find(s => String(s.id) === String(r.screeningId));
      if (!screening) return { ...r, screening: null };

      const movie = movies.find(m => String(m.id) === String(screening.movieId));
      const room = rooms.find(rm => String(rm.id) === String(screening.roomId));

      return {
        ...r,
        screening: { ...screening, movie: movie || { title: 'Película eliminada' }, room: room || { name: 'Sala desconocida' } }
      };
    });

    renderView(container, enrichedReservations);
  } catch (err) {
    console.error(err);
    container.innerHTML = `<div class="p-8 text-center text-red-400">Error al cargar las reservas. ¿Está activo el servidor API?</div>`;
  }
}

function renderView(container, reservations) {
  container.innerHTML = `
    <div class="p-8 max-w-5xl mx-auto">
      <header class="mb-10 text-center">
        <h2 class="text-4xl font-bold text-gray-900 dark:text-white mb-2 uppercase tracking-tighter italic">MIS <span class="text-red-600">TICKETS</span></h2>
        <p class="text-gray-500 dark:text-gray-400">Consulta y gestiona tus reservas de cine</p>
      </header>

      <div class="space-y-6">
        ${reservations.length > 0 ? [...reservations].reverse().map(r => {
    if (!r.screening) return `
              <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 text-gray-500 italic">
                Reserva #${r.id} — La función ya no existe.
              </div>
            `;
    return `
          <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 flex flex-col md:flex-row justify-between items-center gap-6 shadow-xl hover:border-red-600/30 transition-all duration-300">
            <div class="flex items-center gap-6 w-full md:w-auto">
              <div class="bg-red-600/10 p-5 rounded-2xl border border-red-600/20 shrink-0">
                 <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" class="text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>
              </div>
              <div class="flex-grow min-w-0">
                <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-1 truncate">${r.screening.movie.title}</h3>
                <p class="text-gray-500 dark:text-gray-400 text-sm font-medium">${r.screening.date} &bull; <span class="text-red-500">${r.screening.time}</span></p>
                <p class="text-gray-600 text-xs mb-3">${r.screening.room.name}</p>
                <div class="flex flex-wrap gap-2 text-[9px] font-bold uppercase tracking-wider">
                  <span class="text-red-400 bg-red-400/10 border border-red-400/20 px-2.5 py-1 rounded-lg">${r.tickets} Entradas</span>
                  <span class="${r.status === 'Confirmada' ? 'text-green-400 bg-green-400/10 border border-green-400/20' : 'text-gray-500 bg-gray-500/10 border border-gray-500/20'} px-2.5 py-1 rounded-lg">
                    ${r.status}
                  </span>
                </div>
              </div>
            </div>
            
            <div class="w-full md:w-auto shrink-0">
              ${r.status === 'Confirmada' ? `
                <button class="cancel-res-btn w-full md:w-auto bg-gray-50 dark:bg-gray-800 hover:bg-red-600 text-white px-8 py-3 rounded-xl transition-all duration-300 text-xs font-bold tracking-widest active:scale-95" 
                  data-id="${r.id}" 
                  data-screening-id="${r.screeningId}"
                  data-tickets="${r.tickets}">
                  CANCELAR
                </button>
              ` : `
                <span class="text-gray-600 italic text-xs font-medium">Reserva cancelada</span>
              `}
            </div>
          </div>
        `;
  }).join('') : `
          <div class="text-center py-24 bg-gray-100/50 dark:bg-gray-950/50 rounded-3xl border-2 border-dashed border-gray-200 dark:border-gray-800">
            <p class="text-gray-500 text-lg mb-4 font-medium">Aún no tienes ninguna reserva.</p>
            <a href="#/" class="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-xl font-bold text-sm transition-all inline-block shadow-lg shadow-red-600/20">
              Ver cartelera de películas
            </a>
          </div>
        `}
      </div>
    </div>
  `;

  // Click handler for canceling reservations
  container.querySelectorAll('.cancel-res-btn').forEach(btn => {
    btn.onclick = async () => {
      if (!await showConfirm('¿Cancelar reserva?', '¿Estás seguro de que deseas cancelar esta reserva?', 'Sí, cancelar')) return;

      const resId = btn.dataset.id;
      const screeningId = btn.dataset.screeningId;
      const count = parseInt(btn.dataset.tickets);

      try {
        await apiService.updateReservation(resId, { status: 'Cancelada' });

        // Refund the canceled tickets back to the available seat pool
        const allScreenings = await apiService.getScreenings();
        const screening = allScreenings.find(s => String(s.id) === String(screeningId));
        if (screening) {
          await apiService.updateScreening(screeningId, {
            availableSeats: screening.availableSeats + count
          });
        }

        showNotification('Reserva cancelada correctamente', 'success');
        renderReservations(container);
      } catch (err) {
        console.error(err);
        showNotification('Error al cancelar la reserva', 'error');
      }
    };
  });
}
