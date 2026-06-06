const API_URL = 'http://localhost:3000';

// Simple function to make API requests
async function apiRequest(endpoint, method = 'GET', body = null) {
    const options = {
        method,
        headers: { 'Content-Type': 'application/json' }
    };

    if (body) options.body = JSON.stringify(body);

    try {
        const response = await fetch(`${API_URL}${endpoint}`, options);
        if (!response.ok) throw new Error('API Error');
        // DELETE requests return an empty body, avoid calling .json() to prevent JSON parsing errors
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) return {};
        return await response.json();
    } catch (error) {
        console.error('Request failed:', error);
        throw error;
    }
}

// Export simple service functions
export const apiService = {
    // Movies
    getMovies: () => apiRequest('/movies'),
    createMovie: (data) => apiRequest('/movies', 'POST', data),
    updateMovie: (id, data) => apiRequest(`/movies/${id}`, 'PATCH', data),
    deleteMovie: (id) => apiRequest(`/movies/${id}`, 'DELETE'),

    // Screenings (functions)
    getScreenings: () => apiRequest('/screenings?_expand=movie&_expand=room'),
    createScreening: (data) => apiRequest('/screenings', 'POST', data),
    updateScreening: (id, data) => apiRequest(`/screenings/${id}`, 'PATCH', data),
    deleteScreening: (id) => apiRequest(`/screenings/${id}`, 'DELETE'),

    // Reservations
    getReservations: () => apiRequest('/reservations?_expand=user&_expand=screening'),
    getUserReservations: (userId) => apiRequest(`/reservations?userId=${userId}&_expand=screening`),
    createReservation: (data) => apiRequest('/reservations', 'POST', data),
    updateReservation: (id, data) => apiRequest(`/reservations/${id}`, 'PATCH', data),

    // Users
    getUsers: () => apiRequest('/users'),
    getUserByUsername: (username) => apiRequest(`/users?username=${username}`),

    // Rooms
    getRooms: () => apiRequest('/rooms'),
    createRoom: (data) => apiRequest('/rooms', 'POST', data),
    updateRoom: (id, data) => apiRequest(`/rooms/${id}`, 'PATCH', data),
    deleteRoom: (id) => apiRequest(`/rooms/${id}`, 'DELETE'),
};
