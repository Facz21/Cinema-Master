import { apiService } from '../apiService';
import { authService } from '../authService';
import { showNotification, showPrompt } from '../components/UI';

export async function renderHome(container) {
  const movies = await apiService.getMovies();
  const screenings = await apiService.getScreenings();

  // Filter movies to only show those that have at least one currently active screening
  const availableMovies = movies.filter(movie => {
    return screenings.some(s => String(s.movieId) === String(movie.id) && s.status === 'Active');
  });

  container.innerHTML = `
    <div class="p-8 max-w-7xl mx-auto">
      <header class="mb-12 text-center md:text-left">
        <h2 class="text-4xl font-bold text-gray-900 dark:text-white mb-2 italic tracking-tighter">EN <span class="text-red-600">CARTELERA</span></h2>
        <p class="text-gray-500 dark:text-gray-400">Selecciona una película y reserva tus entradas ahora mismo.</p>
      </header>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        ${availableMovies.length > 0 ? availableMovies.map(movie => {
    const movieScreenings = screenings.filter(s => String(s.movieId) === String(movie.id) && s.status === 'Active');

    return `
            <div class="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden shadow-2xl border border-gray-200 dark:border-gray-800 hover:border-red-600 transition-all duration-500 group flex flex-col h-full">
              <div class="relative overflow-hidden h-72">
                <img src="${movie.poster}" alt="${movie.title}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700">
                <div class="absolute inset-0 bg-gradient-to-t from-white dark:from-gray-950 via-transparent to-transparent opacity-60"></div>
                <div class="absolute bottom-4 left-4">
                   <span class="bg-red-600 text-white text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-tighter">Estreno</span>
                </div>
              </div>
              
              <div class="p-6 flex-grow flex flex-col">
                <h3 class="text-2xl font-bold text-gray-900 dark:text-white mb-1 group-hover:text-red-500 transition-colors">${movie.title}</h3>
                <p class="text-gray-500 dark:text-gray-400 text-sm mb-6">${movie.genre} • ${movie.duration}</p>
                
                <h4 class="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] mb-4 border-b border-gray-200 dark:border-gray-800 pb-2">Funciones Disponibles</h4>
                <div class="space-y-3 flex-grow">
                  ${movieScreenings.map(s => `
                    <div class="flex items-center justify-between bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:bg-gray-800 transition-colors">
                      <div>
                        <p class="text-gray-900 dark:text-white font-bold text-sm">${s.date} <span class="text-red-500 ml-2">${s.time}</span></p>
                        <p class="text-[10px] text-gray-500 uppercase">${s.room.name} • ${s.room.type}</p>
                      </div>
                      <div class="text-right">
                        <p class="text-[10px] ${s.availableSeats > 0 ? 'text-green-500' : 'text-red-500'} font-bold mb-2">
                          ${s.availableSeats} Cupos
                        </p>
                        <button 
                          class="book-btn bg-white hover:bg-red-600 hover:text-white text-gray-950 font-bold text-[10px] px-4 py-2 rounded-lg transition-all transform active:scale-95 ${s.availableSeats <= 0 ? 'opacity-30 cursor-not-allowed hidden' : ''}" 
                          data-id="${s.id}"
                          ${s.availableSeats <= 0 ? 'disabled' : ''}
                        >
                          RESERVAR
                        </button>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>
          `;
  }).join('') : `
        <div class="col-span-full py-20 text-center">
            <p class="text-gray-500 text-xl italic">No hay películas disponibles con funciones activas en este momento.</p>
        </div>
    `}
      </div>
    </div>
  `;

  // Manejar clic en "Reservar"
  container.querySelectorAll('.book-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const screeningId = e.currentTarget.dataset.id;
      const user = authService.getCurrentUser();

      const tickets = await showPrompt('Reservar Entradas', '¿Cuántas entradas deseas reservar?', 'number', 'Ej. 2');
      if (tickets === null || tickets === "") return; // User canceled the prompt or closed the modal without input

      const count = parseInt(tickets);
      if (isNaN(count) || count <= 0) {
        showNotification('Cantidad de entradas no válida', 'error');
        return;
      }

      try {
        // 1. Fetch screening details directly to ensure we have the most up-to-date available seats count
        const allScreenings = await apiService.getScreenings();
        const screening = allScreenings.find(s => s.id == screeningId);

        if (!screening || screening.status !== 'Active') {
          showNotification('Esta función ya no está disponible', 'error');
          return;
        }

        if (screening.availableSeats < count) {
          showNotification(`Lo sentimos, solo quedan ${screening.availableSeats} asientos.`, 'error');
          return;
        }

        // 2. Create the new user reservation entry
        await apiService.createReservation({
          userId: user.id,
          screeningId: parseInt(screeningId),
          tickets: count,
          date: new Date().toLocaleDateString('es-ES'),
          status: 'Confirmada'
        });

        // 3. Update the screening to correctly reflect the new amount of available seats
        await apiService.updateScreening(screeningId, {
          availableSeats: screening.availableSeats - count
        });

        showNotification(`¡Reserva exitosa! Has reservado ${count} entradas.`, 'success');
        renderHome(container); // Re-render the homepage to update the remaining seats locally and verify the API was updated
      } catch (error) {
        console.error(error);
        showNotification('Hubo un error al procesar tu reserva.', 'error');
      }
    });
  });
}
