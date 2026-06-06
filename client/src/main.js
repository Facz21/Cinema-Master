import './index.css';
import { renderHeader } from './components/UI';
import { authService } from './authService';

// Function to handle routing
async function router() {
    const app = document.getElementById('app');
    const hash = window.location.hash || '#/';

    // Clear app content
    app.innerHTML = '<div class="flex justify-center p-20"><div class="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div></div>';

    // Render Header (always)
    renderHeader();

    // Basic Routing Logic
    if (hash === '#/login') {
        const { renderLogin } = await import('./pages/LoginPage');
        renderLogin(app);
        return;
    }

    // Protected route check
    if (!authService.isLoggedIn()) {
        window.location.hash = '#/login';
        return;
    }

    if (hash === '#/') {
        const { renderHome } = await import('./pages/HomePage');
        renderHome(app);
    } else if (hash === '#/admin') {
        if (!authService.isAdmin()) {
            window.location.hash = '#/';
            return;
        }
        const { renderAdmin } = await import('./pages/AdminPage');
        renderAdmin(app);
    } else if (hash === '#/my-reservations') {
        const { renderReservations } = await import('./pages/ReservationsPage');
        renderReservations(app);
    } else if (hash === '#/rooms') {
        if (!authService.isAdmin()) {
            window.location.hash = '#/';
            return;
        }
        const { renderRooms } = await import('./pages/RoomsPage');
        renderRooms(app);
    } else if (hash === '#/catalog') {
        if (!authService.isAdmin()) {
            window.location.hash = '#/';
            return;
        }
        const { renderMovies } = await import('./pages/MoviesPage');
        renderMovies(app);
    } else {
        app.innerHTML = '<h1 class="text-gray-900 dark:text-white text-center p-20 text-4xl">404 - Page Not Found</h1>';
    }
}

// Listen for hash changes
window.addEventListener('hashchange', router);

// Initial load
window.addEventListener('load', router);
