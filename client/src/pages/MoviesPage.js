import { apiService } from '../apiService';
import { showNotification, showConfirm } from '../components/UI';

export async function renderMovies(container) {
  await loadAndRender(container);
}

async function loadAndRender(container) {
  let movies = [];
  try {
    movies = await apiService.getMovies();
  } catch (e) {
    container.innerHTML = `<p class="text-red-500 p-8">Error al cargar las películas. ¿Está activo el servidor API?</p>`;
    return;
  }

  container.innerHTML = `
    <div class="p-8 max-w-7xl mx-auto space-y-8">
      <header class="flex justify-between items-center bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800">
        <div>
          <h2 class="text-3xl font-bold text-gray-900 dark:text-white mb-1">Catálogo de Películas</h2>
          <p class="text-gray-500 dark:text-gray-400 text-sm">Añade, edita o elimina películas de la cartelera</p>
        </div>
        <button id="add-movie-btn" class="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-lg shadow-red-600/20 active:scale-95">
          + Añadir Película
        </button>
      </header>

      ${movies.length === 0 ? `
        <div class="text-center py-20 bg-white dark:bg-gray-900 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-800">
          <p class="text-gray-500 text-lg mb-4">No hay películas en el catálogo.</p>
          <p class="text-gray-600 text-sm">Haz clic en "Añadir Película" para comenzar.</p>
        </div>
      ` : `
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        ${movies.map(movie => `
          <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden shadow-xl group flex flex-col">
            <div class="relative h-64 overflow-hidden bg-gray-50 dark:bg-gray-800">
               <img 
                 src="${movie.poster || ''}" 
                 alt="${movie.title}" 
                 class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                 onerror="this.style.display='none'; this.nextElementSibling.style.display='flex'"
               >
               <div class="absolute inset-0 items-center justify-center bg-gray-50 dark:bg-gray-800 text-gray-500 hidden">
                 <span class="text-4xl">🎬</span>
               </div>
               <div class="absolute inset-0 bg-white/70 dark:bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <button class="edit-movie-btn bg-blue-600 hover:bg-blue-500 p-3 rounded-full shadow-lg transition-all active:scale-95" data-id="${movie.id}" title="Editar">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                  </button>
                  <button class="delete-movie-btn bg-red-600 hover:bg-red-500 p-3 rounded-full shadow-lg transition-all active:scale-95" data-id="${movie.id}" title="Eliminar">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                  </button>
               </div>
            </div>
            <div class="p-4 flex-grow">
              <h3 class="text-base font-bold text-gray-900 dark:text-white truncate">${movie.title}</h3>
              <p class="text-sm text-gray-500 mt-0.5">${movie.genre || '—'} • ${movie.duration || '—'}</p>
            </div>
          </div>
        `).join('')}
      </div>
      `}

      <!-- Movie Form Modal -->
      <div id="movie-modal" class="fixed inset-0 bg-gray-900/40 dark:bg-black/80 flex items-center justify-center p-4 hidden z-50">
        <div class="bg-white dark:bg-gray-900 p-8 rounded-2xl border border-gray-200 dark:border-gray-800 w-full max-w-md shadow-2xl">
          <h3 id="modal-title" class="text-2xl font-bold text-gray-900 dark:text-white mb-6">Nueva Película</h3>
          <form id="movie-form" class="space-y-4">
            <input type="hidden" id="movie-id">
            <div>
              <label class="block text-gray-500 dark:text-gray-400 mb-1 text-sm font-medium">Título *</label>
              <input type="text" id="m-title" placeholder="Ej. El Señor de los Anillos" class="w-full bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white p-3 rounded-xl border border-gray-200 dark:border-gray-700 outline-none focus:border-red-600 transition-all" required>
            </div>
            <div>
              <label class="block text-gray-500 dark:text-gray-400 mb-1 text-sm font-medium">Género *</label>
              <input type="text" id="m-genre" placeholder="Ej. Fantasía / Aventura" class="w-full bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white p-3 rounded-xl border border-gray-200 dark:border-gray-700 outline-none focus:border-red-600 transition-all" required>
            </div>
            <div>
              <label class="block text-gray-500 dark:text-gray-400 mb-1 text-sm font-medium">Duración *</label>
              <input type="text" id="m-duration" placeholder="Ej. 178 min" class="w-full bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white p-3 rounded-xl border border-gray-200 dark:border-gray-700 outline-none focus:border-red-600 transition-all" required>
            </div>
            <div>
              <label class="block text-gray-500 dark:text-gray-400 mb-1 text-sm font-medium">URL del Poster</label>
              <input type="text" id="m-poster" placeholder="https://... (opcional)" class="w-full bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white p-3 rounded-xl border border-gray-200 dark:border-gray-700 outline-none focus:border-red-600 transition-all">
              <p class="text-gray-600 text-xs mt-1">Pega la URL directa de la imagen del poster</p>
            </div>
            <div class="flex gap-4 pt-4">
              <button type="button" id="close-movie-modal" class="flex-1 bg-gray-50 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-white py-3 rounded-xl font-bold transition-all">Cancelar</button>
              <button type="submit" class="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-red-600/20 active:scale-95">Guardar</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;

  setupEventListeners(container, movies);
}

function setupEventListeners(container, movies) {
  const modal = document.getElementById('movie-modal');
  const form = document.getElementById('movie-form');
  const modalTitle = document.getElementById('modal-title');

  // Open modal to add a new movie
  document.getElementById('add-movie-btn').onclick = () => {
    form.reset();
    document.getElementById('movie-id').value = '';
    modalTitle.textContent = 'Nueva Película';
    modal.classList.remove('hidden');
  };

  // Close the movie modal
  document.getElementById('close-movie-modal').onclick = () => modal.classList.add('hidden');
  modal.onclick = (e) => { if (e.target === modal) modal.classList.add('hidden'); };

  // Click handler to edit an existing movie
  container.querySelectorAll('.edit-movie-btn').forEach(btn => {
    btn.onclick = () => {
      const id = btn.dataset.id;
      const movie = movies.find(m => String(m.id) === String(id));
      if (!movie) return;
      document.getElementById('movie-id').value = movie.id;
      document.getElementById('m-title').value = movie.title || '';
      document.getElementById('m-genre').value = movie.genre || '';
      document.getElementById('m-duration').value = movie.duration || '';
      document.getElementById('m-poster').value = movie.poster || '';
      modalTitle.textContent = 'Editar Película';
      modal.classList.remove('hidden');
    };
  });

  // Click handler to delete an existing movie
  container.querySelectorAll('.delete-movie-btn').forEach(btn => {
    btn.onclick = async () => {
      if (!await showConfirm('¿Eliminar película?', 'Nota: las funciones asociadas pueden quedar huérfanas.', 'Sí, eliminar')) return;
      try {
        await apiService.deleteMovie(btn.dataset.id);
        showNotification('Película eliminada', 'success');
        await loadAndRender(container);
      } catch (err) {
        console.error(err);
        showNotification('Error al eliminar la película', 'error');
      }
    };
  });

  // Form submit handler to create or update a movie
  form.onsubmit = async (e) => {
    e.preventDefault();
    const id = document.getElementById('movie-id').value;
    const data = {
      title: document.getElementById('m-title').value.trim(),
      genre: document.getElementById('m-genre').value.trim(),
      duration: document.getElementById('m-duration').value.trim(),
      poster: document.getElementById('m-poster').value.trim() || ''
    };

    // Require all basic metadata before proceeding
    if (!data.title || !data.genre || !data.duration) {
      showNotification('Por favor, completa todos los campos obligatorios.', 'error');
      return;
    }

    try {
      if (id) {
        await apiService.updateMovie(id, data);
        showNotification('¡Película actualizada correctamente!', 'success');
      } else {
        let maxId = 0;
        movies.forEach(m => {
          const numId = parseInt(m.id);
          if (!isNaN(numId) && numId > maxId) {
            maxId = numId;
          }
        });
        data.id = String(maxId + 1); // Forzamos un ID secuencial como cadena

        await apiService.createMovie(data);
        showNotification('¡Película añadida al catálogo!', 'success');
      }
      modal.classList.add('hidden');
      await loadAndRender(container);
    } catch (err) {
      console.error(err);
      showNotification('Error al guardar. ¿Está activo el servidor API?', 'error');
    }
  };
}
